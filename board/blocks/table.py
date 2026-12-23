import re
from datetime import date

from .numbers import number, words


def _is_date(value: str) -> bool:
    if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True


def _cell_problem(kind: str, value: object) -> str | None:
    if value is None or kind == "text":
        return None
    if kind == "date":
        return None if isinstance(value, str) and _is_date(value) else "must be a date written YYYY-MM-DD"
    return "must be a number" if isinstance(value, str) else None


def rules(block: dict) -> list[tuple[str, str]]:
    problems = []
    by_key: dict[str, dict] = {}
    for i, column in enumerate(block["columns"]):
        if column["key"] in by_key:
            problems.append((f"columns[{i}].key", "repeats an earlier column key"))
        else:
            by_key[column["key"]] = column
        if column["type"] == "currency" and not column.get("currency"):
            problems.append((f"columns[{i}].currency", "is required when type is currency"))
    for i, row in enumerate(block["rows"]):
        for key, value in row.items():
            column = by_key.get(key)
            message = _cell_problem(column["type"], value) if column else "does not match any column key"
            if message:
                problems.append((f"rows[{i}].{key}", message))
    return problems


def _cell(column: dict, value: object) -> str:
    if value is None or value == "":
        return "–"
    if isinstance(value, str):
        return words(value)
    kind = column["type"] if column["type"] in ("currency", "percent") else None
    return number(value, kind, column.get("currency"))


def text(block: dict) -> list[str]:
    """One line per row, because few chat apps can show a table."""
    if not block["rows"]:
        return ["No rows to show."]
    first, *rest = block["columns"]
    lines = []
    for row in block["rows"]:
        cells = "; ".join(f"{words(column['label'])} {_cell(column, row.get(column['key']))}" for column in rest)
        name = _cell(first, row.get(first["key"]))
        lines.append(f"{name}: {cells}" if cells else name)
    return lines
