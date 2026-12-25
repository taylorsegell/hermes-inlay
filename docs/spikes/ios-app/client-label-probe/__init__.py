"""Test only, for the manual iPhone check in issue #1. Logs which client sent each turn and what surface it ran on.

It logs the label the client chose for itself and nothing else: no message text, no session id. It never
changes a reply. Remove it when the check is done.
"""

import logging

LOG = logging.getLogger("inlay_client_label_probe")


def note_client(platform: str = "", **_) -> None:
    try:
        from hermes_cli.plugin_session import turn_client

        client = turn_client()
    except Exception as error:  # an older Hermes, or a context with no turn
        client = f"unavailable ({type(error).__name__})"
    LOG.warning("inlay-client-label-probe platform=%r client=%r", platform, client)
    return None  # None leaves the reply as it is


def register(ctx) -> None:
    ctx.register_hook("transform_llm_output", note_client)
