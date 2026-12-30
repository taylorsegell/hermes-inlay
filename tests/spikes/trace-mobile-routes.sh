#!/bin/sh
# Spike helper for issue #1. Runs tests/spikes/trace-mobile-routes.py with Hermes's own Python, in a throwaway
# Hermes home, the way scripts/test-python.sh runs the tests. HERMES_SOURCE names the checkout to trace
# against, and HERMES_PYTHON the Python to use when that checkout has no .venv of its own.
set -e
cd "$(dirname "$0")/../.."
source_dir="${HERMES_SOURCE:-$HOME/.local/share/hermes-agent}"
python="${HERMES_PYTHON:-$source_dir/.venv/bin/python}"
[ -x "$python" ] || { echo "Hermes's Python was not found at $python. Set HERMES_SOURCE or HERMES_PYTHON." >&2; exit 1; }
HERMES_HOME="$(mktemp -d)"
export HERMES_HOME
trap 'rm -rf "$HERMES_HOME"' EXIT
PYTHONPATH="$source_dir" "$python" -B tests/spikes/trace-mobile-routes.py "$@"
