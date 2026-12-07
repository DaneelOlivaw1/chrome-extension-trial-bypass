# Chrome 网上应用店上架记录

- 条目 ID：`aoadbkckejhpibpdepdhbabcodneoglf`
- 发布账号：`a2265970279@gmail.com`（Publisher: a2265970279 / routine）
- 提交版本：`1.0.1`
- 状态：**已上架（Published）**，2026-12-04 提交，2026-12-07 通过审核
- 商店地址：https://chromewebstore.google.com/detail/aoadbkckejhpibpdepdhbabcodneoglf

## 已填写的信息

- 标题：公众号 HTML 导入
- 简介（来自 manifest）：公众号图文编辑页：粘贴或导入 .html 文件，左侧编辑、右侧预览，一键替换正文。
- 分类：Productivity → **Tools**
- 语言：Chinese (China)
- 可见性：Public，所有地区
- 收费：Free of charge

## 描述

```
在微信公众号图文编辑页里直接导入自己的 HTML。

功能
· 右下角一键打开「HTML 导入」面板
· 左侧编辑源码，右侧实时预览
· 支持粘贴 HTML，也可以导入 .html 文件或直接把文件拖进面板
· 一键替换整篇正文，不满意可立即撤销
· 草稿自动保存在本机，下次打开还在

适合谁
需要用自定义 HTML 排版、或从其它编辑器导出 HTML 再贴回公众号的运营者。

说明
· 只替换正文，不改标题、作者、封面
· 微信编辑器会按自身规则过滤部分标签和属性（与手动粘贴一致）
· 全部在本机处理，不向任何服务器发送内容
· 仅在 https://mp.weixin.qq.com 下运行
```

## 隐私声明

- 单一用途：在微信公众号（mp.weixin.qq.com）的图文编辑页导入用户自己的 HTML，并替换文章正文。
- 主机权限理由：content script 只匹配 `https://mp.weixin.qq.com/*`：读取图文编辑页已有的正文用于预览/替换，并把用户粘贴或导入的 HTML 写入编辑器。不访问其他网站，不发送任何数据。
- 数据收集：未勾选任何数据类型（全部本地处理，不上传）。
- 三项认证：全部勾选（不出售/不转移、不用于单一用途之外、不用于信用评估）。

## 素材

- 图标：`extension/icons/icon128.png`（128×128）
- 截图：`store/screenshot-1280x800.png`（1280×800）
- 上传包：`store/upload.zip`（由 `extension/` 打包，不含 INSTALL.txt）

## 以后更新

1. 改 `extension/manifest.json` 的版本号
2. `bash scripts/build-crx.sh`
3. 在开发者后台 Package 页上传新的 zip → Save draft → Submit for review
4. 通过后打 tag（`git tag vX.Y.Z && git push origin vX.Y.Z`）同步 GitHub Release
