#!/usr/bin/env python3
"""Spike helper for issue #1, not part of the plugin: what Hermes stores for a board on each route to a phone.

Run it with Hermes's own Python against a Hermes checkout, in a throwaway Hermes home:

    HERMES_SOURCE=/path/to/hermes-agent sh tests/spikes/trace-mobile-routes.sh

It starts no gateway, calls no model and opens no network connection. It calls the functions Hermes itself
uses to pick a chat's surface, to stamp a turn with its client and to rewrite a reply before it is saved,
with this plugin's own hook and a made-up board, once as 0.1.0 handled a reply and once with the
candidate that gives a phone turn the board's text. It shows what the gateway side does. It says nothing about
what the iOS app draws: that needs a real iPhone (docs/spikes/ios-app/manual-test.md).
"""

import importlib.util
import json
import logging
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]

# Made-up data only.
BOARD = {
    "title": "Coffee carts, week 12",
    "blocks": [
        {"type": "metrics", "metrics": [
            {"label": "Cups sold", "value": 1840},
            {"label": "Revenue", "value": 7360, "format": "currency", "currency": "USD"}]},
        {"type": "table",
         "columns": [{"key": "cart", "label": "Cart", "type": "text"}, {"key": "cups", "label": "Cups", "type": "number"}],
         "rows": [{"cart": "Harbor", "cups": 720}, {"cart": "Station", "cups": 640}, {"cart": "Park", "cups": 480}]},
        {"type": "chart", "kind": "bar", "labels": ["Harbor", "Station", "Park"],
         "series": [{"name": "Cups", "values": [720, 640, 480]}]},
        {"type": "actions", "title": "Which cart gets the new grinder?",
         "buttons": [{"label": "Harbor", "message": "Give the new grinder to Harbor."},
                     {"label": "Station", "message": "Give the new grinder to Station."}]},
    ],
}
# What the iPhone app is reported to announce (sagarmainkar/hermes-genui#141). Not seen first hand.
PHONE = {"name": "hermes-mobile-ios", "kind": "mobile"}
DESKTOP = {"name": "hermes-desktop", "kind": "desktop"}


def load_plugin():
    spec = importlib.util.spec_from_file_location("inlay_plugin", ROOT / "__init__.py", submodule_search_locations=[str(ROOT)])
    module = importlib.util.module_from_spec(spec)
    sys.modules["inlay_plugin"] = module
    spec.loader.exec_module(module)
    return module


def hermes_version(source: Path) -> str:
    try:
        return subprocess.run(["git", "-C", str(source), "describe", "--tags", "--always", "--match", "v*"], capture_output=True, text=True, timeout=20).stdout.strip()
    except OSError:
        return "unknown"


def main() -> int:
    load_plugin()
    from hermes_cli.plugins_state import PluginState
    from inlay_plugin.board import store

    # The SDK version now requires a data directory for each call. The shell wrapper
    # sets a throwaway Hermes home, so this historical comparison writes no live data.
    with store.data_in(PluginState(store.PLUGIN_ID).data_dir):
        return trace()


def trace() -> int:
    from inlay_plugin.board import text as board_text_module
    from inlay_plugin.board.tool import draw_blocks, prompt_section

    import agent.turn_finalizer as finalizer
    from gateway.session_client import CLIENT_KINDS
    from gateway.session_policy import CREATE_SOURCE_ALIASES, SURFACES
    from gateway.session_surface import admit_surface, surface_turn_scope
    from hermes_cli.plugin_session import turn_client

    import hermes_cli
    out = {"hermes": hermes_version(Path(hermes_cli.__file__).resolve().parents[1])}

    # 1. Which surface a chat gets. `webui` is the label Hermes says shipped mobile clients send.
    def surface_for(label: str) -> str:
        return SURFACES[CREATE_SOURCE_ALIASES.get(label, label)]

    out["surface"] = {label: surface_for(label) for label in ("gui", "desktop", "webui")}
    out["known_client_kinds"] = sorted(CLIENT_KINDS)
    out["prompt_tells_agent_to_draw"] = prompt_section({"platform": surface_for("webui")}).startswith("This chat draws boards")

    # 2. The board is saved once, and the reply holds only its tag.
    drawn = json.loads(draw_blocks(dict(BOARD)))
    if "tag" not in drawn:
        print(json.dumps(drawn, indent=2), file=sys.stderr)
        return 1
    tag = drawn["tag"]
    reply = f"Here is week 12.\n\n{tag}"

    # 3. Hermes rewrites a reply once, before it is saved. This is its own function, with this plugin's hook.
    def saved(platform: str, client: dict | None, hook) -> dict:
        agent = SimpleNamespace(session_id="trace", model="none", platform=platform, _llm_output_transform=None, _hold_stream=False)
        seen = {}

        def run_hooks(name, logger, **payload):
            seen["turn_client"] = turn_client()
            return [hook(**payload)] if name == "transform_llm_output" else []

        with surface_turn_scope(admit_surface({"client": client}).get("surface_v1", {}) if client else None), \
                mock.patch.object(finalizer, "_invoke_hook_safely", run_hooks):
            final, transformed, _ = finalizer.apply_llm_output_transform(
                agent, reply, turn_id="t1", platform=platform, logger=logging.getLogger("trace"))
        return {"platform": platform, "turn_client": seen["turn_client"], "rewritten": transformed, "saved_reply": final}

    from hermes_cli.plugins_context import PluginContext

    # 0.1.0 read the surface alone. The candidate also asks Hermes which client sent the turn, through
    # ctx.turn_client, which reads only the running turn and so needs no plugin manager behind it here.
    released = board_text_module.text_only
    candidate = board_text_module.text_hook(lambda: PluginContext.turn_client(None))
    routes = {
        "desktop_turn_0.1.0": saved("desktop", DESKTOP, released),
        "phone_turn_0.1.0": saved(surface_for("webui"), PHONE, released),
        "desktop_turn_candidate": saved("desktop", DESKTOP, candidate),
        "phone_turn_candidate": saved(surface_for("webui"), PHONE, candidate),
        "unlabelled_turn_candidate": saved("desktop", None, candidate),
        "telegram_turn_candidate": saved("telegram", None, candidate),
    }
    out["routes"] = routes

    # 4. What a client with no renderer has to work with in each saved reply.
    def survives(reply_text: str) -> dict:
        return {
            "raw_tag": "::hermes-inlay" in reply_text,
            "metric_value": "1,840" in reply_text or "1840" in reply_text,
            "table_rows": all(name in reply_text for name in ("Harbor", "Station", "Park")),
            "chart_values": all(value in reply_text for value in ("720", "640", "480")),
            "chart_drawing": False,  # a saved reply never holds a picture
            "question_and_choices": "Which cart gets the new grinder?" in reply_text,
            "message_a_tap_would_send": "Give the new grinder to Harbor." in reply_text,
        }

    out["survives"] = {name: survives(route["saved_reply"]) for name, route in routes.items()}
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
