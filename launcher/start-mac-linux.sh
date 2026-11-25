#!/usr/bin/env bash
# ETIMS 2027 Conference Launcher (NSIT Bihta, Patna)
# Notice Reference: NSIT/DO/NOT/128/26

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )/.." >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "================================================================="
echo "  ETIMS 2027 Conference Website Launcher"
echo "  Netaji Subhas Institute of Technology (NSIT), Bihta, Patna"
echo "  Notice Reference: NSIT/DO/NOT/128/26"
echo "================================================================="
echo ""

if ! command -v node >/dev/null 2>&1; then
    echo "[ERROR] Node.js is not found in PATH."
    echo "Please install Node.js from https://nodejs.org (version 16 or newer)."
    exit 1
fi

echo "[OK] Node.js detected: $(node --version)"
echo "Starting offline static server on http://localhost:3000 ..."
echo ""

node launcher/server.js
