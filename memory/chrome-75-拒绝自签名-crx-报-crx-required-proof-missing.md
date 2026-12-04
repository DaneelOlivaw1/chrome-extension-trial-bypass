---
name: chrome-75-拒绝自签名-crx-报-crx-required-proof-missing
description: Chrome 75+ 拒绝自签名 crx，报 CRX_REQUIRED_PROOF_MISSING（处理 Chrome 扩展安装失败或规划发布方式时）
type: project
source: dream
---

自签名 crx 拖入安装已不可靠；Chrome 75 起要求商店签名 proof，开发者模式仅部分版本放行。扩展安装优先用解压加载，长期方案是上架 Chrome 商店。
