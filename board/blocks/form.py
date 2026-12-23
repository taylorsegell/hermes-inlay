from .numbers import words

NOTE = "Reply with a value for each field."
KINDS = {"text": "text", "number": "a number", "checkbox": "yes or no"}


def rules(block: dict) -> list[tuple[str, str]]:
    """The twin of formRules in src/blocks/form/schema.ts."""
    problems, seen = [], set()
    for i, field in enumerate(block["fields"]):
        label = field["label"]
        if label in seen:
            problems.append((f"fields[{i}].label", f'repeats the label "{label}". Give each field its own label.'))
        seen.add(label)
        if field["type"] == "select" and "options" not in field:
            problems.append((f"fields[{i}].options", "is missing. A select field needs two to eight options."))
        if field["type"] != "select" and "options" in field:
            problems.append((f"fields[{i}].options", "is only for a select field."))
    return problems


def text(block: dict) -> list[str]:
    """The fields as a numbered list, each with what it takes, and a line asking for a reply in text."""
    lines = []
    for i, field in enumerate(block["fields"], 1):
        takes = "one of: " + ", ".join(map(words, field["options"])) if field["type"] == "select" else KINDS[field["type"]]
        lines.append(f"{i}. {words(field['label'])} ({takes}{'' if field.get('required') else ', optional'})")
    return [*lines, NOTE]
