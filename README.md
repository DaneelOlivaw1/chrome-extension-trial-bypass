# 公众号 HTML 导入

在微信公众号图文编辑页导入 HTML：粘贴源码或选择 `.html` 文件，左边编辑、右边预览，一键替换正文。

不再依赖壹伴的「编辑源代码」（那个只免费 3 次，而且会随插件版本变）。

![界面](docs/dialog.png)

## 两种方案

| 方案 | 适合 | 位置 |
| --- | --- | --- |
| **自建扩展**（推荐） | 长期用，不受壹伴更新影响 | `extension/` |
| 控制台脚本 | 应急，继续用壹伴那个按钮 | `unlock-yiban.js` |

下面主要说扩展。

## 给客户安装（下载即用）

> 已上架 Chrome 网上应用店（2026-12-07 通过审核），客户可直接从商店安装：
> https://chromewebstore.google.com/detail/aoadbkckejhpibpdepdhbabcodneoglf
> 商店装不上时，再用下面的解压加载方式。

到 GitHub **Releases** 下载 `wx-html-importer-x.y.z.zip`，解压到固定目录，然后在 `chrome://extensions` 打开「开发者模式」→「加载已解压的扩展程序」选这个文件夹。

> 为什么不推荐 crx：Chrome 75+ 要求 crx 带商店签名，自签名包会报 `CRX_REQUIRED_PROOF_MISSING`。详见 [docs/install.md](docs/install.md)。

## 自己装（开发用，约 1 分钟）

1. 地址栏打开 `chrome://extensions`
2. 右上角打开「**开发者模式**」
3. 点左上角「**加载已解压的扩展程序**」
4. 选中本项目里的 `extension` 文件夹（选到含 `manifest.json` 的那一层）
5. 列表里出现「公众号 HTML 导入」即成功；可点拼图图标把它固定到工具栏

> 扩展只在 `https://mp.weixin.qq.com` 下运行，其它网站不注入。

## 使用

1. 公众号后台 → 新建/编辑图文，进入**图文编辑页**
2. 右下角出现绿色「**导入 HTML**」按钮，点开
3. 左边贴源码；也可以点右上角「导入 .html」，或把 `.html` 文件直接拖进弹窗
4. 顶部「文章标题」会自动识别 HTML 里的 `<title>` 或第一个 `<h1>`，可以直接改；勾「写入标题」会一并填进公众号标题栏
5. 右边实时预览（脚本会被去掉，只保留正文结构和样式）
5. 点「**替换正文**」（或按 `⌘/Ctrl + Enter`）
6. 弹窗提示「已替换正文」即完成，正文已被整篇替换

草稿会自动存在本机，关掉页面再打开还在，点「清空」可清除。

## 它做什么、不做什么

- 正文整篇替换；标题可选一并写入（默认开启），作者、封面、摘要不动。
- 支持整页 HTML：会自动取 `<body>` 里的内容，并去掉 `script / meta / link / title`。
- 微信编辑器会按自己的规则再过滤一遍标签和属性（跟手动粘贴的规则一致），内联 `style` 一般会保留。
- 写入优先用公众号编辑器自己的接口 `__MP_Editor_JSAPI__.invoke({ apiName: 'mp_editor_set_content' })`（壹伴用的也是它）；接口不可用时自动退回「模拟粘贴」。两条路都实测可用。
- 只针对新版块编辑器（`.editor-v-root .ProseMirror`）；旧版 UEditor 页面不显示按钮。

## 常见问题

**按钮不出现？**
确认是在「图文编辑」页而不是图文列表页；编辑器加载出来后按钮会自动出现（最多等 1 秒）。如果页面刚刷新，稍等编辑器就绪。

**替换后格式和预期不一样？**
微信会改写一部分标签（比如合并嵌套的 `section`、清理不支持的属性）。可以先用预览确认，替换后不满意按 `⌘/Ctrl + Z` 撤销。

**扩展更新了怎么办？**
覆盖 `extension` 文件夹里的文件，然后在 `chrome://extensions` 点这张扩展卡片上的「刷新」按钮（圆圈箭头）。

**卸载？**
`chrome://extensions` 里点「移除」，不留任何设置。

## 文件

- `extension/` —— 扩展本体（`manifest.json` + `content.js` + 图标）
- `unlock-yiban.js` —— 壹伴「编辑源代码」的控制台解锁脚本（应急用；壹伴更新后可能要重调）
- `yiban-unlock.user.js` —— 上面脚本的 Tampermonkey 自动版
- `docs/dialog.png` —— 界面截图

## 原理（技术说明）

- 扩展用 `content_scripts` 的 `world: "MAIN"` 直接跑在页面主世界，才能访问公众号编辑器的全局对象。
- 界面放在 Shadow DOM 里，样式与公众号页面互不污染。
- 正文写入：调用 `mp_editor_set_content`，参数 `{ content: body内HTML }`；失败则聚焦编辑器、全选、派发一次带 `text/html` 的 `ClipboardEvent('paste')`。
- 写入后按「新内容前 12 个字是否出现」校验，避免把旧正文误判成成功。

## 打包与自动发布

- 本地打包：`bash scripts/build-crx.sh`，产物在 `dist/`（`.crx` + `.zip`）。
- 签名密钥在 `keys/extension.pem`，固定它可保证扩展 ID 不变（`oekoiedgihcpfepkahnbohenkjioldei`），客户覆盖升级不会丢设置。
- 打 tag 推送即自动构建并发 Release：

  ```bash
  git tag v1.0.0 && git push origin v1.0.0
  ```

  工作流见 `.github/workflows/release.yml`。
