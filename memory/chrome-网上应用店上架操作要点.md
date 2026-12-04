---
name: chrome-网上应用店上架操作要点
description: Chrome 网上应用店上架操作要点（更新扩展版本或再次上架前）
type: gotcha
---

Chrome 开发者后台（chrome.google.com/webstore/devconsole）用 a2265970279@gmail.com（Publisher a2265970279 / routine），已有 1 个已发布扩展，条目上限 5。
建条目：Items → New item → 选 zip/crx（input[type=file]，accept .zip,.crx）。
Shop listing 里 Category 的下拉是 MDC 组件：PRODUCTIVITY / LIFESTYLE / MAKE CHROME YOURS 是分组标题（aria-disabled=true，点不动），真正可选的子项是 Communication / Developer Tools / Education / Tools / Workflow & Planning。选项坐标会随列表滚动变，直接 el.click() 对禁用项无效；先 scrollIntoView 再按坐标点或对可选项用 JS click。
Language 是另一个下拉，选 Chinese (China)。
图片位 4 个 input[type=file]：图标、截图、小图、横幅；用 CDP DOM.setFileInputFiles 按 nodeId 传。
提交时页面顶部和弹窗里各有一个 “Submit For Review” 按钮，要点弹窗里的那个（坐标约在视口下半部），否则状态不变。
开发者账号已付费，本次提交后状态 Pending review；审核最长数周，通过后自动发布。
数据收集全不选时不需要隐私政策 URL。
