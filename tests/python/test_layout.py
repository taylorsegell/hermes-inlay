"""The text and layout blocks: the shared boards, the messages the agent gets, and the text version."""

import json
import unittest

from unittest import mock

from test_plugin import ROOT, check, draw, plugin, saved, store, text
from inlay_plugin.board import tool  # noqa: E402

FIXTURES = json.loads((ROOT / "fixtures" / "layout" / "boards.json").read_text("utf-8"))
NESTED = json.loads((ROOT / "fixtures" / "layout" / "nested.json").read_text("utf-8"))
MARKUP = '<script>alert(1)</script> <b>bold</b> **stars** [link](https://example.com)'


def reply(*blocks, platform="telegram", **extra):
    board_id = store.save({"blocks": list(blocks), **extra})
    return text.text_only(response_text=f'::hermes-inlay{{id="{board_id}"}}', platform=platform, session_id="s")


def prose(value, **extra):
    return {"type": "text", "text": value, **extra}


def callout(tone, message="Check the figures.", **extra):
    return {"type": "callout", "tone": tone, "message": message, **extra}


def one(label, value=1, **extra):
    return {"type": "metrics", "metrics": [{"label": label, "value": value}], **extra}


def section(title, *children, **extra):
    return {"type": "section", "title": title, **extra, "children": list(children)}


def columns(*each, **extra):
    """Each argument is one column: a block or a list of blocks."""
    return {"type": "columns", **extra, "columns": [{"blocks": blocks if isinstance(blocks, list) else [blocks]} for blocks in each]}


def tabs(*each, **extra):
    """Each argument is one tab: its label, then its blocks."""
    return {"type": "tabs", **extra, "tabs": [{"label": label, "blocks": list(blocks)} for label, *blocks in each]}


class Shared(unittest.TestCase):
    def test_shared_examples(self):
        """The TypeScript check reads the same file in tests/layout-fixtures.test.ts."""
        self.assertGreater(len(FIXTURES), 60)
        for example in FIXTURES:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])

    def test_shared_nested_examples(self):
        """Each of the five blocks inside each container, good and bad. The TypeScript check reads the same file."""
        self.assertGreater(len(NESTED), 40)
        for example in NESTED:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])

    def test_a_good_nested_board_is_saved_and_a_bad_one_is_not(self):
        for example in NESTED:
            with self.subTest(example["name"]):
                before = len(saved())
                answer = draw(*example["board"]["blocks"])
                self.assertEqual("tag" in answer, not example["problems"])
                self.assertEqual(len(saved()), before + (0 if example["problems"] else 1))


class TextBlock(unittest.TestCase):
    def test_title_and_two_paragraphs(self):
        self.assertEqual(reply(prose("First paragraph.\n\nSecond paragraph.", title="Summary")),
                         "Summary\nFirst paragraph.\n\nSecond paragraph.")

    def test_line_breaks_are_kept(self):
        self.assertEqual(reply(prose("Two things to watch:\nsupport tickets\r\nthe launch\n\n\n \nNext")),
                         "Two things to watch:\nsupport tickets\nthe launch\n\nNext")

    def test_markup_is_shown_as_written(self):
        self.assertEqual(reply(prose(MARKUP)), MARKUP)

    def test_the_limit(self):
        self.assertEqual(check({"blocks": [prose("a" * 2000)]}), [])
        self.assertEqual(check({"blocks": [prose("😀" * 2000)]}), [])
        self.assertEqual(check({"blocks": [prose("a" * 2001)]}), [
            {"block": 1, "field": "text", "message": "has 2001 characters, the limit is 2000. Put long prose in the reply itself."}])

    def test_the_tool_refuses_2500_characters_and_states_the_limit(self):
        before = saved()
        answer = draw(prose("word " * 500))
        self.assertEqual([p["field"] for p in answer["problems"]], ["text"])
        message = answer["problems"][0]["message"]
        for part in ("2500 characters", "the limit is 2000", "in the reply itself"):
            self.assertIn(part, message)
        self.assertEqual(saved(), before)

    def test_blank_and_wrong_kind(self):
        self.assertEqual(check({"blocks": [prose(" \n ")]}), [{"block": 1, "field": "text", "message": "must not be blank"}])
        self.assertEqual(check({"blocks": [prose(["a"])]})[0]["field"], "text")
        self.assertEqual(check({"blocks": [{"type": "text"}]}), [{"block": 1, "field": "text", "message": "is missing"}])


class Callout(unittest.TestCase):
    def test_each_tone_starts_with_its_label(self):
        for tone, label in (("info", "Note"), ("good", "Good news"), ("warning", "Warning"), ("bad", "Problem")):
            with self.subTest(tone):
                self.assertEqual(reply(callout(tone)), f"{label}: Check the figures.")

    def test_warning_in_telegram_reads_tone_then_title_then_message(self):
        block = callout("warning", "Their contract ends on 15 January.", title="Renewal at risk")
        self.assertEqual(reply(block), "Warning: Renewal at risk\nTheir contract ends on 15 January.")
        # The title is written once, after the tone, and not again as a heading.
        self.assertEqual(reply(block).count("Renewal at risk"), 1)

    def test_unknown_tone_lists_the_four(self):
        before = saved()
        listed = {"block": 1, "field": "tone", "message": "must be one of: info, good, warning, bad"}
        for tone in ("danger", "Warning", ""):
            with self.subTest(tone):
                self.assertEqual(draw(callout(tone))["problems"], [listed])
        # A tone that is not text is also told so, and still gets the list.
        for tone in (7, None):
            with self.subTest(tone):
                self.assertEqual(draw(callout(tone))["problems"], [{**listed, "message": "must be a string"}, listed])
        self.assertEqual(draw({"type": "callout", "message": "M"})["problems"], [{"block": 1, "field": "tone", "message": "is missing"}])
        self.assertEqual(saved(), before)

    def test_markup_in_the_message_is_shown_as_written(self):
        self.assertEqual(reply(callout("info", MARKUP, title="<i>Title</i>")), f"Note: <i>Title</i>\n{MARKUP}")

    def test_message_limits(self):
        self.assertEqual(check({"blocks": [callout("info", "m" * 500)]}), [])
        self.assertEqual(check({"blocks": [callout("info", "m" * 501)]}), [
            {"block": 1, "field": "message", "message": "is longer than the limit of 500 characters"}])
        self.assertEqual(check({"blocks": [callout("info", " ")]}), [{"block": 1, "field": "message", "message": "must not be blank"}])


class Section(unittest.TestCase):
    def test_text_is_the_title_the_description_and_then_the_children(self):
        block = section("North region", one("Revenue", 10, title="This week"), callout("good", "Ahead of plan."),
                        description="Week ending 14 December")
        self.assertEqual(reply(block), "North region\nWeek ending 14 December\n\nThis week\nRevenue: 10\n\nGood news: Ahead of plan.")

    def test_text_without_a_description_writes_the_title_once(self):
        result = reply(section("North region", one("Revenue", 10)))
        self.assertEqual(result, "North region\n\nRevenue: 10")
        self.assertEqual(result.count("North region"), 1)

    def test_the_tool_refuses_an_empty_section_and_says_what_it_needs(self):
        before = saved()
        self.assertEqual(draw(section("North region"))["problems"], [
            {"block": 1, "field": "children", "message": "is empty. A section needs at least one block."}])
        self.assertEqual(draw({"type": "section", "title": "North region"})["problems"], [
            {"block": 1, "field": "children", "message": "is missing"}])
        # An empty section inside a good one is found too, under the path to it.
        self.assertEqual(draw(section("Outer", one("A"), section("Inner")))["problems"], [
            {"block": 1, "field": "children[1].children", "message": "is empty. A section needs at least one block."}])
        self.assertEqual(saved(), before)

    def test_title_and_description(self):
        self.assertEqual(check({"blocks": [{"type": "section", "children": [one("A")]}]}), [
            {"block": 1, "field": "title", "message": "is missing"}])
        self.assertEqual(check({"blocks": [section("T", one("A"), description="d" * 200)]}), [])
        self.assertEqual(check({"blocks": [section("T", one("A"), description="d" * 201)]}), [
            {"block": 1, "field": "description", "message": "is longer than the limit of 200 characters"}])


class Columns(unittest.TestCase):
    def test_two_to_four_columns_are_accepted(self):
        for count in (2, 3, 4):
            with self.subTest(count):
                self.assertIn("tag", draw(columns(*[one(f"Column {i}") for i in range(count)])))

    def test_the_tool_refuses_five_columns_and_states_the_limit_of_four(self):
        before = saved()
        self.assertEqual(draw(columns(*[one(f"Column {i}") for i in range(5)]))["problems"], [
            {"block": 1, "field": "columns", "message": "has 5 items, the limit is 4"}])
        self.assertEqual(draw(columns(one("Alone")))["problems"], [
            {"block": 1, "field": "columns", "message": "needs at least 2 items"}])
        self.assertEqual(draw(columns(one("A"), []))["problems"], [
            {"block": 1, "field": "columns[1].blocks", "message": "needs at least 1 items"}])
        self.assertEqual(saved(), before)

    def test_text_shows_every_column_in_order(self):
        block = columns([one("North", 10, title="This week"), callout("info", "Up.")], one("South", 8), one("East", 6), title="Regions")
        self.assertEqual(reply(block), "Regions\n\nThis week\nNorth: 10\n\nNote: Up.\n\nSouth: 8\n\nEast: 6")

    def test_text_without_a_title_starts_with_the_first_column(self):
        self.assertEqual(reply(columns(one("North", 10), one("South", 8))), "North: 10\n\nSouth: 8")


class Tabs(unittest.TestCase):
    def test_two_to_six_tabs_are_accepted(self):
        for count in (2, 6):
            with self.subTest(count):
                self.assertIn("tag", draw(tabs(*[(f"Tab {i}", one("A")) for i in range(count)])))

    def test_the_tool_refuses_a_repeated_label_and_names_it(self):
        before = saved()
        self.assertEqual(draw(tabs(("Plan", one("A")), ("Cost", one("B")), ("Plan", one("C"))))["problems"], [
            {"block": 1, "field": "tabs[2].label", "message": 'repeats the label "Plan". Give each tab its own label.'}])
        self.assertEqual(saved(), before)

    def test_the_tool_refuses_one_tab_and_seven(self):
        self.assertEqual(draw(tabs(("Alone", one("A"))))["problems"], [{"block": 1, "field": "tabs", "message": "needs at least 2 items"}])
        self.assertEqual(draw(tabs(*[(f"Tab {i}", one("A")) for i in range(7)]))["problems"], [
            {"block": 1, "field": "tabs", "message": "has 7 items, the limit is 6"}])
        self.assertEqual(draw(tabs(("A", one("A")), ("B",)))["problems"], [
            {"block": 1, "field": "tabs[1].blocks", "message": "needs at least 1 items"}])

    def test_three_tabs_on_the_command_line(self):
        """Each label is a heading above its panel, in order, and the panels that a screen would hide are all there."""
        block = tabs(("Starter", one("Price", 12)), ("Team", one("Price", 40), callout("info", "Most chosen.")), ("Company", one("Price", 90)))
        result = reply(block, platform="cli")
        self.assertEqual(result, "Starter\nPrice: 12\n\nTeam\nPrice: 40\n\nNote: Most chosen.\n\nCompany\nPrice: 90")
        self.assertNotIn("::", result)

    def test_text_with_a_title_and_titled_blocks(self):
        block = tabs(("North", one("Revenue", 10, title="This week")), ("South", prose("Flat.")), title="Regions")
        self.assertEqual(reply(block), "Regions\n\nNorth\nThis week\nRevenue: 10\n\nSouth\nFlat.")

    def test_a_label_is_written_on_one_line(self):
        self.assertEqual(reply(tabs(("Plan\nA", one("X")), ("<b>B</b>", one("Y")))), "Plan A\nX: 1\n\n<b>B</b>\nY: 1")


class Layout(unittest.TestCase):
    def test_nested_containers_are_written_in_reading_order_with_no_raw_tag(self):
        board = [
            prose("Two regions."),
            section("Regions", tabs(("North", columns(one("Revenue", 10), one("Costs", 4))), ("South", one("Revenue", 8))),
                    description="This week"),
            callout("warning", "South is behind."),
        ]
        result = reply(*board, title="Week", platform="telegram")
        self.assertEqual(result, "Week\n\nTwo regions.\n\nRegions\nThis week\n\nNorth\nRevenue: 10\n\nCosts: 4\n\n"
                                 "South\nRevenue: 8\n\nWarning: South is behind.")
        for raw in ("::", "hermes-inlay", "{", "type"):
            self.assertNotIn(raw, result)

    def test_a_board_that_draws_is_left_alone_on_the_desktop(self):
        board_id = store.save({"blocks": [tabs(("A", one("X")), ("B", one("Y")))]})
        self.assertIsNone(text.text_only(response_text=f'::hermes-inlay{{id="{board_id}"}}', platform="desktop", session_id="s"))

    def test_a_long_layout_is_cut_between_lines(self):
        block = tabs(*[(f"Tab {i}", prose("word " * 390)) for i in range(4)])
        result = reply(block)
        self.assertLessEqual(len(result), text.LIMIT)
        self.assertTrue(result.startswith("Tab 0\nword"))
        self.assertTrue(result.endswith(text.MORE))


class Together(unittest.TestCase):
    def test_prose_beside_data_in_order_with_no_raw_tag(self):
        metrics = {"type": "metrics", "title": "This week", "metrics": [{"label": "Revenue", "value": 10}]}
        result = reply(prose("Up again."), metrics, callout("bad", "Tickets doubled."), title="Week", platform="cli")
        self.assertEqual(result, "Week\n\nUp again.\n\nThis week\nRevenue: 10\n\nProblem: Tickets doubled.")
        self.assertNotIn("::", result)


if __name__ == "__main__":
    unittest.main()


class Guidance(unittest.TestCase):
    """What the agent is told about the five blocks."""

    LAYOUT = ("text", "callout", "section", "columns", "tabs")

    def test_each_block_adds_two_lines_at_most(self):
        self.assertEqual(tuple(tool.LAYOUT), self.LAYOUT)
        section = tool.prompt_section({"platform": "desktop"})
        for kind in self.LAYOUT:
            with self.subTest(kind):
                mine = [line for line in section.splitlines() if line.startswith(f"- {kind}:")]
                self.assertEqual(len(mine), 1)
                # One line in the section, and no longer than two lines of 80 characters when wrapped.
                self.assertLessEqual(len(mine[0]), 160)
                self.assertNotIn("\n", tool.LAYOUT[kind])

    def test_the_section_says_when_layout_is_worth_it(self):
        section = tool.prompt_section({"platform": "desktop"})
        for part in ("three or more blocks", "side by side", "one at a time", "stays in your reply"):
            self.assertIn(part, section)

    def test_the_section_fits_the_limit_it_is_registered_with(self):
        ctx = mock.Mock()
        plugin.register(ctx)
        limit = ctx.register_system_prompt_section.call_args.kwargs["max_chars"]
        section = tool.prompt_section({"platform": "desktop"})
        # Hermes drops a section that is over its limit, so a section that is too long would say nothing at all.
        self.assertLessEqual(len(section), limit)
        self.assertLessEqual(limit, 4000)
        # 816 characters before the five blocks: when to draw, when to stay text and how to use the tag. Each block and the rule may add 160.
        # What follows the layout rule is about the blocks a reader answers, which tests/python/test_interactive.py covers.
        section = section.split("\nThe reader can answer these:")[0]
        self.assertLessEqual(len(section) - 816, 160 * (len(self.LAYOUT) + 1) + len("\nIt also draws these:"))

    def test_a_chat_that_cannot_draw_is_not_told_about_layout(self):
        for session in ({"platform": "telegram"}, {}):
            section = tool.prompt_section(session)
            self.assertLessEqual(len(section), 120)
            for kind in ("columns", "tabs", "callout"):
                self.assertNotIn(kind, section)

    def test_the_tool_and_the_schema_describe_every_block(self):
        for kind in ("text", "callout", "section", "column", "tab"):
            self.assertIn(kind, tool.DESCRIPTION)
        for kind in self.LAYOUT:
            described = tool.parameters()["$defs"]["block"]["anyOf"]
            mine = [block for block in described if block["properties"]["type"]["enum"] == [kind]]
            self.assertEqual(len(mine), 1)
            # Two sentences at most: what it is, and what it is best for.
            self.assertLessEqual(len(mine[0]["description"]), 160)
            self.assertIn("Best for", mine[0]["description"])
