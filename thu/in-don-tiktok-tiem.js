/* tiem.js — chạy bản mới "Cao - In don tiktok" trên trang thật seller-vn.tiktok.com ở chế độ CHỈ ĐỌC.
   Cách dùng (Console của thẻ TikTok Seller, nên dùng thẻ mới):
     0. TẮT script "Cao - In don tiktok" trong Tampermonkey rồi tải lại trang (nếu không, bản thử sẽ tự
        dừng vì thấy đã có 1 bản chạy — đây là cơ chế chống chạy trùng của script).
     1. window.__maIndon = `...toàn bộ nội dung tiktok.user.js...`;   (hoặc ghép từ localStorage)
        Tuỳ chọn: window.__thuChoPhepDoc = true;  -> cho đi 2 lệnh ĐỌC của script
        (POST /api/fulfillment/order/list và /search_count — chỉ hỏi danh sách/số đếm, không đổi đơn).
        Không bật thì MỌI yêu cầu không phải GET đều bị chặn, script sẽ báo "Chưa đọc được" (thử nhánh C).
     2. Dán toàn bộ file này vào Console, Enter.
     3. Xem: window.__thuChan (mọi thứ đã chặn), tdgNhatKy_inDonTiktok() (nhật ký của script).
   Nếu trang chặn eval (CSP), file này vẫn cài xong phần chặn: dán tiếp NGUYÊN nội dung tiktok.user.js
   vào Console là chạy.
   Script tự khởi động được khi nạp muộn: khối cuối "if (document.readyState === 'loading') ... else
   khoiDong()" gọi khoiDong() ngay; không cần gọi hàm nào thêm. Chỉ khác bản cài thật: lần tải danh sách
   đầu tiên của trang đã qua nên script tự gửi lệnh đọc riêng (nếu __thuChoPhepDoc = true). */
(function () {
  'use strict';
  if (window.__thuIndonDaTiem) { console.warn('[THỬ] Đã tiêm rồi — tải lại trang nếu muốn tiêm lại.'); return; }
  window.__thuIndonDaTiem = true;
  const chan = window.__thuChan = window.__thuChan || [];
  const ghi = (kieu, chi) => {
    chan.push({ luc: new Date().toISOString(), kieu: kieu, chi: String(chi || '').slice(0, 200) });
    try { console.warn('[THỬ CHỈ ĐỌC] đã chặn', kieu, String(chi || '').slice(0, 120)); } catch (e) {}
  };
  const DOC_DUOC = /\/api\/fulfillment\/order\/(list|search_count)(\?|$)/;
  const LA_PDF = /easesafe|fulfillment_doc|\.pdf(\?|$)/i;
  function choPhep(method, url) {
    const m = String(method || 'GET').toUpperCase();
    url = String(url || '');
    if (m === 'GET' || m === 'HEAD') return !LA_PDF.test(url);            // không tải file nhãn
    return window.__thuChoPhepDoc === true && DOC_DUOC.test(url);        // chỉ 2 lệnh đọc, khi được bật
  }

  // 1) fetch
  const fGoc = window.fetch;
  window.fetch = function (input, init) {
    const url = String((input && input.url) || input || '');
    const m = (init && init.method) || (input && input.method) || 'GET';
    if (!choPhep(m, url)) { ghi('fetch ' + String(m).toUpperCase(), url); return Promise.reject(new TypeError('[THỬ CHỈ ĐỌC] chặn ' + m + ' ' + url.split('?')[0])); }
    return fGoc.apply(this, arguments);
  };
  // 2) XMLHttpRequest
  const XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this.__thu = [m, u]; return XO.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function () {
    const t = this.__thu || ['GET', ''];
    if (!choPhep(t[0], t[1])) { ghi('xhr ' + String(t[0]).toUpperCase(), t[1]); try { this.abort(); } catch (e) {} return; }
    return XS.apply(this, arguments);
  };
  // 3) sendBeacon, form submit
  try { navigator.sendBeacon = function (u) { ghi('beacon', u); return false; }; } catch (e) {}
  try { HTMLFormElement.prototype.submit = function () { ghi('form.submit', this.action); }; } catch (e) {}
  document.addEventListener('submit', (ev) => { ghi('form submit', ev.target && ev.target.action); ev.preventDefault(); ev.stopImmediatePropagation(); }, true);
  // 4) in và mở cửa sổ (script chụp window.open lúc nạp nên phải chặn TRƯỚC khi nạp)
  window.print = function () { ghi('print', location.href); };
  window.open = function (u) { ghi('window.open', u); return null; };
  // 5) không cho bấm nút in của bảng script, và không cho bấm (tay hay tự động) nút đổi trạng thái đơn của TikTok
  const NUT_DOI_DON = /Sắp xếp vận chuyển|Giao hàng|Xác nhận|In nhãn|Arrange|Ship|Confirm|Print/i;
  window.addEventListener('click', (ev) => {
    const t = ev.target && ev.target.closest && ev.target.closest('#ctt-panel button.btn, #ctt-panel button.pdf, button');
    if (!t) return;
    const laNutIn = t.matches('#ctt-panel button.btn, #ctt-panel button.pdf');
    if (laNutIn || (!t.closest('#ctt-panel,#ctt-banner,#ctt-nho') && NUT_DOI_DON.test(t.innerText || t.textContent || ''))) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      ghi('bấm nút', (t.innerText || t.textContent || '').trim().slice(0, 60));
    }
  }, true);
  const cGoc = HTMLElement.prototype.click;
  HTMLElement.prototype.click = function () {
    if (this.tagName === 'BUTTON' && NUT_DOI_DON.test(this.innerText || this.textContent || '') && !this.closest('#ctt-panel,#ctt-banner,#ctt-nho')) {
      ghi('click() tự động', (this.innerText || this.textContent || '').trim().slice(0, 60)); return;
    }
    return cGoc.apply(this, arguments);
  };
  // 6) bỏ việc in còn dở (nếu có) để bản thử không tự đi tiếp quy trình in
  try { localStorage.removeItem('ctt_JOB_V1'); } catch (e) {}

  if (window.__CAO_IN_DON_TIKTOK) {
    console.error('[THỬ] Đang có bản "' + window.__CAO_IN_DON_TIKTOK + '" chạy từ Tampermonkey. Tắt nó, tải lại trang rồi tiêm lại.');
    return;
  }
  if (!window.__maIndon) { console.warn('[THỬ] Đã cài phần chặn. Giờ dán NGUYÊN nội dung tiktok.user.js vào Console để chạy.'); return; }
  try {
    (0, eval)(String(window.__maIndon));
    console.log('%c[THỬ] Đã nạp bản ' + window.__CAO_IN_DON_TIKTOK + ' ở chế độ CHỈ ĐỌC. Xem window.__thuChan và tdgNhatKy_inDonTiktok()', 'color:#1a9e5a;font-weight:bold');
  } catch (e) {
    console.error('[THỬ] Không eval được (' + e.message + ') — trang có thể chặn eval. Phần chặn đã cài: dán NGUYÊN nội dung tiktok.user.js vào Console.');
  }
})();
