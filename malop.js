/* ═════════ v6.6 (16/12/2026) — Vào sổ bằng MÃ LỚP + nút Cài app ═════════
 * 1. Màn đăng nhập mặc định = ô "Mã lớp": gõ 11D3 (không phân biệt hoa thường) ⇒ backend `loginMa` ⇒ phiên Cán bộ lớp, máy nhớ 1 năm.
 *    Link nhỏ "Giáo viên chủ nhiệm đăng nhập bằng email" ⇒ màn email + mã 6 số như cũ (máy GVCN nhớ chọn này: hk_lg_mode).
 * 2. Nút "Cài app" (thanh trên + màn đăng nhập): Chrome / Edge / Android ⇒ hộp cài; iPhone / iPad / Safari ⇒ hướng dẫn. Ẩn khi đã mở bằng app.
 */
(function () {
  if (typeof lgEmail !== 'function' || typeof api !== 'function') return;
  const $q = s => document.querySelector(s);
  const lgEmailOld = lgEmail;
  const mode = () => { try { return localStorage.getItem('hk_lg_mode') || 'ma'; } catch (_) { return 'ma'; } };
  const setMode = m => { try { localStorage.setItem('hk_lg_mode', m); } catch (_) {} };

  function lgMa() {
    LG.step = 'ma'; clearInterval(LG.timer);
    lgShell(`<h3>Nhập mã lớp để vào sổ</h3><p>Chỉ cần nhập 1 lần, máy này sẽ tự nhớ.</p>
      <label for="lgMa">Mã lớp</label><input id="lgMa" class="inp code66" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="11D3">
      <button class="btn" id="lgGo" data-l="Vào sổ">Vào sổ</button>
      <div class="lglinks"><button id="lgGv">Giáo viên chủ nhiệm đăng nhập bằng email</button></div>`);
    const i = $q('#lgMa');
    i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); lgMaGo(); } };
    i.oninput = () => lgErr('');
    $q('#lgGo').onclick = lgMaGo;
    $q('#lgGv').onclick = () => { setMode('email'); lgEmail(); };
    setTimeout(() => { try { i.focus(); } catch (_) {} }, 60);
    pwaLogin();
  }
  async function lgMaGo() {
    if (LG.busy) return;
    const ma = String(($q('#lgMa') || {}).value || '').replace(/\s+/g, '');
    if (!ma) { lgErr('Vui lòng nhập mã lớp.'); return; }
    lgBusy(true, 'Đang vào sổ…');
    try {
      const r = await api('loginMa', { ma });
      S.token = r.token; store.set('hk_token', S.token); store.del(CACHE_KEY); try { store.del(CK4); } catch (_) {}
      setMode('ma');
      if (r.boot) {
        applyBase(r.boot);
        if (r.boot.data) { S.entries = r.boot.data.entries || []; S.remarks = r.boot.data.remarks || []; S.loaded = new Set([S.thang]); }
        showApp(); renderAll(); saveCache(); startPoll();
      } else await boot();
    } catch (e) {
      lgBusy(false);
      const m = String(e.message || e);
      lgErr(esc(/Failed to fetch|NetworkError|Load failed/i.test(m) ? 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'
        : /Không nhận ra|Unknown|action/i.test(m) ? 'Máy chủ đang cập nhật, thử lại sau ít phút.' : m));
    }
  }
  window.lgMa = lgMa;
  /* lgEmail = màn mặc định: mã lớp, trừ khi máy này chọn đăng nhập email (GVCN) */
  window.lgEmail = lgEmail = function () {
    if (mode() === 'email') {
      lgEmailOld.apply(this, arguments);
      const c = $q('#login .lgcard'); if (c && !$q('#lgMaBack')) {
        c.insertAdjacentHTML('beforeend', '<div class="lglinks"><button id="lgMaBack">Cán bộ lớp: vào bằng mã lớp</button></div>');
        $q('#lgMaBack').onclick = () => { setMode('ma'); lgMa(); };
      }
      pwaLogin(); return;
    }
    lgMa();
  };
  if (window.LG && $q('#login') && !$q('#login').classList.contains('hide') && LG.step === 'email') { try { lgEmail(); } catch (_) {} }

  /* ═════════ Cài app (PWA) ═════════ */
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/Chrome|CriOS|FxiOS|EdgiOS|Edg\//.test(ua);
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; paint(); });
  window.addEventListener('appinstalled', () => { deferred = null; paint(); try { toast('Đã cài app Sổ 11D3 lên máy.'); } catch (_) {} });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  const canShow = () => !standalone() && (deferred || isIOS || isSafari || /Android/.test(ua) || true);
  const IC = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
  function paint() {
    const show = canShow();
    document.querySelectorAll('.pwa66').forEach(b => b.classList.toggle('hide', !show));
    const h = $q('#hHelp'); if (h && !$q('#pwaTop') && show) {
      h.insertAdjacentHTML('beforebegin', `<button class="iconbtn pwa66" id="pwaTop" title="Cài app lên máy">${IC}</button>`);
      $q('#pwaTop').onclick = install;
    }
  }
  function pwaLogin() {
    const c = $q('#login .lgdocs'); if (!c || $q('#pwaLg') || standalone()) return;
    c.insertAdjacentHTML('beforeend', ` · <a href="#" id="pwaLg" class="pwa66">Cài app</a>`);
    $q('#pwaLg').onclick = e => { e.preventDefault(); install(); };
  }
  async function install() {
    if (deferred) {
      const d = deferred; deferred = null;
      try { d.prompt(); const r = await d.userChoice; if (r && r.outcome !== 'accepted') deferred = d; } catch (_) {}
      return paint();
    }
    guide();
  }
  function guide() {
    const old = $q('#pwa66-ov'); if (old) old.remove();
    const steps = isIOS
      ? ['Mở trang này bằng <b>Safari</b> (nếu đang ở Zalo / Facebook: bấm ⋯ ▸ Mở bằng trình duyệt).',
         'Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) ở dưới màn hình.',
         'Chọn <b>Thêm vào MH chính</b> (Add to Home Screen) ▸ <b>Thêm</b>.']
      : isSafari
      ? ['Trên thanh menu Safari chọn <b>Tệp ▸ Thêm vào Dock</b> (Add to Dock).']
      : ['Mở trang này bằng <b>Chrome</b> hoặc <b>Edge</b> (nếu đang ở Zalo / Facebook: bấm ⋯ ▸ Mở bằng trình duyệt).',
         'Bấm nút <b>⋮</b> góc trên ▸ <b>Cài đặt ứng dụng</b> / <b>Thêm vào màn hình chính</b>.'];
    document.body.insertAdjacentHTML('beforeend', `<div id="pwa66-ov"><div class="b"><h3>Cài Sổ 11D3 thành app</h3>
      <ol>${steps.map(s => '<li>' + s + '</li>').join('')}</ol><p>Sau đó mở sổ bằng biểu tượng trên màn hình, không cần vào trình duyệt.</p>
      <button class="btn" id="pwa66-x">Đã hiểu</button></div></div>`);
    const ov = $q('#pwa66-ov'); const close = () => ov.remove();
    $q('#pwa66-x').onclick = close; ov.onclick = e => { if (e.target === ov) close(); };
  }
  window.HKApp = { install, guide };
  /* thanh trên được vẽ khi vào sổ ⇒ chèn nút sau mỗi lần showApp */
  if (typeof showApp === 'function') {
    const s0 = showApp;
    window.showApp = showApp = function () { const r = s0.apply(this, arguments); try { paint(); } catch (_) {} return r; };
  }
  const css = document.createElement('style'); css.id = 'v66-css';
  css.textContent = `.code66{text-align:center;font-size:22px;letter-spacing:.18em;text-transform:uppercase;font-weight:700}
#pwa66-ov{position:fixed;inset:0;z-index:9999;background:rgba(15,30,35,.45);display:flex;align-items:center;justify-content:center;padding:18px}
#pwa66-ov .b{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:20px 20px 16px;color:#1c2b30;box-shadow:0 10px 40px rgba(0,0,0,.25)}
#pwa66-ov h3{margin:0 0 10px;font-size:18px}#pwa66-ov ol{margin:0 0 10px 18px;padding:0;line-height:1.55}#pwa66-ov li{margin:4px 0}
#pwa66-ov p{margin:0 0 14px;color:#4a5d63;font-size:14px}#pwa66-ov .btn{width:100%}
.pwa66.hide{display:none!important}`;
  document.head.appendChild(css);
  paint();
})();
