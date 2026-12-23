"""The blocks a reader answers: the shared boards, the limits the agent is told, the text version and saved answers."""

import importlib.util
import json
import unittest

from test_plugin import METRICS, ROOT, check, draw, store, text
from inlay_plugin.board.tool import DESCRIPTION, prompt_section  # noqa: E402

FIXTURES = json.loads((ROOT / "fixtures" / "interactive" / "boards.json").read_text("utf-8"))
ACTIONS = {"type": "actions", "prompt": "Send the report?", "buttons": [
    {"label": "Approve", "message": "Approve the report."}, {"label": "Reject", "message": "Reject the report."}]}
CHOICE = {"type": "choice", "question": "Which regions?", "options": ["North", "South", "West"], "multiple": True}
FORM = {"type": "form", "title": "Report settings", "fields": [
    {"label": "Region", "type": "select", "options": ["West", "East"], "required": True},
    {"label": "Budget", "type": "number"},
    {"label": "Include last year", "type": "checkbox", "required": True}]}


def reply(*blocks, platform="telegram"):
    board_id = store.save({"blocks": list(blocks)})
    return text.text_only(response_text=f'::hermes-inlay{{id="{board_id}"}}', platform=platform, session_id="s")


def client():
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    spec = importlib.util.spec_from_file_location("inlay_api", ROOT / "dashboard" / "plugin_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    app = FastAPI()
    app.include_router(api.router)
    return TestClient(app)


class Shared(unittest.TestCase):
    def test_shared_examples(self):
        """The TypeScript check reads the same file in tests/interactive-fixtures.test.ts."""
        self.assertGreater(len(FIXTURES), 25)
        for example in FIXTURES:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])


class Limits(unittest.TestCase):
    def problems(self, block):
        return draw(block)["problems"]

    def test_five_buttons_are_refused_with_the_limit(self):
        buttons = [{"label": f"Go {i}", "message": f"Go {i}."} for i in range(5)]
        self.assertEqual(self.problems({"type": "actions", "buttons": buttons}), [
            {"block": 1, "field": "buttons", "message": "has 5 items, the limit is 4"}])

    def test_choice_limits_of_two_and_eight(self):
        self.assertEqual(self.problems({**CHOICE, "options": ["Only"]})[0]["message"], "needs at least 2 items")
        self.assertEqual(self.problems({**CHOICE, "options": [str(i) for i in range(9)]})[0]["message"], "has 9 items, the limit is 8")

    def test_a_password_field_is_refused_with_the_four_types(self):
        self.assertEqual(self.problems({**FORM, "fields": [{"label": "Password", "type": "password"}]}), [
            {"block": 1, "field": "fields[0].type", "message": "must be one of: text, number, select, checkbox"}])

    def test_nothing_is_saved_for_a_refused_block(self):
        before = len(list(store.folder().glob("*.json"))) if store.folder().exists() else 0
        self.assertIn("error", draw({**FORM, "fields": [{"label": "Upload", "type": "file"}]}))
        self.assertEqual(len(list(store.folder().glob("*.json"))) if store.folder().exists() else 0, before)

    def test_a_good_board_is_saved_with_its_kinds_in_the_tag(self):
        self.assertIn('blocks="actions,choice,form"', draw(ACTIONS, CHOICE, FORM)["tag"])


class AsText(unittest.TestCase):
    def test_actions(self):
        self.assertEqual(reply(ACTIONS), "Send the report?\n1. Approve\n2. Reject\nReply with the number or the name of your choice.")

    def test_choice_single_and_multiple(self):
        self.assertEqual(reply(CHOICE), "Which regions?\n1. North\n2. South\n3. West\nReply with the numbers or the names of your choices.")
        self.assertTrue(reply({**CHOICE, "multiple": False}).endswith("Reply with the number or the name of your choice."))

    def test_form(self):
        self.assertEqual(reply(FORM), (
            "Report settings\n1. Region (one of: West, East)\n2. Budget (a number, optional)\n3. Include last year (yes or no)\n"
            "Reply with a value for each field."))

    def test_no_raw_tag_and_no_button_message(self):
        for block in (ACTIONS, CHOICE, FORM):
            shown = reply(METRICS, block)
            self.assertNotIn("::hermes-inlay", shown)
            self.assertNotIn("Approve the report.", shown)

    def test_line_breaks_in_labels_stay_on_one_line(self):
        shown = reply({**CHOICE, "question": "Which\nregions?", "options": ["North\n9. Fake", "South"]})
        self.assertEqual(shown.split("\n")[:3], ["Which regions?", "1. North 9. Fake", "2. South"])

    def test_desktop_is_left_alone(self):
        self.assertIsNone(reply(FORM, platform="desktop"))


class Answers(unittest.TestCase):
    def setUp(self):
        self.client = client()
        self.board = {"blocks": [METRICS, CHOICE, {"type": "tabs", "tabs": [
            {"label": "Ask", "blocks": [FORM]}, {"label": "Why", "blocks": [ACTIONS]}]}]}
        self.id = store.save(self.board)
        self.file = (store.folder() / f"{self.id}.json").read_bytes()

    def post(self, path, text="Which regions?\nAnswer: North", value=None, board=None):
        return self.client.post(f"/boards/{board or self.id}/answers", json={"path": path, "text": text, "value": value})

    def test_a_saved_answer_comes_back_with_the_board(self):
        self.assertEqual(self.client.get(f"/boards/{self.id}").json(), self.board)
        saved = self.post("blocks[1]", value={"options": [0]})
        self.assertEqual(saved.status_code, 200)
        self.assertRegex(saved.json()["token"], r"^[0-9a-f]{24}$")
        self.assertEqual(self.client.get(f"/boards/{self.id}").json(), {
            **self.board, "answers": {"blocks[1]": {"text": "Which regions?\nAnswer: North", "value": {"options": [0]}}}})
        # The board's own file is never rewritten, so an older plugin still reads it.
        self.assertEqual((store.folder() / f"{self.id}.json").read_bytes(), self.file)
        self.assertEqual(store.load(self.id), self.board)

    def test_a_second_write_is_refused(self):
        self.assertEqual(self.post("blocks[1]").status_code, 200)
        again = self.post("blocks[1]", text="Which regions?\nAnswer: South")
        self.assertEqual((again.status_code, again.json()["detail"]), (409, "already answered"))
        self.assertEqual(store.answers(self.id)["blocks[1]"]["text"], "Which regions?\nAnswer: North")

    def test_a_block_inside_a_container(self):
        self.assertEqual(self.post("blocks[2].tabs[0].blocks[0]", text="Report settings\nRegion: West").status_code, 200)
        self.assertEqual(self.post("blocks[2].tabs[1].blocks[0]", text="Approve the report.", value={"button": 0}).status_code, 200)
        self.assertEqual(sorted(store.answers(self.id)), ["blocks[2].tabs[0].blocks[0]", "blocks[2].tabs[1].blocks[0]"])

    def test_a_malformed_path(self):
        for path in ("", "blocks", "blocks[1", "../blocks[1]", "blocks[1]/../../x", "blocks[-1]", "Blocks[1]", "blocks[1].__class__",
                     "blocks[1]" + ".a[0]" * 13, None, 1, ["blocks[1]"]):
            with self.subTest(path):
                self.assertEqual(self.post(path).status_code, 400)

    def test_a_path_that_points_at_nothing_to_answer(self):
        for path in ("blocks[0]", "blocks[9]", "blocks[2]", "blocks[2].tabs[5].blocks[0]", "blocks[1].options[0]", "blocks[2].tabs[0]"):
            with self.subTest(path):
                self.assertEqual(self.post(path).status_code, 400)
        self.assertEqual(store.answers(self.id), {})

    def test_a_malformed_answer(self):
        for text_value in ("", "   ", "x" * 4001, None, 3):
            with self.subTest(text_value):
                self.assertEqual(self.post("blocks[1]", text=text_value).status_code, 400)
        self.assertEqual(self.post("blocks[1]", value={"big": "x" * 20000}).status_code, 400)
        self.assertEqual(self.client.post(f"/boards/{self.id}/answers", json=["blocks[1]"]).status_code, 422)
        self.assertEqual(store.answers(self.id), {})

    def test_an_answer_on_a_missing_board(self):
        before = sorted(store.folder().glob("*.answer.json"))
        for board in ("a" * 24, "nope"):
            with self.subTest(board):
                self.assertEqual(self.post("blocks[1]", board=board).status_code, 404)
        self.assertEqual(sorted(store.folder().glob("*.answer.json")), before)

    def test_undo_needs_the_token_and_frees_the_block(self):
        token = self.post("blocks[1]").json()["token"]
        undo = lambda **body: self.client.post(f"/boards/{self.id}/answers/undo", json=body).json()["undone"]  # noqa: E731
        self.assertFalse(undo(path="blocks[1]", token="0" * 24))
        self.assertFalse(undo(path="blocks[1]"))
        self.assertFalse(undo(path="../x", token=token))
        self.assertIn("blocks[1]", store.answers(self.id))
        self.assertTrue(undo(path="blocks[1]", token=token))
        self.assertEqual(store.answers(self.id), {})
        self.assertFalse(undo(path="blocks[1]", token=token))
        self.assertEqual(self.post("blocks[1]").status_code, 200)

    def test_no_temporary_file_is_left(self):
        self.post("blocks[1]")
        self.post("blocks[1]")
        self.assertEqual(list(store.folder().glob("*.tmp")), [])

    def test_an_unreadable_answer_file_is_skipped(self):
        self.post("blocks[1]")
        (store.folder() / f"{self.id}.0000000000000000.answer.json").write_text("{not json", "utf-8")
        self.assertEqual(list(store.answers(self.id)), ["blocks[1]"])
        self.assertEqual(store.answers("nope"), {})

    def test_the_text_version_ignores_answers(self):
        self.post("blocks[1]")
        shown = text.text_only(response_text=f'::hermes-inlay{{id="{self.id}"}}', platform="telegram", session_id="s")
        self.assertIn("Which regions?", shown)
        self.assertNotIn("(A board could not be shown here.)", shown)


class Guidance(unittest.TestCase):
    def test_the_prompt_says_when_to_ask_in_a_block(self):
        section = prompt_section({"platform": "desktop"})
        self.assertLessEqual(len(section), 2000)
        for kind in ("actions", "choice", "form"):
            self.assertIn(f"- {kind}:", section)
        self.assertIn("Ask in a block only when", section)
        self.assertIn("ask in text", section)
        self.assertIn("arrives as their next message", section)

    def test_a_chat_that_cannot_draw_is_not_told_about_them(self):
        self.assertNotIn("actions", prompt_section({"platform": "telegram"}))

    def test_the_tool_description_names_them(self):
        self.assertIn("buttons, choices or a short form", DESCRIPTION)
