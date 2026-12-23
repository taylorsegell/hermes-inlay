import re

from .numbers import words

LIMIT = 2000


def rules(block: dict) -> list[tuple[str, str]]:
    length = len(block["text"])
    if length <= LIMIT:
        return []
    return [("text", f"has {length} characters, the limit is {LIMIT}. Put long prose in the reply itself.")]


def prose(value: str) -> list[str]:
    """Text as lines: line breaks are kept, and one empty line stands between paragraphs."""
    lines: list[str] = []
    for paragraph in re.split(r"\n\s*\n", value.replace("\r\n", "\n").replace("\r", "\n")):
        kept = [line for line in map(words, paragraph.split("\n")) if line]
        if kept:
            lines += ([""] if lines else []) + kept
    return lines


def text(block: dict) -> list[str]:
    return prose(block["text"])
