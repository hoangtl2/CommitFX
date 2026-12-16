#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
VERSION="$(python3 -c "import json; print(json.load(open('$ROOT_DIR/manifest.json'))['version'])")"

mkdir -p "$DIST_DIR"

FIREFOX_OUT="$DIST_DIR/commitfx-v${VERSION}-firefox.xpi"
CHROME_OUT="$DIST_DIR/commitfx-v${VERSION}-chrome.zip"

rm -f "$FIREFOX_OUT" "$CHROME_OUT"

(
  cd "$ROOT_DIR"
  zip -r -q "$FIREFOX_OUT" manifest.json src assets LICENSE README.md
  cp "$FIREFOX_OUT" "$CHROME_OUT"
)

echo "Packaged:"
echo "  Firefox: $FIREFOX_OUT"
echo "  Chrome:  $CHROME_OUT"
