/**
 * 壹伴「编辑源代码」不限次数 —— 控制台脚本
 *
 * 用法：打开公众号「图文编辑」页，等编辑器工具栏出现后，
 *      按 F12 → Console → 粘贴本文件全部内容 → 回车。
 * 成功会打印一行绿色提示；之后「编辑源代码」弹窗里不再显示免费次数。
 *
 * 原理：编辑器把「剩余免费次数 / 是否 VIP」存在弹窗组件的 React state 里，
 *      插入前只在本地判断一次。脚本把该实例的 setState 包一层，
 *      强制 isVip=true、freeUseCount=9999，之后服务端再回 0 也压不掉。
 */
(() => {
  const FORCE = { freeUseCount: 9999, isVip: true };
  const done = new WeakSet();

  const fiberOf = (el) => {
    if (!el) return null;
    for (const k in el) {
      if (k.startsWith('__reactInternalInstance$') || k.startsWith('__reactFiber$')) return el[k];
    }
    return null;
  };

  const isDialog = (n) =>
    !!n && typeof n.setState === 'function' && !!n.state && 'freeUseCount' in n.state;

  // 优先从弹窗容器向上找组件实例；找不到再从工具栏按钮持有的 ref 拿
  const findDialog = () => {
    let f = fiberOf(document.querySelector('.insert-source-code-dialog-layer'));
    while (f) {
      if (isDialog(f.stateNode)) return f.stateNode;
      f = f.return;
    }
    f = fiberOf(document.getElementById('editsource'));
    while (f) {
      const n = f.stateNode;
      if (n && n.insertSourceCodeDialog) return n.insertSourceCodeDialog;
      f = f.return;
    }
    return null;
  };

  const patch = (inst) => {
    if (done.has(inst)) return false;
    const raw = inst.setState.bind(inst);
    inst.setState = (upd, cb) => {
      try {
        if (typeof upd === 'function') {
          const fn = upd;
          upd = (st) => Object.assign({}, fn(st), FORCE);
        } else {
          upd = Object.assign({}, upd, FORCE);
        }
      } catch (e) {}
      return raw(upd, cb);
    };
    inst.state = Object.assign({}, inst.state, FORCE);
    raw(FORCE);
    done.add(inst);
    return true;
  };

  // 弹窗是跨域 iframe，它靠这条消息决定显示「可免费使用 N 次」还是不限次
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
    if (first) {
      console.log(
        '%c[壹伴解锁] 成功：编辑源代码已不限次数，重新打开弹窗即可',
        'color:#fff;background:#07c160;padding:2px 8px;border-radius:4px'
      );
    }
    return true;
  };

  // 编辑器是异步加载的，没就绪就每 0.5 秒再试，最多约 2 分钟
  let tries = 0;
  const timer = setInterval(() => {
    if (tryUnlock()) clearInterval(timer);
    else if (++tries > 240) {
      clearInterval(timer);
      console.warn('[壹伴解锁] 没找到编辑器组件：请在公众号「图文编辑」页、等编辑器加载完成后执行');
    }
  }, 500);

  // 弹窗 iframe 每次加载完都会喊一声 READY，顺手再补一次状态
  window.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'SOURCE_CODE_INSERT_READY') setTimeout(pushStatus, 0);
  });

  // 方便手动重跑
  window.yibanUnlock = tryUnlock;
})();
