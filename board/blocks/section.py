from .numbers import words

# A section writes its title itself, with its description under it, before its children.
OWN_TITLE = True


def rules(block: dict) -> list[tuple[str, str]]:
    """The twin of sectionRules in src/blocks/section/schema.ts."""
    return [] if block["children"] else [("children", "is empty. A section needs at least one block.")]


def text(block: dict) -> list[str]:
    """The lines above the children: the title, then the description."""
    return [words(block["title"]), *([words(block["description"])] if block.get("description") else [])]
