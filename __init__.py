"""Hermes Inlay, generative UI for Hermes: one tool that saves a checked board and returns a tag Hermes Desktop draws in the reply."""

from .board.text import text_only
from .board.tool import DESCRIPTION, TOOL, draw_blocks, parameters, prompt_section
from .board.store import PLUGIN_ID


def register(ctx) -> None:
    ctx.register_tool(
        name=TOOL,
        toolset=PLUGIN_ID.replace("-", "_"),
        schema={"name": TOOL, "description": DESCRIPTION, "parameters": parameters()},
        handler=draw_blocks,
    )
    ctx.register_hook("transform_llm_output", text_only)
    # Hermes leaves out a section that is longer than max_chars, so the limit has room for more blocks.
    ctx.register_system_prompt_section(PLUGIN_ID, prompt_section, max_chars=2000)
