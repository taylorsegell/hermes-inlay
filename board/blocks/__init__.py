"""What Python adds for each block: the rules JSON Schema cannot express, and the text version.

Each module has `rules(block) -> [(field, message)]`, the twin of that block's rules in src/blocks/<type>/schema.ts,
and `text(block) -> [line]`.

A container's children are written by board/text.py. Its module may add `text` for the lines above them, and
`labels(block) -> [line]` to name each of its lists of children, as tabs do.
"""

from . import actions, callout, chart, choice, columns, form, metrics, section, table, tabs
from . import text as text_block

BLOCKS = {"metrics": metrics, "table": table, "chart": chart}
BLOCKS |= {"text": text_block, "callout": callout}
BLOCKS |= {"section": section, "columns": columns, "tabs": tabs}
BLOCKS |= {"actions": actions, "choice": choice, "form": form}
