from .numbers import words

ONE = "Reply with the number or the name of your choice."
MANY = "Reply with the numbers or the names of your choices."


def rules(block: dict) -> list[tuple[str, str]]:
    """The twin of choiceRules in src/blocks/choice/schema.ts."""
    problems, seen = [], set()
    for i, option in enumerate(block["options"]):
        if option in seen:
            problems.append((f"options[{i}]", f'repeats the option "{option}". Give each option its own wording.'))
        seen.add(option)
    return problems


def text(block: dict) -> list[str]:
    """The question, the options as a numbered list, and a line asking for a reply in text."""
    options = [f"{i}. {words(option)}" for i, option in enumerate(block["options"], 1)]
    return [words(block["question"]), *options, MANY if block.get("multiple") else ONE]
