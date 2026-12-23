from .numbers import number, words


def rules(block: dict) -> list[tuple[str, str]]:
    problems = []
    names = set()
    count = len(block["labels"])
    for i, series in enumerate(block["series"]):
        name, values = series["name"], series["values"]
        if name in names:
            problems.append((f"series[{i}].name", f'repeats the series name "{name}"'))
        names.add(name)
        if len(values) != count:
            problems.append((f"series[{i}].values", f'"{name}" has {len(values)} values but there are {count} labels'))
    if block.get("format") == "currency" and not block.get("currency"):
        problems.append(("currency", "is required when format is currency"))
    return problems


def text(block: dict) -> list[str]:
    def show(value: float | None) -> str:
        return "missing" if value is None else number(value, block.get("format"), block.get("currency"))

    return [
        f"{words(label)}: " + "; ".join(f"{words(series['name'])} {show(series['values'][i])}" for series in block["series"])
        for i, label in enumerate(block["labels"])
    ]
