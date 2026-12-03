# 壹伴「编辑源代码」不限次数

壹伴插件（`壹伴 · 小插件` 12.3.16）的「编辑源代码」只免费 3 次，用完后会弹「升级 VIP」。
这个项目给出一段控制台代码，不修改扩展文件，让这个功能不再限次数。

## 怎么用（30 秒）

1. 打开公众号后台 → 新建/编辑图文，进入**图文编辑页**，等左侧工具栏出现。
2. 按 `F12`（或 `⌥⌘I`）打开开发者工具，切到 **Console / 控制台**。
3. 打开 [unlock-yiban.js](unlock-yiban.js)，全选复制，粘贴到控制台，回车。

> 新版 Chrome 第一次粘贴会提示「请键入 allow pasting 以允许粘贴」。
> 照它说的，在控制台里手动输入 `allow pasting` 再回车，然后重新粘贴。

看到绿色提示 `[壹伴解锁] 成功：编辑源代码已不限次数` 就成功了。
之后点「编辑源代码」，弹窗里不再出现「可免费使用 N 次」，也不会再弹升级框，插入次数随便用。

## 注意

- **刷新页面或重开标签页后要重跑一次**（脚本只对当前页面生效）。
- 不要在公众号首页/列表页跑：那里没有编辑器，会提示「没找到编辑器组件」。
- 如果控制台里选中的上下文不对（比如停在某个 iframe），脚本会找不到组件；把控制台左上角的上下文切回 `top` 再跑。
- 不改任何扩展文件，所以扩展自动更新也不影响；刷新页面即恢复原样，没有后遗症。
- 只解决了「编辑源代码」这一个功能。壹伴其它 VIP 功能（模板、采集等）走的是各自的服务端判断，这段脚本不管。

## 可选：装成 Tampermonkey 脚本，自动生效

不想每次粘贴的话：

1. Chrome 装 [Tampermonkey](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)。
2. 打开 Tampermonkey 面板 → 添加新脚本 → 用 [yiban-unlock.user.js](yiban-unlock.user.js) 的全部内容替换编辑器里的模板 → 保存。
3. 之后每次打开公众号图文编辑页都会自动解锁，控制台仍会打印成功提示。

## 原理（技术说明）

- 「编辑源代码」按钮在 `mp.weixin.qq.com` 页面里，由一个 React 16 组件管理，状态里存 `freeUseCount`（剩余次数）和 `isVip`。
- 点「插入」时，父页面只在本地判断一次：
  `!sourceCodeInsertFree && !isVip && freeUseCount <= 0` 才拦。真正把 HTML 写进编辑器是本地操作，不依赖服务端。
- 弹窗本身是 `https://yiban.io/h5/source_code_insert` 的 iframe，通过 `postMessage` 接收上面这份状态；
  实测只要 `isVip: true`，它就不再显示次数限制并允许插入。
- 脚本从 DOM 的 React fiber 找到该组件实例，包一层 `setState` 强制 `{ freeUseCount: 9999, isVip: true }`，
  并向 iframe 补发一次状态。服务端之后返回多少都不影响。

## 文件

- `unlock-yiban.js` —— 控制台粘贴用（推荐）。
- `yiban-unlock.user.js` —— Tampermonkey 自动版（可选）。
