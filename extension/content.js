/* 公众号 HTML 导入
 * 在公众号图文编辑页右下角加一个按钮：点开是「左源码 / 右预览」的弹窗，
 * 支持粘贴 HTML 或导入 .html 文件，一键替换正文。
 *
 * 写入正文优先用公众号编辑器自己的接口 __MP_Editor_JSAPI__
 * （mp_editor_set_content，壹伴用的也是它）；接口不可用时退回模拟粘贴。
 */
(() => {
  if (window.__wxHtmlImporterInjected) return;
  window.__wxHtmlImporterInjected = true;

  const DRAFT_KEY = 'wx-html-importer-draft';
  const EDITOR_SELECTOR = '.editor-v-root .ProseMirror, .ProseMirror';

  let host, shadow, fab, mask, textarea, preview, countEl, toastEl, fileInput, panel;
  let titleInput, titleUse, titleStrip;
  let titleTouched = false, titleUseTouched = false;
  let toastTimer = 0;
  let previewTimer = 0;
  let draftTimer = 0;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const editorEl = () => document.querySelector(EDITOR_SELECTOR);

  /* ---------------- 界面 ---------------- */

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .fab {
      position: fixed; right: 24px; bottom: 120px; z-index: 2147483000;
      display: none; align-items: center; gap: 8px;
      height: 44px; padding: 0 18px; border: 0; border-radius: 22px;
      background: #07c160; color: #fff; cursor: pointer;
      font: 600 14px/1 -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      box-shadow: 0 8px 24px rgba(7, 193, 96, .35);
      transition: transform .15s ease, box-shadow .15s ease;
    }
    .fab.show { display: inline-flex; }
    .fab:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(7, 193, 96, .45); }
    .fab .ic { font-family: ui-monospace, Menlo, monospace; font-weight: 700; font-size: 13px; opacity: .95; }

    .mask {
      position: fixed; inset: 0; z-index: 2147483001;
      display: none; align-items: center; justify-content: center;
      background: rgba(15, 23, 42, .45);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    }
    .mask.show { display: flex; }

    .panel {
      display: flex; flex-direction: column; overflow: hidden;
      width: min(1080px, 94vw); height: min(760px, 88vh);
      background: #fff; border-radius: 14px;
      box-shadow: 0 24px 64px rgba(15, 23, 42, .28);
      color: #1f2937;
    }

    .head {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 18px; border-bottom: 1px solid #eef0f3;
    }
    .head h1 { margin: 0; font-size: 15px; font-weight: 700; letter-spacing: .2px; }
    .head .sub { color: #9aa3af; font-size: 12px; }
    .head .grow { flex: 1; }

    .ghost, .primary, .plain {
      border: 0; border-radius: 8px; cursor: pointer;
      font: 600 13px/1 inherit;
      padding: 9px 14px; transition: background .15s ease, opacity .15s ease;
    }
    .ghost { background: #f3f4f6; color: #374151; }
    .ghost:hover { background: #e9ebef; }
    .plain { background: transparent; color: #6b7280; }
    .plain:hover { background: #f3f4f6; }
    .primary { background: #07c160; color: #fff; }
    .primary:hover { background: #06ad56; }
    .primary:disabled { opacity: .6; cursor: default; }

    .close { width: 32px; height: 32px; padding: 0; font-size: 18px; color: #6b7280; background: transparent; border: 0; border-radius: 8px; cursor: pointer; }
    .close:hover { background: #f3f4f6; }

    .body { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; flex: 1; min-height: 0; background: #eef0f3; }
    .pane { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #fff; }
    .pane > .tag {
      display: flex; align-items: center; gap: 8px;
      padding: 9px 14px; border-bottom: 1px solid #f1f2f4;
      font-size: 12px; font-weight: 600; color: #6b7280; letter-spacing: .3px;
    }
    .pane > .tag .dot { width: 6px; height: 6px; border-radius: 50%; background: #07c160; }

    textarea {
      flex: 1; width: 100%; min-height: 0; resize: none; border: 0; outline: 0;
      padding: 16px 18px; background: #fbfcfd;
      font: 13px/1.65 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      color: #111827; tab-size: 2;
    }
    textarea::placeholder { color: #b6bcc6; }
    iframe { flex: 1; width: 100%; min-height: 0; border: 0; background: #fff; }

    .foot {
      display: flex; align-items: center; gap: 10px;
      padding: 12px 18px; border-top: 1px solid #eef0f3; background: #fff;
    }
    .foot .count { color: #9aa3af; font-size: 12px; }
    .foot .grow { flex: 1; }
    .tip { color: #b0b7c3; font-size: 12px; }

    .titlebar {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 18px; border-bottom: 1px solid #eef0f3; background: #fff;
    }
    .titlebar .lb { font-size: 12px; font-weight: 600; color: #6b7280; white-space: nowrap; }
    .titlebar input[type=text] {
      flex: 1; min-width: 0; height: 34px; padding: 0 10px;
      border: 1px solid #e5e7eb; border-radius: 8px; font-size: 13px; outline: none;
    }
    .titlebar input[type=text]:focus { border-color: #07c160; box-shadow: 0 0 0 3px rgba(7,193,96,.12); }
    .titlebar .chk {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 12px; color: #6b7280; white-space: nowrap; cursor: pointer;
    }
    .titlebar .chk input { accent-color: #07c160; }

    .toast {
      position: absolute; left: 50%; bottom: 78px; transform: translateX(-50%) translateY(6px);
      max-width: 80%; padding: 10px 16px; border-radius: 8px;
      background: rgba(17, 24, 39, .92); color: #fff; font-size: 13px;
      opacity: 0; pointer-events: none; transition: opacity .2s ease, transform .2s ease;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    .toast.bad { background: #dc2626; }
  `;

  const HTML = `
    <button class="fab" title="导入 HTML 到正文">
      <span class="ic">&lt;/&gt;</span><span>导入 HTML</span>
    </button>

    <div class="mask">
      <div class="panel">
        <div class="head">
          <h1>HTML 导入</h1>
          <span class="sub">左源码 · 右预览</span>
          <span class="grow"></span>
          <label class="ghost" for="wxhi-file">导入 .html</label>
          <input id="wxhi-file" type="file" accept=".html,.htm,text/html" hidden>
          <button class="close" title="关闭（Esc）">×</button>
        </div>

        <div class="titlebar">
          <span class="lb">文章标题</span>
          <input class="tb-title" type="text" maxlength="64" placeholder="自动识别 &lt;title&gt; / &lt;h1&gt;，可手动改">
          <label class="chk"><input class="tb-use" type="checkbox" checked>写入标题</label>
          <label class="chk"><input class="tb-strip" type="checkbox">正文中删掉</label>
        </div>

        <div class="body">
          <div class="pane">
            <div class="tag"><span class="dot"></span>HTML 源码</div>
            <textarea spellcheck="false" placeholder="在这里粘贴 HTML，例如：

<section style=&quot;padding:20px;background:#f7f7f7;&quot;>
  <h2 style=&quot;font-size:20px;&quot;>标题</h2>
  <p>正文段落……</p>
</section>

也可以点右上角「导入 .html」直接选文件。"></textarea>
          </div>
          <div class="pane">
            <div class="tag"><span class="dot" style="background:#576b95"></span>预览</div>
            <iframe sandbox="allow-same-origin" title="预览"></iframe>
          </div>
        </div>

        <div class="foot">
          <span class="count">0 字符</span>
          <span class="grow"></span>
          <span class="tip">替换会覆盖当前正文</span>
          <button class="plain clear">清空</button>
          <button class="primary">替换正文</button>
        </div>

        <div class="toast"></div>
      </div>
    </div>
  `;

  function buildUi() {
    host = document.createElement('div');
    host.id = '__wx_html_importer__';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${CSS}</style>${HTML}`;
    (document.documentElement || document.body).appendChild(host);

    fab = shadow.querySelector('.fab');
    mask = shadow.querySelector('.mask');
    panel = shadow.querySelector('.panel');
    textarea = shadow.querySelector('textarea');
    preview = shadow.querySelector('iframe');
    countEl = shadow.querySelector('.count');
    toastEl = shadow.querySelector('.toast');
    fileInput = shadow.querySelector('#wxhi-file');
    titleInput = shadow.querySelector('.tb-title');
    titleUse = shadow.querySelector('.tb-use');
    titleStrip = shadow.querySelector('.tb-strip');

    titleInput.addEventListener('input', () => { titleTouched = true; });
    titleUse.addEventListener('change', () => { titleUseTouched = true; });

    // host 本身不挡页面点击，只有按钮和遮罩接收事件
    fab.style.pointerEvents = 'auto';
    mask.style.pointerEvents = 'auto';

    fab.addEventListener('click', open);
    shadow.querySelector('.close').addEventListener('click', close);
    shadow.querySelector('.clear').addEventListener('click', () => {
      textarea.value = '';
      onInput();
      textarea.focus();
    });
    shadow.querySelector('.primary').addEventListener('click', doImport);

    textarea.addEventListener('input', onInput);
    textarea.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        doImport();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = textarea.selectionStart;
        textarea.setRangeText('  ', s, textarea.selectionEnd, 'end');
        onInput();
      }
      if (e.key === 'Escape') close();
      // 别让公众号自己的快捷键（保存、加粗等）抢走输入
      e.stopPropagation();
    });

    // 点弹窗外面的灰色区域关闭
    mask.addEventListener('mousedown', (e) => {
      if (e.target === mask) close();
    });

    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (f) readFile(f);
      fileInput.value = '';
    });

    // 直接把文件拖进弹窗也能导入
    mask.addEventListener('dragover', (e) => e.preventDefault());
    mask.addEventListener('drop', (e) => {
      e.preventDefault();
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readFile(f);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mask.classList.contains('show')) close();
    });

    const saved = safeGetDraft();
    if (saved) textarea.value = saved;
    onInput();
  }

  function open() {
    if (!editorEl()) {
      alert('没找到正文编辑器：请先打开一篇图文，进入编辑状态。');
      return;
    }
    mask.classList.add('show');
    document.body.style.overflow = 'hidden';
    renderPreview();
    setTimeout(() => textarea.focus(), 30);
  }

  function close() {
    mask.classList.remove('show');
    document.body.style.overflow = '';
  }

  function toast(msg, bad) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('bad', !!bad);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function onInput() {
    syncTitleFromHtml();
    const n = textarea.value.length;
    countEl.textContent = n ? `${n.toLocaleString()} 字符` : '0 字符';
    clearTimeout(previewTimer);
    previewTimer = setTimeout(renderPreview, 250);
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 600);
  }

  function renderPreview() {
    const html = extractBody(textarea.value);
    preview.srcdoc = previewDoc(html);
  }

  function readFile(file) {
    if (!/\.html?$/i.test(file.name) && file.type !== 'text/html') {
      toast('请选择 .html 或 .htm 文件', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      textarea.value = String(reader.result || '');
      onInput();
      toast(`已导入 ${file.name}`);
    };
    reader.onerror = () => toast('文件读取失败', true);
    reader.readAsText(file, 'utf-8');
  }

  /* ---------------- HTML 处理 ---------------- */

  // 支持整页 HTML：取 body 内容，去掉脚本和文档级标签
  function extractBody(raw) {
    const src = String(raw || '').trim();
    if (!src) return '';
    if (!/<(html|body|head)[\s>]/i.test(src)) return src;
    const doc = new DOMParser().parseFromString(src, 'text/html');
    doc.querySelectorAll('script, meta, link, title, base').forEach((n) => n.remove());
    const body = doc.body || doc.documentElement;
    return body ? body.innerHTML.trim() : src;
  }

  function extractTitle(raw) {
    const src = String(raw || '').trim();
    if (!src) return '';
    const doc = new DOMParser().parseFromString(src, 'text/html');
    const cand = doc.querySelector('title') || doc.querySelector('h1');
    if (!cand) return '';
    return (cand.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64);
  }

  function removeHeading(raw, title) {
    const doc = new DOMParser().parseFromString(String(raw || ''), 'text/html');
    const head = [...doc.querySelectorAll('h1, h2')].find(
      (x) => (x.textContent || '').replace(/\s+/g, ' ').trim() === title
    );
    if (!head) return '';
    head.remove();
    doc.querySelectorAll('script, meta, link, title, base').forEach((n) => n.remove());
    return doc.body ? doc.body.innerHTML.trim() : '';
  }

  function syncTitleFromHtml() {
    if (titleTouched) return;
    const t = extractTitle(textarea.value);
    titleInput.value = t;
    if (t && !titleUseTouched) titleUse.checked = true;
  }

  // 与壹伴同样的写法：富文本标题先设 innerText，再补键盘/输入事件
  function setArticleTitle(title) {
    const rich = document.querySelector('.title-editor-overlay [name="title"] [contenteditable="true"]');
    const legacy = document.querySelector('#title');
    const fire = (el, type) => el.dispatchEvent(new KeyboardEvent(type, { bubbles: true }));

    if (rich) {
      rich.innerText = title;
      fire(rich, 'keydown'); fire(rich, 'keypress'); fire(rich, 'keyup');
      rich.dispatchEvent(new Event('input', { bubbles: true }));
      return 'rich';
    }
    if (legacy) {
      fire(legacy, 'keydown'); fire(legacy, 'keypress');
      legacy.value = title;
      fire(legacy, 'keyup');
      legacy.dispatchEvent(new Event('input', { bubbles: true }));
      return 'legacy';
    }
    return 'none';
  }

  function previewDoc(html) {
    return `<!doctype html><html><head><meta charset="utf-8"><style>
      html, body { margin: 0; padding: 0; background: #fff; }
      body {
        padding: 26px 24px; color: #333; font-size: 16px; line-height: 1.75;
        font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif;
        word-break: break-word; overflow-wrap: break-word;
      }
      img { max-width: 100%; height: auto; }
      table { max-width: 100%; border-collapse: collapse; }
      pre { white-space: pre-wrap; word-break: break-all; }
      a { color: #576b95; text-decoration: none; }
    </style></head><body>${html}</body></html>`;
  }

  function plainText(html) {
    const d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').replace(/\s+/g, '');
  }

  function contentApplied(want, got) {
    if (!want) return true;
    const head = want.slice(0, Math.min(12, want.length));
    return got.indexOf(head) !== -1;
  }

  async function waitUntil(cond, timeout, step = 200) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      if (cond()) return true;
      await sleep(step);
    }
    return !!cond();
  }

  /* ---------------- 写入正文 ---------------- */

  function invokeEditorApi(api, apiName, apiParam) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; reject(new Error('编辑器接口超时')); }
      }, 10000);
      try {
        api.invoke({
          apiName,
          apiParam,
          sucCb: () => { if (!settled) { settled = true; clearTimeout(timer); resolve(); } },
          errCb: (e) => {
            if (settled) return;
            settled = true; clearTimeout(timer);
            const msg = e && (e.errMsg || e.message || e.msg);
            reject(new Error(msg ? String(msg) : '编辑器返回失败'));
          }
        });
      } catch (e) {
        if (!settled) { settled = true; clearTimeout(timer); reject(e); }
      }
    });
  }

  async function setArticleContent(content) {
    const want = plainText(content);
    const looksDone = () => {
      const el = editorEl();
      const got = el ? (el.innerText || '').replace(/\s+/g, '') : '';
      return contentApplied(want, got);
    };

    const api = window.__MP_Editor_JSAPI__;
    if (api && typeof api.invoke === 'function') {
      try {
        await invokeEditorApi(api, 'mp_editor_set_content', { content });
        // 编辑器可能是异步渲染，给它 1.5 秒
        if (await waitUntil(looksDone, 1500)) return 'api';
      } catch (e) {
        // 接口报错就退到模拟粘贴
      }
    }
    return pasteFallback(content);
  }

  // 兜底：选中全文，构造一次带 text/html 的粘贴事件
  function pasteFallback(html) {
    const el = editorEl();
    if (!el) throw new Error('没找到正文编辑器');

    el.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);

    const dt = new DataTransfer();
    dt.setData('text/html', html);
    dt.setData('text/plain', el.innerText || '');
    // 编辑器一般会 preventDefault 自己接管粘贴，所以不看 dispatchEvent 的返回值
    el.dispatchEvent(new ClipboardEvent('paste', {
      bubbles: true, cancelable: true, clipboardData: dt
    }));

    return new Promise((resolve, reject) => {
      const want = plainText(html);
      let tries = 0;
      const check = () => {
        const got = (el.innerText || '').replace(/\s+/g, '');
        if (contentApplied(want, got)) resolve('paste');
        else if (++tries >= 5) reject(new Error('写入后正文仍为空'));
        else setTimeout(check, 200);
      };
      setTimeout(check, 300);
    });
  }

  async function doImport() {
    const raw = textarea.value.trim();
    if (!raw) { toast('先粘贴 HTML 或导入 .html 文件', true); return; }

    const content = extractBody(raw);
    if (!content) { toast('这段内容里没有可导入的正文', true); return; }

    const title = titleInput.value.trim();
    const useTitle = titleUse.checked && !!title;

    const btn = shadow.querySelector('.primary');
    btn.disabled = true;
    btn.textContent = '正在替换…';
    try {
      let titleHow = 'skip';
      if (useTitle) {
        const body = titleStrip.checked ? (removeHeading(raw, title) || content) : content;
        titleHow = setArticleTitle(title);
        const how = await setArticleContent(body);
        if (how === 'paste') titleHow = titleHow === 'none' ? 'none' : titleHow;
        toast(titleHow === 'none' ? '已替换正文（没找到标题输入框）' : (how === 'paste' ? '已替换正文和标题（兼容模式）' : '已替换正文和标题'));
      } else {
        const how = await setArticleContent(content);
        toast(how === 'paste' ? '已替换正文（兼容模式）' : '已替换正文');
      }
      setTimeout(close, 650);
    } catch (e) {
      toast('替换失败：' + (e && e.message ? e.message : e), true);
    } finally {
      btn.disabled = false;
      btn.textContent = '替换正文';
    }
  }

  /* ---------------- 草稿 ---------------- */

  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, textarea.value); } catch (e) {}
  }
  function safeGetDraft() {
    try { return localStorage.getItem(DRAFT_KEY) || ''; } catch (e) { return ''; }
  }

  /* ---------------- 按钮显示 ---------------- */

  let fabShown = false;
  function syncFab() {
    const has = !!editorEl();
    if (has === fabShown) return;
    fabShown = has;
    fab.classList.toggle('show', has);
    if (!has && mask.classList.contains('show')) close();
  }

  buildUi();
  syncFab();
  setInterval(syncFab, 800);

  window.__wxHtmlImporter = { open, close, importNow: doImport };
})();
