#!/bin/bash
# Real catalogue server on localhost. Admin changes affect this shop's real database.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if lsof -nP -iTCP:5002 -sTCP:LISTEN >/dev/null 2>&1; then
 echo "Shop already running; opening the local address."
 open http://127.0.0.1:5002/products
 exit 0
fi
if [[ ! -d server/node_modules || ! -d client/node_modules || ! -f server/.env ]]; then echo "Install dependencies and configure server/.env first."; read -r; exit 1; fi
(cd client; VITE_API_URL="" npm run build)
cd server
PORT=5002 HOST=127.0.0.1 SERVE_CLIENT=1 exec node server.js
