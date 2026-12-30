import importlib.util
import json
import os
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]


def load_package():
    """Imports the plugin folder as a package, the way Hermes does."""
    spec = importlib.util.spec_from_file_location("inlay_plugin", ROOT / "__init__.py", submodule_search_locations=[str(ROOT)])
    module = importlib.util.module_from_spec(spec)
    sys.modules["inlay_plugin"] = module
    spec.loader.exec_module(module)
    return module


plugin = load_package()
from inlay_plugin.board import check as checking, store, text  # noqa: E402
from inlay_plugin.board.blocks import BLOCKS  # noqa: E402
from inlay_plugin.board.blocks.numbers import number  # noqa: E402
from inlay_plugin.board.check import SCHEMA, Checker, check  # noqa: E402
from inlay_plugin.board.tool import DESCRIPTION, draw_blocks, prompt_section  # noqa: E402
from hermes_cli.plugins_state import PluginState  # noqa: E402
from hermes_sdk.testing import FakeServices, TestHost  # noqa: E402

# The tests call the store directly, so they name the data folder once, as dashboard/plugin_api.py does per request.
store._DATA.set(PluginState(store.PLUGIN_ID).data_dir)

FIXTURES = json.loads((ROOT / "fixtures" / "boards.json").read_text("utf-8"))
METRICS = {"type": "metrics", "metrics": [
    {"label": "Revenue", "value": 48250, "format": "currency", "currency": "USD",
     "change": {"value": "12% vs last week", "direction": "up", "meaning": "good"}}]}
TABLE = {"type": "table", "columns": [{"key": "a", "label": "Account", "type": "text"}, {"key": "g", "label": "Growth", "type": "percent"}],
         "rows": [{"a": "Northwind", "g": 12.5}, {"a": "Contoso"}]}
CHART = {"type": "chart", "kind": "line", "labels": ["Jan", "Feb"], "series": [{"name": "Cost", "values": [1200, None]}]}


def load_box():
    """The Python side of the test-only container, which is not part of the plugin."""
    spec = importlib.util.spec_from_file_location("inlay_test_box", Path(__file__).with_name("box.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# The checker the plugin uses, with the test-only container added, built from the schema written for these tests.
NESTED_SCHEMA = json.loads((ROOT / "fixtures" / "nested" / "blocks.json").read_text("utf-8"))
NESTED = Checker(NESTED_SCHEMA, {**BLOCKS, "box": load_box()})
NESTED_FIXTURES = json.loads((ROOT / "fixtures" / "nested" / "boards.json").read_text("utf-8"))


def box(*children, **extra):
    return {"type": "box", **extra, "children": list(children)}


def small(label, value=1):
    return {"type": "metrics", "metrics": [{"label": label, "value": value}]}


def draw(*blocks, **extra):
    return json.loads(draw_blocks({"blocks": list(blocks), **extra}))


def saved():
    folder = store.folder()
    return sorted(folder.iterdir()) if folder.exists() else []


class Check(unittest.TestCase):
    def test_shared_examples(self):
        for example in FIXTURES:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])

    def test_numbers_javascript_cannot_hold(self):
        for value in (float("nan"), float("inf"), 10**400):
            board = {"blocks": [{"type": "metrics", "metrics": [{"label": "A", "value": value}]}]}
            self.assertEqual(check(board)[0]["field"], "metrics[0].value")

    def test_every_block_has_a_python_side(self):
        self.assertEqual(set(BLOCKS), set(SCHEMA["blocks"]))


class Nesting(unittest.TestCase):
    def setUp(self):
        patch = mock.patch.object(checking, "CHECKER", NESTED)
        patch.start()
        self.addCleanup(patch.stop)

    def test_the_schema_loads_and_follows_its_reference(self):
        self.assertEqual(NESTED_SCHEMA["blocks"]["box"]["properties"]["children"]["items"], {"$ref": "#/$defs/block"})
        self.assertEqual(NESTED_SCHEMA["slots"], {**SCHEMA["slots"], "box": ["children"]})
        self.assertEqual(SCHEMA["parameters"]["properties"]["blocks"]["items"], {"$ref": "#/$defs/block"})
        self.assertEqual(SCHEMA["slots"], {"section": ["children"], "columns": ["columns[].blocks"], "tabs": ["tabs[].blocks"]})
        # jsonschema follows the reference by itself: the whole tree is valid or not as one document.
        whole = checking._Validator(NESTED_SCHEMA["parameters"])
        self.assertTrue(whole.is_valid({"blocks": [box(box(small("A")))]}))
        self.assertFalse(whole.is_valid({"blocks": [box(box({"type": "metrics"}))]}))

    def test_shared_nested_examples(self):
        for example in NESTED_FIXTURES:
            with self.subTest(example["name"]):
                found = [{"block": p["block"], "field": p["field"]} for p in check(example["board"])]
                self.assertEqual(found, example["problems"])

    def test_the_plugin_itself_has_no_test_container(self):
        with mock.patch.object(checking, "CHECKER", Checker(SCHEMA, BLOCKS)):
            self.assertEqual(check({"blocks": [box(small("A"))]}), [
                {"block": 1, "field": "type", "message": "must be one of: metrics, table, chart, text, callout, section, columns, tabs, actions, choice, form"}])

    def test_messages_state_the_limit_the_count_and_the_path(self):
        many = {"blocks": [box(*[small(f"A{i}") for i in range(6)]), box(*[small(f"B{i}") for i in range(6)])]}
        self.assertEqual(check(many), [
            {"block": 0, "field": "blocks", "message": "holds 14 blocks counting those inside containers, the limit is 12"}])
        self.assertEqual(check({"blocks": [box(box(box(box(small("Deep")))))]}), [
            {"block": 1, "field": "children[0].children[0].children[0]", "message": "is nested more than 3 containers deep"}])

    def test_lists_of_children_are_found_by_path(self):
        tabs = Checker({**NESTED_SCHEMA, "slots": {"box": ["tabs[].blocks"]}}, NESTED.blocks)
        block = {"type": "box", "tabs": [{"label": "A", "blocks": [1, 2]}, {"label": "B"}, {"label": "C", "blocks": [3]}, "not a tab"]}
        self.assertEqual(tabs.slots(block), [("tabs[0].blocks", [1, 2]), ("tabs[2].blocks", [3])])
        self.assertIsNone(tabs.slots(METRICS))
        self.assertTrue(checking._inside_slot(tabs._slots["box"], ["tabs", 0, "blocks", 1, "title"]))
        self.assertFalse(checking._inside_slot(tabs._slots["box"], ["tabs", 0, "blocks"]))
        self.assertFalse(checking._inside_slot(tabs._slots["box"], ["tabs", 0, "label"]))

    def test_the_tool_saves_a_nested_board_and_names_only_top_level_blocks(self):
        board = [box(METRICS, box(TABLE), title="Sales"), CHART]
        answer = draw(*board)
        self.assertRegex(answer["tag"], r'^::hermes-inlay\{id="[0-9a-f]{24}" blocks="box,chart"\}$')
        self.assertEqual(store.load(answer["tag"].split('"')[1]), {"blocks": board})

    def test_the_tool_refuses_a_bad_child_and_saves_nothing(self):
        before = saved()
        answer = draw(METRICS, box({"type": "metrics", "metrics": [{"label": "A"}]}, small("B")))
        self.assertEqual(answer["problems"], [{"block": 2, "field": "children[0].metrics[0].value", "message": "is missing"}])
        self.assertEqual(saved(), before)

    def test_command_line_text_has_every_child_and_no_raw_tag(self):
        board_id = store.save({"title": "Week", "blocks": [
            box(METRICS, box(TABLE, small("Deepest", 3), title="Accounts"), title="Sales"), box(CHART), small("Outside", 2)]})
        reply = text.text_only(response_text=f'Before\n\n::hermes-inlay{{id="{board_id}" blocks="box,box,metrics"}}\n\nAfter', platform="cli")
        self.assertEqual(reply, (
            "Before\n\nWeek\n\nSales\n\nRevenue: $48,250 (up, 12% vs last week)\n\nAccounts\n\n"
            "Northwind: Growth 12.5%\nContoso: Growth –\n\nDeepest: 3\n\n"
            "Jan: Cost 1,200\nFeb: Cost missing\n\nOutside: 2\n\nAfter"))
        self.assertNotIn("::", reply)
        self.assertNotIn("box", reply)

    def test_text_of_a_nested_board_the_plugin_cannot_check_is_not_shown_raw(self):
        board_id = store.save({"blocks": [box(box(box(box(small("Deep")))))]})
        reply = text.text_only(response_text=f'::hermes-inlay{{id="{board_id}"}}', platform="cli")
        self.assertEqual(reply, text.MISSING)


class Store(unittest.TestCase):
    def test_round_trip(self):
        board = {"title": "Día", "blocks": [METRICS]}
        self.assertEqual(store.load(store.save(board)), board)
        self.assertTrue(store.folder().is_relative_to(os.environ["HERMES_HOME"]))
        self.assertFalse([path for path in saved() if path.suffix == ".tmp"])

    def test_malformed_ids_open_nothing(self):
        with mock.patch.object(Path, "read_text", side_effect=AssertionError("opened a file")):
            for bad in ("", "../config", "a" * 23, "a" * 24 + "\n", "A" * 24, "/etc/passwd", None, 7):
                self.assertIsNone(store.load(bad))

    def test_damaged_file(self):
        board_id = store.save({"blocks": [METRICS]})
        (store.folder() / f"{board_id}.json").write_text("{")
        self.assertIsNone(store.load(board_id))


class Tool(unittest.TestCase):
    def test_saves_and_returns_a_tag(self):
        answer = draw(METRICS, TABLE, title="Week")
        self.assertRegex(answer["tag"], r'^::hermes-inlay\{id="[0-9a-f]{24}" blocks="metrics,table"\}$')
        board_id = answer["tag"].split('"')[1]
        self.assertEqual(store.load(board_id), {"title": "Week", "blocks": [METRICS, TABLE]})

    def test_refuses_and_saves_nothing(self):
        before = saved()
        many = {"type": "metrics", "metrics": [{"label": str(i), "value": i} for i in range(7)]}
        answer = draw(METRICS, many)
        self.assertEqual(answer["problems"], [{"block": 2, "field": "metrics", "message": "has 7 items, the limit is 6"}])
        self.assertIn("metrics, table, chart", draw({"type": "gauge"})["problems"][0]["message"])
        self.assertIn("error", json.loads(draw_blocks({})))
        self.assertEqual(saved(), before)

    def test_refuses_an_oversized_board(self):
        before = saved()
        rows = [{"a": "x" * 500, "b": "x" * 500, "c": "x" * 500, "d": "x" * 500, "e": "x" * 500, "f": "x" * 500}] * 100
        columns = [{"key": key, "label": key, "type": "text"} for key in "abcdef"]
        self.assertIn("256 KB", draw({"type": "table", "columns": columns, "rows": rows})["error"])
        self.assertEqual(saved(), before)

    def test_disk_error(self):
        with mock.patch.object(store.tempfile, "mkstemp", side_effect=OSError(28, "No space left on device")):
            self.assertIn("No space left", draw(METRICS)["error"])

    def test_prompt_depends_on_the_surface(self):
        self.assertIn("::hermes-inlay", prompt_section({"platform": "desktop"}))
        for session in ({"platform": "telegram"}, {}):
            self.assertNotIn("::hermes-inlay", prompt_section(session))
        self.assertLessEqual(len(prompt_section({"platform": "desktop"})), 2000)

    def test_what_hermes_is_given(self):
        declared = plugin.plugin
        self.assertEqual([tool.name for tool in declared.tools], ["draw_blocks"])
        self.assertEqual(declared.tools[0].toolset, "hermes_inlay")
        # The agent is shown the schema the build wrote, whole, and the description the tests read.
        self.assertEqual(declared.tools[0].schema, {"description": DESCRIPTION, "parameters": SCHEMA["parameters"]})
        self.assertEqual([hook.hook.name for hook in declared.subscriptions], ["transform_llm_output"])
        self.assertEqual([section.id for section in declared.surfaces], ["hermes-inlay"])

    def test_the_tool_and_the_text_hook_run_under_hermes(self):
        with TestHost(plugin.plugin, services=FakeServices()) as host:
            answer = json.loads(host.call_tool("draw_blocks", {"title": "Week", "blocks": [METRICS]}))
            board_id = answer["tag"].split('"')[1]
            folder = host.services.legacy_data_dir / "boards"
            self.assertEqual(json.loads((folder / f"{board_id}.json").read_text("utf-8")), {"title": "Week", "blocks": [METRICS]})
            # A field that is not part of a board, and a board that is not a list, reach the plugin's own check.
            for bad in ({"blocks": [METRICS], "colour": "red"}, {"blocks": "metrics"}, {}):
                refused = json.loads(host.call_tool("draw_blocks", bad))
                self.assertIn("Nothing was saved", refused["error"], bad)
            self.assertEqual(len(list(folder.glob("*.json"))), 1)
            # The same board is text on a surface that cannot draw, and is left alone on one that can.
            tag = f'Before\n\n{answer["tag"]}\n\nAfter'
            event = {"response_text": tag, "session_id": "s", "model": "m", "turn_id": None}
            (shown,) = host.fire_hook("transform_llm_output", {**event, "platform": "telegram"})
            self.assertIn("Revenue", shown)
            self.assertNotIn("::hermes-inlay", shown)
            self.assertEqual(host.fire_hook("transform_llm_output", {**event, "platform": "desktop"}), [None])
            self.assertNotEqual(folder, store.folder())


class Route(unittest.TestCase):
    def test_found_missing_and_malformed(self):
        from fastapi import FastAPI
        from fastapi.testclient import TestClient

        spec = importlib.util.spec_from_file_location("inlay_api", ROOT / "dashboard" / "plugin_api.py")
        api = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(api)
        app = FastAPI()
        app.include_router(api.router)
        client = TestClient(app)
        board = {"blocks": [CHART]}
        self.assertEqual(client.get(f"/boards/{store.save(board)}").json(), board)
        for bad in ("a" * 24, "nope", "..%2F..%2Fconfig.yaml"):
            self.assertEqual(client.get(f"/boards/{bad}").status_code, 404)


class Text(unittest.TestCase):
    def reply(self, board_id, platform="telegram"):
        return text.text_only(response_text=f'Before\n\n::hermes-inlay{{id="{board_id}"}}\n\nAfter', platform=platform, session_id="s")

    def test_desktop_replies_are_left_alone(self):
        board_id = store.save({"blocks": [METRICS]})
        self.assertIsNone(self.reply(board_id, "desktop"))
        self.assertIsNone(text.text_only(response_text="No tag here", platform="telegram"))

    def test_all_three_blocks(self):
        board_id = store.save({"title": "Week", "blocks": [METRICS, TABLE, CHART]})
        self.assertEqual(self.reply(board_id), (
            "Before\n\nWeek\n\nRevenue: $48,250 (up, 12% vs last week)\n\nNorthwind: Growth 12.5%\nContoso: Growth –\n\n"
            "Jan: Cost 1,200\nFeb: Cost missing\n\nAfter"))

    def test_long_boards_are_cut_between_lines(self):
        rows = [{"a": f"Account {i} " + "x" * 80, "g": i} for i in range(100)]
        result = text.board_text({"blocks": [{**TABLE, "rows": rows}]})
        self.assertLessEqual(len(result), text.LIMIT)
        *lines, last = result.split("\n")
        self.assertEqual(last, text.MORE)
        self.assertTrue(all(line.endswith(f"Growth {i}%") for i, line in enumerate(lines)))

    def test_missing_board_keeps_the_reply(self):
        self.assertEqual(self.reply("a" * 24), f"Before\n\n{text.MISSING}\n\nAfter")
        self.assertEqual(text.text_only(response_text="Hi ::hermes-inlay", platform="cli"), f"Hi {text.MISSING}")

    def test_a_tag_under_the_old_name_is_left_alone(self):
        old = "::hx" + "-blocks"
        reply = f'Before\n\n{old}{{id="{"a" * 24}"}}\n\nAfter'
        for platform in ("cli", "desktop"):
            self.assertIsNone(text.text_only(response_text=reply, platform=platform, session_id="s"))

    def test_a_board_tag_from_the_genui_plugin_is_left_alone(self):
        reply = 'Before\n\n::blocks{id="a1b2c3"}\n\nAfter'
        for platform in ("cli", "telegram", "desktop"):
            self.assertIsNone(text.text_only(response_text=reply, platform=platform, session_id="s"))

    def test_an_error_keeps_the_reply(self):
        board_id = store.save({"blocks": [METRICS]})
        with mock.patch.object(text, "board_text", side_effect=RuntimeError), self.assertLogs("inlay_plugin.board.text"):
            self.assertEqual(self.reply(board_id), f"Before\n\n{text.MISSING}\n\nAfter")

    def test_numbers(self):
        cases = [((1200,), "1,200"), ((0.5,), "0.5"), ((0.004,), "0.004"), ((0,), "0"), ((-3.1, "percent"), "-3.1%"),
                 ((1200.5, "currency", "USD"), "$1,200.50"), ((-9, "currency", "CHF"), "-CHF 9")]
        for args, expected in cases:
            self.assertEqual(number(*args), expected)


if __name__ == "__main__":
    unittest.main()
