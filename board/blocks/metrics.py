from .numbers import number, words


def rules(block: dict) -> list[tuple[str, str]]:
    return [
        (f"metrics[{i}].currency", "is required when format is currency")
        for i, metric in enumerate(block["metrics"])
        if metric.get("format") == "currency" and not metric.get("currency")
    ]


def text(block: dict) -> list[str]:
    lines = []
    for metric in block["metrics"]:
        value = metric["value"]
        shown = words(value) if isinstance(value, str) else number(value, metric.get("format"), metric.get("currency"))
        change = metric.get("change")
        note = ""
        if change:
            direction = "" if change["direction"] == "flat" else f"{change['direction']}, "
            note = f" ({direction}{words(change['value'])})"
        lines.append(f"{words(metric['label'])}: {shown}{note}")
    return lines
