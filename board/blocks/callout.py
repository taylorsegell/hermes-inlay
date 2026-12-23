from .numbers import words
from .text import prose

# The text version starts with the tone, so the block's title is written here and not as a heading above it.
OWN_TITLE = True

# The twin of TONE_LABELS in src/blocks/callout/schema.ts.
LABELS = {"info": "Note", "good": "Good news", "warning": "Warning", "bad": "Problem"}


def rules(block: dict) -> list[tuple[str, str]]:
    return []


def text(block: dict) -> list[str]:
    """ "Warning: Renewal at risk", then the message. Without a title the message follows the tone on one line."""
    label = LABELS[block["tone"]]
    message = prose(block["message"])
    if block.get("title"):
        return [f"{label}: {words(block['title'])}", *message]
    return [f"{label}: {message[0]}", *message[1:]]
