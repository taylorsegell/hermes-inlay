from .numbers import words

NOTE = "Reply with the number or the name of your choice."


def rules(block: dict) -> list[tuple[str, str]]:
    """The twin of actionsRules in src/blocks/actions/schema.ts."""
    problems, seen = [], set()
    for i, button in enumerate(block["buttons"]):
        label = button["label"]
        if label in seen:
            problems.append((f"buttons[{i}].label", f'repeats the label "{label}". Give each button its own label.'))
        seen.add(label)
    return problems


def text(block: dict) -> list[str]:
    """The prompt, the buttons as a numbered list, and a line asking for a reply in text."""
    prompt = [words(block["prompt"])] if block.get("prompt") else []
    return [*prompt, *(f"{i}. {words(button['label'])}" for i, button in enumerate(block["buttons"], 1)), NOTE]
