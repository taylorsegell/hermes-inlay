"""The reader's look settings never reach the text version of a board.

The settings are kept by the desktop app on the reader's device. The Python half writes the text
version and has no way to read them, so a board shown in Telegram reads the same whatever was chosen.
"""

import unittest

from test_plugin import CHART, METRICS, ROOT, TABLE, draw, saved, store, text

DECIMALS = {"type": "metrics", "metrics": [
    {"label": "Orders", "value": 1234.5},
    {"label": "Revenue", "value": 48250.75, "format": "currency", "currency": "USD"},
    {"label": "Change", "value": -1203.25, "format": "percent"}]}


class TextVersion(unittest.TestCase):
    def reply(self, board):
        tag = f'::hermes-inlay{{id="{store.save(board)}"}}'
        return text.text_only(response_text=tag, platform="telegram", session_id="s")

    def test_numbers_keep_one_fixed_format(self):
        self.assertEqual(self.reply({"blocks": [DECIMALS]}), "Orders: 1,234.5\nRevenue: $48,250.75\nChange: -1,203.25%")

    def test_all_three_blocks_read_as_they_did_before_settings_existed(self):
        self.assertEqual(self.reply({"title": "Week", "blocks": [METRICS, TABLE, CHART]}), (
            "Week\n\nRevenue: $48,250 (up, 12% vs last week)\n\nNorthwind: Growth 12.5%\nContoso: Growth –\n\n"
            "Jan: Cost 1,200\nFeb: Cost missing"))

    def test_a_board_cannot_carry_a_setting(self):
        before = saved()
        for field, value in (("numbers", "dot-comma"), ("spacing", "compact"), ("accent", "#3b6fd4"), ("theme", "mono-bold")):
            with self.subTest(field):
                answer = draw(DECIMALS, **{field: value})
                self.assertEqual(answer["problems"], [{"block": 0, "field": field, "message": "is not a field of a board"}])
        self.assertEqual(saved(), before)

    def test_the_python_half_never_reads_the_desktop_choices(self):
        for path in [ROOT / "__init__.py", *sorted((ROOT / "board").rglob("*.py")), *sorted((ROOT / "dashboard").rglob("*.py"))]:
            source = path.read_text("utf-8")
            for word in ("number_style", "NumberStyle", "data-inlay", "spacing", "accent"):
                self.assertNotIn(word, source, f"{path.name} mentions {word}")


if __name__ == "__main__":
    unittest.main()
