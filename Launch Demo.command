#!/bin/bash
# Local demo only: no production DB or customer data.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then echo "Install Node.js 24 or make Node available in PATH, then retry."; read -r; exit 1; fi
if lsof -nP -iTCP:5001 -sTCP:LISTEN >/dev/null 2>&1 || lsof -nP -iTCP:5173 -sTCP:LISTEN >/dev/null 2>&1; then
 echo "Port 5001 or 5173 is already used. Close the earlier demo before launching another."
 echo "If the demo is already running, visit http://127.0.0.1:5173/"
 read -r; exit 1
fi
if [[ ! -d server/node_modules || ! -d client/node_modules ]]; then echo "Dependencies are missing. Run npm ci in server and client first."; read -r; exit 1; fi
(cd server; exec node demoOperations.js) &
api=$!
(cd client; VITE_API_URL=http://127.0.0.1:5001 VITE_DEMO_MODE=1 exec npm run dev -- --host 127.0.0.1 --port 5173 --strictPort) &
ui=$!
trap 'kill "$api" "$ui" 2>/dev/null || true' EXIT
trap 'exit 0' INT TERM
for i in {1..25}; do
 if curl -fsS http://127.0.0.1:5001/api >/dev/null && curl -fsS http://127.0.0.1:5173/ >/dev/null; then
  echo "Open http://127.0.0.1:5173/ — demo login: demo / DemoOnly!2027"
  open http://127.0.0.1:5173/
  wait; exit
 fi
 sleep 1
done
echo "Could not start the demo. Review the messages above."
read -r
exit 1
