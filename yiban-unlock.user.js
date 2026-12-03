// ==UserScript==
// @name         壹伴 · 编辑源代码不限次数
// @namespace    local.yiban.unlock
// @version      1.0.0
// @description  让壹伴插件的「编辑源代码」不再受 3 次免费限制（页面主世界注入，不改扩展文件）
// @match        https://mp.weixin.qq.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

// 通过 <script> 注入到页面主世界，才能拿到编辑器 React 组件的内部状态
(function () {
  const code = `(() => {
  const FORCE = { freeUseCount: 9999, isVip: true };
  const done = new WeakSet();
  const fiberOf = (el) => {
    if (!el) return null;
    for (const k in el) {
      if (k.startsWith('__reactInternalInstance$') || k.startsWith('__reactFiber$')) return el[k];
    }
    return null;
  };
  const isDialog = (n) => !!n && typeof n.setState === 'function' && !!n.state && 'freeUseCount' in n.state;
  const findDialog = () => {
    let f = fiberOf(document.querySelector('.insert-source-code-dialog-layer'));
    while (f) { if (isDialog(f.stateNode)) return f.stateNode; f = f.return; }
    f = fiberOf(document.getElementById('editsource'));
    while (f) { const n = f.stateNode; if (n && n.insertSourceCodeDialog) return n.insertSourceCodeDialog; f = f.return; }
    return null;
  };
  const patch = (inst) => {
    if (done.has(inst)) return false;
    const raw = inst.setState.bind(inst);
    inst.setState = (upd, cb) => {
      try {
        if (typeof upd === 'function') { const fn = upd; upd = (st) => Object.assign({}, fn(st), FORCE); }
        else upd = Object.assign({}, upd, FORCE);
      } catch (e) {}
      return raw(upd, cb);
    };
    inst.state = Object.assign({}, inst.state, FORCE);
    raw(FORCE);
    done.add(inst);
    return true;
  };
  const pushStatus = () => {
    document.querySelectorAll('iframe.source-code-insert-frame').forEach((fr) => {
      try {
        fr.contentWindow.postMessage(
          { type: 'SOURCE_CODE_INSERT_STATUS', payload: Object.assign({ sourceCodeInsertFree: true }, FORCE) },
          '*'
        );
      } catch (e) {}
    });
  };
  const tryUnlock = () => {
    const inst = findDialog();
    if (!inst) return false;
    const first = patch(inst);
    pushStatus();
    if (first) console.log('%c[壹伴解锁] 成功：编辑源代码已不限次数', 'color:#fff;background:#07c160;padding:2px 8px;border-radius:4px');
    return true;
  };
  let tries = 0;
  const timer = setInterval(() => {
    if (tryUnlock()) clearInterval(timer);
    else if (++tries > 240) clearInterval(timer);
  }, 500);
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'SOURCE_CODE_INSERT_READY') setTimeout(pushStatus, 0);
  });
  window.yibanUnlock = tryUnlock;
})();`;
  const s = document.createElement('script');
  s.textContent = code;
  (document.head || document.documentElement).appendChild(s);
  s.remove();
})();
