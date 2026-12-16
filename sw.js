/* Sổ 11D3 — service worker (v6.6). KHÔNG giữ dữ liệu cũ: trang / js / json lấy mạng trước, mất mạng mới dùng bản lưu.
   Không đụng Apps Script / tên miền khác. Đổi quy tắc ⇒ tăng V.
   Gỡ khẩn cấp: thay toàn bộ file bằng dòng
   self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));  */
const V = 'so11d3-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(mp4|pdf|docx|xlsx)$/i.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(V).then(ca => ca.put(r, c)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./') : undefined)).then(m => m || Response.error())));
});
