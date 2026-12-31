#!/usr/bin/env bash
# Build APK KAMPUNG LIFE manual (aapt2+javac+d8+apksigner).
# Gradle daemon mati di mesin ini, jadi jalur ini yang terbukti jalan.
# Kunci stabil di ~/workspace/kampung-life-signing (di luar repo).
set -euo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$HOME/workspace/tools/jdk17}"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="${ANDROID_HOME:-$HOME/workspace/tools/android-sdk}"
BT="$SDK/build-tools/35.0.0"
KS="${KAMPUNGLIFE_KEYSTORE_PATH:-$HOME/workspace/kampung-life-signing/kampunglife.p12}"
PASS="${KAMPUNGLIFE_KEYSTORE_PASSWORD:-$(cat "$HOME/workspace/kampung-life-signing/password.txt")}"
VERSION=$(node -p "require('./package.json').version")
CODE=$(echo "$VERSION" | awk -F. '{printf "%d%02d%02d",$1,$2,$3}')
bash android/sync-web.sh >/dev/null
WORK=$(mktemp -d)
mkdir -p "$WORK/compiled" "$WORK/classes" "$WORK/dex"
"$BT/aapt2" compile --dir android/app/src/main/res -o "$WORK/compiled/res.zip"
"$BT/aapt2" link -o "$WORK/unsigned.apk" \
  -I "$SDK/platforms/android-35/android.jar" \
  --manifest android/app/src/main/AndroidManifest.xml \
  -A android/app/src/main/assets \
  --version-code "$CODE" --version-name "$VERSION" \
  --min-sdk-version 26 --target-sdk-version 35 \
  "$WORK/compiled/res.zip"
"$JAVA_HOME/bin/javac" -source 17 -target 17 \
  -cp "$SDK/platforms/android-35/android.jar" \
  -d "$WORK/classes" \
  android/app/src/main/java/id/kampunglife/app/MainActivity.java
"$BT/d8" --lib "$SDK/platforms/android-35/android.jar" \
  --output "$WORK/dex" "$WORK/classes/id/kampunglife/app/"*.class
cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex && cd - >/dev/null
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
OUT="$HOME/workspace/your_files/KAMPUNG-LIFE-v$VERSION.apk"
mkdir -p "$(dirname "$OUT")"
"$BT/apksigner" sign --ks "$KS" --ks-key-alias kampunglife \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" \
  --out "$OUT" "$WORK/aligned.apk"
rm -rf "$WORK"
echo "APK: $OUT"
ls -la "$OUT"
