"""Boards as text, for surfaces that cannot draw them."""

import logging
import re

from . import check as checking
from . import store
from .blocks.numbers import words

DRAWS_BOARDS = frozenset({"desktop", "local"})
# Kinds of client that run on a surface in DRAWS_BOARDS and still cannot draw. Hermes runs a chat from its
# phone apps on the desktop surface, and the apps load no plugin renderer.
TEXT_ONLY_CLIENTS = frozenset({"mobile"})
LIMIT = 3500
MORE = "(More in Hermes Desktop.)"
MISSING = "(A board could not be shown here.)"
_TAG = re.compile(rf"(?<!\S)::{re.escape(store.PLUGIN_ID)}(?![a-z0-9-])(?:\{{([^{{}}]{{0,2048}})\}})?")
_ID = re.compile(r"\bid=[\"'“”]?([0-9a-f]{24})\b")


def _parts(block: dict) -> list[list[str]]:
    """One block as groups of lines. A container is its own lines, then every child in order: a section's title and
    description, each column's blocks, and each tab's label above that tab's blocks, hidden tabs included."""
    side = checking.CHECKER.blocks.get(block["type"])
    # A block that sets OWN_TITLE writes its title itself, as the callout does after its tone.
    heading = [words(block["title"])] if block.get("title") and not getattr(side, "OWN_TITLE", False) else []
    slots = checking.CHECKER.slots(block)
    if slots is None:
        return [heading + side.text(block)]
    own = heading + (side.text(block) if hasattr(side, "text") else [])
    # A container with `labels` names each of its lists, and the name sits on the line above the list's first block.
    labels = side.labels(block) if hasattr(side, "labels") else []
    parts = [own] if own else []
    for i, (_, children) in enumerate(slots):
        inner = [part for child in children for part in _parts(child)]
        if i < len(labels):
            inner = [[labels[i], *inner[0]], *inner[1:]] if inner else [[labels[i]]]
        parts += inner
    return parts


def board_text(board: dict, limit: int = LIMIT) -> str:
    """The board as lines of text, cut between lines when it is longer than `limit`."""
    parts = [[words(board["title"])]] if board.get("title") else []
    for block in board["blocks"]:
        parts += _parts(block)
    lines = [line for part in parts for line in (*part, "")][:-1]
    whole = "\n".join(lines)
    if len(whole) <= limit:
        return whole
    kept, size = [], len(MORE) + 1
    for line in lines:
        size += len(line) + 1
        if size > limit:
            break
        kept.append(line)
    return "\n".join([*kept, MORE]).strip()


def _replace(match: re.Match) -> str:
    found = _ID.search(match.group(1) or "")
    board = store.load(found.group(1)) if found else None
    if board is None or checking.CHECKER.check(board):
        return MISSING
    return board_text(board)


def _kind(client: object) -> str:
    """The kind a client label names, or "" for anything that is not a label with one."""
    kind = client.get("kind") if isinstance(client, dict) else None
    return kind if isinstance(kind, str) else ""


def text_only(response_text: str = "", platform: str = "", client: object = None, **_) -> str | None:
    """Turns each board tag in a reply into text when the reader's client cannot draw. None leaves the reply as it is.

    `client` is the label the client that sent the turn chose for itself. It only picks between a board and
    its text, so a wrong or made-up label can do no more than show one where the other was expected.
    """
    draws = platform in DRAWS_BOARDS and _kind(client) not in TEXT_ONLY_CLIENTS
    if draws or not isinstance(response_text, str) or not _TAG.search(response_text):
        return None
    try:
        return _TAG.sub(_replace, response_text)
    except Exception:  # the reply must still be delivered
        logging.getLogger(__name__).exception("could not turn a board into text")
        return _TAG.sub(MISSING, response_text)


def text_hook(turn_client: object = None):
    """The transform_llm_output hook. `turn_client` is Hermes's `ctx.turn_client`, or None on a Hermes without it.

    It is the `ctx` form because that one also answers when Hermes runs the plugin in its own process.
    Hermes is asked only for a reply that holds a board tag on a surface that draws. If Hermes has no such
    function, or it fails, or the turn has no label, the reply is handled as it was before clients were told apart.
    """

    def transform(response_text: str = "", platform: str = "", **_) -> str | None:
        client = None
        if callable(turn_client) and platform in DRAWS_BOARDS and isinstance(response_text, str) and _TAG.search(response_text):
            try:
                client = turn_client()
            except Exception:  # the reply must still be delivered
                logging.getLogger(__name__).warning("could not ask Hermes which client sent the turn", exc_info=True)
        return text_only(response_text, platform, client)

    return transform
