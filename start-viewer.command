#!/bin/zsh
set -e

cd "$(dirname "$0")"

PORT="${PORT:-5178}"
URL="http://127.0.0.1:${PORT}/"
PYTHON="/Users/tannerpearson/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"

if ! command -v "$PYTHON" >/dev/null 2>&1; then
  PYTHON="python3"
fi

if curl -fsS "$URL" >/dev/null 2>&1; then
  open "$URL"
  echo "Viewer is already running at $URL"
  exit 0
fi

"$PYTHON" -m http.server "$PORT" --bind 127.0.0.1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' INT TERM EXIT

sleep 0.8
open "$URL"
echo "Viewer running at $URL"
wait "$SERVER_PID"
