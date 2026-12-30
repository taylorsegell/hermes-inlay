"""Hermes Inlay, generative UI for Hermes: one tool that saves a checked board and returns a tag Hermes Desktop draws in the reply."""

from copy import deepcopy
from typing import Any

from hermes_sdk import HookContext, ModelOutput, Plugin, ToolCall, ToolParams, model
from hermes_sdk.surface import PromptSession

from .board import store
from .board import tool as board_tool
from .board.text import text_hook

plugin = Plugin()


class Board(ToolParams, extra="allow", strict=False):
    """What the agent sends. Every field is left loose here because board/check.py checks the whole board and names
    each problem by block, field and rule, which the agent needs for its next try."""

    title: Any = None
    blocks: Any = None

    @classmethod
    def model_json_schema(cls, *args, **kwargs) -> dict:
        # The agent is shown the schema the build writes from src/blocks, not one read from the two loose fields.
        return deepcopy(board_tool.parameters())


def draw_blocks(ctx: ToolCall, board: Board) -> str:
    # The folder Hermes has always given this plugin, so boards saved before the move to hermes_sdk still open.
    with store.data_in(ctx.services.legacy_data_dir):
        return board_tool.draw_blocks(board.model_dump())


draw_blocks.__doc__ = board_tool.DESCRIPTION
# The toolset keeps the name it had under register(ctx), so a saved tool selection still applies.
plugin.tool(draw_blocks, toolset=store.PLUGIN_ID.replace("-", "_"))


@plugin.on(model.output)
def board_as_text(ctx: HookContext, event: ModelOutput) -> str | None:
    # The SDK exposes the label through the running session, including hosted isolation.
    # It is a formatting hint only. Resolve it lazily for replies that contain a board.
    def turn_client():
        client = ctx.session.turn_client
        return {"kind": client.kind} if client is not None else None

    with store.data_in(ctx.services.legacy_data_dir):
        return text_hook(turn_client)(response_text=event.response_text, platform=event.platform)


def _prompt(session: PromptSession) -> str:
    return board_tool.prompt_section({"platform": session.platform})


# Hermes leaves out a section that is longer than max_chars, so the limit has room for more blocks.
plugin.system_prompt_section(store.PLUGIN_ID, _prompt, max_chars=2000)
