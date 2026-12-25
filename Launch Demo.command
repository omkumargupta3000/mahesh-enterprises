#!/bin/bash
# Full isolated local sample: no production database or real customer data.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then echo "Install Node.js 24 first."; read -r; exit 1; fi
if lsof -nP -iTCP:5001 -sTCP:LISTEN >/dev/null 2>&1; then
 echo "Port 5001 is already occupied. Close the earlier server before launching this sample."
 read -r; exit 1
fi
if [[ ! -d server/node_modules || ! -d client/node_modules ]]; then echo "Dependencies are missing. Run npm ci in server and client first."; read -r; exit 1; fi
# Keep the sample build separate from Launch Shop.command's real-shop bundle.
(cd client; VITE_API_URL="" VITE_DEMO_MODE=1 VITE_PUBLIC_DEMO=1 npm run build -- --outDir dist-demo --emptyOutDir)
rm -f client/dist-demo/images/lipstick-real.jpg
DEMO_LOCAL=1 DEMO_CLIENT_DIR="$PWD/client/dist-demo" NODE_ENV=production PORT=5001 node server/publicDemo.js &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
trap 'exit 0' INT TERM
for i in {1..25}; do
 if curl -fsS http://127.0.0.1:5001/health >/dev/null; then
  echo "Open http://127.0.0.1:5001/ — use Admin workspace in the footer."
  open http://127.0.0.1:5001/
  wait "$pid"; exit
 fi
 if ! kill -0 "$pid" 2>/dev/null; then break; fi
 sleep 1
done
echo "Could not start the demo. Review the messages above."
read -r
exit 1
