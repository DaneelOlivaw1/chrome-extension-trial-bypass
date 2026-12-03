---
name: 写公众号正文优先用-mp-editor-set-content-官方接口
description: 写公众号正文优先用 mp_editor_set_content 官方接口（修改正文写入、兼容微信编辑器或排查替换失败时）
type: project
source: dream
---

微信公众号编辑器提供 __MP_Editor_JSAPI__.invoke({apiName: 'mp_editor_set_content'})，壹伴也用它；优先调用，接口不存在时退回模拟粘贴。官方接口更稳且不破坏编辑器状态，两条路均已端到端验证。
