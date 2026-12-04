---
name: 打-tag-触发-ci-自动打包并发布-crx-zip
description: 打 tag 触发 CI 自动打包并发布 crx/zip（发布新版本或排查 CI Release 时）
type: project
source: dream
---

发新版先改 extension/manifest.json 里的版本号，然后执行 git tag vX.Y.Z && git push origin vX.Y.Z；CI 会自动打包、创建 Release 并挂上 crx 和 zip。v1.0.0 的 CI 约 27 秒成功，产物与本地打包字节数一致。
