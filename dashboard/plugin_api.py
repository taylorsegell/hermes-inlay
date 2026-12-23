"""Gives Hermes Desktop the saved boards, and keeps the reader's answers to them.

GET  /api/plugins/hermes-inlay/boards/<id>               the board, with its answers when it has any
POST /api/plugins/hermes-inlay/boards/<id>/answers       saves one answer: {"path", "text", "value"}
POST /api/plugins/hermes-inlay/boards/<id>/answers/undo  removes it again: {"path", "token"}

Hermes loads this file on its own, outside the plugin package, so board/store.py is loaded by path.
"""

import importlib.util
from pathlib import Path

from fastapi import APIRouter, Body, HTTPException


def _load_store():
    spec = importlib.util.spec_from_file_location("hermes_inlay_store", Path(__file__).resolve().parent.parent / "board" / "store.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


store = _load_store()
router = APIRouter()


@router.get("/boards/{board_id}")
def get_board(board_id: str) -> dict:
    board = store.load(board_id)
    if board is None:
        raise HTTPException(status_code=404, detail="board not found")
    # Answers are kept beside the board, not in it, so a board file is never rewritten.
    answers = store.answers(board_id)
    return {**board, "answers": answers} if answers else board


@router.post("/boards/{board_id}/answers")
def save_answer(board_id: str, answer: dict = Body(...)) -> dict:
    try:
        return {"token": store.save_answer(board_id, answer.get("path"), answer.get("text"), answer.get("value"))}
    except LookupError:
        raise HTTPException(status_code=404, detail="board not found") from None
    except store.AnswerExists:
        raise HTTPException(status_code=409, detail="already answered") from None
    except store.AnswerRefused as error:
        raise HTTPException(status_code=400, detail=str(error)) from None


@router.post("/boards/{board_id}/answers/undo")
def undo_answer(board_id: str, answer: dict = Body(...)) -> dict:
    return {"undone": store.undo_answer(board_id, answer.get("path"), answer.get("token"))}
