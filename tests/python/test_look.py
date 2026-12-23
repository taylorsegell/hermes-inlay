"""A theme, color or style from the agent is refused. The examples are shared with tests/look-fields.test.ts."""

import json
import unittest

from test_plugin import METRICS, ROOT, check, draw, saved

FIXTURES = json.loads((ROOT / "fixtures" / "look" / "boards.json").read_text("utf-8"))


class LookFields(unittest.TestCase):
    def test_shared_examples(self):
        for example in FIXTURES:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])

    def test_names_the_field_and_says_it_does_not_belong(self):
        self.assertEqual(check({"theme": "mono", "blocks": [METRICS]}), [{"block": 0, "field": "theme", "message": "is not a field of a board"}])
        self.assertEqual(
            check({"blocks": [{**METRICS, "color": "red"}]}),
            [{"block": 1, "field": "color", "message": "is not a field of this block"}],
        )

    def test_the_tool_refuses_the_board_and_saves_nothing(self):
        before = saved()
        for field, value in (("theme", "mono"), ("color", "#ff0000"), ("style", {"background": "black"})):
            with self.subTest(field):
                answer = draw(METRICS, **{field: value})
                self.assertIn("Nothing was saved", answer["error"])
                self.assertEqual(answer["problems"], [{"block": 0, "field": field, "message": "is not a field of a board"}])
        self.assertEqual(saved(), before)

    def test_the_tool_still_takes_an_empty_title(self):
        self.assertIn("tag", draw(METRICS, title=None))


if __name__ == "__main__":
    unittest.main()
