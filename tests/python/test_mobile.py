"""A turn sent from the Hermes phone app gets the board's text. Every other turn is handled as before."""

import functools
import unittest
from unittest import mock

from test_plugin import CHART, METRICS, TABLE, plugin, store, text
from hermes_sdk.services import ClientInfo
from hermes_sdk.testing import FakeServices, TestHost

from inlay_plugin.board.tool import draw_blocks, prompt_section

PHONE = {"name": "hermes-mobile-ios", "version": "1.0.0", "kind": "mobile"}
DESKTOP = {"name": "hermes-desktop", "version": "2.1.0", "kind": "desktop"}
ASK = {"type": "actions", "title": "Which cart?", "buttons": [{"label": "Harbor", "message": "Give it to Harbor."}]}
BOARD_TEXT = "Revenue: $48,250 (up, 12% vs last week)"


def reply_with(board_id: str) -> str:
    return f'Before\n\n::hermes-inlay{{id="{board_id}" blocks="metrics"}}\n\nAfter'


class Turns:
    """Stands in for ctx.turn_client: answers with the label of whichever client sends the turn."""

    def __init__(self, client=None):
        self.client = client
        self.asked = 0

    def __call__(self):
        self.asked += 1
        return self.client


class PhoneTurn(unittest.TestCase):
    def setUp(self):
        self.id = store.save({"blocks": [METRICS]})
        self.reply = reply_with(self.id)

    def saved(self, client, platform="desktop"):
        """What Hermes saves: the hook's text, or the reply as it was when the hook returns None."""
        return text.text_hook(Turns(client))(response_text=self.reply, platform=platform, session_id="s", model="m", turn_id="t") or self.reply

    def test_a_phone_turn_gets_the_text(self):
        self.assertEqual(self.saved(PHONE), f"Before\n\n{BOARD_TEXT}\n\nAfter")

    def test_a_desktop_turn_keeps_the_tag(self):
        self.assertEqual(self.saved(DESKTOP), self.reply)

    def test_turns_alternate_in_one_chat(self):
        turns = Turns()
        hook = text.text_hook(turns)
        saved = []
        for client in (DESKTOP, PHONE, DESKTOP, PHONE, None):
            turns.client = client
            saved.append(hook(response_text=self.reply, platform="desktop", session_id="same", turn_id=str(len(saved))) or self.reply)
        drawn, written = self.reply, f"Before\n\n{BOARD_TEXT}\n\nAfter"
        self.assertEqual(saved, [drawn, written, drawn, written, drawn])

    def test_a_reply_saved_as_text_stays_text(self):
        # The limit of this change: Hermes saves a reply once, so the phone turn's text is what Hermes
        # Desktop shows for that reply too, and a desktop turn's tag is what the phone shows.
        phone_saved, desktop_saved = self.saved(PHONE), self.saved(DESKTOP)
        self.assertNotIn("::hermes-inlay", phone_saved)
        self.assertIsNone(text.text_hook(Turns(DESKTOP))(response_text=phone_saved, platform="desktop"))
        self.assertIn("::hermes-inlay", desktop_saved)

    def test_the_board_is_still_saved(self):
        board_id = json_tag(draw_blocks({"blocks": [METRICS, ASK]}))
        self.reply = reply_with(board_id)
        self.assertNotIn("::hermes-inlay", self.saved(PHONE))
        self.assertEqual(store.load(board_id)["blocks"][0], METRICS)
        # Hermes Desktop can still answer that board.
        self.assertTrue(store.save_answer(board_id, "blocks[1]", "Give it to Harbor.", "Harbor"))

    def test_other_surfaces_do_not_ask_and_are_unchanged(self):
        for platform in ("telegram", "cli", "tui", "api_server", ""):
            turns = Turns(DESKTOP)
            saved = text.text_hook(turns)(response_text=self.reply, platform=platform)
            self.assertEqual(saved, f"Before\n\n{BOARD_TEXT}\n\nAfter", platform)
            self.assertEqual(turns.asked, 0, platform)

    def test_hermes_is_asked_only_for_a_reply_with_a_board(self):
        turns = Turns(PHONE)
        hook = text.text_hook(turns)
        self.assertIsNone(hook(response_text="No board here.", platform="desktop"))
        self.assertIsNone(hook(response_text='::blocks{id="a1b2c3"}', platform="desktop"))
        self.assertIsNone(hook(response_text=None, platform="desktop"))
        self.assertEqual(turns.asked, 0)


class NoLabel(unittest.TestCase):
    """Anything short of a label whose kind is exactly "mobile" behaves as it did before."""

    def setUp(self):
        self.reply = reply_with(store.save({"blocks": [METRICS]}))

    def test_missing_or_odd_labels_keep_the_tag(self):
        odd = [None, {}, {"name": "hermes-mobile-ios"}, {"kind": None}, {"kind": "webapp"}, {"kind": "tui"}, {"kind": "tablet"},
               {"kind": "Mobile"}, {"kind": " mobile"}, {"kind": ["mobile"]}, {"kind": {"mobile": True}}, {"kind": 1},
               "mobile", ["mobile"], 7, True, mock.Mock(kind="mobile")]
        for client in odd:
            self.assertIsNone(text.text_hook(Turns(client))(response_text=self.reply, platform="desktop"), repr(client))

    def test_an_older_hermes_without_the_function(self):
        for missing in (None, "not callable", 0):
            self.assertIsNone(text.text_hook(missing)(response_text=self.reply, platform="desktop"))
            self.assertIn(BOARD_TEXT, text.text_hook(missing)(response_text=self.reply, platform="telegram"))

    def test_a_failing_lookup_keeps_the_tag(self):
        def fails():
            raise RuntimeError("PluginHostUnsupported")

        with self.assertLogs("inlay_plugin.board.text", "WARNING"):
            self.assertIsNone(text.text_hook(fails)(response_text=self.reply, platform="desktop"))

    def test_a_label_hermes_passes_to_the_hook_is_not_trusted(self):
        # Only ctx.turn_client is read. A `client` among the hook's own arguments is ignored.
        hook = text.text_hook(Turns(DESKTOP))
        self.assertIsNone(hook(response_text=self.reply, platform="desktop", client=PHONE))


class SDKIntegration(unittest.TestCase):
    """Exercise the registered SDK output hook, with the SDK's typed client label and scoped data folder."""

    def test_phone_and_desktop_turns_in_same_host(self):
        import json
        with TestHost(plugin.plugin, services=FakeServices()) as host:
            answer = json.loads(host.call_tool("draw_blocks", {"blocks": [METRICS, ASK]}))
            reply = reply_with(answer["tag"].split('"')[1])
            event = {"response_text": reply, "platform": "desktop", "session_id": "s", "model": "m", "turn_id": None}
            for label in (DESKTOP, PHONE, None, PHONE, DESKTOP):
                host.services.session.turn_client = ClientInfo(**label) if label else None
                (rendered,) = host.fire_hook("transform_llm_output", event)
                if label == PHONE:
                    self.assertIn(BOARD_TEXT, rendered)
                    self.assertIn("Harbor", rendered)
                    self.assertNotIn("::hermes-inlay", rendered)
                    self.assertNotIn("Give it to Harbor.", rendered)
                else:
                    self.assertIsNone(rendered)

    def test_lookup_failure_keeps_desktop_reply(self):
        with TestHost(plugin.plugin, services=FakeServices()) as host:
            event = {"response_text": reply_with("a" * 24), "platform": "desktop", "session_id": "s", "model": "m", "turn_id": None}
            from hermes_sdk.services import SessionService
            with mock.patch.object(SessionService, "turn_client", new_callable=mock.PropertyMock, side_effect=RuntimeError("missing session")):
                with self.assertLogs("inlay_plugin.board.text", "WARNING"):
                    self.assertEqual(host.fire_hook("transform_llm_output", event), [None])


class SafeText(unittest.TestCase):
    """What the phone is sent is plain lines of text made from a checked board."""

    def phone(self, board):
        board_id = store.save(board)
        return text.text_hook(Turns(PHONE))(response_text=f'::hermes-inlay{{id="{board_id}"}}', platform="desktop")

    def test_every_block_reads_as_text(self):
        shown = self.phone({"title": "Week", "blocks": [METRICS, TABLE, CHART, ASK]})
        for part in ("Week", BOARD_TEXT, "Northwind: Growth 12.5%", "Jan: Cost 1,200", "Which cart?", "Harbor"):
            self.assertIn(part, shown)
        self.assertNotIn("::hermes-inlay", shown)
        # The message a button would send is never written out, so the reader's answer is their own words.
        self.assertNotIn("Give it to Harbor.", shown)

    def test_a_value_cannot_add_lines_or_control_characters(self):
        sneaky = ["Total\n\n## Heading", "A\x00B\x1b[31mC\u202eD\tE", '::hermes-inlay{id="' + "a" * 24 + '"}']
        shown = self.phone({"blocks": [{"type": "metrics", "metrics": [{"label": label, "value": 1} for label in sneaky]}]})
        self.assertEqual(shown.split("\n"), ["Total ## Heading: 1", "A B [31mC D E: 1", '::hermes-inlay{id="' + "a" * 24 + '"}: 1'])
        self.assertTrue(all(c.isprintable() or c == "\n" for c in shown))
        # A tag inside a value is text. It is not looked up as a second board.
        self.assertNotIn(text.MISSING, shown)

    def test_a_missing_or_damaged_board_says_so(self):
        hook = text.text_hook(Turns(PHONE))
        self.assertEqual(hook(response_text=f'::hermes-inlay{{id="{"a" * 24}"}}', platform="desktop"), text.MISSING)
        self.assertEqual(hook(response_text='::hermes-inlay{id="../../etc/passwd"}', platform="desktop"), text.MISSING)

    def test_long_boards_are_cut(self):
        rows = [{"a": f"Account {i} " + "x" * 80, "g": i} for i in range(100)]
        shown = self.phone({"blocks": [{**TABLE, "rows": rows}]})
        self.assertLessEqual(len(shown), text.LIMIT)
        self.assertTrue(shown.endswith(text.MORE))


class Unchanged(unittest.TestCase):
    def test_what_the_agent_is_told_does_not_depend_on_the_client(self):
        # The prompt section is part of the system prompt, which is written once for a chat, so a phone
        # turn must not change it. The label is read only when the reply is saved.
        self.assertEqual(prompt_section({"platform": "desktop", "client": PHONE}), prompt_section({"platform": "desktop"}))


@unittest.skipUnless(hasattr(text, "text_hook"), "needs the hook")
class RealHermes(unittest.TestCase):
    """Against the Hermes this test runs on: its own ctx method, and the label it stamps on a turn."""

    def setUp(self):
        try:
            from gateway.session_surface import admit_surface, surface_turn_scope
            from hermes_cli.plugins_context import PluginContext
        except ImportError as error:  # a Hermes laid out differently
            self.skipTest(f"this Hermes has no such module: {error}")
        if not hasattr(PluginContext, "turn_client"):
            self.skipTest("this Hermes has no ctx.turn_client")
        self.scope, self.admit = surface_turn_scope, admit_surface
        # ctx.turn_client reads only the running turn, so it is called here with no plugin manager behind it.
        self.hook = text.text_hook(functools.partial(PluginContext.turn_client, None))
        self.reply = reply_with(store.save({"blocks": [METRICS]}))

    def saved(self, client):
        stamped = self.admit({"client": client}).get("surface_v1") if client else None
        with self.scope(stamped):
            return self.hook(response_text=self.reply, platform="desktop") or self.reply

    def test_hermes_stamps_a_label_the_hook_can_read(self):
        written = f"Before\n\n{BOARD_TEXT}\n\nAfter"
        self.assertEqual([self.saved(c) for c in (DESKTOP, PHONE, None, PHONE, DESKTOP)],
                         [self.reply, written, self.reply, written, self.reply])

    def test_outside_a_turn_nothing_changes(self):
        self.assertIsNone(self.hook(response_text=self.reply, platform="desktop"))


def json_tag(result: str) -> str:
    import json
    import re

    return re.search(r'id="([0-9a-f]{24})"', json.loads(result)["tag"]).group(1)


if __name__ == "__main__":
    unittest.main()
