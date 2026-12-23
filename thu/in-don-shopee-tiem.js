/* Chạy THỬ bản "Smh in don shopee" 1.0.2 ở chế độ CHỈ ĐỌC trên banhang.shopee.vn thật.
   Cách dùng (Console của tab banhang.shopee.vn):
   1) Tắt bản đang cài trong Tampermonkey (hoặc mở trang khi Tampermonkey tạm tắt) rồi F5.
      Lý do: script có cơ chế chặn chạy trùng (window.__SMH_IN_DON). Nếu bản cài sẵn đã chạy
      trong tab, bản thử sẽ tự tắt và hiện dòng đỏ "Đang có 2 bản" — đoạn này sẽ dừng trước
      và báo, không ép chạy song song (2 bản cùng chạy = gấp đôi bộ đếm giờ và lệnh gọi sàn).
   2) Gán mã bản mới vào biến: window.__maIndon = `<dán toàn bộ nội dung shopee.user.js>`;
      (hoặc nạp bằng cách khác không gọi mạng ngoài).
   3) Dán toàn bộ file này vào Console, Enter.
   Chế độ chỉ đọc:
   - Mọi yêu cầu fetch / XMLHttpRequest KHÔNG phải GET đều bị chặn và ghi vào window.__thuChan.
     Lưu ý: Shopee dùng POST cho cả lệnh HỎI danh sách đơn (search_order_list_index,
     get_order_arrange_shipment_info) -> mặc định bị chặn, script sẽ đi nhánh B/C (giữ số cũ,
     đèn cam/đỏ). Muốn thử cả nhánh A thì TRƯỚC KHI dán, đặt:
       window.__thuChoPOSTDoc = ['search_order_list_index', 'get_order_arrange_shipment_info'];
     (chỉ 2 lệnh hỏi dữ liệu này được đi; mọi POST khác vẫn bị chặn).
   - window.print bị tắt (ghi vào __thuChan), window.open bị chặn, confirm() luôn trả "Huỷ".
   - KHÔNG bấm các nút IN / ĐVVC / "Tìm lại tài xế" trong lúc thử.
   Xem kết quả: tdgNhatKy_inDonShopee(), window.__thuChan. Tải lại trang (F5) là hết chế độ thử. */
(function () {
  'use strict';
  if (location.hostname !== 'banhang.shopee.vn') { console.warn('[thử in đơn] Chỉ chạy trên banhang.shopee.vn'); return; }
  if (window.__SMH_IN_DON) {
    console.warn('[thử in đơn] Đang có bản ' + window.__SMH_IN_DON + ' chạy trong tab này (bản cài trong Tampermonkey). ' +
      'Tắt bản đó trong Tampermonkey, F5 rồi dán lại. Không nạp bản thử để tránh chạy trùng.');
    return;
  }
  if (typeof window.__maIndon !== 'string' || window.__maIndon.indexOf('Smh in don shopee') < 0) {
    console.warn('[thử in đơn] Chưa có mã trong window.__maIndon (cần nội dung shopee.user.js).');
    return;
  }
  if (window.__thuIndonDaBoc) { console.warn('[thử in đơn] Đã bọc rồi — F5 trước khi thử lại.'); return; }
  window.__thuIndonDaBoc = true;
  window.__thuChan = window.__thuChan || [];
  const choPOST = Array.isArray(window.__thuChoPOSTDoc) ? window.__thuChoPOSTDoc.slice() : [];
  const choPhep = (method, url) => {
    const m = String(method || 'GET').toUpperCase();
    if (m === 'GET' || m === 'HEAD') return true;
    const u = String(url || '');
    return m === 'POST' && choPOST.some((k) => u.indexOf('/' + k) >= 0 && /^\/|^https:\/\/banhang\.shopee\.vn\//.test(u));
  };
  const ghi = (loai, method, url) => {
    window.__thuChan.push({ t: Date.now(), loai: loai, method: String(method || ''), url: String(url || '').split('?')[0].slice(0, 160) });
    console.warn('[thử in đơn] CHẶN ' + loai + ' ' + method + ' ' + String(url || '').split('?')[0]);
  };

  // fetch
  const fetchGoc = window.fetch;
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const method = (init && init.method) || (input && typeof input === 'object' && input.method) || 'GET';
    if (/^https?:\/\//.test(url) && url.indexOf('https://banhang.shopee.vn/') !== 0) {
      ghi('fetch-ngoai', method, url);
      return Promise.reject(new TypeError('Chế độ thử: chặn kết nối ra ngoài'));
    }
    if (!choPhep(method, url)) { ghi('fetch', method, url); return Promise.reject(new TypeError('Chế độ thử: chặn ' + method)); }
    return fetchGoc.apply(this, arguments);
  };

  // XMLHttpRequest (cả lệnh của chính trang Shopee: bấm nhầm nút giao hàng cũng không đi được)
  const X = XMLHttpRequest.prototype, moGoc = X.open, guiGoc = X.send;
  X.open = function (method, url) { this.__thuM = method; this.__thuU = url; return moGoc.apply(this, arguments); };
  X.send = function () {
    if (!choPhep(this.__thuM, this.__thuU)) {
      ghi('xhr', this.__thuM, this.__thuU);
      try { this.abort(); } catch (e) {}
      return;
    }
    return guiGoc.apply(this, arguments);
  };
  // sendBeacon cũng là POST
  try { navigator.sendBeacon = function (u) { ghi('beacon', 'POST', u); return false; }; } catch (e) {}

  window.print = function () { ghi('print', '-', location.pathname); };
  window.open = function (u) { ghi('window.open', '-', u); return null; };
  window.confirm = function (m) { console.warn('[thử in đơn] confirm -> Huỷ: ' + String(m).slice(0, 80)); return false; };

  // Nạp bản mới (chạy trong ngữ cảnh trang, giống Tampermonkey @grant none)
  try {
    (0, eval)(window.__maIndon);
    console.log('%c[thử in đơn] Đã nạp bản thử ở chế độ CHỈ ĐỌC. Xem: tdgNhatKy_inDonShopee(), window.__thuChan', 'color:#1565c0;font-weight:bold');
  } catch (e) {
    console.error('[thử in đơn] Nạp mã lỗi:', e);
  }
})();
