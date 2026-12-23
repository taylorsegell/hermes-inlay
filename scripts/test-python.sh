#!/bin/sh
# Runs the Python tests with Hermes's own Python, in a throwaway Hermes home. HERMES_SOURCE names the checkout.
set -e
cd "$(dirname "$0")/.."
source_dir="${HERMES_SOURCE:-$HOME/.local/share/hermes-agent}"
python="${HERMES_PYTHON:-$source_dir/.venv/bin/python}"
[ -x "$python" ] || { echo "Hermes's Python was not found at $python. Set HERMES_SOURCE or HERMES_PYTHON." >&2; exit 1; }
HERMES_HOME="$(mktemp -d)"
export HERMES_HOME
trap 'rm -rf "$HERMES_HOME"' EXIT
PYTHONPATH="$source_dir" "$python" -B -m unittest discover -s tests/python -t tests/python "$@"
