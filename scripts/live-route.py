#!/usr/bin/env python3
"""Development helper, not part of the plugin: GET a path on the running Hermes gateway.

Usage: python3 scripts/live-route.py /api/plugins/hermes-inlay/boards/<id>

It asks `hermes gateway tickets --serve` for one single-use ticket, sends the request to the
gateway on this machine and prints the status and the body. The ticket is never printed.
"""

import json
import subprocess
import sys
import urllib.error
import urllib.request


def find_url(value):
    if isinstance(value, str):
        return value if value.startswith(("http://", "ws://")) else None
    if isinstance(value, dict):
        for item in value.values():
            found = find_url(item)
            if found:
                return found
    return None


def main() -> int:
    path = sys.argv[1]
    request = json.dumps({"id": 1, "purpose": "native-http"}) + "\n"
    done = subprocess.run(["hermes", "gateway", "tickets", "--serve"], input=request, capture_output=True, text=True, timeout=120)
    lines = [json.loads(line) for line in done.stdout.splitlines() if line.startswith("{")]
    if len(lines) < 2:
        print("no ticket: " + " ".join(sorted(lines[0])) if lines else "no ticket", file=sys.stderr)
        return 2
    hello, reply = lines[0], lines[1]
    ticket = reply.get("ticket")
    base = find_url(hello)
    if not ticket or not base:
        print("no ticket or endpoint; hello keys: %s; reply keys: %s" % (sorted(hello), sorted(reply)), file=sys.stderr)
        return 2
    base = base.replace("ws://", "http://").split("/api/")[0].rstrip("/")
    call = urllib.request.Request(base + path, headers={"x-hermes-gateway-ticket": ticket})
    try:
        with urllib.request.urlopen(call, timeout=15) as answer:
            status, body = answer.status, answer.read().decode()
    except urllib.error.HTTPError as error:
        status, body = error.code, error.read().decode()
    print(status)
    print(body)
    return 0 if status < 500 else 1


if __name__ == "__main__":
    sys.exit(main())
