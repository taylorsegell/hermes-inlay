"""Checks a board against schema/blocks.json, which the TypeScript build writes, plus each block's own rules."""

import json
import math
import re
from pathlib import Path

from jsonschema import Draft202012Validator, ValidationError, validators

from .blocks import BLOCKS

SCHEMA = json.loads((Path(__file__).resolve().parent.parent / "schema" / "blocks.json").read_text("utf-8"))


def _is_number(_checker, value: object) -> bool:
    """A number JavaScript can hold: not a bool, NaN, infinity or an integer too large for a float."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return False
    try:
        return math.isfinite(float(value))
    except OverflowError:
        return False


def _pattern(_validator, pattern, value, _schema):
    # JavaScript's $ matches only the very end; Python's also matches before a final line break.
    if isinstance(value, str) and not re.search(re.sub(r"\$$", r"\\Z", pattern), value):
        yield ValidationError("must not be blank" if pattern == r"\S" else f"must match {pattern}")


_Validator = validators.extend(
    Draft202012Validator,
    validators={"pattern": _pattern},
    type_checker=Draft202012Validator.TYPE_CHECKER.redefine("number", _is_number),
)


def _path(parts) -> str:
    out = ""
    for part in parts:
        out += f"[{part}]" if isinstance(part, int) else f".{part}" if out else str(part)
    return out


def _explain(error) -> list[tuple[str, str]]:
    """One jsonschema error as (field, message) pairs, naming the same field the TypeScript check names."""
    path, rule, limit = list(error.absolute_path), error.validator, error.validator_value
    if rule == "required":
        return [(_path([*path, key]), "is missing") for key in limit if key not in error.instance]
    if rule == "additionalProperties":
        known = error.schema.get("properties", {})
        return [(_path([*path, key]), "is not a field of this block") for key in error.instance if key not in known]
    messages = {
        "maxItems": f"has {len(error.instance) if isinstance(error.instance, list) else 0} items, the limit is {limit}",
        "minItems": f"needs at least {limit} items",
        "maxLength": f"is longer than the limit of {limit} characters",
        "enum": f"must be one of: {', '.join(map(str, limit)) if isinstance(limit, list) else limit}",
        "type": f"must be a {limit}",
        "anyOf": "has the wrong kind of value",
    }
    return [(_path(path), messages.get(rule, error.message))]


_BOARD_FIELDS = ("title", "blocks")
_EACH = None  # stands for "each item of the list" in a slot's path


def _parts(pattern: str) -> list:
    """ "tabs[].blocks" → ["tabs", _EACH, "blocks"] """
    out = []
    for part in pattern.split("."):
        out += [part[:-2], _EACH] if part.endswith("[]") else [part]
    return out


def _inside_slot(slots: list[list], path: list) -> bool:
    """True when `path` points at or into a child, such as ["children", 0, "metrics"] for the slot "children"."""
    return any(
        len(path) > len(slot)
        and isinstance(path[len(slot)], int)
        and all(isinstance(path[i], int) if part is _EACH else path[i] == part for i, part in enumerate(slot))
        for slot in slots
    )


class Checker:
    """Checks boards against one written schema. `blocks` holds the Python side of each block in it."""

    def __init__(self, schema: dict, blocks: dict):
        self.blocks = blocks
        self.max_blocks, self.max_depth = schema["maxBlocks"], schema["maxDepth"]
        # A container's slot refers to "#/$defs/block", so each block is checked with that definition beside it.
        shared = schema["parameters"]["$defs"]
        self._validators = {kind: _Validator({**block, "$defs": shared}) for kind, block in schema["blocks"].items()}
        self._slots = {kind: [_parts(pattern) for pattern in patterns] for kind, patterns in schema["slots"].items()}
        self._title = _Validator(schema["title"])

    def slots(self, block: dict) -> list[tuple[str, list]] | None:
        """A container's lists of children, each under the path the agent wrote it at, such as
        ("tabs[0].blocks", [...]). None for a block that is not a container."""
        if block.get("type") not in self._slots:
            return None
        lists = []
        for slot in self._slots[block["type"]]:
            found = [([], block)]
            for part in slot:
                if part is _EACH:
                    found = [([*path, i], item) for path, value in found if isinstance(value, list) for i, item in enumerate(value)]
                else:
                    found = [([*path, part], value[part]) for path, value in found if isinstance(value, dict) and part in value]
            lists += [(_path(path), value) for path, value in found if isinstance(value, list)]
        return lists

    def _check_block(self, block: object, inside: int, seen: list[int]) -> list[tuple[str, str]]:
        """`inside` is how many containers the block sits in. `seen` counts every block that is checked."""
        seen[0] += 1
        kind = block.get("type") if isinstance(block, dict) else None
        if not isinstance(kind, str) or kind not in self._validators:
            return [("type", f"must be one of: {', '.join(self._validators)}")]
        slots = self._slots.get(kind)
        if slots is not None and inside >= self.max_depth:
            return [("", f"is nested more than {self.max_depth} containers deep")]
        errors = sorted(self._validators[kind].iter_errors(block), key=lambda error: [str(part) for part in error.absolute_path])
        # Each child is checked on its own below, so its problems are left out of its container's.
        errors = [error for error in errors if not _inside_slot(slots or [], list(error.absolute_path))]
        # `required` reports each missing field separately, and each report lists them all.
        found = list(dict.fromkeys(pair for error in errors for pair in _explain(error)))
        found = found or self.blocks[kind].rules(block)
        for name, children in self.slots(block) or []:
            for i, child in enumerate(children):
                for field, message in self._check_block(child, inside + 1, seen):
                    found.append((f"{name}[{i}].{field}" if field else f"{name}[{i}]", message))
        return found

    def check(self, board: object) -> list[dict]:
        """Every problem in a board. `block` counts top-level blocks from 1; 0 means the board itself. Inside a
        container, `field` starts with the path to the child, such as `children[0].metrics[1].value`."""
        blocks = board.get("blocks") if isinstance(board, dict) else None
        if not isinstance(blocks, list) or not 1 <= len(blocks) <= self.max_blocks:
            return [{"block": 0, "field": "blocks", "message": f"must be a list of 1 to {self.max_blocks} blocks"}]
        problems = []
        if "title" in board and not self._title.is_valid(board["title"]):
            problems.append({"block": 0, "field": "title", "message": "must be text of up to 120 characters"})
        # A board holds a title and blocks. How it looks is the reader's choice, so a theme, color or style is refused.
        problems += [{"block": 0, "field": key, "message": "is not a field of a board"} for key in board if key not in _BOARD_FIELDS]
        seen = [0]
        found = [(i, pair) for i, block in enumerate(blocks, 1) for pair in self._check_block(block, 0, seen)]
        if seen[0] > self.max_blocks:
            message = f"holds {seen[0]} blocks counting those inside containers, the limit is {self.max_blocks}"
            problems.append({"block": 0, "field": "blocks", "message": message})
        return problems + [{"block": i, "field": field, "message": message} for i, (field, message) in found]


# Looked up through this module on every call, so a test can put another checker in its place.
CHECKER = Checker(SCHEMA, BLOCKS)


def check(board: object) -> list[dict]:
    return CHECKER.check(board)
