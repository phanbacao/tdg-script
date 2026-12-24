// ==UserScript==
// @name         Giu dang nhap sonmochuong.com admin
// @namespace    tdg-script
// @version      1.0.4
// @description  Giữ trang quản trị sonmochuong.com/admin luôn đăng nhập: cứ 2,5–3,5 phút gõ cửa để phiên không hết hạn; bị văng ra trang đăng nhập thì xin Chrome tài khoản đã lưu, tự điền và đăng nhập (không cần bấm), rồi quay về đúng trang đang làm. Mật khẩu chỉ dùng lúc điền, không lưu, không ghi nhật ký, không gửi đi đâu.
// @match        https://sonmochuong.com/admin/*
// @match        https://www.sonmochuong.com/admin/*
// @match        https://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_notification
// @grant        unsafeWindow
// @connect      sonmochuong.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-smh-admin.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-smh-admin.user.js
// ==/UserScript==

/* ============================================================================
   GIỮ ĐĂNG NHẬP sonmochuong.com/admin — chỉ cài trên Chrome Quatang (máy CAO PC)
   Bản 1.0.4 (24/12/2026, tổng kiểm tra): Cao dặn chung "mỗi bước có dự phòng + một ông làm, một ông kiểm tra".
   - Nhật ký bước: mỗi bước ghi giờ, máy, bản, bước, kết quả, lỗi, phương án đã dùng (A/B/C), mất bao lâu; lưu trong máy,
     tự bỏ dòng quá 7 ngày, tối đa 1000 dòng; không ghi mật khẩu. Xem: menu Tampermonkey "Tải nhật ký giữ đăng nhập SMH".
   - Chỗ hở đã vá: gõ cửa thấy mất phiên mà không tab nào đang ở trang đăng nhập → trước đây chỉ hiện thanh đỏ, không ai
     đăng nhập lại. Nay: tab admin KHÔNG đang soạn (chưa gõ chữ / sửa ô nào) thì tự chuyển sang trang đăng nhập để vào lại
     rồi quay về đúng trang; tab đang soạn thì giữ nguyên chữ, chỉ hiện thanh đỏ + nút đăng nhập ở tab riêng (như cũ).
     Trước khi chuyển, kiểm tab khác đã đăng nhập xong / đang đăng nhập chưa để không đăng nhập trùng.
   - Kiểm lại sau khi vào: 1 phút và 5 phút sau khi tự đăng nhập, gõ cửa kiểm lại; văng lại thì ghi nhật ký + thông báo trên máy.
   - Không vào được (3 lần / 15 phút) hoặc chờ người quá 5 phút → thông báo trên máy (Tampermonkey), ngoài thanh trên trang.
     Chưa báo Lark: script này chưa có đường gửi Lark (chờ anh quyết việc nối nơi tổng canh đơn).
   Bản 1.0.3 (19/12/2026): Cao chọn "B. Tự vào hẳn: script xin Chrome tài khoản đã lưu rồi tự điền".
   - Bị văng: script xin trình quản lý mật khẩu của Chrome (navigator.credentials, kiểu không hỏi) tài khoản đã lưu
     cho sonmochuong.com, điền vào 2 ô rồi tự bấm Đăng nhập. Mật khẩu chỉ nằm trong bộ nhớ lúc điền: không lưu
     (Tampermonkey/localStorage), không ghi nhật ký, không gửi đi đâu ngoài form đăng nhập của chính trang.
   - Chrome không đưa (tắt "Tự động đăng nhập", nhiều tài khoản đã lưu, trình duyệt khác…) → giữ cách cũ: thanh xanh,
     anh bấm 1 lần là vào.
   Bản 1.0.2 (19/12/2026): đo thật trên Chrome Quatang thấy phiên chết ngay sau khi vào lại (11:44 vào xong lại văng
     trong cùng phút; 11:46 hai tab cùng tự đăng nhập). Nguyên nhân khả dĩ: nhiều tab admin cùng bị văng, Chrome nhả chữ
     cho các tab → mấy tab cùng gửi đăng nhập một lúc, lần sau đè lần trước, cookie giữ lại phiên đã bị huỷ → văng tiếp.
   - Khoá chung: chỉ 1 tab được tự đăng nhập; tab khác chờ tab đó xong rồi tự tải lại (không đăng nhập lần 2).
   - Tab ở trang đăng nhập mà tab khác vừa vào xong (< 1 phút) → tải lại trang admin, không đăng nhập lại.
   - Ghi "dấu" mã phiên (6 ký tự băm, không phải mã thật) lúc còn phiên và lúc văng, để biết văng do cookie bị đổi
     hay do web tự huỷ phiên.
   Bản 1.0.1 (19/12/2026): Cao báo "phải bấm mới vào" + "đảm bảo duy trì đăng nhập":
   - Nguyên nhân phải bấm (đã kiểm trên Chrome Quatang): Chrome điền sẵn admin + mật khẩu nhưng GIẤU chữ với mọi
     script (đọc ra rỗng) tới khi có 1 cú bấm/phím thật của người — chính sách bảo mật của Chrome, script không vượt được
     nếu không tự cầm mật khẩu.
   - Phiên 1.0 vẫn hết sau ~12 phút (đăng nhập 11:33, văng trước 11:45) → gõ cửa dày hơn: 2,5–3,5 phút/lần, và gõ từ
     MỌI tab đang mở trên Chrome Quatang (không chỉ Facebook/Lark/Sheet), để chỉ cần Chrome mở là phiên còn sống.
   - Ghi nhật ký "gõ cửa OK từ trang nào" và "mất phiên sau bao lâu" để đo thời gian sống thật của phiên.
   Bản 1.0 (19/12/2026)

   1. Giữ phiên: cứ 8–11 phút, MỘT tab (trang admin, Facebook, Lark hoặc Google Sheet đang mở)
      gõ cửa trang admin bằng 1 yêu cầu nhẹ để phiên không hết hạn. Nhiều tab thì chỉ 1 tab làm.
   2. Bị văng ra trang đăng nhập (kể cả trang lỗi .../module_xxx/login.php): tự chuyển về
      /admin/login.php. Chrome Quatang tự điền tài khoản đã lưu. Nếu Chrome cho script thấy chữ
      đã điền thì script tự bấm Đăng nhập. Chrome thường giấu mật khẩu đã điền tới khi có 1 cú
      bấm thật của người, nên trang hiện thanh xanh "Bấm 1 lần để vào lại": anh bấm 1 lần bất kỳ
      đâu trên trang (hoặc gõ 1 phím) là script tự bấm Đăng nhập.
   3. Vào lại xong: tự quay về trang anh đang mở (hoặc trang anh vừa bấm tới) trước khi bị văng.
      Không quay lại các trang lưu/xoá để khỏi chạy lại thao tác.
   4. Phương án dự phòng: chờ Chrome điền tối đa 20 giây; nút Đăng nhập không chạy thì gửi
      form cách khác; tối đa 3 lần tự đăng nhập / 15 phút, quá thì dừng và hiện thanh đỏ.
      Chrome chưa lưu mật khẩu thì báo để anh tự đăng nhập (script vẫn đưa về trang cũ).
   5. Đang soạn bài mà phiên hết hạn: thanh đỏ trên trang + nút mở tab đăng nhập riêng,
      tab đang soạn giữ nguyên chữ.

   Giao diện: chấm nhỏ góc trái dưới trang admin (xanh = còn phiên, đỏ = mất phiên).
   Bấm chấm: xem tình trạng + nhật ký. Không có link hay mã bí mật nào trong file này.
   ============================================================================ */

(function () {
  'use strict';

  const PHIEN_BAN = '1.0.4';
  const PHUT = 60000;
  const GIU_MIN = 2.5, GIU_MAX = 3.5;        // 1.0.1: phút giữa 2 lần gõ cửa (1.0 là 8–11 phút: phiên vẫn hết sau ~12 phút)
  const THU_TOI_DA = 3, CUA_SO_THU = 15;     // tối đa 3 lần tự đăng nhập / 15 phút
  const CHO_DIEN = 20000;                    // chờ Chrome điền tối đa 20 giây
  const VE_HAN = 5 * PHUT;                   // sau khi đăng nhập, 5 phút còn quay về trang cũ
  const ADMIN = /^\/admin(\/|$)/;
  const KHONG_QUAY_VE = /save|delete|del_|_del|remove|xoa|logout|login|insert|update|upload|export|action=|do=/i;

  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const now = () => Date.now();
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const gio = (t) => new Date(t || now()).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
  function log(m) {
    const a = get('smh_log', []);
    a.push({ t: now(), m: String(m).slice(0, 200) });
    while (a.length > 150) a.shift();
    set('smh_log', a);
    try { console.log('[Giữ đăng nhập SMH admin ' + PHIEN_BAN + '] ' + m); } catch (e) {}
  }

  // 1.0.4: NHẬT KÝ BƯỚC – giờ, máy, bản, bước, kết quả, lỗi, phương án, mất bao lâu. Tự bỏ dòng > 7 ngày, tối đa 1000 dòng.
  const MAY = 'CAOPC';
  function nk(buoc, kq, pa, loi, ms) {
    try {
      const a = get('smh_nk', []);
      a.push({ t: now(), may: get('smh_tenMay', MAY), ban: PHIEN_BAN, buoc, kq, pa: pa || '', loi: loi ? String(loi).replace(/https?:\/\/\S+/g, '[link]').slice(0, 160) : '', ms: ms == null ? null : Math.round(ms) });
      const han = now() - 7 * 24 * 60 * PHUT;
      let bo = 0; while (bo < a.length && a[bo].t < han) bo++;
      set('smh_nk', a.slice(Math.max(bo, a.length - 1000)));
    } catch (e) {}
  }
  const nkChu = (x) => new Date(x.t).toLocaleString('vi-VN') + ' | ' + x.may + ' | ' + x.ban + ' | ' + x.buoc + ' | ' + x.kq + ' | ' + (x.loi || '-') + ' | ' + (x.pa || '-') + ' | ' + (x.ms == null ? '-' : (x.ms / 1000).toFixed(1) + 's');
  function baoMay(chu) {                              // thông báo trên máy, mỗi loại tối đa 1 lần / 30 phút
    const da = get('smh_baoMay', {}); const k = chu.slice(0, 40);
    if (da[k] && now() - da[k] < 30 * PHUT) return;
    da[k] = now(); set('smh_baoMay', da);
    try { GM_notification({ title: 'Giữ đăng nhập sonmochuong.com admin', text: chu, timeout: 0 }); nk('bao_may', 'ok', 'thông báo Tampermonkey', '', null); } catch (e) { nk('bao_may', 'loi', 'thông báo Tampermonkey', e.message, null); }
  }
  function taiNhatKy() {
    const txt = 'NHẬT KÝ BƯỚC (giờ | máy | bản | bước | kết quả | lỗi | phương án | mất bao lâu)\r\n' + get('smh_nk', []).map(nkChu).join('\r\n') +
      '\r\n\r\nNHẬT KÝ CHI TIẾT\r\n' + get('smh_log', []).map((x) => new Date(x.t).toLocaleString('vi-VN') + ' – ' + x.m).join('\r\n');
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); a.download = 'Nhat ky Giu dang nhap SMH admin.txt'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 2000); } catch (e) {}
  }

  // Dấu mã phiên: băm ngắn của cookie PHPSESSID (chỉ để so sánh, không lưu mã thật)
  const dauPhien = () => { const v = (document.cookie.match(/(?:^|;\s*)PHPSESSID=([^;]+)/) || [])[1] || ''; if (!v) return 'không có'; let h = 5381; for (let i = 0; i < v.length; i++) h = ((h << 5) + h + v.charCodeAt(i)) >>> 0; return h.toString(16).slice(-6); };
  const phutTruoc = (t) => t ? Math.round((now() - t) / PHUT) + ' phút trước' : 'chưa có';
  const laSmh = /(^|\.)sonmochuong\.com$/.test(location.host);
  const laAdmin = laSmh && ADMIN.test(location.pathname);
  const goc = laSmh ? location.origin : 'https://sonmochuong.com';
  const KIEM_URL = goc + '/admin/index.php';
  const laTrangLogin = () => laAdmin && /\/admin\/login\.php$/i.test(location.pathname);
  const laTrangVang = () => laAdmin && /\/admin\/.+\/login\.php$/i.test(location.pathname); // .../module_xxx/login.php (lỗi của web)
  const anToan = (u) => { try { const x = new URL(u, location.href); return /(^|\.)sonmochuong\.com$/.test(x.host) && ADMIN.test(x.pathname) && !KHONG_QUAY_VE.test(x.pathname + x.search) && !/\/login(_test)?\.php$/i.test(x.pathname); } catch (e) { return false; } };

  /* ----------------------------- 1. gõ cửa giữ phiên ----------------------------- */
  // Kết quả: true = còn phiên, false = đã văng, null = chưa rõ (mất mạng…)
  function goCua() {
    return new Promise((res) => {
      const xong = (url, st, text) => {
        if (/\/login\.php/i.test(url || '')) return res(false);
        if (/name=["']?txtPWD/i.test(text || '')) return res(false);
        if (st === 200 && /logout/i.test(text || '')) return res(true);
        return res(null);
      };
      if (laSmh) {
        fetch(KIEM_URL, { credentials: 'same-origin', cache: 'no-store' })
          .then((r) => r.text().then((t) => xong(r.url, r.status, t)))
          .catch(() => res(null));
        return;
      }
      try {
        GM_xmlhttpRequest({
          method: 'GET', url: KIEM_URL, timeout: 30000, headers: { 'Cache-Control': 'no-cache' },
          onload: (r) => xong(r.finalUrl, r.status, r.responseText),
          onerror: () => res(null), ontimeout: () => res(null),
        });
      } catch (e) { res(null); }
    });
  }

  async function luotGiu(bamTay) {
    if (!bamTay && now() < get('smh_next', 0)) return;
    if (!bamTay && now() - get('smh_khoa', 0) < 2 * PHUT) return;      // tab khác đang làm
    set('smh_khoa', now());
    set('smh_next', now() + (GIU_MIN + Math.random() * (GIU_MAX - GIU_MIN)) * PHUT);
    const tGo = now();
    const kq = await goCua();
    nk('go_cua', kq === true ? 'ok' : kq === false ? 'mat_phien' : 'chua_ro', laSmh ? 'A: từ trang admin' : 'A: từ tab ' + location.host, kq === null ? 'mất mạng / web không trả lời' : '', now() - tGo);
    kiemSauVao(kq);
    set('smh_khoa', 0);
    if (kq === true) {
      const cu = get('smh_trang', '');
      set('smh_trang', 'ok'); set('smh_ok', now()); set('smh_vangTu', 0);
      const daGhi = get('smh_ok_host', {});
      if (cu !== 'ok' || bamTay || now() - (daGhi[location.host] || 0) > 60 * PHUT) { daGhi[location.host] = now(); set('smh_ok_host', daGhi); log('giữ phiên OK (từ ' + location.host + ')'); }
    } else if (kq === false) {
      // Trang khác (Facebook/Lark) có thể không mang theo phiên: chỉ tin kết quả "văng" khi gõ từ chính trang admin
      if (laAdmin) { if (get('smh_trang', '') !== 'vang') log('PHÁT HIỆN MẤT PHIÊN khi gõ cửa (lần OK cuối ' + phutTruoc(get('smh_ok', 0)) + ')'); set('smh_trang', 'vang'); if (!get('smh_vangTu', 0)) set('smh_vangTu', now()); tuVaoLai('gõ cửa thấy mất phiên'); }
      else if (now() - get('smh_log_ngoai', 0) > 60 * PHUT) { set('smh_log_ngoai', now()); log('gõ cửa từ ' + location.host + ': web trả trang đăng nhập (có thể tab này không mang phiên) → để trang admin tự kiểm'); }
    } else {
      set('smh_next', now() + 2 * PHUT);
      log('gõ cửa chưa rõ kết quả (mất mạng?) → 2 phút sau thử lại'); nk('go_cua', 'cho', 'C: dừng an toàn, 2 phút sau thử lại', 'chưa rõ kết quả', null);
    }
    veCham();
  }

  // 1.0.4: kiểm lại sau khi vào (+1 phút, +5 phút) – "một ông làm, một ông kiểm tra"
  function kiemSauVao(kq) {
    const k = get('smh_kiemSau', null);
    if (!k || kq === null) return;
    const phut = Math.round((now() - k.t) / PHUT * 10) / 10;
    if (kq === false && laAdmin) { set('smh_kiemSau', null); log('KIỂM LẠI: vào xong nhưng văng lại sau ' + phut + ' phút'); nk('kiem_lai', 'van_lai', 'tự đăng nhập lại + thông báo máy', 'văng sau ' + phut + ' phút', null); baoMay('Trang quản trị sonmochuong.com vừa vào lại nhưng ' + phut + ' phút sau lại bị văng. Script tự đăng nhập lại; văng lặp lại thì anh xem giúp.'); return; }
    if (kq === true && now() - k.t >= 50000) {
      nk('kiem_lai', 'ok', 'sau ' + phut + ' phút', '', null);
      if (k.lan === 0) { set('smh_kiemSau', { t: k.t, lan: 1 }); set('smh_next', Math.min(get('smh_next', 0), k.t + 5 * PHUT)); } else set('smh_kiemSau', null);
    }
  }
  // 1.0.4: phương án B khi gõ cửa thấy mất phiên – tab admin không đang soạn thì tự sang trang đăng nhập
  let dangSoan = false;
  // Trang có khung soạn thảo (ô chữ dài, trình soạn bài trong khung, form gửi đi có ô nhập) → coi như đang soạn, không tự chuyển trang
  function coKhungSoan() {
    try {
      if (document.querySelector('textarea, [contenteditable=""], [contenteditable="true"], iframe.cke_wysiwyg_frame, .cke, .mce-tinymce, .tox, .ck-editor, iframe[id*="editor" i]')) return true;
      return [...document.forms].some((f) => (f.method || '').toLowerCase() === 'post' && [...(f.elements || [])].some((e) => /^(text|number|email|url|tel|file)$/.test(e.type || '') || e.tagName === 'SELECT'));
    } catch (e) { return true; }
  }
  function tuVaoLai(lyDo) {
    if (!laAdmin || laTrangLogin()) return;
    if (dangSoan || coKhungSoan()) { nk('vao_lai', 'cho_nguoi', 'C: tab đang soạn → giữ chữ, thanh đỏ', lyDo, null); return; }
    if (now() - get('smh_dn_xong', 0) < 60000) { nk('vao_lai', 'bo_qua', 'tab khác vừa vào xong → tải lại', '', null); log('tab khác vừa đăng nhập xong → tải lại tab này'); location.reload(); return; }
    if (now() - get('smh_dn_khoa', 0) < 25000 || now() - get('smh_chuyenDN', 0) < 60000) { nk('vao_lai', 'bo_qua', 'tab khác đang đăng nhập', '', null); return; }
    set('smh_chuyenDN', now());
    if (anToan(location.href)) set('smh_ve', { url: location.href, t: now() });
    nk('vao_lai', 'chuyen', 'B: tab không soạn → sang trang đăng nhập', lyDo, null);
    log('mất phiên, tab này không đang soạn → sang trang đăng nhập để tự vào lại');
    location.replace(goc + '/admin/login.php');
  }

  if (!laAdmin) {                                // Facebook / Lark / Google Sheet: chỉ gõ cửa, không giao diện
    setTimeout(() => luotGiu(false), 20000 + Math.random() * 20000);
    setInterval(() => luotGiu(false), 60000 + Math.random() * 15000);
    return;
  }

  /* ----------------------------- giao diện nhỏ ----------------------------- */
  let cham = null, thanh = null;
  function veCham() {
    if (!laAdmin || !document.body) return;
    if (!cham) {
      cham = document.createElement('div');
      cham.id = 'gdn-smh-cham';
      cham.style.cssText = 'position:fixed;left:8px;bottom:8px;width:12px;height:12px;border-radius:50%;z-index:2147483646;cursor:pointer;box-shadow:0 0 0 2px #fff,0 1px 4px rgba(0,0,0,.4)';
      cham.title = 'Giữ đăng nhập SMH admin ' + PHIEN_BAN;
      cham.addEventListener('click', xemTinhTrang);
      document.body.appendChild(cham);
    }
    const tt = get('smh_trang', '');
    cham.style.background = tt === 'vang' ? '#e53935' : tt === 'ok' ? '#43a047' : '#9e9e9e';
  }
  function xemTinhTrang() {
    const nk = get('smh_log', []).slice(-12).map((x) => gio(x.t) + '  ' + x.m).join('\n');
    alert('Giữ đăng nhập sonmochuong.com admin ' + PHIEN_BAN + '\n\nTình trạng: ' + ({ ok: 'còn phiên', vang: 'MẤT PHIÊN' }[get('smh_trang', '')] || 'chưa kiểm') +
      '\nLần gõ cửa OK gần nhất: ' + (get('smh_ok', 0) ? gio(get('smh_ok', 0)) : '—') +
      '\nLần gõ cửa tới: ' + (get('smh_next', 0) ? gio(get('smh_next', 0)) : '—') + '\n\nNhật ký gần nhất:\n' + (nk || '(trống)'));
  }
  function hienThanh(mau, chu, nut, khiBam) {
    if (!document.body) return;
    if (!thanh) {
      thanh = document.createElement('div');
      thanh.id = 'gdn-smh-thanh';
      thanh.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483647;padding:14px 18px;font:600 16px/1.4 Arial,sans-serif;color:#fff;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.35)';
      document.body.appendChild(thanh);
    }
    thanh.style.background = mau;
    thanh.textContent = chu + ' ';
    if (nut) {
      const b = document.createElement('button');
      b.textContent = nut;
      b.style.cssText = 'margin-left:10px;padding:6px 14px;font:700 15px Arial,sans-serif;border:0;border-radius:6px;background:#fff;color:#222;cursor:pointer';
      b.addEventListener('click', (e) => { e.preventDefault(); khiBam && khiBam(); });
      thanh.appendChild(b);
    }
  }
  const anThanh = () => { if (thanh) { thanh.remove(); thanh = null; } };
  GM_registerMenuCommand('Xem tình trạng giữ đăng nhập SMH', xemTinhTrang);
  GM_registerMenuCommand('Gõ cửa ngay', () => luotGiu(true));
  GM_registerMenuCommand('Tải nhật ký giữ đăng nhập SMH', taiNhatKy);

  /* ----------------------------- 2. trang bị văng ----------------------------- */
  if (laTrangVang()) {                           // web đưa tới .../module_xxx/login.php (trang lỗi / chờ 2 giây)
    log('bị văng ra ' + location.pathname + ' → chuyển về trang đăng nhập');
    set('smh_trang', 'vang');
    location.replace(goc + '/admin/login.php');
    return;
  }

  /* ----------------------------- 3. trang đăng nhập ----------------------------- */
  const cacLanThu = () => get('smh_thu', []).filter((t) => now() - t < CUA_SO_THU * PHUT);

  let tTrang = now();
  async function trangDangNhap() {
    tTrang = now();
    // Trang này viết HTML lệch: các ô nằm ngoài thẻ form trong cây trang, nên phải lấy qua form.elements (querySelector không thấy)
    const oCua = (x) => [...(x.elements || [])];
    const f = document.forms.frmLogin || [...document.forms].find((x) => oCua(x).some((e) => e.type === 'password'));
    if (!f) { log('trang đăng nhập không thấy ô nhập (web đổi giao diện?)'); return; }
    const oTk = f.elements.txtUser || oCua(f).find((e) => e.type === 'text' || e.type === 'email');
    const oMk = oCua(f).find((e) => e.type === 'password');
    const nut = f.elements.Signin || oCua(f).find((e) => e.type === 'image' || e.type === 'submit');
    if (!oTk || !oMk) { log('trang đăng nhập thiếu ô tài khoản / mật khẩu (web đổi giao diện?)'); return; }
    // 1.0.2: tab khác vừa đăng nhập xong (< 1 phút) → tải lại trang admin, không đăng nhập lần nữa (1 lần/tab/phút)
    let lanTai = 0; try { lanTai = +sessionStorage.getItem('gdn_smh_tai') || 0; } catch (e) {}
    if (now() - get('smh_dn_xong', 0) < 60000 && now() - lanTai > 60000) {
      try { sessionStorage.setItem('gdn_smh_tai', String(now())); } catch (e) {}
      log('tab khác vừa đăng nhập xong → tải lại trang admin, không đăng nhập lần nữa');
      location.replace(goc + '/admin/');
      return;
    }
    if (get('smh_trang', '') !== 'vang') log('bị văng ra trang đăng nhập (lần gõ cửa OK cuối ' + phutTruoc(get('smh_ok', 0)) + '; dấu phiên lúc OK ' + get('smh_fp', '?') + ', bây giờ ' + dauPhien() + ')');
    set('smh_trang', 'vang'); if (!get('smh_vangTu', 0)) set('smh_vangTu', now());

    // Tab đăng nhập riêng (mở từ nút trên trang đang soạn): vào xong thì tự đóng, không quay về
    if (location.hash === '#gdn-rieng') { try { sessionStorage.setItem('gdn_smh_rieng', '1'); } catch (e) {} }
    const tabRieng = (() => { try { return sessionStorage.getItem('gdn_smh_rieng') === '1'; } catch (e) { return false; } })();
    // Chọn trang quay về: trang vừa bấm tới (3 phút) → trang đang mở gần nhất (12 tiếng)
    if (!tabRieng && (!get('smh_ve', null) || now() - get('smh_ve', {}).t > VE_HAN)) {
      const dinh = get('smh_dinh', null), cuoi = get('smh_cuoi', null);
      let ve = '';
      if (dinh && now() - dinh.t < 3 * PHUT && anToan(dinh.url)) ve = dinh.url;
      else if (cuoi && now() - cuoi.t < 12 * 60 * PHUT && anToan(cuoi.url)) ve = cuoi.url;
      set('smh_ve', { url: ve, t: now() });
      if (ve) log('sẽ quay về: ' + ve.replace(/^https?:\/\/[^/]+/, ''));
    }

    // Vừa tự đăng nhập < 40 giây mà lại ở trang đăng nhập → lần trước không vào được
    const vua = get('smh_vua_bam', 0);
    if (vua && now() - vua < 40000) { log('vừa bấm Đăng nhập nhưng web trả lại trang đăng nhập (sai mật khẩu đã lưu?)'); set('smh_vua_bam', 0); }

    if (cacLanThu().length >= THU_TOI_DA) {
      log('đã tự đăng nhập ' + THU_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút không được → dừng');
      nk('dang_nhap', 'dung', 'C: dừng an toàn + thông báo máy', 'đã thử ' + THU_TOI_DA + ' lần / ' + CUA_SO_THU + ' phút', null);
      baoMay('Trang quản trị sonmochuong.com: đã tự đăng nhập ' + THU_TOI_DA + ' lần không vào được. Anh đăng nhập tay giúp (mật khẩu đã lưu có thể sai).');
      hienThanh('#c62828', 'Giữ đăng nhập SMH: đã thử ' + THU_TOI_DA + ' lần không vào được. Anh tự đăng nhập giúp em (mật khẩu đã lưu có thể sai).');
      return;
    }

    let daGui = false;
    const coChu = () => oTk && oMk && oTk.value.trim() && oMk.value;
    const dienSan = () => { try { return oMk.matches(':-webkit-autofill') || oMk.matches(':autofill'); } catch (e) { return false; } };
    // 1.0.2: chờ tab khác đang đăng nhập (khoá 25 giây); xong thì tải lại trang admin
    async function choTabKhac() {
      hienThanh('#1565c0', 'Tab khác đang đăng nhập lại, tab này chờ rồi tự tải lại…');
      const t = now();
      while (now() - t < 30000) {
        await cho(1000);
        if (now() - get('smh_dn_xong', 0) < 60000) { log('tab khác đã đăng nhập xong → tab này tải lại'); location.replace(goc + '/admin/'); return true; }
        if (now() - get('smh_dn_khoa', 0) >= 25000) break;
      }
      anThanh();
      return false;
    }
    async function gui(lyDo) {
      if (daGui || !coChu()) return false;
      if (now() - get('smh_dn_khoa', 0) < 25000) { daGui = true; if (await choTabKhac()) return true; daGui = false; if (!coChu()) return false; }
      daGui = true;
      set('smh_dn_khoa', now());
      set('smh_thu', cacLanThu().concat(now()));
      set('smh_vua_bam', now());
      log('tự bấm Đăng nhập (' + lyDo + ')'); nk('bam_dang_nhap', 'ok', lyDo, '', now() - tTrang);
      hienThanh('#1565c0', 'Đang đăng nhập lại…');
      try { if (f.requestSubmit) { nut && nut.form === f ? f.requestSubmit(nut) : f.requestSubmit(); } else if (nut) nut.click(); else f.submit(); }
      catch (e) { try { nut ? nut.click() : f.submit(); } catch (e2) { try { HTMLFormElement.prototype.submit.call(f); } catch (e3) {} } }
      // Phương án B: 6 giây sau vẫn đứng yên trên trang này thì gửi form trực tiếp
      setTimeout(() => { if (document.contains(f) && laTrangLogin()) { log('nút Đăng nhập không chạy → gửi form trực tiếp'); nk('bam_dang_nhap', 'loi', 'B: gửi form trực tiếp', 'nút không chạy sau 6 giây', 6000); try { HTMLFormElement.prototype.submit.call(f); } catch (e) {} } }, 6000);
      return true;
    }

    // Người tự bấm Đăng nhập: vẫn ghi để quay về trang cũ
    f.addEventListener('submit', () => { if (!daGui) { daGui = true; set('smh_vua_bam', now()); log('người tự bấm Đăng nhập'); } }, true);

    // 1.0.3: xin Chrome tài khoản đã lưu (không hỏi) → tự điền → tự đăng nhập. Không lưu, không ghi mật khẩu.
    async function xinChrome(kieu, han) {
      const cacNav = [];
      try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow.navigator) cacNav.push(unsafeWindow.navigator); } catch (e) {}
      cacNav.push(navigator);
      for (const nav of cacNav) {
        try {
          if (!nav.credentials || !nav.credentials.get) continue;
          const c = await Promise.race([nav.credentials.get({ password: true, mediation: kieu }), cho(han).then(() => 'het_gio')]);
          if (c === 'het_gio') return { loi: 'Chrome chưa trả lời sau ' + Math.round(han / 1000) + ' giây' };
          if (c && c.type === 'password' && c.id && c.password) return { c };
          return { loi: 'Chrome không đưa tài khoản (' + kieu + ')' };
        } catch (e) { var loiCuoi = e && e.name ? e.name : 'lỗi'; }
      }
      return { loi: 'trình duyệt không cho xin tài khoản' + (typeof loiCuoi !== 'undefined' ? ' (' + loiCuoi + ')' : '') };
    }
    function dienVao(o, v) {
      try {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(o, v);
      } catch (e) { o.value = v; }
      o.dispatchEvent(new Event('input', { bubbles: true }));
      o.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (!(now() - get('smh_dn_khoa', 0) < 25000)) {
      const tX = now();
      let kq = await xinChrome('silent', 8000);
      nk('lay_mat_khau', kq.c ? 'ok' : 'loi', 'A: Chrome (không hỏi)', kq.c ? '' : kq.loi, now() - tX);
      if (!kq.c) {
        if (now() - get('smh_dn_xong', 0) < 60000) { nk('dang_nhap', 'bo_qua', 'tab khác vừa vào xong → tải lại', '', null); location.replace(goc + '/admin/'); return; }
        log(kq.loi + ' → thử lại kiểu "có thể hỏi"'); const tY = now(); kq = await xinChrome('optional', 15000);
        nk('lay_mat_khau', kq.c ? 'ok' : 'loi', 'B: Chrome (hiện bảng chọn)', kq.c ? '' : kq.loi, now() - tY);
      }
      if (kq.c) {
        let c = kq.c; kq = null;
        dienVao(oTk, c.id); dienVao(oMk, c.password);
        c = null;                                       // không giữ mật khẩu lại
        await cho(300);
        if (await gui('Chrome đưa tài khoản đã lưu')) return;
        log('đã điền nhưng chưa gửi được → chuyển sang cách 1 cú bấm');
      } else log(kq.loi + ' → chuyển sang cách 1 cú bấm');
    } else if (await choTabKhac()) return;          // tab khác đang đăng nhập: chờ xong rồi tải lại

    // 1.0.4: trước mỗi phương án tiếp theo, kiểm tab khác đã vào xong chưa (tránh đăng nhập trùng)
    const tabKhacDaVao = () => { const x = get('smh_dn_xong', 0); if (x > tTrang && now() - x < 60000) { nk('dang_nhap', 'bo_qua', 'tab khác vừa vào xong → tải lại', '', now() - tTrang); log('tab khác đã đăng nhập xong → tab này tải lại'); location.replace(goc + '/admin/'); return true; } return false; };
    if (tabKhacDaVao()) return;
    // Chờ Chrome điền
    const t0 = now();
    while (now() - t0 < CHO_DIEN) {
      if (tabKhacDaVao()) return;
      if (coChu()) { await cho(400); if (await gui('Chrome đã điền sẵn')) return; }
      if (dienSan()) break;                       // Chrome điền nhưng giấu chữ → cần 1 cú bấm của người
      await cho(500);
    }
    if (daGui) return;

    if (dienSan() || !coChu()) {
      const coLuu = dienSan();
      log(coLuu ? 'Chrome đã điền sẵn nhưng giấu chữ tới khi người bấm → chờ 1 cú bấm' : 'Chrome chưa điền tài khoản (chưa lưu mật khẩu?) → chờ người');
      nk('lay_mat_khau', 'cho_nguoi', 'C: chờ 1 cú bấm của người', coLuu ? 'Chrome giấu chữ đã điền' : 'Chrome chưa điền', now() - tTrang);
      const henBao = setTimeout(() => { if (!daGui) baoMay('Trang quản trị sonmochuong.com bị văng, đang chờ anh bấm 1 lần trên trang đăng nhập (Chrome Quatang) để vào lại.'); }, 5 * PHUT);
      hienThanh(coLuu ? '#2e7d32' : '#ef6c00',
        coLuu ? 'Phiên quản trị đã hết. Chrome đã điền sẵn tài khoản: anh bấm 1 lần bất kỳ đâu trên trang (hoặc nút này) là tự vào lại và quay về trang đang làm.'
              : 'Phiên quản trị đã hết và Chrome chưa điền sẵn tài khoản: anh tự đăng nhập, xong em đưa về trang đang làm.',
        coLuu ? 'Vào lại' : '', () => {});
      const khiNguoiBam = async () => {
        for (let i = 0; i < 12 && !daGui; i++) { if (coChu()) { await cho(150); await gui('sau cú bấm của người'); return; } await cho(250); }
      };
      ['pointerdown', 'keydown', 'mousedown', 'touchstart'].forEach((ev) => document.addEventListener(ev, khiNguoiBam, true));
      // Dự phòng: tự kiểm lại mỗi 3 giây trong 10 phút (Chrome có thể nhả chữ sau)
      const t1 = now();
      while (!daGui && now() - t1 < 10 * PHUT) { await cho(3000); if (tabKhacDaVao()) { clearTimeout(henBao); return; } if (coChu()) { await gui('Chrome nhả chữ'); return; } }
    }
  }

  /* ----------------------------- 4. trang admin bình thường ----------------------------- */
  function trangAdmin() {
    const coPhien = !!document.querySelector('a[href*="logout"]') || /logout/i.test(document.body ? document.body.innerHTML.slice(0, 200000) : '');
    if (coPhien) {
      const cu = get('smh_trang', '');
      set('smh_trang', 'ok'); set('smh_ok', now()); set('smh_thu', []); set('smh_vangTu', 0);
      const vua = get('smh_vua_bam', 0);
      const fp = dauPhien();
      if (vua && now() - vua < 2 * PHUT) {
        log('ĐÃ ĐĂNG NHẬP LẠI THÀNH CÔNG (dấu phiên mới ' + fp + ')'); set('smh_vua_bam', 0); set('smh_dn_xong', now()); set('smh_dn_khoa', 0);
        nk('dang_nhap', 'ok', 'vào lại', '', get('smh_vangTu', 0) ? now() - get('smh_vangTu', 0) : null);
        set('smh_kiemSau', { t: now(), lan: 0 }); set('smh_next', now() + 60000);      // 1.0.4: kiểm lại sau 1 phút, 5 phút
      }
      else if (get('smh_fp', '') && get('smh_fp', '') !== fp) log('mã phiên trong cookie đổi mà không do script đăng nhập: ' + get('smh_fp', '') + ' → ' + fp);
      else if (cu === 'vang') log('phiên đã có lại');
      set('smh_fp', fp);
      let rieng = false; try { rieng = sessionStorage.getItem('gdn_smh_rieng') === '1'; sessionStorage.removeItem('gdn_smh_rieng'); } catch (e) {}
      if (rieng) {                                  // tab đăng nhập riêng: xong việc thì đóng, tab đang soạn tự tắt thanh đỏ
        log('tab đăng nhập riêng: đã vào lại → đóng tab');
        hienThanh('#2e7d32', 'Đã đăng nhập lại. Anh quay về tab đang soạn để lưu bài. Tab này tự đóng.');
        setTimeout(() => { try { window.close(); } catch (e) {} }, 2500);
        return;
      }
      // Quay về trang cũ
      const ve = get('smh_ve', null);
      if (ve && now() - ve.t < VE_HAN) {
        set('smh_ve', null);
        if (ve.url && anToan(ve.url) && ve.url.replace(/#.*$/, '') !== location.href.replace(/#.*$/, '')) {
          log('quay về trang đang làm: ' + ve.url.replace(/^https?:\/\/[^/]+/, ''));
          location.replace(ve.url);
          return;
        }
      }
    }
    // 1.0.4: đánh dấu tab đang soạn (người gõ chữ / sửa ô) → khi mất phiên không tự chuyển trang, giữ chữ
    ['input', 'change', 'keydown'].forEach((ev) => document.addEventListener(ev, (e) => { const o = e.target; if (!e.isTrusted || !o) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test(o.tagName || '') || o.isContentEditable) dangSoan = true; }, true));
    // Ghi trang đang mở (chỉ trang xem/sửa, không ghi trang lưu/xoá)
    if (anToan(location.href)) set('smh_cuoi', { url: location.href, t: now() });
    // Ghi trang người sắp bấm tới (để bị văng giữa đường vẫn đưa về đúng trang đó)
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a || /^javascript:/i.test(a.getAttribute('href') || '')) return;
      if (anToan(a.href)) set('smh_dinh', { url: a.href, t: now() });
    }, true);
    // Phiên hết khi đang ở trang (vd đang soạn bài): báo, không tải lại trang
    setInterval(() => {
      if (get('smh_trang', '') === 'vang') {
        if (!thanh) {
          hienThanh('#c62828', 'Phiên quản trị đã hết. Đừng bấm Lưu ở tab này lúc này (chữ sẽ mất): bấm nút để đăng nhập ở tab riêng, xong quay lại đây lưu bình thường.',
            'Đăng nhập ở tab riêng', () => { window.open(goc + '/admin/login.php#gdn-rieng', '_blank'); });
        }
      } else if (thanh) anThanh();
    }, 3000);
  }

  veCham();
  // Để kiểm từ xa: bản đang chạy + 20 dòng nhật ký cuối gắn vào thẻ html của trang admin (không có mật khẩu trong nhật ký)
  const ganNhatKy = () => { try { document.documentElement.setAttribute('data-gdn-smh', PHIEN_BAN); document.documentElement.setAttribute('data-gdn-smh-log', JSON.stringify(get('smh_log', []).slice(-20).map((x) => gio(x.t) + ' ' + x.m))); document.documentElement.setAttribute('data-gdn-smh-nk', JSON.stringify(get('smh_nk', []).slice(-30).map(nkChu))); } catch (e) {} };
  ganNhatKy(); setInterval(ganNhatKy, 30000);
  if (laTrangLogin()) {
    trangDangNhap();
  } else {
    trangAdmin();
  }
  // Gõ cửa định kỳ (khoá chung giữa các tab)
  if (!laTrangLogin()) {
    setTimeout(() => luotGiu(false), 15000 + Math.random() * 15000);
    setInterval(() => luotGiu(false), 60000 + Math.random() * 15000);
  }
})();
