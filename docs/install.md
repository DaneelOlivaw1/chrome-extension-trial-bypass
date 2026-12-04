# 安装「公众号 HTML 导入」

> 只支持 Chrome / Edge 等 Chromium 内核浏览器；不支持 Safari、Firefox。

## 方式零：Chrome 网上应用店（审核中）

商店地址：https://chromewebstore.google.com/detail/aoadbkckejhpibpdepdhbabcodneoglf
审核通过后，点「添加至 Chrome」即可，无需开发者模式。审核期间用下面的方式一。

## 方式一：解压加载（推荐，最稳）

1. 打开本项目的 **Releases** 页面，下载 `wx-html-importer-x.y.z.zip`
2. 解压到一个**固定目录**（例如「文档 / WxHtmlImporter」，以后别删、别移动）
3. 地址栏输入 `chrome://extensions` 回车
4. 打开右上角的「**开发者模式**」
5. 点「**加载已解压的扩展程序**」，选择解压出来的文件夹（里面能看到 `manifest.json`）
6. 扩展列表里出现「公众号 HTML 导入」即成功

> 扩展会一直从这个文件夹加载，所以第 2 步的目录不要删、不要改名。

## 方式二：装 .crx（部分 Chrome 会报错）

1. 下载 `wx-html-importer-x.y.z.crx`
2. `chrome://extensions` → 打开「开发者模式」
3. 把 `.crx` **拖进**这个页面 → 点「添加扩展程序」

如果提示 **「程序包无效：CRX_REQUIRED_PROOF_MISSING」**，说明这版 Chrome 要求 crx 带商店签名，自签名包被拒了。两个选择：

- 直接用上面的**方式一**（最省事）；
- 或者在地址栏打开 `chrome://flags/#extension-mime-request-handling`，设为 **Always prompt for install**，重启 Chrome 后再拖一次。

## 怎么用

1. 公众号后台 → 新建或编辑一篇图文，进入**图文编辑页**
2. 页面右下角出现绿色「**导入 HTML**」按钮，点开
3. 左边贴 HTML；也可以点右上角「导入 .html」或把 `.html` 文件拖进弹窗
4. 右边实时预览
5. 点「**替换正文**」（或 `⌘/Ctrl + Enter`）

草稿会自动保存在本机，下次打开还在。

## 常见问题

**为什么 crx 装不上？**
Chrome 从 75 版起要求 CRX 带 Chrome 网上应用店的签名（proof），自己打的 crx 没有这份签名，就会报 `CRX_REQUIRED_PROOF_MISSING`。开发者模式只在部分版本放行。用方式一最稳。

**解压后的文件夹能删吗？**
不能。Chrome 是从这个文件夹直接读扩展的，删了或改名扩展就失效。

**公司电脑装不上**
可能被企业策略限制（`ExtensionInstallSources`）。让 IT 放行，或让 IT 用策略直接下发。

**怎么确认装的是同一个扩展**
`chrome://extensions` 里打开开发者模式后能看到扩展 ID：`oekoiedgihcpfepkahnbohenkjioldei`（以页面显示为准）。

**以后怎么更新**
下载新版 zip，解压后覆盖原文件夹内容，然后在 `chrome://extensions` 点扩展卡片上的「刷新」（圆圈箭头）。草稿等设置会保留。
