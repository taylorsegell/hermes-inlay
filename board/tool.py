"""The draw_blocks tool, and what the agent is told about it."""

import json

from . import check as checking
from . import store
from .check import SCHEMA
from .text import DRAWS_BOARDS

TOOL = "draw_blocks"
DESCRIPTION = (
    "Draw a board, like a small dashboard, inside your reply: metrics, tables, bar and line charts, text and callouts, "
    "grouped in sections, columns or tabs, and buttons, choices or a short form the reader answers. Use it to compare "
    "items, show a trend, sum up several figures or ask a question with known answers. Pass the "
    "blocks in reading order; the result is a tag to put alone on its own line in your reply. Use only data you were "
    "given or fetched, and null for values you do not have."
)
_MOST_PROBLEMS = 10

_DRAW = f"""This chat draws boards with the {TOOL} tool. Rule: when the reader wants several items compared, a trend \
shown or three or more figures summed up, call {TOOL} before you answer, even if nobody asked for a board, and do not \
write a text table or a list of those numbers instead. If {TOOL} is not in your tool list, search for it by name with \
tool search and call it. Answer in plain text, with no board, for a single number, a short fact or conversation. {TOOL} \
returns a tag such as ::{store.PLUGIN_ID}{{id="..." blocks="..."}}. Copy that tag exactly, alone on its own line, outside \
any list or code block. Where boards cannot be drawn, Hermes turns the tag into text. Keep the words around it short and \
do not repeat the numbers. Never write a tag yourself: it only works when {TOOL} returned it."""
_TEXT = f"This chat cannot draw visual blocks. Answer in text and do not call {TOOL} unless the user asks for it."

# What a chat that draws is told about the text and layout blocks: one line each, then when to use layout at all.
# Each block's fields are described in the tool's own schema, so these lines only say when to reach for it.
LAYOUT = {
    "text": "a sentence or two of explanation beside the data. Longer prose stays in your reply.",
    "callout": "the one risk or result the reader must not miss. One on a board is enough.",
    "section": "a titled group, for a board that covers more than one subject.",
    "columns": "two to four things the reader compares side by side.",
    "tabs": "alternatives the reader looks at one at a time, not side by side.",
}
_LAYOUT_RULE = (
    "Use section, columns or tabs only when a board has three or more blocks; otherwise pass the blocks as a plain "
    "list. Put blocks inside them, at most three deep and 12 blocks in all."
)
_DRAW += "\nIt also draws these:\n" + "\n".join(f"- {kind}: {line}" for kind, line in LAYOUT.items()) + "\n" + _LAYOUT_RULE

# The blocks a reader answers, and when to ask in one instead of in text.
ASK = {
    "actions": "one to four buttons, for a yes or no or a pick of the next step.",
    "choice": "one or several picks from two to eight known options.",
    "form": "up to eight short values you need at once.",
}
_ASK_RULE = (
    "Ask in a block only when the possible answers are known and short; for an open question, ask in text. Ask one "
    "thing per board, as its last block, then stop and wait: the reader's answer arrives as their next message."
)
_DRAW += "\nThe reader can answer these:\n" + "\n".join(f"- {kind}: {line}" for kind, line in ASK.items()) + "\n" + _ASK_RULE


def parameters() -> dict:
    return SCHEMA["parameters"]


def prompt_section(session: dict) -> str:
    return _DRAW if session.get("platform") in DRAWS_BOARDS else _TEXT


def draw_blocks(args: dict, **_) -> str:
    """Checks and saves a board. Nothing is saved when any block has a problem."""
    # Every field the agent sent is checked, so one that is not part of a board is refused by name.
    board = {key: value for key, value in args.items() if value is not None}
    problems = checking.CHECKER.check(board)
    if problems:
        return json.dumps({
            "error": "Nothing was saved. Fix these problems and call the tool again. Blocks are counted from 1; "
                     "block 0 means the board itself. A field inside a container starts with the path to the child.",
            "problems": problems[:_MOST_PROBLEMS],
            "more_problems": max(0, len(problems) - _MOST_PROBLEMS),
        }, ensure_ascii=False)
    try:
        board_id = store.save(board)
    except store.BoardTooLarge as error:
        return json.dumps({"error": f"Nothing was saved. {error} Use fewer rows or shorter text."})
    except OSError as error:
        return json.dumps({"error": f"The board could not be saved: {error.strerror or 'disk error'}. Answer in text instead."})
    # `blocks` only lets the loading placeholder match what is coming. It names the top-level blocks alone.
    kinds = ",".join(block["type"] for block in board["blocks"])
    return json.dumps({
        "tag": f'::{store.PLUGIN_ID}{{id="{board_id}" blocks="{kinds}"}}',
        "next": "Put this tag alone on its own line in your reply, exactly as written.",
    })
