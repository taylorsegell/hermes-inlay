"""Saved boards: one JSON file each, in this plugin's data folder for the active Hermes agent.

dashboard/plugin_api.py loads this file on its own, so it must not import anything from the package or from Hermes.
Whoever calls it names the data folder first, with `data_in`.
"""

import hashlib
import json
import os
import re
import secrets
import tempfile
from contextlib import contextmanager
from contextvars import ContextVar
from pathlib import Path

PLUGIN_ID = "hermes-inlay"
MAX_BYTES = 256 * 1024
_ID = re.compile(r"[0-9a-f]{24}")
# Where a block sits in its board, as the desktop half writes it: blocks[1].tabs[0].blocks[2]
_PATH = re.compile(r"blocks\[\d{1,2}\](?:\.[a-z]{1,20}(?:\[\d{1,2}\])?){0,12}")
_STEP = re.compile(r"([a-z]+)(?:\[(\d+)\])?")
# The blocks a reader answers. The twin is ANSWERED in src/core/answer.ts.
ANSWERED = frozenset({"actions", "choice", "form"})
MAX_ANSWER_TEXT = 4000
MAX_ANSWER_BYTES = 16 * 1024


class BoardTooLarge(ValueError):
    pass


class AnswerRefused(ValueError):
    """The answer is malformed, or its path does not point at a block the reader answers."""


class AnswerExists(ValueError):
    """The block already has an answer."""


# The plugin's data folder for the call in progress. One gateway process serves several agents, each with its own
# home, so it is set for each call and never kept between calls.
_DATA: ContextVar[Path] = ContextVar("hermes_inlay_data")


@contextmanager
def data_in(data_dir: Path):
    """Names the plugin's data folder for the calls made inside the block."""
    token = _DATA.set(Path(data_dir))
    try:
        yield
    finally:
        _DATA.reset(token)


def folder() -> Path:
    return _DATA.get() / "boards"


def save(board: dict) -> str:
    """Saves a checked board and returns its id."""
    data = json.dumps(board, ensure_ascii=False, allow_nan=False).encode("utf-8")
    if len(data) > MAX_BYTES:
        raise BoardTooLarge(f"The board is {len(data) // 1024} KB. The limit is {MAX_BYTES // 1024} KB.")
    boards = folder()
    boards.mkdir(parents=True, exist_ok=True, mode=0o700)
    board_id = secrets.token_hex(12)
    handle, temporary = tempfile.mkstemp(dir=boards, suffix=".tmp")
    try:
        with os.fdopen(handle, "wb") as file:
            file.write(data)
        os.replace(temporary, boards / f"{board_id}.json")
    except BaseException:
        Path(temporary).unlink(missing_ok=True)
        raise
    return board_id


def load(board_id: object) -> dict | None:
    """The saved board, or None when the id is malformed, unknown or unreadable."""
    if not isinstance(board_id, str) or not _ID.fullmatch(board_id):
        return None
    try:
        board = json.loads((folder() / f"{board_id}.json").read_text("utf-8"))
    except (OSError, ValueError):
        return None
    return board if isinstance(board, dict) else None


def _block_at(board: dict, path: str) -> object:
    """The value a path such as blocks[1].tabs[0].blocks[2] points at, or None."""
    found: object = board
    for name, index in _STEP.findall(path):
        found = found.get(name) if isinstance(found, dict) else None
        if index:
            found = found[int(index)] if isinstance(found, list) and int(index) < len(found) else None
    return found


def _answer_file(board_id: str, path: str) -> Path:
    return folder() / f"{board_id}.{hashlib.sha256(path.encode()).hexdigest()[:16]}.answer.json"


def answers(board_id: str) -> dict:
    """Every saved answer of a board, as {path: {"text": ..., "value": ...}}. Unreadable files are skipped."""
    found = {}
    if not isinstance(board_id, str) or not _ID.fullmatch(board_id):
        return found
    for file in sorted(folder().glob(f"{board_id}.*.answer.json")):
        try:
            answer = json.loads(file.read_text("utf-8"))
            found[answer["path"]] = {"text": answer["text"], "value": answer["value"]}
        except (OSError, ValueError, KeyError, TypeError):
            continue
    return found


def save_answer(board_id: object, path: object, text: object, value: object) -> str:
    """Saves the one answer a block may have and returns the token that can undo it.

    Raises LookupError for a missing board, AnswerRefused for a malformed answer and AnswerExists when the block
    already has one. The file is made in one step that fails if it exists, so two windows cannot both save.
    """
    board = load(board_id)
    if board is None:
        raise LookupError("board not found")
    if not isinstance(path, str) or not _PATH.fullmatch(path):
        raise AnswerRefused("path must name a block, such as blocks[0]")
    block = _block_at(board, path)
    if not isinstance(block, dict) or block.get("type") not in ANSWERED:
        raise AnswerRefused("path does not point at a block that takes an answer")
    if not isinstance(text, str) or not text.strip() or len(text) > MAX_ANSWER_TEXT:
        raise AnswerRefused(f"text must be 1 to {MAX_ANSWER_TEXT} characters")
    token = secrets.token_hex(12)
    try:
        data = json.dumps({"path": path, "text": text, "value": value, "token": token}, ensure_ascii=False, allow_nan=False).encode("utf-8")
    except (TypeError, ValueError) as error:
        raise AnswerRefused("value must be plain JSON") from error
    if len(data) > MAX_ANSWER_BYTES:
        raise AnswerRefused(f"the answer is larger than {MAX_ANSWER_BYTES // 1024} KB")
    boards = folder()
    handle, temporary = tempfile.mkstemp(dir=boards, suffix=".tmp")
    try:
        with os.fdopen(handle, "wb") as file:
            file.write(data)
        try:
            os.link(temporary, _answer_file(board_id, path))
        except FileExistsError as error:
            raise AnswerExists("already answered") from error
    finally:
        Path(temporary).unlink(missing_ok=True)
    return token


def undo_answer(board_id: object, path: object, token: object) -> bool:
    """Removes an answer whose message could not be sent. Only the token from saving it can do so."""
    if not isinstance(board_id, str) or not _ID.fullmatch(board_id) or not isinstance(path, str) or not _PATH.fullmatch(path):
        return False
    file = _answer_file(board_id, path)
    try:
        if json.loads(file.read_text("utf-8")).get("token") != token or not isinstance(token, str):
            return False
        file.unlink()
    except (OSError, ValueError, AttributeError):
        return False
    return True
