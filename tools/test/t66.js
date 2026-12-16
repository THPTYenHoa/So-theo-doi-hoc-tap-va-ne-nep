/* v6.6 — vào sổ bằng mã lớp + Cài app. python3 -m http.server 8768 rồi NODE_PATH=$(npm root -g) node tools/test/t66.js [thư mục ảnh] */
const { chromium, devices } = require('playwright'); const { newPage } = require('./mock');
const U = 'http://127.0.0.1:8768/index.html', SH = process.argv[2];
let fail = 0; const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const mob of [false, true]) {
    const p = await newPage(b, mob ? { mobile: true } : {}); p.on('pageerror', e => errs.push(e.message));
    await p.goto(U); await p.waitForSelector('#lgMa');
    ok(true, (mob ? '[điện thoại] ' : '') + 'mở lần đầu ⇒ ô Mã lớp');
    ok(await p.isVisible('#pwaLg'), 'màn đăng nhập có link Cài app');
    if (SH) await p.screenshot({ path: SH + '/login' + (mob ? '-m' : '') + '.png' });
    await p.fill('#lgMa', '11d4'); await p.click('#lgGo'); await W(400);
    ok(/chưa đúng/.test(await p.textContent('#lgErr3')), 'mã sai ⇒ báo lỗi');
    await p.fill('#lgMa', ' 11D3 '); await p.click('#lgGo'); await p.waitForSelector('#app.on', { timeout: 10000 });
    ok(true, 'gõ 11D3 (hoa / thường, dấu cách) ⇒ vào sổ');
    ok(await p.isVisible('#pwaTop') || mob, 'thanh trên có nút Cài app');
    await p.reload(); await p.waitForSelector('#app.on', { timeout: 10000 });
    ok(!(await p.isVisible('#lgMa')), 'tải lại ⇒ vào thẳng, không hỏi lại mã');
    if (await p.isVisible('#pwaTop')) { await p.click('#pwaTop'); await W(300); ok(await p.isVisible('#pwa66-ov'), 'bấm Cài app ⇒ hướng dẫn cài'); if (SH) await p.screenshot({ path: SH + '/install' + (mob ? '-m' : '') + '.png' }); await p.click('#pwa66-x'); }
    await p.context().close();
  }
  // GVCN: link đăng nhập email, máy nhớ lựa chọn
  const p = await newPage(b, {}); p.on('pageerror', e => errs.push(e.message));
  await p.goto(U); await p.waitForSelector('#lgMa'); await p.click('#lgGv'); await p.waitForSelector('#lgEm');
  ok(true, 'link GVCN ⇒ màn email');
  await p.reload(); await p.waitForSelector('#lgEm'); ok(await p.isVisible('#lgMaBack'), 'máy GVCN nhớ chọn email, có link quay lại mã lớp');
  await p.fill('#lgEm', 'gvcn@example.com'); await p.click('#lgGo'); await p.waitForSelector('#lgCode');
  await p.click('#lgBack'); await p.waitForSelector('#lgEm'); ok(true, '"Đổi email" vẫn về màn email');
  ok(!errs.length, 'không lỗi trang ' + errs.join(' | '));
  await b.close(); console.log(fail ? '❌ ' + fail + ' lỗi' : 'Tất cả đều qua'); process.exit(fail ? 1 : 0);
})();
