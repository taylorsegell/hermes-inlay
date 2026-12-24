"""Gives Hermes Desktop the saved boards, and keeps the reader's answers to them.

GET  /api/plugins/hermes-inlay/boards/<id>               the board, with its answers when it has any
POST /api/plugins/hermes-inlay/boards/<id>/answers       saves one answer: {"path", "text", "value"}
POST /api/plugins/hermes-inlay/boards/<id>/answers/undo  removes it again: {"path", "token"}

Hermes loads this file on its own, outside the plugin package, so board/store.py is loaded by path. This file names
the data folder for the store, and it is the same folder the agent half gets from Hermes.
"""

import importlib.util
from pathlib import Path

from fastapi import APIRouter, Body, HTTPException
from hermes_cli.plugins_state import PluginState


def _load_store():
    spec = importlib.util.spec_from_file_location("hermes_inlay_store", Path(__file__).resolve().parent.parent / "board" / "store.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


store = _load_store()
router = APIRouter()


def _data():
    # Read on every request: one gateway process serves several agents, each with its own home.
    return store.data_in(PluginState(store.PLUGIN_ID).data_dir)


@router.get("/boards/{board_id}")
def get_board(board_id: str) -> dict:
    with _data():
        board = store.load(board_id)
        # Answers are kept beside the board, not in it, so a board file is never rewritten.
        answers = store.answers(board_id) if board is not None else {}
    if board is None:
        raise HTTPException(status_code=404, detail="board not found")
    return {**board, "answers": answers} if answers else board


@router.post("/boards/{board_id}/answers")
def save_answer(board_id: str, answer: dict = Body(...)) -> dict:
    try:
        with _data():
            return {"token": store.save_answer(board_id, answer.get("path"), answer.get("text"), answer.get("value"))}
    except LookupError:
        raise HTTPException(status_code=404, detail="board not found") from None
    except store.AnswerExists:
        raise HTTPException(status_code=409, detail="already answered") from None
    except store.AnswerRefused as error:
        raise HTTPException(status_code=400, detail=str(error)) from None


@router.post("/boards/{board_id}/answers/undo")
def undo_answer(board_id: str, answer: dict = Body(...)) -> dict:
    with _data():
        return {"undone": store.undo_answer(board_id, answer.get("path"), answer.get("token"))}
