---
name: crx-安装与签名密钥的注意点
description: crx 安装与签名密钥的注意点（分发或升级 Chrome 扩展前）
type: gotcha
---

自签名 .crx 在 Chrome 75+ 仍可安装，但必须先在 chrome://extensions 打开「开发者模式」，再把 crx 拖进页面；否则会报「只能通过 Chrome 网上应用店安装」或 CRX_REQUIRED_PROOF_MISSING。Tampermonkey 官方 FAQ 也是这么说的。
固定签名密钥（keys/extension.pem）能保证扩展 ID 不变（本扩展 oekoiedgihcpfepkahnbohenkjioldei），客户覆盖升级不丢设置；代价是密钥公开，任何人都能签出同 ID 的 crx，但安装要手动拖入，风险可接受。
Chrome 自带 `--pack-extension=目录 --pack-extension-key=密钥` 就能打 CRX3，无需额外工具；CI 里要 xvfb-run，Ubuntu runner 自带 google-chrome。
要真正做到客户零门槛安装，还是得发 Chrome 网上应用店（可 unlisted），一次性 5 美元开发者账号。
