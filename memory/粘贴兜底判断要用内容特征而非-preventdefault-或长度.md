---
name: 粘贴兜底判断要用内容特征而非-preventdefault-或长度
description: 粘贴兜底判断要用内容特征而非 preventDefault 或长度（改导入确认、粘贴兜底或端到端断言时）
type: project
source: dream
---

preventDefault 不代表粘贴被拒绝；写入后可能异步渲染，应最多轮询 1.5 秒再决定是否兜底。校验用新内容开头 12 个字做特征比对，避免旧内容同长度蒙混。
