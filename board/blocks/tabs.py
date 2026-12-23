from .numbers import words


def rules(block: dict) -> list[tuple[str, str]]:
    """The twin of tabsRules in src/blocks/tabs/schema.ts."""
    problems, seen = [], set()
    for i, tab in enumerate(block["tabs"]):
        label = tab["label"]
        if label in seen:
            problems.append((f"tabs[{i}].label", f'repeats the label "{label}". Give each tab its own label.'))
        seen.add(label)
    return problems


def labels(block: dict) -> list[str]:
    """One heading for each list of children, in order: the tab's label."""
    return [words(tab["label"]) for tab in block["tabs"]]
