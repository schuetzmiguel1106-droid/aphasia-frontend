#!/usr/bin/env bash
# Baut eine signierte Android-APK und veröffentlicht sie auf Wunsch als GitHub-Release.
#
#   scripts/release-android.sh                 # aktuelle Version bauen
#   scripts/release-android.sh 1.0.1           # Version setzen (versionCode +1) und bauen
#   scripts/release-android.sh 1.0.1 --publish # zusätzlich GitHub-Release v1.0.1 anlegen (braucht `gh auth login`)
#
# Notizen für das Release (werden in der App angezeigt): Umgebungsvariable NOTES="…".
set -euo pipefail
cd "$(dirname "$0")/.."

NEW_VERSION="${1:-}"
PUBLISH=""
[[ "${2:-}" == "--publish" || "${1:-}" == "--publish" ]] && PUBLISH=1
[[ "$NEW_VERSION" == "--publish" ]] && NEW_VERSION=""

export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
KEYPROPS="${SPRECHHILFE_KEYSTORE_PROPERTIES:-$HOME/.sprechhilfe/keystore.properties}"

if [[ ! -f "$KEYPROPS" ]]; then
  echo "Fehler: Signatur-Schlüssel fehlt ($KEYPROPS)." >&2
  echo "Ohne den echten Schlüssel lassen sich installierte Apps nicht aktualisieren." >&2
  exit 1
fi

if [[ -n "$PUBLISH" ]]; then
  if [[ -n "$(git status --porcelain)" ]]; then
    echo "Fehler: Es gibt nicht committete Änderungen. Erst committen, dann veröffentlichen." >&2
    exit 1
  fi
  gh auth status >/dev/null 2>&1 || { echo "Fehler: GitHub CLI ist nicht angemeldet. Erst: gh auth login" >&2; exit 1; }
fi

if [[ -n "$NEW_VERSION" ]]; then
  [[ "$NEW_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Version bitte als 1.2.3 angeben." >&2; exit 1; }
  node -e '
    const fs = require("fs");
    const a = JSON.parse(fs.readFileSync("app.json"));
    a.expo.version = process.argv[1];
    a.expo.android.versionCode = (a.expo.android.versionCode || 0) + 1;
    fs.writeFileSync("app.json", JSON.stringify(a, null, 2) + "\n");
  ' "$NEW_VERSION"
fi

VERSION=$(node -p 'require("./app.json").expo.version')
CODE=$(node -p 'require("./app.json").expo.android.versionCode')
echo "→ Sprechhilfe $VERSION (versionCode $CODE)"

echo "→ Prüfen: TypeScript, Lint, Tests"
npm run -s typecheck
npm run -s lint
npx jest --silent

echo "→ Android-Projekt erzeugen"
CI=1 npx expo prebuild --platform android --no-install >/dev/null
echo "sdk.dir=$ANDROID_HOME" > android/local.properties

echo "→ APK bauen (dauert einige Minuten)"
(cd android && ./gradlew assembleRelease --no-daemon -q)

mkdir -p builds
OUT="builds/Sprechhilfe-$VERSION.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
APKSIGNER=$(ls -d "$ANDROID_HOME"/build-tools/*/apksigner | sort -V | tail -1)
"$APKSIGNER" verify --print-certs "$OUT" | grep -m1 "SHA-256" || true
echo "✓ $OUT ($(du -h "$OUT" | cut -f1))"

if [[ -n "$PUBLISH" ]]; then
  if [[ -n "$(git status --porcelain app.json)" ]]; then
    git add app.json
    git commit -q -m "Version $VERSION"
  fi
  git push
  gh release create "v$VERSION" "$OUT" --title "Sprechhilfe $VERSION" --notes "${NOTES:-Neue Version $VERSION.}"
  echo "✓ Veröffentlicht: Tablets finden das Update unter Einstellungen → Nach Update suchen."
else
  echo "Veröffentlichen: scripts/release-android.sh $VERSION --publish   (vorher committen)"
fi
