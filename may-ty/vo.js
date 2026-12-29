// ==UserScript==
// @name         TDG máy Ty — canh đơn hoả tốc + Note fulfillment
// @namespace    sonmochuong.mayty
// @version      __BAN__
// @description  1 script cho cả Shopee và TikTok: canh đơn hoả tốc (báo nhóm Lark qua nơi tổng) + Note fulfillment (banner, tô màu, Note trên trang đơn). Chỉ phần của sàn đang mở mới chạy; mỗi phần chạy riêng, phần này lỗi không kéo phần kia. Tự lấy phần mới từ GitHub ~10 phút/lần. Tự tải lại trang khi Tampermonkey mất kết nối.
// @match        https://banhang.shopee.vn/*
// @match        https://accounts.shopee.vn/*
// @match        https://seller-vn.tiktok.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_openInTab
// @grant        GM_cookie
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @connect      banhang.shopee.vn
// @connect      seller-vn.tiktok.com
// @connect      open.larksuite.com
// @connect      hc-ping.com
// @connect      raw.githubusercontent.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @run-at       document-start
// @noframes
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/may-ty/tdg-may-ty.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/may-ty/tdg-may-ty.user.js
// ==/UserScript==

/* TDG máy Ty __BAN__ (29/12/2026) — anh Cao 29/12: "B nhé" (1 script cho cả Shopee và TikTok) + "hãy viết".
   File này do may-ty/build.js ghép từ 4 script gốc; KHÔNG sửa tay phần giữa, sửa script gốc rồi chạy lại build.js.
   - Vỏ (phần này): chọn phần chạy theo trang, chạy mỗi phần trong khung riêng (try/catch, kho GM riêng tiền tố
     "m:<tên phần>:"), lấy bản mới của từng phần từ GitHub, canh "còn sống" của Tampermonkey.
   - 4 phần (mã nguyên của script gốc, cùng số bản): canh-shopee (canh-don/shopee.user.js), note-shopee
     (note-fulfillment/shopee.user.js) trên banhang.shopee.vn; canh-tiktok (canh-don/tiktok.user.js), note-tiktok
     (note-fulfillment/tiktok.user.js) trên seller-vn.tiktok.com. Trang của sàn này không khởi động mã của sàn kia.
   - Không chạy đôi: Note gốc tự nhường nhau qua cờ window.__NOTE_FULFILLMENT (vỏ cho phần Note chạy trên window của
     trang nên cờ dùng chung với bản Note cài riêng). Canh đơn: vỏ chờ 10 giây, thấy dấu của bản canh cài riêng
     (#__hoatoc_badge, #__canh_nhe, #__hoatoc_cham, cờ window.__TDG_CANH_*) thì không chạy phần canh trên trang đó;
     bản cài riêng hiện ra sau thì tải lại trang 1 lần (lần sau bản cài riêng chạy trước, vỏ nhường).
   - Phương án B cho phần mới: GitHub lỗi / bản tải về lỗi cú pháp / tên khác / chạy ném lỗi -> chạy bản đóng sẵn
     trong file này. Phần chạy lỗi 2 lần trên 1 bản -> bỏ bản đó, dùng bản đóng sẵn.
   - Canh còn sống: mỗi 60 giây thử ghi/đọc kho GM; hỏng 3 lần liền (Tampermonkey cập nhật/khởi động lại làm trang
     mất kết nối, biểu tượng xám) -> tải lại trang (không tải khi ô nhập đang có chữ, thử lại sau). Dự phòng ngoài
     Tampermonkey: nơi tổng thấy máy im thì báo thay + máy khác canh song song. */

(function () {
  'use strict';
  const VO_BAN = '__BAN__';
  const HOST = location.host;
  const SAN = /(^|\.)shopee\.vn$/.test(HOST) ? 'shopee' : HOST === 'seller-vn.tiktok.com' ? 'tiktok' : '';
  if (!SAN) return;
  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const GOC = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/';

  // ---------- nhật ký vỏ (kho GM, 200 dòng; xem: menu "TDG máy Ty: nhật ký vỏ") ----------
  function nk(m) {
    const d = new Date(), s = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + d.toTimeString().slice(0, 8) + '  ' + HOST + '  ' + m;
    try { console.log('[TDG máy Ty] ' + m); } catch (e) {}
    try { const a = JSON.parse(GM_getValue('vo_nk', '[]') || '[]'); a.push(s); GM_setValue('vo_nk', JSON.stringify(a.slice(-200))); } catch (e) {}
  }
  function soSanh(a, b) {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q ? 1 : -1; }
    return 0;
  }
  function the(src, k) { const h = /\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(String(src || '')); if (!h) return ''; const m = new RegExp('^\\s*//\\s*@' + k + '[ \\t]+(.+?)\\s*$', 'm').exec(h[1]); return m ? m[1] : ''; }
  function quyen(src) {
    const h = /\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(String(src || '')); if (!h) return [];
    return (h[1].match(/^\s*\/\/\s*@(grant|connect|require|resource)[ \t]+.+$/gm) || []).map(function (s) { return s.replace(/^\s*\/\/\s*/, '').replace(/\s+/g, ' ').trim(); });
  }
  const QUYEN_VO = ['grant GM_xmlhttpRequest', 'grant GM_setValue', 'grant GM_getValue', 'grant GM_deleteValue', 'grant GM_openInTab', 'grant GM_cookie',
    'grant GM_registerMenuCommand', 'grant unsafeWindow', 'grant none', 'connect banhang.shopee.vn', 'connect seller-vn.tiktok.com', 'connect open.larksuite.com',
    'connect hc-ping.com', 'connect raw.githubusercontent.com', 'connect script.google.com', 'connect script.googleusercontent.com'];

  // ---------- kho GM riêng cho từng phần ----------
  function shim(ten, src) {
    const P = 'm:' + ten + ':';
    return {
      GM_getValue: function (k, d) { const v = GM_getValue(P + k); return v === undefined ? d : v; },
      GM_setValue: function (k, v) { return GM_setValue(P + k, v); },
      GM_deleteValue: function (k) { return GM_deleteValue(P + k); },
      GM_xmlhttpRequest: GM_xmlhttpRequest,
      GM_openInTab: GM_openInTab,
      GM_cookie: typeof GM_cookie !== 'undefined' ? GM_cookie : undefined,
      GM_registerMenuCommand: function (chu, fn) { return GM_registerMenuCommand('[' + ten + '] ' + chu, fn); },
      GM_info: { script: { name: the(src, 'name'), version: the(src, 'version'), namespace: 'sonmochuong.mayty' }, scriptMetaStr: (/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(src) || ['', ''])[1], vo: VO_BAN },
    };
  }
  // Chạy mã 1 phần trong khung riêng. Phần Canh: __TDG_NAP_CHA__ có giá trị -> bộ nạp nhanh của phần coi mình là bản con,
  // không tự hỏi GitHub (vỏ lo việc đó). Phần Note: window = window của trang (@grant none ở bản gốc).
  function chayMa(ma, ten, s, la_note, ban) {
    const __TDG_NAP_CHA__ = { ban: ban, cai: ban, vo: VO_BAN };
    const GM_getValue = s.GM_getValue, GM_setValue = s.GM_setValue, GM_deleteValue = s.GM_deleteValue, GM_xmlhttpRequest = s.GM_xmlhttpRequest,
      GM_openInTab = s.GM_openInTab, GM_cookie = s.GM_cookie, GM_registerMenuCommand = s.GM_registerMenuCommand, GM_info = s.GM_info;
    if (la_note) {
      // phần Note chạy trên đối tượng của trang (bản gốc @grant none): window, fetch, XMLHttpRequest, localStorage của trang
      return (new Function('window', 'self', 'globalThis', 'unsafeWindow', 'XMLHttpRequest', 'fetch', 'localStorage', '__ma',
        '"use strict"; return eval(__ma + "\\n//# sourceURL=may-ty-' + ten + '-' + ban + '.js");'))(W, W, W, W, W.XMLHttpRequest, W.fetch.bind(W), W.localStorage, ma);
    }
    return eval(ma + '\n//# sourceURL=may-ty-' + ten + '-' + ban + '.js');
  }

  const MOD = {};
  /*__MODULES__*/

  // ---------- chọn bản cho từng phần: bản cất từ GitHub (mới hơn, chưa hỏng) hoặc bản đóng sẵn ----------
  function docCat(ten) { try { const c = GM_getValue('cat:' + ten); return c && typeof c === 'object' && typeof c.ma === 'string' ? c : null; } catch (e) { return null; } }
  function docHong(ten) { try { return GM_getValue('hong:' + ten) || {}; } catch (e) { return {}; } }
  function danhHong(ten, ban, loi) {
    const h = docHong(ten); const x = h[ban] || { lan: 0 }; x.lan++; x.loi = String(loi).slice(0, 200); x.t = Date.now(); h[ban] = x;
    try { GM_setValue('hong:' + ten, h); } catch (e) {} nk(ten + ' bản ' + ban + ' lỗi khi chạy (' + x.lan + '): ' + x.loi);
  }
  function kiemMa(ten, src) {
    const m = MOD[ten]; if (!m) return 'không có phần ' + ten;
    if (the(src, 'name') !== m.name) return 'sai tên (' + the(src, 'name') + ')';
    const ban = the(src, 'version'); if (!/^\d+(\.\d+)*$/.test(ban)) return 'không đọc được số bản';
    const la = quyen(src).filter(function (q) { return QUYEN_VO.indexOf(q) < 0; });
    if (la.length) return 'bản mới cần quyền vỏ chưa có (' + la.join(', ') + ') — chờ cập nhật vỏ';
    if (/^\s*\/\/\s*@(require|resource)/m.test(src)) return 'bản mới dùng @require/@resource';
    try { new Function(src); } catch (e) { return e && e.name === 'EvalError' ? 'CSP' : 'lỗi cú pháp: ' + e.message; }
    return '';
  }
  function chon(ten) {
    const m = MOD[ten], c = docCat(ten), h = docHong(ten);
    if (c && soSanh(c.ban, m.ban) > 0 && !(h[c.ban] && h[c.ban].lan >= 2)) return { ban: c.ban, ma: c.ma, nguon: 'GitHub' };
    return { ban: m.ban, ma: null, nguon: 'đóng sẵn' };
  }
  function khoiDong(ten) {
    const m = MOD[ten]; const b = chon(ten);
    const s = shim(ten, b.ma || m.meta);
    try {
      if (b.ma) chayMa(b.ma, ten, s, m.note, b.ban); else m.chay(s, W, { ban: m.ban, cai: m.ban, vo: VO_BAN });
      nk(ten + ' chạy bản ' + b.ban + ' (' + b.nguon + ')');
      try { W['__TDG_MAY_TY_' + ten.replace('-', '_')] = b.ban; } catch (e) {}
    } catch (e) {
      const chu = (e && e.name || 'Lỗi') + ': ' + (e && e.message || e);
      if (b.ma) {
        if (e && e.name === 'EvalError') nk(ten + ': trang chặn chạy mã tải về (CSP) -> dùng bản đóng sẵn ' + m.ban); else danhHong(ten, b.ban, chu);
        try { m.chay(s, W, { ban: m.ban, cai: m.ban, vo: VO_BAN }); nk(ten + ' -> chạy lại bản đóng sẵn ' + m.ban); }
        catch (e2) { nk(ten + ' bản đóng sẵn ' + m.ban + ' cũng lỗi: ' + (e2 && e2.message)); }
      } else nk(ten + ' bản đóng sẵn ' + m.ban + ' lỗi: ' + chu);
    }
  }

  // ---------- lấy bản mới từ GitHub ~10 phút/lần (cả máy chung 1 lượt, chỉ phần của sàn đang mở) ----------
  function kiemGitHub() {
    let lan = 0; try { lan = Number(GM_getValue('kiem_luc:' + SAN, 0)) || 0; } catch (e) {}
    if (Date.now() - lan < 9 * 60000) return;
    try { GM_setValue('kiem_luc:' + SAN, Date.now()); } catch (e) {}
    Object.keys(MOD).filter(function (t) { return MOD[t].san === SAN; }).forEach(function (ten) {
      const m = MOD[ten];
      GM_xmlhttpRequest({ method: 'GET', url: GOC + m.duong + '?t=' + Date.now(), timeout: 30000, headers: { 'Cache-Control': 'no-cache' },
        onload: function (r) {
          try {
            if (r.status !== 200 || !r.responseText) { nk(ten + ': GitHub trả mã ' + r.status); return; }
            const src = String(r.responseText), ban = the(src, 'version'), c = docCat(ten);
            if (soSanh(ban, m.ban) <= 0) { if (c) { GM_deleteValue('cat:' + ten); nk(ten + ': GitHub ' + ban + ' không mới hơn bản đóng sẵn ' + m.ban + ' -> bỏ bản cất ' + c.ban); } return; }
            if (c && c.ban === ban) return;
            const ly = kiemMa(ten, src);
            if (ly) { nk(ten + ': chưa cất bản ' + ban + ': ' + ly); return; }
            GM_setValue('cat:' + ten, { ban: ban, ma: src, t: Date.now() });
            nk(ten + ': đã cất bản ' + ban + ' từ GitHub — trang tải lại là chạy');
          } catch (e) { nk(ten + ': lỗi đọc GitHub ' + e.message); }
        },
        onerror: function () { nk(ten + ': mất kết nối GitHub'); }, ontimeout: function () { nk(ten + ': GitHub quá lâu'); } });
    });
  }
  // Có bản cất mới hơn bản đang chạy: tab chỉ để canh (trang nhẹ robots.txt, đang ẩn) thì tải lại ngay; trang đơn nhân sự
  // đang dùng thì chờ lần tải lại tự nhiên (phần Canh tự làm mới 2–3 giờ/lần) để không làm gián đoạn.
  function apBanMoi() {
    const dangChay = {}; Object.keys(MOD).forEach(function (t) { try { dangChay[t] = W['__TDG_MAY_TY_' + t.replace('-', '_')]; } catch (e) {} });
    const moi = Object.keys(MOD).filter(function (t) { const c = docCat(t); return MOD[t].san === SAN && c && dangChay[t] && soSanh(c.ban, dangChay[t]) > 0 && !(docHong(t)[c.ban] && docHong(t)[c.ban].lan >= 2); });
    if (!moi.length) return;
    if (/\/robots\.txt$/.test(location.pathname) && document.visibilityState !== 'visible') { nk('tải lại để chạy bản mới: ' + moi.join(', ')); location.reload(); }
  }

  // ---------- canh "còn sống" của Tampermonkey ----------
  let hongLien = 0;
  function oDangGo() { const a = document.activeElement; return !!(a && (a.isContentEditable || (/^(INPUT|TEXTAREA)$/.test(a.tagName) && String(a.value || '').length))); }
  function canhSong() {
    let ok = false;
    try { const v = Date.now(); GM_setValue('song', v); ok = Number(GM_getValue('song', 0)) === v; } catch (e) { ok = false; }
    if (ok) { if (hongLien >= 3) nk('kho GM trả lời lại sau ' + hongLien + ' lần hỏng'); hongLien = 0; return; }
    hongLien++;
    try { console.log('[TDG máy Ty] kho GM không trả lời (' + hongLien + ')'); } catch (e) {}
    if (hongLien >= 3 && !oDangGo()) { try { W.sessionStorage.setItem('tdg_may_ty_tai_lai', String(Date.now())); } catch (e) {} location.reload(); }
  }

  // ---------- không chạy đôi với bản canh cài riêng ----------
  function coCanhRieng() {
    return !!(document.getElementById('__hoatoc_badge') || document.getElementById('__canh_nhe') || document.getElementById('__hoatoc_cham') ||
      (W.__TDG_CANH_RIENG && W.__TDG_CANH_RIENG[SAN]));
  }

  function batDau() {
    const tenNote = 'note-' + SAN, tenCanh = 'canh-' + SAN;
    // Note: TikTok cần chạy sớm (bắt phản hồi đơn của trang) -> khởi động ngay lúc document-start; Shopee như bản gốc (document-idle).
    if (SAN === 'tiktok' && HOST === 'seller-vn.tiktok.com') khoiDong(tenNote);
    const sauKhiDung = function () {
      if (SAN === 'shopee' && HOST === 'banhang.shopee.vn') khoiDong(tenNote);
      setTimeout(function () {
        if (coCanhRieng()) { nk(tenCanh + ': trang đã có bản canh cài riêng -> phần canh của vỏ không chạy trên trang này'); return; }
        khoiDong(tenCanh);
        // bản canh cài riêng hiện ra sau phần canh của vỏ -> tải lại 1 lần (bản cài riêng chạy trước, vỏ nhường)
        let lan = 0; const t = setInterval(function () {
          if (++lan > 20) { clearInterval(t); return; }
          const dau = document.querySelectorAll('#__hoatoc_badge').length;
          if (dau > 1) { clearInterval(t); let da = 0; try { da = Number(W.sessionStorage.getItem('tdg_may_ty_doi')) || 0; } catch (e) {}
            if (Date.now() - da > 30 * 60000) { nk(tenCanh + ': thấy 2 bản canh cùng chạy -> tải lại để bản cài riêng chạy trước'); try { W.sessionStorage.setItem('tdg_may_ty_doi', String(Date.now())); } catch (e) {} location.reload(); } }
        }, 15000);
      }, 10000);
      setTimeout(kiemGitHub, (60 + Math.random() * 60) * 1000);
      setInterval(kiemGitHub, (120 + Math.random() * 60) * 1000);
      setInterval(apBanMoi, 5 * 60000);
      setInterval(canhSong, 60000);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sauKhiDung); else sauKhiDung();
    try {
      GM_registerMenuCommand('TDG máy Ty ' + VO_BAN + ': nhật ký vỏ', function () {
        let a = []; try { a = JSON.parse(GM_getValue('vo_nk', '[]') || '[]'); } catch (e) {}
        const p = document.createElement('pre');
        p.style.cssText = 'position:fixed;top:8%;left:50%;transform:translateX(-50%);z-index:2147483647;width:min(900px,94vw);max-height:80vh;overflow:auto;background:#1e2128;color:#e8e8e8;padding:12px;border-radius:10px;font:12px/1.45 Consolas,monospace;white-space:pre-wrap';
        p.textContent = 'TDG máy Ty ' + VO_BAN + ' · bấm vào khung để đóng\n\n' + a.slice().reverse().join('\n');
        p.addEventListener('click', function () { p.remove(); }); document.body.appendChild(p);
      });
    } catch (e) {}
  }
  batDau();
})();
