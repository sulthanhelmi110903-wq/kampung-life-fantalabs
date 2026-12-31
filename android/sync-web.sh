#!/usr/bin/env bash
# Build web (path relatif) lalu salin ke aset APK: offline penuh.
set -euo pipefail
cd "$(dirname "$0")/.."
npx tsc --noEmit
npx vite build --base=./ --outDir dist-apk
DEST="android/app/src/main/assets/www"
rm -rf "$DEST"; mkdir -p "$DEST"
cp -r dist-apk/. "$DEST/"
rm -f "$DEST/sw.js"
echo "Aset tersalin:"; find "$DEST" -type f | sort
