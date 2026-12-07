#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_ROOT="${PLUGIN_ROOT:-$(cd "${SCRIPT_DIR}/.." && pwd)}"

export VB_APP_HTML="${VB_APP_HTML:-${PLUGIN_ROOT}/vendor/vb-board/board-view.html}"

if command -v node >/dev/null 2>&1; then
  exec node "${PLUGIN_ROOT}/vendor/vb-board/server.mjs" "$@"
fi

cat >&2 <<'EOF'
Scout Board MCP App could not start because Node.js (22.18+) was not found on PATH.
EOF

exit 1
