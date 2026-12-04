---
name: crx-打包必须固定签名密钥以保持扩展-id-不变
description: CRX 打包必须固定签名密钥以保持扩展 ID 不变（改打包脚本、密钥或发布流程时）
type: project
source: dream
---

将签名密钥固定到 keys/，使用可复用打包脚本 scripts/build-crx.sh，本地产物在 dist/；固定密钥后扩展 ID 为 oekoiedgihcpfepkahnbohenkjioldei，客户覆盖升级时无需重装，草稿和设置可保留。
