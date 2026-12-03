#!/usr/bin/env bash
# 打包扩展为 .crx（以及 .zip）
# 用法: scripts/build-crx.sh
# 依赖: 本机安装 Chrome/Chromium；zip
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
EXT_DIR="$ROOT/extension"
KEY="$ROOT/keys/extension.pem"
VERSION="$(python3 -c "import json;print(json.load(open('$EXT_DIR/manifest.json'))['version'])")"
NAME="wx-html-importer-$VERSION"

find_chrome() {
  if [ -n "${CHROME_BIN:-}" ] && [ -x "$CHROME_BIN" ]; then echo "$CHROME_BIN"; return; fi
  for c in \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    "/Applications/Chromium.app/Contents/MacOS/Chromium" \
    "$(command -v google-chrome || true)" \
    "$(command -v google-chrome-stable || true)" \
    "$(command -v chromium || true)" \
    "$(command -v chromium-browser || true)"; do
    if [ -n "$c" ] && [ -x "$c" ]; then echo "$c"; return; fi
  done
}

CHROME="$(find_chrome)"
if [ -z "$CHROME" ]; then
  echo "找不到 Chrome/Chromium，可用 CHROME_BIN=/path/to/chrome 指定" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp -R "$EXT_DIR" "$TMP/extension"
rm -f "$TMP/extension.crx"

mkdir -p "$ROOT/dist"
if [ -f "$KEY" ]; then
  "$CHROME" --pack-extension="$TMP/extension" --pack-extension-key="$KEY" --no-message-box --no-sandbox --disable-gpu >/dev/null 2>&1 || true
else
  # 没有密钥时由 Chrome 生成一份（扩展 ID 会变），并保存下来
  "$CHROME" --pack-extension="$TMP/extension" --no-message-box --no-sandbox --disable-gpu >/dev/null 2>&1 || true
  mkdir -p "$ROOT/keys"
  [ -f "$TMP/extension.pem" ] && cp "$TMP/extension.pem" "$KEY"
fi

if [ ! -f "$TMP/extension.crx" ]; then
  echo "打包失败：Chrome 没有生成 .crx" >&2
  exit 1
fi

cp "$TMP/extension.crx" "$ROOT/dist/$NAME.crx"

# 同时给一份 zip，方便源码分发 / 重新加载
( cd "$EXT_DIR" && zip -qr "$ROOT/dist/$NAME.zip" . -x "*.DS_Store" )

echo "已生成:"
echo "  dist/$NAME.crx"
echo "  dist/$NAME.zip"
