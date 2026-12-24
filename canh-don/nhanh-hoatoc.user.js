// ==UserScript==
// @name         Canh don hoa toc - du phong Nhanh.vn
// @namespace    tdg-script
// @version      1.0.7
// @description  Dự phòng canh đơn hoả tốc qua Nhanh.vn: tự "Tải dữ liệu" đơn hôm nay cho TẤT CẢ gian hàng (Shopee + TikTok 5 phút, Lazada 2 phút 1 lần, 6:00–21:00, chỉnh được) về Nhanh.vn, đọc đơn hoả tốc chưa xử lý và gửi về nơi tổng. Nơi tổng giữ 10 phút, máy canh sàn chưa báo đơn đó thì nơi tổng tự báo nhóm Hoả tốc. Chỉ đọc đơn, không sửa hay huỷ đơn.
// @match        https://nhanh.vn/*
// @match        https://ai.duoke.com/*
// @match        https://pancake.vn/*
// @match        https://www.facebook.com/*
// @match        https://mail.google.com/*
// @match        https://banhang.shopee.vn/*
// @match        https://seller-vn.tiktok.com/*
// @match        https://sellercenter.lazada.vn/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_cookie
// @connect      nhanh.vn
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/nhanh-hoatoc.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/nhanh-hoatoc.user.js
// ==/UserScript==

/* ============================================================================
   DỰ PHÒNG NHANH.VN — Bản 1.0.4 (17/12/2026)
   1.0.4: NẠP NHANH BẢN MỚI TỪ GITHUB, máy không phải bấm gì:
          - Script tự hỏi GitHub 10 phút 1 lần (1 tab/máy), bản mới hợp lệ thì cất vào kho Tampermonkey;
            mở/tải lại trang là chạy bản mới, nơi tổng thấy đúng số bản đang chạy.
          - Tab Nhanh.vn tự tải lại để lên bản mới khi tab đang ẩn, không có lượt đang chạy, không có ô
            đang gõ dở (mỗi bản tối đa 3 lần). Trang mượn không tự tải lại.
          - Phương án B: bản tải về lỗi khi chạy -> quay về bản cài sẵn + báo nhóm Cao hệ thống; trang chặn
            chạy mã tải về -> chờ Tampermonkey tự cập nhật như cũ. Thêm @connect raw.githubusercontent.com.
   1.0.3: Tổng kiểm tra, sửa lỗi:
          - Ô ghép đổi thành "Mã ghép (gõ mã dự phòng máy Cao)"; báo rõ mã sai / chưa mở ghép / tạm khoá.
          - Máy mới chỉ cần đặt tên + bấm Lưu: máy Cao mở ghép 15 phút là tự nối (tự thử lại 3 phút 1 lần),
            trước đây bản Nhanh.vn chỉ nối được khi gõ mã.
          - Các tab (tab Nhanh.vn khác, trang chạy ké) đọc lại cài đặt mỗi phút: sửa cài đặt ở 1 tab là
            mọi tab theo; trang mượn mở trước khi đặt tên máy không còn đứng yên mãi.
          - Lỗi giữa lượt: Lazada cũng chờ 2 phút mới thử lại (trước thử mỗi phút);
            đơn đã gửi nơi tổng được nhớ ngay (không gửi lại khi lượt lỗi giữa chừng).
          - Đơn thiếu thông tin gian hàng không làm hỏng cả lượt; lời lỗi hiện an toàn trong bảng tình trạng.
   1.0.2: CHẠY KÉ khi máy không mở tab Nhanh.vn: script chạy ngầm trên các trang mượn
          (Duoke, Pancake, Facebook, Gmail, Shopee, TikTok, Lazada) và gọi Nhanh.vn bằng phiên
          đăng nhập sẵn của Chrome. Có tab Nhanh.vn thì tab đó chạy (ưu tiên), trang mượn đứng chờ.
          Mã chống giả mạo của Nhanh.vn (cookie Npos-Csrf-Token-V1):
            A. đọc qua GM_cookie của Tampermonkey;
            B. lỗi thì dùng mã đã nhớ từ lần gần nhất mở tab Nhanh.vn (mã giữ nguyên qua các lần tải trang).
          Trang mượn không hiện chấm, không hỏi gì; cài đặt vẫn làm ở tab Nhanh.vn.
   1.0.1: lần cài đầu có tick "Chạy kiểm đơn trên máy này" và các cài đặt
          (tự tải dữ liệu, sàn, số phút, giờ canh); bấm 3 lần vào chấm để sửa.
          Tải dữ liệu cho TẤT CẢ gian hàng đang có (lấy danh sách gian hàng như ô
          "Gian hàng" của Nhanh.vn), kể cả gian hàng hôm nay chưa có đơn.
          Thêm Lazada: chỉ tải đơn về Nhanh.vn, mặc định 2 phút 1 lần.
          Giờ chạy mặc định 6:00–21:00 cho mọi sàn (sửa trong cài đặt).

   Mỗi 5 phút (6:00–21:00), MỘT tab Nhanh.vn bất kỳ đang mở (chỉnh được trong cài đặt):
   1. Bấm "Tải dữ liệu" ngầm cho tất cả gian hàng Shopee + TikTok (kéo đơn hôm nay
      từ sàn về Nhanh.vn) — đúng việc Cao vẫn bấm tay ở nút "Tải đơn".
      Lỗi bước này thì vẫn đọc đơn đang có (phương án B).
   2. Đọc danh sách đơn hôm nay, lọc đơn HOẢ TỐC chưa giao (Mới / Đã xác nhận…).
   3. Gửi từng đơn về nơi tổng (mỗi đơn 1 lần). Nơi tổng giữ 10 phút: máy canh sàn
      đã báo mã đó thì bỏ, chưa báo thì nơi tổng tự báo nhóm Hoả tốc.
   4. Gửi tín hiệu "còn sống" nguồn Nhanh.vn cho từng shop.
   Lazada (mặc định 2 phút 1 lần): chỉ "Tải dữ liệu" cho tất cả gian hàng Lazada.
   Nhanh.vn bị đăng xuất → báo nhóm Cao hệ thống (30 phút 1 lần).

   Chỉ ĐỌC đơn và tải đơn từ sàn về, không sửa / huỷ / xác nhận đơn nào.
   Giao diện: chạy ngầm, chỉ 1 chấm nhỏ góc phải dưới. Bấm 1 lần: xem tình trạng.
   Bấm 3 lần: cài đặt. Lần đầu cài tự hỏi tên máy; các lần tự cập nhật giữ nguyên.
   ============================================================================ */

(function () {
  'use strict';

  const PHIEN_BAN = '1.0.7'; // 1.0.7 (tổng kiểm tra 24/12): gọi Nhanh.vn có hạn 30 giây (trước treo là ngừng canh hẳn); 1 sàn lỗi không bỏ sàn khác; đọc đơn từ hôm qua khi mới qua ngày; khoá 1 tab gia hạn khi lượt dài, không gửi trùng giữa 2 tab; nhật ký ghi máy, bản, cách chạy, thời gian, gửi nơi tổng lỗi, chạm trần trang; giữ 3 ngày. 1.0.6: đọc cả đơn đặt trong 14 giờ (trước 3 giờ -> đơn đặt 21:00–7:40 không có dự phòng; nơi tổng 1.1.8 tự bỏ đơn đã báo). 1.0.5: tín hiệu gửi kèm tên trang đang chạy (nơi tổng 1.1.3 ghi rõ chạy ké trên trang nào). 1.0.4: nạp nhanh bản mới từ GitHub (xem khối NẠP NHANH).

  /* ==========================================================================
     BẢN 1.0.4 — NẠP NHANH BẢN MỚI TỪ GITHUB (máy không phải bấm gì)
     Vì sao: Tampermonkey tự cập nhật rất chậm (có máy trễ nhiều giờ sau khi GitHub có bản mới).
     Cách chạy:
     - Bản Tampermonkey đang cài ("bản cài") làm BỘ NẠP. Cứ 10 phút, 1 tab trên máy hỏi GitHub (file không
       đổi thì GitHub chỉ trả "không đổi", không tải lại cả file). Thấy bản MỚI HƠN bản cài, đúng tên script,
       đủ đuôi file, số bản khớp, dịch thử không lỗi cú pháp, không đổi quyền (@grant/@connect/@require)
       thì cất vào kho Tampermonkey (1 bản duy nhất, ~200 KB).
     - Mở / tải lại trang: có bản cất mới hơn bản cài thì CHẠY BẢN CẤT ngay trong script (vẫn dùng được
       GM_*), bỏ phần còn lại của bản cài. Bản cất báo nơi tổng đúng số bản của nó.
     - Tab canh tự tải lại (lúc rảnh, mỗi bản tối đa 3 lần, cách nhau 10 phút) để lên bản cất.
       Trang mượn (Facebook, Gmail, Duoke…) KHÔNG tự tải lại: lần mở trang sau mới lên bản.
     PHƯƠNG ÁN B:
     - Bản cất lỗi ngay lúc chạy -> ghi "hỏng" (trang đó không chạy lại bản này; hỏng ở 2 trang thì bỏ hẳn),
       chạy tiếp bản cài, báo nhóm Cao hệ thống 1 lần.
     - Trang chặn chạy mã tải về (CSP) -> chạy bản cài như cũ, chờ Tampermonkey tự cập nhật (@updateURL).
     - Bộ nạp luôn là bản cài, không phải bản cất: bản mới có lỗi ngầm thì bản sửa sau vẫn về máy được.
     - GitHub lùi bản (revert về số bản cũ) -> 10 phút sau bỏ bản cất, chạy lại bản cài.
     - Bản cài bằng hoặc mới hơn bản cất (Tampermonkey đã tự cập nhật) -> bỏ bản cất.
     ========================================================================== */
  const NAP = (function () {
    const TEN = 'nhanh-hoatoc';
    const LINK = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/nhanh-hoatoc.user.js';
    const DAU = 'TDG_NAP_NHANH_1';                 // dấu "bản này có bộ nạp nhanh" (thiếu dấu thì không cất)
    const CHU_KY = 10 * 60000;                     // 10 phút hỏi GitHub 1 lần cho cả máy (mọi tab chung)
    const G = typeof globalThis !== 'undefined' ? globalThis : window;
    const CO = '__tdg_nap_' + TEN;                  // cờ chống nạp lồng nhau (phòng khi eval không cùng phạm vi)
    // Bản cất được bộ nạp chạy thì thấy biến __TDG_NAP_CHA__ của bộ nạp -> không nạp tiếp, không hỏi GitHub.
    const LA_CON = typeof __TDG_NAP_CHA__ !== 'undefined';
    const lay = function (k, d) { try { const v = GM_getValue(k); return v === undefined || v === null || v === '' ? d : v; } catch (e) { return d; } };
    const dat = function (k, v) { try { GM_setValue(k, v); } catch (e) {} };
    function ghi(m) {
      const a = lay('nap_nk', []); const ds = Array.isArray(a) ? a : [];
      ds.push({ t: Date.now(), m: String(m).slice(0, 300) }); while (ds.length > 30) ds.shift(); dat('nap_nk', ds);
      try { console.log('[nạp nhanh ' + TEN + '] ' + m); } catch (e) {}
    }
    function soSanh(a, b) {   // >0: a mới hơn b
      const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
      for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q ? 1 : -1; }
      return 0;
    }
    function khoiDau(src) { const m = /\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(String(src || '')); return m ? m[1] : ''; }
    function the(meta, k) { const m = new RegExp('^\\s*//\\s*@' + k + '[ \\t]+(.+?)\\s*$', 'm').exec(String(meta || '')); return m ? m[1] : ''; }
    function quyen(meta) {
      return (String(meta || '').match(/^\s*\/\/\s*@(grant|connect|require|resource)[ \t]+.+$/gm) || [])
        .map(function (s) { return s.replace(/^\s*\/\/\s*/, '').replace(/\s+/g, ' ').trim(); }).sort().join('|');
    }
    function metaCai() { try { return (typeof GM_info !== 'undefined' && GM_info && GM_info.scriptMetaStr) || ''; } catch (e) { return ''; } }
    // Kiểm 1 bản tải về. Trả '' nếu dùng được; lỗi "lâu dài" (file trên GitHub sai) có dấu * đầu.
    function kiemMa(src) {
      src = String(src || '');
      const m = khoiDau(src);
      if (!m) return 'thiếu khối ==UserScript==';
      const mc = metaCai();
      if (!mc) return 'không đọc được thông tin bản cài (GM_info)';
      if (the(m, 'name') !== the(mc, 'name')) return '*sai tên script';
      const ban = the(m, 'version');
      if (!/^\d+(\.\d+)*$/.test(ban)) return '*không đọc được số bản';
      if (src.indexOf("const PHIEN_BAN = '" + ban + "'") < 0) return '*số bản trong mã khác @version';
      if (src.indexOf(DAU) < 0) return '*bản này không có bộ nạp nhanh';
      if (!/\}\)\(\);?\s*$/.test(src)) return 'file tải về bị cụt';
      if (quyen(m) !== quyen(mc)) return '*bản mới đổi quyền (@grant/@connect/@require) — chờ Tampermonkey tự cập nhật';
      return '';
    }
    function dichThu(src) {
      try { new Function(src); return ''; }   // chỉ dịch, không chạy
      catch (e) { return e && e.name === 'EvalError' ? 'trang này chặn dịch mã tải về (CSP)' : '*lỗi cú pháp: ' + (e && e.message); }
    }
    // Trang/Tampermonkey cho chạy mã tải về không, và eval có thấy biến + GM_* của script không (eval trực tiếp)
    const EVAL_DUOC = (function () { try { const __thu = 2; return eval('__thu + typeof GM_getValue') === '2function'; } catch (e) { return false; } })();
    function docCat() { const c = lay('nap_cat', null); return c && typeof c === 'object' && typeof c.ma === 'string' && c.ban ? c : null; }
    function docHong() { const h = lay('nap_hong', {}); return h && typeof h === 'object' ? h : {}; }
    function hong(ban) {
      const x = docHong()[ban]; if (!x) return false;
      const ds = Array.isArray(x.host) ? x.host : [];
      return !!x.tat || ds.length >= 2 || ds.indexOf(location.host) >= 0;
    }
    function danhDauHong(ban, loi, tat) {
      const h = docHong(); const x = h[ban] || { host: [] };
      if (!Array.isArray(x.host)) x.host = [];
      x.t = Date.now(); x.loi = String(loi).slice(0, 200); if (tat) x.tat = 1;
      if (!tat && x.host.indexOf(location.host) < 0) x.host.push(location.host);
      h[ban] = x;
      Object.keys(h).sort(soSanh).slice(0, -5).forEach(function (k) { delete h[k]; });   // giữ 5 bản gần nhất
      dat('nap_hong', h);
    }
    function baoCao(m) { dat('nap_bao', String(m).slice(0, 400)); }
    function luuEtag(hd, ban, kq) { const m = /^etag:\s*(.+?)\s*$/im.exec(String(hd || '')); if (m) dat('nap_etag', { e: m[1], ban: ban, kq: kq }); }

    // Nhận kết quả hỏi GitHub. Trả mã kết quả (để thử).
    function nhan(status, src, hd) {
      if (status === 304) return 'khong_doi';
      if (status !== 200 || !src) { ghi('GitHub trả mã ' + status); return 'loi_mang'; }
      src = String(src);
      const ban = the(khoiDau(src), 'version');
      if (!ban) { ghi('GitHub trả nội dung lạ (không có @version)'); return 'khong_hop_le'; }
      const gh = lay('nap_gh', {}); if (!gh || gh.ban !== ban) dat('nap_gh', { ban: ban, t: Date.now() });
      const c = docCat();
      if (soSanh(ban, PHIEN_BAN) <= 0) {
        // GitHub không mới hơn bản cài: bỏ bản cất (GitHub lùi bản). Chờ 10 phút phòng GitHub (CDN) trả bản cũ chốc lát.
        if (c && Date.now() - c.t >= CHU_KY) { dat('nap_cat', null); ghi('GitHub đang là bản ' + ban + ' (không mới hơn bản cài ' + PHIEN_BAN + ') -> bỏ bản cất ' + c.ban); }
        if (!c || Date.now() - c.t >= CHU_KY) luuEtag(hd, ban, 'khong_moi');
        return 'khong_moi';
      }
      if (c && c.ban === ban) { luuEtag(hd, ban, 'da_cat'); return 'da_co'; }
      if (c && soSanh(ban, c.ban) < 0 && Date.now() - c.t < CHU_KY) return 'cho_cdn';
      const x = docHong()[ban]; if (x && x.tat) { luuEtag(hd, ban, 'hong'); return 'hong'; }
      const ly = kiemMa(src) || dichThu(src);
      if (ly) {
        const lauDai = ly.charAt(0) === '*';
        ghi('chưa cất bản ' + ban + ': ' + ly.replace(/^\*/, ''));
        if (/^\*lỗi cú pháp/.test(ly)) { danhDauHong(ban, ly.slice(1), true); baoCao('bản ' + ban + ' trên GitHub lỗi cú pháp, máy giữ bản ' + PHIEN_BAN + ': ' + ly.slice(1)); }
        if (lauDai) luuEtag(hd, ban, 'khong_hop_le');   // lỗi tạm (cụt, CSP) thì lần sau tải lại cả file
        return 'khong_hop_le';
      }
      dat('nap_cat', { ban: ban, t: Date.now(), ma: src });
      luuEtag(hd, ban, 'da_cat');
      ghi('đã cất bản ' + ban + ' (' + Math.round(src.length / 1024) + ' KB) — mở/tải lại trang là chạy bản này');
      return 'da_cat';
    }
    function kiemGitHub(ngay) {
      if (!ngay && Date.now() - Number(lay('nap_kiem', 0) || 0) < CHU_KY) return false;
      dat('nap_kiem', Date.now());   // nhận lượt: các tab khác thấy mốc mới thì thôi
      const et = lay('nap_etag', {}) || {}, c = docCat(), hd = { 'Cache-Control': 'no-cache' };
      // chỉ hỏi "đổi chưa" khi kết quả lần trước còn nguyên (bản cất bị xoá thì tải lại cả file)
      if (et.e && (et.kq !== 'da_cat' || (c && c.ban === et.ban))) hd['If-None-Match'] = et.e;
      try {
        GM_xmlhttpRequest({ method: 'GET', url: LINK + '?t=' + Date.now(), timeout: 30000, headers: hd,
          onload: function (r) { try { nhan(r.status, r.responseText, r.responseHeaders); } catch (e) { ghi('lỗi đọc GitHub: ' + e.message); } },
          onerror: function () { ghi('mất kết nối GitHub'); },
          ontimeout: function () { ghi('GitHub quá lâu không trả lời'); } });
      } catch (e) { ghi('lỗi gọi GitHub: ' + e.message); }
      return true;
    }
    function batDau() {
      setTimeout(function () { kiemGitHub(false); }, (60 + Math.random() * 60) * 1000);
      setInterval(function () { kiemGitHub(false); }, (120 + Math.random() * 60) * 1000);
    }
    // Chạy bản cất (eval trực tiếp: bản cất thấy GM_* như bản cài). Trả null nếu chạy xong, lỗi nếu ném lỗi.
    function chayMa(ma, ban) {
      const __TDG_NAP_CHA__ = { ban: ban, cai: PHIEN_BAN };
      try { eval(ma + '\n//# sourceURL=nap-nhanh-' + TEN + '-' + ban + '.user.js'); return null; }
      catch (e) { return e || new Error('lỗi không rõ'); }
    }
    // true = đã chạy bản cất, bản cài dừng tại đây
    function chayBanCat() {
      if (LA_CON) return false;
      try { batDau(); } catch (e) {}
      const c = docCat();
      if (!c) return false;
      if (soSanh(c.ban, PHIEN_BAN) <= 0) { dat('nap_cat', null); ghi('bản cài ' + PHIEN_BAN + ' đã bằng/mới hơn bản cất ' + c.ban + ' -> bỏ bản cất'); return false; }
      if (hong(c.ban) || G[CO]) return false;
      const ly = kiemMa(c.ma);
      if (ly) { ghi('bản cất ' + c.ban + ' không chạy: ' + ly.replace(/^\*/, '')); return false; }
      if (!EVAL_DUOC) {
        ghi('trang ' + location.host + ' chặn chạy mã tải về -> chạy bản cài ' + PHIEN_BAN);
        if (lay('nap_bao_csp', '') !== c.ban) { dat('nap_bao_csp', c.ban); baoCao('trang ' + location.host + ' chặn chạy mã tải về, chưa lên được bản ' + c.ban + ' (đang chạy ' + PHIEN_BAN + ', chờ Tampermonkey tự cập nhật)'); }
        return false;
      }
      G[CO] = c.ban;
      const loi = chayMa(c.ma, c.ban);
      if (!loi) return true;
      G[CO] = 0;
      const chu = (loi.name || 'Lỗi') + ': ' + (loi.message || loi);
      if (loi.name === 'EvalError') { ghi('trang ' + location.host + ' chặn eval (' + chu + ') -> chạy bản cài ' + PHIEN_BAN); return false; }
      danhDauHong(c.ban, chu);
      ghi('bản cất ' + c.ban + ' lỗi khi chạy trên ' + location.host + ' (' + chu + ') -> chạy bản cài ' + PHIEN_BAN);
      baoCao('bản ' + c.ban + ' tải từ GitHub lỗi khi chạy trên ' + location.host + ' (' + chu.slice(0, 150) + '), máy chạy lại bản cài ' + PHIEN_BAN);
      return false;
    }
    return {
      laCon: LA_CON,
      chayBanCat: chayBanCat,
      // bản GitHub đang có: { ban, t = lúc máy thấy bản đó lần đầu }
      github: function () { const g = lay('nap_gh', {}); return g && typeof g === 'object' ? g : {}; },
      // bản cất mới hơn bản đang chạy, chạy được trên trang này -> nên tải lại tab canh (mỗi bản tối đa 3 lần, cách 10 phút)
      banChoTaiLai: function (banDangChay) {
        const c = docCat();
        if (!c || !EVAL_DUOC || soSanh(c.ban, banDangChay) <= 0 || hong(c.ban)) return '';
        const r = lay('nap_tai_lai', {}) || {};
        if (r.ban === c.ban && ((r.lan || 0) >= 3 || Date.now() - (r.t || 0) < CHU_KY)) return '';
        return c.ban;
      },
      ghiTaiLai: function (ban) { const r = lay('nap_tai_lai', {}) || {}; dat('nap_tai_lai', { ban: ban, t: Date.now(), lan: r.ban === ban ? (r.lan || 0) + 1 : 1 }); },
      // tin cần báo nhóm Cao hệ thống (lấy 1 lần rồi xoá)
      layBao: function () { const b = lay('nap_bao', ''); if (b) dat('nap_bao', ''); return b; },
      nhatKy: function () { const a = lay('nap_nk', []); return Array.isArray(a) ? a : []; },
      _thu: { nhan: nhan, kiemMa: kiemMa, kiemGitHub: kiemGitHub, soSanh: soSanh, quyen: quyen }
    };
  })();
  if (NAP.chayBanCat()) return;   // đã chạy bản mới tải từ GitHub -> bản cài dừng ở đây
  const FILE = 'nhanh-hoatoc';
  const HUB_URL = 'https://script.google.com/macros/s/AKfycby0UVAKWlJjNywXoP8iC68d7bcz4FV99xOpZ370Rc0gU13E7t4dS4Qxpxbq5OJUb5Sy4A/exec';
  const PHUT = 60000;
  const SAN = {
    // app: mã sàn ở ô "Gian hàng" (loadseller); thamSo: tên tham số lượt tải (đã đối chiếu nút thật 17/12/2026)
    shopee: { ten: 'Shopee', duong: '/ecommerce/shopee/order', kenh: '42', app: '8195', thamSo: 'tab' },
    tiktok: { ten: 'TikTok', duong: '/ecommerce/tiktok/order', kenh: '', app: '8855', thamSo: 'tab' },
    lazada: { ten: 'Lazada', duong: '/ecommerce/lazada/order', kenh: '41', app: '8142', thamSo: 'act', chiTai: true },
  };
  const TAT_SAN = ['shopee', 'tiktok', 'lazada'];
  const HOA_TOC_ID = [5, 17];
  const HOA_TOC_RE = /h[oỏ][aả]\s*t[oố]c|instant|trong ngày/i;
  const XONG_RE = /h[uủ]y|thành công|đang chuyển|đang giao|trả hàng|hoàn|thất bại|đã giao/i;

  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const now = () => Date.now();
  const LA_NHANH = location.hostname === 'nhanh.vn';                 // false = đang chạy ké trên trang mượn
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const gio = (t) => new Date(t || now()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const docMay = () => { try { return JSON.parse(get('nh_may', '{}')) || {}; } catch (e) { return {}; } };
  let MAY = docMay();
  const luuMay = (m) => { MAY = m; set('nh_may', JSON.stringify(m)); };
  // Cài đặt của máy (giữ qua các lần tự cập nhật). Mặc định: bật kiểm, tự tải dữ liệu, cả 3 sàn, Shopee/TikTok 5 phút, Lazada 2 phút, 6:00–21:00.
  const MAC_DINH = { chay: true, tai: true, shopee: true, tiktok: true, lazada: true, ck: 5, ckLzd: 2, tu: '06:00', den: '21:00' };
  const cd = (k) => (MAY[k] === undefined || MAY[k] === '' ? MAC_DINH[k] : MAY[k]);
  const ckPhut = () => Math.max(2, Math.min(15, Number(cd('ck')) || 5));
  const ckLzd = () => Math.max(2, Math.min(30, Number(cd('ckLzd')) || 2));
  const lzdBat = () => !!(cd('lazada') && cd('tai'));
  const phutCua = (hm, d) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(hm || '').trim()); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : d; };
  const gioCanh = () => [phutCua(cd('tu'), 360), phutCua(cd('den'), 1260)];
  const sanBat = () => TAT_SAN.filter((x) => cd(x));
  const sanCanh = () => sanBat().filter((x) => !SAN[x].chiTai);      // sàn có đọc đơn hoả tốc + báo nơi tổng

  function log(m) {
    const a = get('nh_log', []); a.push({ t: now(), m: String(m).slice(0, 300) });
    while (a.length > 1500 || (a.length && now() - a[0].t > 3 * 86400000)) a.shift(); set('nh_log', a);   // 1.0.7: giữ 3 ngày (trước 200 dòng ≈ 6 giờ)
    try { console.log('[Nhanh hoả tốc ' + PHIEN_BAN + '] ' + m); } catch (e) {}
  }
  function vn(t) { return new Date((t || now()) + (7 * 60 + new Date().getTimezoneOffset()) * PHUT); }
  function trongGio() { const d = vn(), g = gioCanh(); const p = d.getHours() * 60 + d.getMinutes(); return p >= g[0] && p < g[1]; }
  function ngay(t) { const d = vn(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function shopCua(ten) { return /THHX|H[àa] X[áa]/i.test(ten) ? 'THHX' : /SMH|S[ơo]n M[ộo]c/i.test(ten) ? 'SMH' : ''; }
  const kenhCua = (o) => o.channel || {};
  function laHoaToc(o) {
    const c = (o.info && o.info.carrierServiceTypeInfor) || {};
    return HOA_TOC_ID.indexOf(Number(c.id)) >= 0 || HOA_TOC_RE.test(String(c.name || '') + ' ' + String((o.carrier || {}).shippingCarrier || '') + ' ' + String((o.carrier || {}).serviceName || ''));
  }
  const chuaXong = (o) => !XONG_RE.test(String((o.info || {}).statusName || ''));
  // chỉ đơn tạo trong 3 giờ gần đây (nơi tổng nhớ mã máy sàn đã báo 6 giờ) để lần đầu cài không báo lại đơn cũ
  const moiDay = (o) => { const t = Date.parse(String((o.info || {}).createdDateTime || '').replace(' ', 'T') + '+07:00'); return !t || now() - t < 14 * 3600000; };   // 1.0.6: 14 giờ (trước 3)

  /* ------------------------------- nơi tổng ------------------------------- */
  const coHub = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(HUB_URL);
  function hubGoi(d) {
    return new Promise((res) => {
      if (!coHub()) return res(null);
      try {
        GM_xmlhttpRequest({ method: 'POST', url: HUB_URL, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, data: JSON.stringify(d), timeout: 25000,
          onload: (r) => { let j = null; try { j = JSON.parse(r.responseText); } catch (e) {} if (j && j.loi === 'can_dang_ky') set('nh_token', ''); res(j); },
          onerror: () => res(null), ontimeout: () => res(null) });
      } catch (e) { res(null); }
    });
  }
  async function dangKy(ma) {
    const d = { loai: 'dang_ky', ten: MAY.ten || '', cao: false, token: get('nh_token', ''), file: FILE, ban: PHIEN_BAN };
    if (!d.token && ma) d.ma = String(ma).trim();
    const j = await hubGoi(d);
    if (j && j.ok && j.token) { set('nh_token', j.token); log('đã nối nơi tổng'); }
    return j || { ok: false, loi: 'mang' };
  }
  const tk = () => get('nh_token', '');
  // Lời báo theo mã lỗi nơi tổng trả về khi ghép (khớp dangKy_ trong noi-tong/Code.gs).
  function loiGhep(loi) {
    return ({
      ma_ghep_sai: 'mã ghép sai — gõ lại mã dự phòng, hoặc bỏ trống mã và nhờ máy Cao mở ghép 15 phút',
      can_ma_ghep: 'máy Cao chưa mở ghép — trên máy Cao bấm Tampermonkey → "Mở ghép máy mới (15 phút)", máy này tự nối trong vài phút; hoặc gõ mã dự phòng rồi Lưu lại',
      tam_khoa: 'ghép bằng mã đang tạm khoá 1 giờ vì gõ sai nhiều lần — nhờ máy Cao mở ghép 15 phút',
      mang: 'không liên lạc được nơi tổng, thử lại sau ít phút',
    })[loi] || String(loi || 'lỗi');
  }
  // Chưa nối nơi tổng: tự thử nối (không mã) 3 phút 1 lần, để máy Cao mở ghép 15 phút là máy này tự vào.
  async function tuNoi() {
    if (tk() || !MAY.ten || !coHub() || now() - get('nh_thu_dk', 0) < 3 * PHUT) return;
    set('nh_thu_dk', now());
    const j = await dangKy('');
    if (!j.ok && j.loi !== 'can_ma_ghep') log('chưa nối được nơi tổng: ' + loiGhep(j.loi));
  }
  async function baoHeThong(loai, text) {
    const da = get('nh_da_bao', {});
    if (now() - (da[loai] || 0) < 30 * PHUT || !trongGio() || !tk()) return;
    da[loai] = now(); set('nh_da_bao', da);
    const j = await hubGoi({ loai: 'tin', token: tk(), dich: 'he_thong', text: '⚠ [' + (MAY.ten || 'máy chưa đặt tên') + '] Nhanh.vn dự phòng: ' + text });
    if (!j || !j.ok) { const d2 = get('nh_da_bao', {}); d2[loai] = 0; set('nh_da_bao', d2); log('báo nhóm chưa gửi được (' + loai + ', ' + (j ? j.loi : 'mạng') + ') → lượt sau thử lại'); }   // 1.0.7
  }

  /* ----------------------------- gọi Nhanh.vn ----------------------------- */
  function csrf() {
    const m = document.cookie.match(/(?:^|;\s*)Npos-Csrf-Token-V1=([^;]+)/), v = m ? decodeURIComponent(m[1]) : '';
    if (v && v !== get('nh_csrf', '')) set('nh_csrf', v);           // nhớ mã cho lúc chạy ké
    return v;
  }
  // Chạy ké: lấy mã qua GM_cookie (A), không được thì dùng mã đã nhớ (B).
  function csrfKe() {
    return new Promise((res) => {
      const nho = get('nh_csrf', '');
      let xong = false; const tra = (v, cach) => { if (xong) return; xong = true; set('nh_csrf_cach', cach); res(v); };
      setTimeout(() => tra(nho, 'nhớ'), 3000);
      try {
        GM_cookie.list({ url: 'https://nhanh.vn/', name: 'Npos-Csrf-Token-V1' }, (ds, loi) => {
          const v = !loi && ds && ds[0] && ds[0].value ? decodeURIComponent(ds[0].value) : '';
          if (v) { if (v !== nho) set('nh_csrf', v); tra(v, 'cookie'); } else tra(nho, 'nhớ');
        });
      } catch (e) { tra(nho, 'nhớ'); }
    });
  }
  function guiKe(url, data, token) {
    return new Promise((res, rej) => {
      GM_xmlhttpRequest({ method: 'POST', url, data, timeout: 30000,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest', 'Npos-Csrf-Token-V1': token, 'App-Version': '3', Accept: 'application/json, text/plain, */*' },
        onload: (r) => res({ url: r.finalUrl || url, status: r.status, text: r.responseText || '' }),
        onerror: () => rej(new Error('mạng lỗi khi gọi Nhanh.vn (chạy ké)')), ontimeout: () => rej(new Error('Nhanh.vn không trả lời (chạy ké)')) });
    });
  }
  async function goi(duong, body) {
    const bid = (LA_NHANH && new URLSearchParams(location.search).get('businessId')) || get('nh_bid', '158688');
    set('nh_bid', bid);
    body.businessId = bid;
    if (dangChay) set('nh_khoa', now());   // 1.0.7: gia hạn khoá khi lượt còn đang chạy (lượt dài quá 3 phút -> 2 tab chạy chồng)
    let r;
    if (LA_NHANH) {
      const f = await fetch(duong + '?businessId=' + bid, { method: 'POST', credentials: 'include', signal: AbortSignal.timeout(30000), body: new URLSearchParams(body),
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Npos-Csrf-Token-V1': csrf(), 'App-Version': '3', Accept: 'application/json, text/plain, */*' } });
      r = { url: f.url, status: f.status, text: await f.text() };
    } else {
      const token = await csrfKe();
      if (!token) throw new Error('chạy ké: chưa có mã Nhanh.vn (mở tab Nhanh.vn 1 lần trên máy này)');
      r = await guiKe('https://nhanh.vn' + duong + '?businessId=' + bid, new URLSearchParams(body).toString(), token);
    }
    if (/\/signin/.test(r.url) || r.status === 401) throw Object.assign(new Error('Nhanh.vn đã đăng xuất'), { dangXuat: true });
    const t = r.text;
    let j; try { j = JSON.parse(t); } catch (e) { throw Object.assign(new Error('Nhanh.vn trả không phải dữ liệu đơn' + (/đăng nhập|signin/i.test(t) ? ' (trang đăng nhập)' : '')), { dangXuat: /đăng nhập|signin/i.test(t) }); }
    if (j.code !== 1) {
      throw new Error('Nhanh.vn báo lỗi' + (LA_NHANH ? '' : ' (chạy ké, mã ' + get('nh_csrf_cach', '?') + ')') + ': ' + String((j.messages || []).join(' ')).slice(0, 100));
    }
    return j.data;
  }
  // Bước 1: tải đơn hôm nay từ sàn về Nhanh.vn — giống hệt nút "Tải đơn" > "Khoảng ngày" > "Hôm nay" > "Tải dữ liệu"
  // (đã đối chiếu lệnh thật của nút ngày 17/12/2026): khoảng ngày = HÔM NAY theo giờ Việt Nam 00:00:00 → 23:59:59,
  // chạy 2 lượt như 2 nút gạt "Theo ngày tạo" (tab=get) và "Theo ngày cập nhật" (tab=updatestatus).
  // Lưu ý: ô ngày trên trang Nhanh.vn có lúc tự để ngày hôm trước, script không dùng ô đó mà tự tính ngày.
  function khoangHomNay(t) { const d = ngay(t); return { fromDate: d + ' 00:00:00', toDate: d + ' 23:59:59' }; }
  async function taiDon(san, shopId) {
    let loi = 0, ve = 0;
    const k = khoangHomNay();
    const ts = SAN[san].thamSo;
    for (const luotTai of ['get', 'updatestatus']) {
      let cursor = '';
      for (let page = 1; page <= 10; page++) {
        const b = { shopId, fromDate: k.fromDate, toDate: k.toDate, status: '' };
        if (page === 1 || cursor) b.cursor = cursor;                  // Lazada sang trang 2 không gửi cursor (như nút thật)
        b.page = String(page); b[ts] = luotTai;
        const d = await goi(SAN[san].duong, b);
        ve += Array.isArray(d.success) ? d.success.length : 0; loi += Array.isArray(d.errors) ? d.errors.length : 0;
        if (Number(d.isFinished) === 1 || ts === 'tab' && !d.cursor && page > 1) break;
        cursor = d.cursor || ''; await cho(400);
      }
      await cho(300);
    }
    return { ve, loi };
  }
  // Danh sách TẤT CẢ gian hàng của sàn, giống ô "Gian hàng" trong hộp "Tải đơn" (loadseller).
  // Giữ 6 giờ. Lỗi thì dùng bản đã giữ (phương án B), rồi tới gian hàng học được từ đơn (phương án C).
  async function dsShop(san) {
    const giu = get('nh_ds_shop', {}), c = giu[san];
    if (c && now() - c.t < 6 * 60 * PHUT && Object.keys(c.ds || {}).length) return c.ds;
    try {
      const d = await goi('/ecommerce/manage/loadseller', { 'appIds[0]': SAN[san].app, isAppAds: '0' });
      const ds = {};
      (Array.isArray(d) ? d : []).forEach((x) => { if (x && x.shopId && String(x.appId) === SAN[san].app) ds[String(x.shopName || x.shopId)] = String(x.shopId); });
      if (Object.keys(ds).length) { giu[san] = { t: now(), ds }; set('nh_ds_shop', giu); return ds; }
      log(SAN[san].ten + ': danh sách gian hàng rỗng, dùng bản đã giữ');
    } catch (e) { if (e.dangXuat) throw e; log(SAN[san].ten + ': lấy danh sách gian hàng lỗi — ' + e.message); }
    return (c && c.ds) || {};
  }
  // Bước 2: đọc danh sách đơn hôm nay
  async function docDon(san) {
    let tat = [];
    for (let page = 1; page <= 6; page++) {
      const b = { page: String(page), fromDate: ngay(now() - 14 * 3600000), toDate: ngay() };   // 1.0.7: đọc cả hôm qua khi mới qua ngày (trước chỉ hôm nay -> đơn 21:00–24:00 hôm trước không đọc)
      if (san !== 'lazada') b.step = '2';
      if (SAN[san].kenh) b.saleChannels = SAN[san].kenh;
      const d = await goi(SAN[san].duong, b);
      if (!d || Array.isArray(d)) break;
      const kq = Array.isArray(d.result) ? d.result : Object.values(d.result || {});
      tat = tat.concat(kq.filter((o) => o && typeof o === 'object'));
      if (page >= Number(d.totalPages || 1)) break;
      if (page === 6) log(SAN[san].ten + ': có ' + d.totalPages + ' trang đơn, chỉ đọc 6 trang đầu — có thể sót');
      await cho(300);
    }
    return tat;
  }
  function tinDon(san, o) {
    const shop = shopCua(kenhCua(o).sellerName), ma = String(kenhCua(o).apiOrderId || '').trim().toUpperCase();
    const hang = (o.products || []).map((p) => String(p.name || '').slice(0, 40) + ' x' + (p.quantity || 1)).join(', ') || '(chưa đọc được mặt hàng)';
    const t = String((o.info || {}).createdDateTime || '');
    const moc = t ? t.slice(11, 16) + ' - ' + t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) + ' - ' : '';
    const dv = (o.carrier || {}).shippingCarrier || (o.carrier || {}).name || '';
    return '1 đơn hoả tốc ' + shop + ' ' + SAN[san].ten + ': ' + hang + '\n' + moc + ma + (dv ? ' (' + dv + ')' : '') + '\n(Nhanh.vn dự phòng · máy canh sàn chưa báo đơn này)';
  }

  /* ------------------------------- 1 lượt canh ------------------------------- */
  let dangChay = false;
  async function luot(bamTay) {
    if (dangChay) return 'dang_chay';
    MAY = docMay();                                                  // tab khác có thể vừa sửa cài đặt
    // Shopee/TikTok và Lazada có nhịp riêng; lượt chạy khi một trong hai tới hạn.
    const denChinh = bamTay || now() >= get('nh_next', 0);
    const denLzd = lzdBat() && (bamTay || now() >= get('nh_next_lzd', 0));
    if (!bamTay && (!cd('chay') || !MAY.ten || !trongGio() || !(denChinh && sanCanh().length) && !denLzd)) return;
    if (now() - get('nh_khoa', 0) < 3 * PHUT) return 'tab_khac';   // tab Nhanh.vn khác đang chạy
    if (!LA_NHANH && !bamTay && now() - get('nh_tab_nhanh', 0) < 150000) return;   // có tab Nhanh.vn đang mở: để tab đó chạy
    if (!LA_NHANH && !bamTay && now() - get('nh_ke_tab', [0, ''])[0] < 150000 && get('nh_ke_tab', [0, ''])[1] !== KE_ID) return; // trang mượn khác đang giữ lượt
    dangChay = true; set('nh_khoa', now()); set('nh_khoa_id', KE_ID); if (denChinh) set('nh_next', now() + ckPhut() * PHUT);
    const kq = { t: now(), shopee: '', tiktok: '', lazada: '', loi: '' };
    try {
      const daGui = get('nh_da_gui', {});
      Object.keys(daGui).forEach((m) => { if (now() - daGui[m] > 30 * 3600000) delete daGui[m]; });
      const shopIds = get('nh_shop', {});
      const cu = get('nh_kq', {}) || {};
      for (const san of sanBat()) { try {
        if (SAN[san].chiTai ? !denLzd : !denChinh) { kq[san] = cu[san] || ''; continue; }
        // tải dữ liệu (phương án A) cho TẤT CẢ gian hàng — lỗi thì vẫn đọc đơn đang có (phương án B)
        let tai = '';
        if (cd('tai')) {
          const tat = Object.assign({}, shopIds[san] || {}, await dsShop(san));
          if (!Object.keys(tat).length) tai = 'chưa biết gian hàng ';
          for (const [ten, id] of Object.entries(tat)) {
            try { const r = await taiDon(san, id); tai += (shopCua(ten) || ten) + ' +' + r.ve + (r.loi ? '/' + r.loi + ' lỗi' : '') + ' '; }
            catch (e) { if (e.dangXuat) throw e; tai += (shopCua(ten) || ten) + ' tải lỗi '; log(SAN[san].ten + ' ' + ten + ': tải dữ liệu lỗi — ' + e.message); }
            await cho(300);
          }
          shopIds[san] = Object.assign(shopIds[san] || {}, tat);
        }
        if (SAN[san].chiTai) { set('nh_next_lzd', now() + ckLzd() * PHUT); kq[san] = tai + '· ' + gio(); continue; }
        const ds = await docDon(san);
        ds.forEach((o) => { const ten = kenhCua(o).sellerName; if (ten && kenhCua(o).shopId) { shopIds[san] = shopIds[san] || {}; shopIds[san][ten] = String(kenhCua(o).shopId); } });
        const ht = ds.filter((o) => o && laHoaToc(o) && chuaXong(o) && moiDay(o) && shopCua(kenhCua(o).sellerName));
        let moi = 0;
        for (const o of ht) {
          const ma = String(kenhCua(o).apiOrderId || '').trim().toUpperCase();
          if (!ma || daGui[ma] || get('nh_da_gui', {})[ma]) continue;   // 1.0.7: tab khác vừa gửi thì bỏ
          const j = tk() ? await hubGoi({ loai: 'don_du_phong', token: tk(), ma, san, shop: shopCua(kenhCua(o).sellerName), text: tinDon(san, o) }) : null;
          if (j && j.ok) { daGui[ma] = now(); moi++; set('nh_da_gui', daGui); } else log(SAN[san].ten + ': gửi nơi tổng chưa được ' + ma + ' (' + (j ? j.loi || 'lỗi' : tk() ? 'mạng' : 'máy chưa nối nơi tổng') + ') → lượt sau gửi lại');   // nhớ ngay: lượt lỗi giữa chừng không gửi lại
        }
        // tín hiệu còn sống nguồn Nhanh.vn cho từng shop của sàn này
        for (const shop of ['SMH', 'THHX']) {
          if (tk() && Object.keys(shopIds[san] || {}).some((t) => shopCua(t) === shop)) await hubGoi({ loai: 'song', token: tk(), san, shop, nguon: 'nhanh', trang: location.hostname, tt: 'ok', ck: ckPhut() * 60, ban: PHIEN_BAN, ct: ds.length + ' đơn hôm nay' });
        }
        kq[san] = tai + '· ' + ds.length + ' đơn hôm nay · ' + ht.length + ' hoả tốc chưa giao' + (moi ? ' · gửi nơi tổng ' + moi : '');
      } catch (e) { if (e.dangXuat) throw e; kq[san] = 'LỖI: ' + e.message; kq.loi = (kq.loi ? kq.loi + ' | ' : '') + SAN[san].ten + ': ' + e.message; log(SAN[san].ten + ' LỖI (sàn khác vẫn chạy): ' + e.message); if (SAN[san].chiTai) set('nh_next_lzd', now() + 2 * PHUT); }   // 1.0.7: 1 sàn lỗi không bỏ sàn khác
      }
      set('nh_shop', shopIds); set('nh_da_gui', Object.assign({}, get('nh_da_gui', {}), daGui)); set('nh_loi_lien', kq.loi ? get('nh_loi_lien', 0) + 1 : 0); if (kq.loi) { set('nh_next', now() + 2 * PHUT); if (get('nh_loi_lien', 0) >= 3) baoHeThong('loi', get('nh_loi_lien', 0) + ' lượt liền có sàn lỗi (' + kq.loi + ').'); }
      kq.cach = LA_NHANH ? 'tab Nhanh.vn' : 'chạy ké ' + location.hostname + ' (mã ' + get('nh_csrf_cach', '?') + ')';
      log('[' + (MAY.ten || '?') + ' · ' + PHIEN_BAN + ' · ' + kq.cach + ' · ' + Math.round((now() - kq.t) / 1000) + ' giây] ' + sanBat().map((s) => SAN[s].ten + ': ' + (kq[s] || '-')).join(' | '));
    } catch (e) {
      kq.loi = e.message; kq.cach = LA_NHANH ? 'tab Nhanh.vn' : 'chạy ké ' + location.hostname; log((LA_NHANH ? '' : '[ké ' + location.hostname + '] ') + 'LỖI sau ' + Math.round((now() - kq.t) / 1000) + ' giây (' + (MAY.ten || '?') + ' · ' + PHIEN_BAN + '): ' + e.message);
      const n = get('nh_loi_lien', 0) + 1; set('nh_loi_lien', n);
      set('nh_next', now() + 2 * PHUT);                              // lỗi: 2 phút sau thử lại
      if (lzdBat()) set('nh_next_lzd', now() + 2 * PHUT);           // Lazada cũng vậy (trước thử lại mỗi phút)
      if (e.dangXuat) {
        const biet = get('nh_shop', {});
        for (const san of sanCanh()) for (const shop of ['SMH', 'THHX']) if (tk() && Object.keys(biet[san] || {}).some((t) => shopCua(t) === shop)) await hubGoi({ loai: 'song', token: tk(), san, shop, nguon: 'nhanh', trang: location.hostname, tt: 'dang_xuat', ck: ckPhut() * 60, ban: PHIEN_BAN });
        baoHeThong('dang_xuat', 'Nhanh.vn bị đăng xuất, cần đăng nhập lại.' + (LA_NHANH ? '' : ' (phát hiện khi chạy ké trên ' + location.hostname + ')'));
      } else if (n >= 3) baoHeThong('loi', n + ' lượt liền không đọc được đơn (' + e.message + ').');
    } finally { set('nh_kq', kq); if (get('nh_khoa_id', '') === KE_ID) set('nh_khoa', 0); dangChay = false; veCham(); }
    return 'xong';
  }

  /* -------------------------------- giao diện -------------------------------- */
  let soBam = 0, hen = null;
  function veCham() {
    if (!LA_NHANH) return;                                           // trang mượn: không vẽ gì lên màn hình nhân sự
    if (!document.body) return;
    let c = document.getElementById('__nh_cham');
    if (!c) {
      c = document.createElement('div'); c.id = '__nh_cham';
      c.style.cssText = 'position:fixed;right:4px;bottom:4px;width:9px;height:9px;border-radius:50%;z-index:2147483647;cursor:pointer;opacity:.9;box-shadow:0 0 0 1px rgba(255,255,255,.8),0 1px 3px rgba(0,0,0,.4)';
      c.addEventListener('click', () => { soBam++; clearTimeout(hen); hen = setTimeout(() => { const n = soBam; soBam = 0; n >= 3 ? caiDat(false) : tinhTrang(); }, 450); });
      document.body.appendChild(c);
    }
    const kq = get('nh_kq', null);
    c.style.background = !MAY.ten || !tk() || !cd('chay') ? '#9ca3af' : kq && kq.loi ? '#dc2626' : kq && now() - kq.t < 15 * PHUT ? '#16a34a' : '#f59e0b';
  }
  function tinhTrang() {
    const cu = document.getElementById('__nh_tt'); if (cu) { cu.remove(); return; }
    const p = document.createElement('div'); p.id = '__nh_tt';
    p.style.cssText = 'position:fixed;right:6px;bottom:20px;z-index:2147483647;background:#fff;color:#111;border:1px solid #ccc;border-radius:10px;padding:10px 12px;font:13px/1.45 system-ui,sans-serif;max-width:400px;box-shadow:0 6px 20px rgba(0,0,0,.25)';
    const kq = get('nh_kq', null);
    const nk = get('nh_log', []).slice(-8).reverse().map((x) => gio(x.t) + ' ' + x.m.replace(/</g, '&lt;')).join('<br>');
    p.innerHTML = '<b>Nhanh.vn dự phòng ' + PHIEN_BAN + ' · ' + (MAY.ten || 'máy chưa đặt tên') + '</b><br>' + (tk() ? 'Đã nối nơi tổng' : 'Chưa nối nơi tổng') + ' · ' + (!cd('chay') ? 'máy này đang TẮT kiểm đơn' : trongGio() ? 'trong giờ canh, ' + ckPhut() + ' phút/lượt' + (cd('lazada') ? ', Lazada ' + ckLzd() + ' phút' : '') : 'ngoài giờ canh (' + cd('tu') + '–' + cd('den') + ')') +
      (kq ? '<br>Lượt cuối ' + gio(kq.t) + (kq.cach ? ' (' + kq.cach + ')' : '') + (kq.loi ? ': <span style="color:#dc2626">' + String(kq.loi).replace(/</g, '&lt;') + '</span>' : '') : '') +
      (Object.keys(get('nh_shop', {})).length ? '<br>Gian hàng: ' + TAT_SAN.filter((s) => get('nh_shop', {})[s]).map((s) => SAN[s].ten + ' ' + Object.keys(get('nh_shop', {})[s]).length).join(', ') : '') +
      '<div style="margin-top:6px;color:#555;font-size:12px;max-height:160px;overflow:auto">' + (nk || 'chưa có nhật ký') + '</div>';
    document.body.appendChild(p);
  }
  function caiDat(lanDau) {
    const cu = document.getElementById('__nh_bang'); if (cu) cu.remove();
    const p = document.createElement('div'); p.id = '__nh_bang';
    p.style.cssText = 'position:fixed;right:12px;bottom:20px;z-index:2147483647;background:#fff;color:#111;border:1px solid #bbb;border-radius:12px;padding:14px 16px;width:330px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    const o = 'width:100%;box-sizing:border-box;font:14px system-ui,sans-serif;padding:7px 9px;border:1px solid #bbb;border-radius:7px;margin:3px 0 8px';
    const nut = 'font:600 14px system-ui,sans-serif;padding:7px 12px;border-radius:7px;border:1px solid #333;cursor:pointer;margin:4px 6px 0 0;background:#fff';
    p.innerHTML = '<div style="font-weight:700;margin-bottom:6px">Nhanh.vn dự phòng hoả tốc ' + PHIEN_BAN + '</div>' +
      (lanDau ? '<div style="color:#b45309;margin-bottom:6px">Lần đầu cài trên máy này: nhập tên máy.</div>' : '') +
      '<div>Tên máy<input id="__nh_ten" style="' + o + '"></div>' +
      '<label style="display:block;margin:2px 0 6px;font-weight:600"><input type="checkbox" id="__nh_chay"> Chạy kiểm đơn trên máy này</label>' +
      '<div id="__nh_khac" style="padding-left:6px;border-left:3px solid #e5e7eb;margin-bottom:8px">' +
      '<label style="display:block"><input type="checkbox" id="__nh_tai"> Tự bấm "Tải dữ liệu" (kéo đơn từ sàn về Nhanh.vn)</label>' +
      '<label style="margin-right:12px"><input type="checkbox" id="__nh_shopee"> Shopee</label><label style="margin-right:12px"><input type="checkbox" id="__nh_tiktok"> TikTok</label><label><input type="checkbox" id="__nh_lazada"> Lazada</label>' +
      '<div style="margin-top:6px">Shopee, TikTok mỗi <input id="__nh_ck" type="number" min="2" max="15" style="width:52px;padding:4px;border:1px solid #bbb;border-radius:6px"> phút (2–15)</div>' +
      '<div style="margin-top:6px">Lazada mỗi <input id="__nh_ckl" type="number" min="2" max="30" style="width:52px;padding:4px;border:1px solid #bbb;border-radius:6px"> phút (2–30), chỉ tải đơn</div>' +
      '<div style="margin-top:6px">Giờ chạy (mọi sàn) từ <input id="__nh_tu" style="width:58px;padding:4px;border:1px solid #bbb;border-radius:6px"> đến <input id="__nh_den" style="width:58px;padding:4px;border:1px solid #bbb;border-radius:6px"></div>' +
      '</div>' +
      (tk() ? '<div style="color:#15803d;margin-bottom:6px">Đã nối nơi tổng.</div>' : '<div>Mã ghép (gõ mã dự phòng máy Cao)<input id="__nh_ma" inputmode="numeric" autocomplete="off" placeholder="bỏ trống nếu máy Cao đang mở ghép" style="' + o + '"></div>') +
      '<div id="__nh_tb" style="color:#555;min-height:18px;margin:4px 0"></div>' +
      '<button id="__nh_luu" style="' + nut + ';background:#111;color:#fff">Lưu</button><button id="__nh_thu" style="' + nut + '">Chạy thử 1 lượt</button><button id="__nh_dong" style="' + nut + '">Đóng</button>';
    document.body.appendChild(p);
    const $ = (id) => document.getElementById(id);
    $('__nh_ten').value = MAY.ten || '';
    ['chay', 'tai', 'shopee', 'tiktok', 'lazada'].forEach((k) => { $('__nh_' + k).checked = !!cd(k); });
    $('__nh_ck').value = ckPhut(); $('__nh_ckl').value = ckLzd(); $('__nh_tu').value = cd('tu'); $('__nh_den').value = cd('den');
    const moKhac = () => { $('__nh_khac').style.opacity = $('__nh_chay').checked ? '1' : '.45'; };
    $('__nh_chay').onchange = moKhac; moKhac();
    $('__nh_dong').onclick = () => p.remove();
    $('__nh_thu').onclick = async () => { set('nh_next_lzd', 0); $('__nh_tb').textContent = 'Đang chạy…'; const kt = await luot(true); if (kt !== 'xong') { $('__nh_tb').textContent = 'Đang có lượt khác chạy (tab Nhanh.vn khác hoặc trang chạy ké), thử lại sau 1–3 phút.'; return; } const kq = get('nh_kq', {}); $('__nh_tb').textContent = kq.loi ? 'Lỗi: ' + kq.loi : 'Xong ' + gio() + ': ' + sanBat().map((s) => SAN[s].ten + ' ' + (kq[s] || '-')).join(' · '); };
    $('__nh_luu').onclick = async () => {
      const ten = $('__nh_ten').value.trim(); if (!ten) { $('__nh_tb').textContent = 'Cần nhập tên máy.'; return; }
      const tu = $('__nh_tu').value.trim(), den = $('__nh_den').value.trim();
      if (phutCua(tu, -1) < 0 || phutCua(den, -1) < 0 || phutCua(tu, 0) >= phutCua(den, 0)) { $('__nh_tb').textContent = 'Giờ chạy cần dạng 06:00 và giờ bắt đầu trước giờ kết thúc.'; return; }
      if (!$('__nh_shopee').checked && !$('__nh_tiktok').checked && !$('__nh_lazada').checked && $('__nh_chay').checked) { $('__nh_tb').textContent = 'Cần chọn ít nhất 1 sàn.'; return; }
      const doi = ten !== MAY.ten;
      luuMay(Object.assign({}, MAY, { ten, chay: $('__nh_chay').checked, tai: $('__nh_tai').checked, shopee: $('__nh_shopee').checked, tiktok: $('__nh_tiktok').checked, lazada: $('__nh_lazada').checked,
        ck: Math.max(2, Math.min(15, Number($('__nh_ck').value) || 5)), ckLzd: Math.max(2, Math.min(30, Number($('__nh_ckl').value) || 2)), tu, den }));
      set('nh_next', 0); set('nh_next_lzd', 0);
      let msg = 'Đã lưu' + (cd('chay') ? '.' : ', máy này TẮT kiểm đơn.');
      const ma = $('__nh_ma') ? $('__nh_ma').value.trim() : '';
      // Chưa nối: luôn thử nối (có mã thì gửi mã, không mã thì vào qua cửa ghép 15 phút máy Cao mở).
      if (coHub() && (!tk() || doi)) { $('__nh_tb').textContent = 'Đang nối nơi tổng…'; set('nh_thu_dk', now()); const j = await dangKy(ma); msg += j.ok ? ' Đã nối nơi tổng.' : ' Chưa nối được nơi tổng: ' + loiGhep(j.loi) + '.'; }
      $('__nh_tb').textContent = msg; veCham();
    };
  }

  /* -------------------------------- khởi động -------------------------------- */
  const KE_ID = Math.random().toString(36).slice(2, 10);
  if (!LA_NHANH) {
    // CHẠY KÉ trên trang mượn: không vẽ chấm, không hỏi gì. Máy chưa cài đặt ở tab Nhanh.vn thì đứng yên.
    try { GM_registerMenuCommand('Nhanh.vn dự phòng: tình trạng (chạy ké)', () => tinhTrang()); } catch (e) {}
    const giuLuot = () => { const g = get('nh_ke_tab', [0, '']); if (g[1] === KE_ID || now() - g[0] > 150000) set('nh_ke_tab', [now(), KE_ID]); };
    // Đọc lại cài đặt mỗi phút: máy chưa đặt tên thì chờ, đặt tên ở tab Nhanh.vn xong là trang mượn tự chạy.
    const tick = () => { if (document.visibilityState === 'prerender') return; MAY = docMay(); if (!MAY.ten) return; giuLuot(); tuNoi(); luot(false); };
    setTimeout(tick, 20000 + Math.random() * 20000);
    setInterval(tick, PHUT);
    return;
  }
  try { GM_registerMenuCommand('Cài đặt Nhanh.vn dự phòng', () => caiDat(false)); } catch (e) {}
  if (/\/signin/.test(location.pathname)) { veCham(); return; }
  csrf();                                                            // nhớ mã cho lúc chạy ké
  set('nh_tab_nhanh', now()); setInterval(() => set('nh_tab_nhanh', now()), 30000);
  veCham();
  if (!MAY.ten) setTimeout(() => caiDat(true), 1500);
  // báo nơi tổng bản đang chạy (lúc đổi bản + mỗi tiếng)
  setInterval(async () => {
    if (!tk() || (get('nh_ban_chay', '') === PHIEN_BAN && now() - get('nh_ban_luc', 0) < 60 * PHUT)) return;
    set('nh_ban_luc', now());
    const j = await hubGoi({ loai: 'ban', token: tk(), ban: PHIEN_BAN, file: FILE });
    if (j && j.ok && get('nh_ban_chay', '') !== PHIEN_BAN) { log('bản ' + PHIEN_BAN + ' đang chạy → đã báo nơi tổng'); set('nh_ban_chay', PHIEN_BAN); }
  }, PHUT);
  // 1.0.4: nạp nhanh — tab Nhanh.vn đang ẩn, rảnh, không ô nào gõ dở thì tải lại để chạy bản mới đã cất
  const dangGoDo = () => [...document.querySelectorAll('input,textarea')].some((e) => e.type !== 'hidden' && e.type !== 'checkbox' && e.type !== 'radio' && e.value !== e.defaultValue);
  setInterval(() => {
    try {
      const b = NAP.layBao(); if (b) { log('nạp nhanh: ' + b); baoHeThong('nap_nhanh', 'Nạp nhanh: ' + b); }
      const moi = NAP.banChoTaiLai(PHIEN_BAN);
      if (!moi || dangChay || document.visibilityState !== 'hidden' || dangGoDo()) return;
      NAP.ghiTaiLai(moi); log('nạp nhanh bản ' + moi + ' từ GitHub → tải lại trang'); location.reload();
    } catch (e) { log('nạp nhanh lỗi: ' + e.message); }
  }, 2 * PHUT);
  setTimeout(() => luot(false), 15000 + Math.random() * 15000);
  setInterval(() => { MAY = docMay(); tuNoi(); luot(false); veCham(); }, PHUT);
})();
