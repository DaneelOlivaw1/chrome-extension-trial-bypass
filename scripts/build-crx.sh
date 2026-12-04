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

# 同时给一份 zip：解压后即可「加载已解压」，并附一份安装说明
ZIPDIR="$TMP/zip"
cp -R "$EXT_DIR" "$ZIPDIR"
cat > "$ZIPDIR/INSTALL.txt" <<'TXT'
公众号 HTML 导入 —— 安装说明

1. 把这个文件夹放在一个固定位置（以后不要删、不要移动）
2. 地址栏打开 chrome://extensions
3. 打开右上角「开发者模式」
4. 点「加载已解压的扩展程序」，选择这个文件夹（能看到 manifest.json）
5. 打开公众号「图文编辑」页，右下角出现绿色「导入 HTML」按钮即可

更新：用新版文件覆盖本文件夹内容，然后在扩展页点卡片上的刷新按钮。
TXT
( cd "$ZIPDIR" && zip -qr "$ROOT/dist/$NAME.zip" . -x "*.DS_Store" )

echo "已生成:"
echo "  dist/$NAME.crx"
echo "  dist/$NAME.zip"
