// ==UserScript==
// @name         Canh don hoa toc - du phong Nhanh.vn
// @namespace    tdg-script
// @version      1.2
// @description  Dự phòng canh đơn hoả tốc qua Nhanh.vn: tự "Tải dữ liệu" đơn cho TẤT CẢ gian hàng (Shopee + TikTok 5 phút, Lazada 2 phút 1 lần, 7:30–21:00 như máy chính, chỉnh được) về Nhanh.vn, đọc đơn hoả tốc 14 giờ qua (chưa huỷ, kèm cờ đã xử lý) và gửi về nơi tổng (chỉ mã đơn, không tên hàng). Nơi tổng giữ 10 phút, máy canh sàn chưa báo đơn đó thì nơi tổng tự báo nhóm Hoả tốc. Chỉ đọc đơn, không sửa hay huỷ đơn.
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
   DỰ PHÒNG NHANH.VN — Bản 1.1 (26/12/2026)
   1.1: BỚT TIN NHẦM VÀO NHÓM (anh Cao 26/12 15:11: thẻ "nạp nhanh: trang www.facebook.com chặn chạy mã tải về" nhìn giống
        đăng xuất). Trang chạy ké chặn chạy mã tải từ GitHub thì chỉ ghi nhật ký máy; vừa cất bản mới là đặt sẵn cờ để bản cài
        cũ trên trang chạy ké không xếp tin; chỗ lấy tin cũng bỏ tin kiểu này. Máy thật chưa lên bản: bảng bản script nơi tổng.
   ---------------------------------------------------------------------------
   Bản 1.0.9 (26/12/2026)
   1.0.9: BÁO MÃ TRUY CẬP SÀN HẾT HẠN (anh Cao bấm A 26/12 ~12:00). Lần này trang Kết nối sàn vẫn ghi hạn 10/06/2027 mà
          tải đơn Lazada báo "access token expired" -> không ai biết. Nay khi tải đơn (Lazada, Shopee, TikTok) gặp câu lỗi
          kiểu mã truy cập hết hạn / không hợp lệ thì báo nhóm Cao hệ thống qua nơi tổng: gian nào, sàn nào, cách nối lại
          (Kết nối sàn → Thêm kết nối → sàn đó). Mỗi gian mỗi ngày tối đa 1 lần. Phương án B: nơi tổng không nhận thì giữ
          tin ở máy, lượt sau gửi lại (tới khi gửi được trong ngày), bảng Nhanh.vn hiện dòng đỏ. Thử: trên trang nhanh.vn
          gửi window.postMessage({nh_thu_ma_het: 1}, location.origin) -> 1 tin ghi rõ [THỬ] (không tính vào giới hạn ngày).
   ---------------------------------------------------------------------------
   Bản 1.0.8 (25/12/2026)
   1.0.8: ĐƯỜNG DỰ PHÒNG GIỐNG ĐƯỜNG CHÍNH (anh Cao 24/12: "các cái thông số và các tin nhắn và các lưu ý phải
          giống với cái đường chính"; "đường truyền dự phòng bạn chỉ cần báo mã đơn là được và không cần ghi mã
          sản phẩm"). Hợp đồng chung: /mnt/project-files/canh-don/sua-2512/HOP-DONG.md (luật 1–7).
          Vì sao: so sánh 24/12 (SO-SANH-DUONG-DU-PHONG.md) thấy bản 1.0.7 lệch máy chính ở E5, E11, E12, E13.
          Làm gì:
          - E5: tin gửi nơi tổng CHỈ GHI MÃ ĐƠN, không tên hàng (tên hàng Nhanh.vn gộp SKU nên sai). Gửi thêm các
            trường để nơi tổng 1.2 tự dựng thẻ giống máy chính: gio_dat, gio_tt, da_xl, thay_xl, tt_nhanh, ten_tt,
            gio_cn, v=2 (xem hàm duLieuDon). Vẫn gửi `text` 3 dòng cũ (dòng hàng = mã đơn) để nơi tổng 1.1.10 dùng được.
          - E11: giờ mặc định 7:40–21:00 như máy chính (máy đang lưu 06:00 tự đổi 1 lần sang 07:40). Chỉ đẩy đơn về
            nơi tổng trong 7:40–21:00; mã "đã gửi" nhớ theo CA (7:40 hôm nay → 7:40 mai): sang ca mới đơn chưa ai báo
            được gửi lại (trước nhớ 30 giờ nên đơn gửi 6:00–7:40 hay sát 21:00 bị nơi tổng bỏ là mất luôn).
          - E12: "Tải dữ liệu" cả hôm qua khi 14 giờ qua có ngày hôm trước (30 phút 1 lần); đọc đơn 14 giờ qua.
          - E13: nhận hoả tốc theo kênh như nơi tổng (NH_LOAI_HT): Shopee loại dịch vụ 5, TikTok 17. Bỏ chữ
            "trong ngày"; chỉ khi đơn không có loại dịch vụ mới đoán theo chữ "hoả tốc / instant".
          - Trạng thái: không đẩy đơn huỷ 63 khách huỷ, 64 hệ thống huỷ, 68 hết hàng; không đẩy 61/71/72/74 giao thất
            bại – hoàn (luật 4) và 59/60 đã rời kho. 58 "hãng vận chuyển huỷ" KHÔNG coi là huỷ (sàn tìm lại tài
            xế, máy chính cũng vậy) -> vẫn đẩy. Đơn đã xử lý (carrier.carrierCode có giá trị) vẫn đẩy, kèm da_xl.
          - Dự phòng từng bước (luật 6): gọi Nhanh.vn lỗi -> đổi cách gọi (fetch <-> GM_xmlhttpRequest) rồi mới báo
            lỗi; đọc 2 ngày lỗi -> đọc lại chỉ hôm nay; nơi tổng không trả lời -> thử lại sau 3 giây, vẫn không được
            thì giữ HÀNG CHỜ GỬI tại máy (kho "nh_cho_gui"), mỗi phút gửi lại (chỉ đơn mà lượt đọc ≤ 3 phút trước
            còn thấy mở, để không đẩy đơn vừa huỷ; còn lại lượt đọc sau tự gửi), tối đa 3 giờ / trong ca.
            Tự kiểm: đơn chưa xử lý mà nơi tổng chưa ghi "đã báo" thì 30 phút gửi lại 1 lần (nơi tổng tự bỏ đơn
            đã báo); đổi trạng thái (chưa xử lý -> đã xử lý, 56 -> 58…) thì gửi lại ngay. Nhật ký ghi từng lần.
          Cách quay lại: cài lại bản 1.0.7 (commit 591cb54, file canh-don/nhanh-hoatoc.user.js) lên GitHub; bộ nạp
          nhanh tự bỏ bản cất khi GitHub lùi số bản. Kho cũ "nh_da_gui" bản 1.0.7 vẫn giữ nguyên để quay lại được.
   1.0.4 (17/12/2026):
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
          Giờ chạy mặc định 6:00–21:00 cho mọi sàn (sửa trong cài đặt). [1.0.8: đổi thành 7:40–21:00]

   Mỗi 5 phút (7:40–21:00 từ 1.0.8), MỘT tab Nhanh.vn bất kỳ đang mở (chỉnh được trong cài đặt):
   1. Bấm "Tải dữ liệu" ngầm cho tất cả gian hàng Shopee + TikTok (kéo đơn hôm nay
      từ sàn về Nhanh.vn) — đúng việc Cao vẫn bấm tay ở nút "Tải đơn".
      Lỗi bước này thì vẫn đọc đơn đang có (phương án B).
   2. Đọc danh sách đơn 14 giờ qua, lọc đơn HOẢ TỐC chưa huỷ, chưa rời kho (1.0.8: kèm cờ đã xử lý).
   3. Gửi từng đơn về nơi tổng (mỗi đơn 1 lần mỗi ca, gửi lại khi đổi trạng thái). Nơi tổng giữ 10 phút: máy canh sàn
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

  const PHIEN_BAN = '1.2'; // 1.2 (31/12): TÊN HÀNG cho tin dự phòng (anh Cao 31/12 18:03) — đơn hoả tốc gửi nơi tổng kèm tên hàng đọc từ trang "Đơn sàn" của chính đơn đó (Shopee tên phân loại, TikTok mã SKU, như máy canh sàn) + cặp (sản phẩm Nhanh.vn -> tên sàn) cho kho tự học; mỗi ngày dựng lại KHO TÊN riêng từ Đơn sàn + đơn Nhanh.vn 30 ngày (bán chạy trước) gửi nơi tổng, để khi máy này tắt nơi tổng vẫn ghi được tên. Chỉ đọc Nhanh.vn. // 1.1.1 (30/12): giờ chạy + gửi nơi tổng bắt đầu 7:30 như máy chính và nơi tổng 1.3.3 (trước 7:40); máy đang lưu 07:40 tự đổi 1 lần. // 1.1 (26/12): trang chạy ké chặn chạy mã tải về (CSP) chỉ ghi nhật ký, không báo nhóm. // 1.0.9 (26/12): gian sàn mất mã truy cập (access token hết hạn/không hợp lệ) -> báo nhóm Cao hệ thống qua nơi tổng, mỗi gian mỗi ngày 1 lần, kèm cách nối lại. // 1.0.8 (25/12): giống đường chính — chỉ mã đơn + trường dựng thẻ, giờ 7:40, nhớ theo ca, hoả tốc theo kênh, không đẩy huỷ, hàng chờ gửi tại máy (xem đầu file). 1.0.7 (tổng kiểm tra 24/12): gọi Nhanh.vn có hạn 30 giây (trước treo là ngừng canh hẳn); 1 sàn lỗi không bỏ sàn khác; đọc đơn từ hôm qua khi mới qua ngày; khoá 1 tab gia hạn khi lượt dài, không gửi trùng giữa 2 tab; nhật ký ghi máy, bản, cách chạy, thời gian, gửi nơi tổng lỗi, chạm trần trang; giữ 3 ngày. 1.0.6: đọc cả đơn đặt trong 14 giờ (trước 3 giờ -> đơn đặt 21:00–7:40 không có dự phòng; nơi tổng 1.1.8 tự bỏ đơn đã báo). 1.0.5: tín hiệu gửi kèm tên trang đang chạy (nơi tổng 1.1.3 ghi rõ chạy ké trên trang nào). 1.0.4: nạp nhanh bản mới từ GitHub (xem khối NẠP NHANH).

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
      dat('nap_bao_csp', ban);   // 1.1: bản cài cũ trên trang chạy ké (Facebook, Gmail…) thấy cờ này thì không xếp tin "chặn chạy mã tải về"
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
        dat('nap_bao_csp', c.ban);   // 1.1: chỉ ghi nhật ký, KHÔNG báo nhóm (anh Cao 26/12). Máy thật chưa lên bản thì bảng bản script ở nơi tổng vẫn hiện.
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
  // 1.0.8 (E13): hoả tốc theo kênh, khớp NH_LOAI_HT của nơi tổng (Code.gs: kênh 42 Shopee -> loại 5, kênh 48 TikTok -> 17).
  // Trang Nhanh.vn tách sẵn theo sàn (/ecommerce/shopee|tiktok/order) nên tra theo tên sàn. Loại dịch vụ đọc ở
  // carrier.serviceType (đã đo 24/12, 397/397 đơn), dự phòng info.carrierServiceTypeInfor.id, carrier.service.type.
  const LOAI_HT = { shopee: [5], tiktok: [17] };
  const HT_CHU_RE = /h[oỏ][aả]\s*t[oố]c|instant/i;               // CHỈ khi đơn không có loại dịch vụ (bỏ "trong ngày")
  // 1.0.8: trạng thái Nhanh.vn (khớp BC / NH_XONG của nơi tổng). Không đẩy: huỷ, giao thất bại – hoàn (luật 4), đã rời kho.
  // 58 "hãng vận chuyển huỷ" KHÔNG phải đơn huỷ: sàn tìm lại tài xế, máy chính cũng coi là chưa huỷ -> vẫn đẩy.
  const TT_HUY = [63, 64, 68];                                       // khách huỷ, hệ thống huỷ, hết hàng
  const TT_HOAN = [61, 71, 72, 74];                                  // giao thất bại, đang/đã chuyển hoàn, xác nhận hoàn
  const TT_DA_DI = [59, 60];                                         // đang chuyển, thành công (máy chính cũng không còn thấy)
  // Mã shop trên sàn -> shop (chép bảng NH_SHOP của nơi tổng, đối chiếu 12–17/12); không có thì đoán theo tên gian hàng.
  const NH_SHOP = { '887926612': 'SMH', '541091594': 'THHX', '7494975343457503909': 'SMH', '7494653003840916348': 'THHX' };
  const GIO_NT = [7 * 60 + 30, 21 * 60];                             // giờ canh của máy chính + nơi tổng (1.1.1: 7:30–21:00, trước 7:40), cố định
  const PHUT_GUI_LAI = 30;                                           // tự kiểm: đơn chưa xử lý, nơi tổng chưa ghi "đã báo" -> 30 phút gửi lại

  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const now = () => Date.now();
  const LA_NHANH = location.hostname === 'nhanh.vn';                 // false = đang chạy ké trên trang mượn
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const gio = (t) => new Date(t || now()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const docMay = () => { try { return JSON.parse(get('nh_may', '{}')) || {}; } catch (e) { return {}; } };
  let MAY = docMay();
  const luuMay = (m) => { MAY = m; set('nh_may', JSON.stringify(m)); };
  // 1.0.8 (E11): máy đã lưu giờ mặc định cũ 06:00 -> đổi 1 lần sang 07:40 như máy chính (sửa lại được trong cài đặt).
  if (MAY.tu === '06:00' && !MAY.gio108) { luuMay(Object.assign({}, MAY, { tu: '07:40', gio108: 1 })); }
  // 1.1.1 (30/12): máy chính + nơi tổng canh từ 7:30 (anh Cao 29/12) -> máy đang lưu 07:40 đổi 1 lần sang 07:30.
  if (MAY.tu === '07:40' && !MAY.gio111) { luuMay(Object.assign({}, MAY, { tu: '07:30', gio111: 1 })); }
  // Cài đặt của máy (giữ qua các lần tự cập nhật). Mặc định: bật kiểm, tự tải dữ liệu, cả 3 sàn, Shopee/TikTok 5 phút, Lazada 2 phút, 7:40–21:00.
  const MAC_DINH = { chay: true, tai: true, shopee: true, tiktok: true, lazada: true, ck: 5, ckLzd: 2, tu: '07:30', den: '21:00' };   // 1.1.1: 7:30 như máy chính (1.0.8: 7:40, trước 06:00)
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
  function shopCua(ten) { return /THHX|H[àa]\s*X[áa]/i.test(ten) ? 'THHX' : /SMH|S[ơo]n\s*M[ộo]c/i.test(ten) ? 'SMH' : ''; }
  const kenhCua = (o) => o.channel || {};
  const shopDon = (o) => { const c = kenhCua(o); return NH_SHOP[String(c.shopId || '')] || shopCua(c.sellerName) || shopCua(c.shopName); };   // 1.0.8: theo mã shop trước
  const maCua = (o) => String(kenhCua(o).apiOrderId || kenhCua(o).appOrderId || '').trim().toUpperCase();
  // Giờ Nhanh.vn: chữ "yyyy-MM-dd HH:mm:ss" (giờ VN) hoặc số giây / mili giây. Trả ms, 0 nếu không đọc được.
  function msCua(v) {
    if (v === undefined || v === null || v === '') return 0;
    if (typeof v === 'number' || /^\d{9,13}$/.test(String(v))) { const n = Number(v); return n > 1e12 ? n : n > 1e9 ? n * 1000 : 0; }
    const m = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d(?::\d\d)?)/.exec(String(v));
    const t = m ? Date.parse(m[1] + 'T' + m[2] + (m[2].length === 5 ? ':00' : '') + '+07:00') : 0;
    return t > 0 ? t : 0;
  }
  const gioDat = (o) => msCua((o.info || {}).createdDateTime) || msCua((o.info || {}).createdAt);
  // Giờ thanh toán (nếu Nhanh.vn có ghi): tìm khoá có chữ paid/payment + time/date trong info, channel (chưa đo trên dữ liệu thật).
  function gioThanhToan(o) {
    const tim = (x, sau) => {
      if (!x || typeof x !== 'object' || sau > 2) return 0;
      for (const k of Object.keys(x)) {
        if (/pa(id|y(ment)?).*(time|date|at)$|^paid$|paidAt/i.test(k) && !/method|type|status|amount|money|fee/i.test(k)) { const t = msCua(x[k]); if (t) return t; }
      }
      for (const k of Object.keys(x)) if (x[k] && typeof x[k] === 'object') { const t = tim(x[k], sau + 1); if (t) return t; }
      return 0;
    };
    const t = tim(o.info, 0) || tim(o.channel, 0), d = gioDat(o);
    return t && (!d || t >= d - 60000) ? t : 0;
  }
  const loaiDv = (o) => {   // loại dịch vụ giao hàng của đơn, '' nếu Nhanh.vn không ghi
    const c = o.carrier || {}, i = (o.info && o.info.carrierServiceTypeInfor) || {}, dv = c.service || {};
    for (const v of [c.serviceType, i.id, dv.type]) if (v !== undefined && v !== null && v !== '') return Number(v);
    return '';
  };
  function laHoaToc(san, o) {
    const loai = loaiDv(o), can = LOAI_HT[san];
    if (can && loai !== '') return can.indexOf(loai) >= 0;
    const c = o.carrier || {}, i = (o.info && o.info.carrierServiceTypeInfor) || {};
    const coChu = HT_CHU_RE.test([i.name, c.name, c.serviceName, c.serviceTypeName, (c.service || {}).name, c.shippingCarrier].map((x) => String(x || '')).join(' '));
    if (coChu) lanMotNgay('chu_' + san, SAN[san].ten + ': có đơn không ghi loại dịch vụ, nhận hoả tốc theo chữ (' + maCua(o) + ')');
    return coChu;
  }
  // Trạng thái Nhanh.vn: số (info.status), dự phòng theo chữ (info.statusName) khi thiếu số.
  const ttSo = (o) => Number((o.info || {}).status) || 0;
  function lyDoBo(o) {   // '' = còn đẩy; khác '' = lý do không đẩy
    const so = ttSo(o), ten = String((o.info || {}).statusName || '');
    if (so) return TT_HUY.indexOf(so) >= 0 ? 'huỷ' : TT_HOAN.indexOf(so) >= 0 ? 'thất bại/hoàn' : TT_DA_DI.indexOf(so) >= 0 ? 'đã rời kho' : '';
    if (/hãng vận chuyển/i.test(ten)) return '';
    if (/h[uủ]y|hết hàng/i.test(ten)) return 'huỷ';
    if (/thất bại|hoàn|trả hàng/i.test(ten)) return 'thất bại/hoàn';
    if (/thành công|đang chuyển|đang giao|đã giao/i.test(ten)) return 'đã rời kho';
    return '';
  }
  // Đã xử lý trên sàn ⇔ có mã vận đơn (carrier.carrierCode): đúng 397/397 đơn hoả tốc 90 ngày (đo 24/12).
  const daXuLy = (o) => !!String((o.carrier || {}).carrierCode || '').trim();
  // chỉ đơn tạo trong 14 giờ (nơi tổng 1.1.8 tự bỏ đơn đã báo) để lần đầu cài không báo lại đơn cũ
  const moiDay = (o) => { const t = gioDat(o); return !t || now() - t < 14 * 3600000; };   // 1.0.6: 14 giờ (trước 3)
  // 1.0.8: giờ canh máy chính / nơi tổng (1.1.1: 7:30–21:00, trước 7:40) và CA (7:30 hôm nay → 7:29 mai) để nhớ mã đã gửi.
  function trongGioNT(t) { const d = vn(t); const p = d.getHours() * 60 + d.getMinutes(); return p >= GIO_NT[0] && p < GIO_NT[1]; }
  const caCua = (t) => ngay((t || now()) - GIO_NT[0] * PHUT);
  function lanMotNgay(k, m) { const a = get('nh_lan_mot', {}); const kk = k + '|' + ngay(); if (a[kk]) return; Object.keys(a).forEach((x) => { if (!x.endsWith('|' + ngay())) delete a[x]; }); a[kk] = 1; set('nh_lan_mot', a); log(m); }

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

  /* ------------- 1.0.9: mã truy cập sàn hết hạn / không hợp lệ ------------- */
  const MA_HET_RE = /access[ _-]?token[^|]{0,40}(expired|invalid|hết hạn|không hợp lệ)|(token|mã truy cập|mã ủy quyền|mã uỷ quyền)[^|]{0,30}(hết hạn|không hợp lệ|expired|invalid)|refresh[ _-]?token[^|]{0,30}(expired|invalid)|token[ _-]?expired|invalid[ _-]?(access[ _-]?)?token|IllegalAccessToken/i;
  function laMaHet(chu) { return MA_HET_RE.test(String(chu || '')); }
  // Gom chữ lỗi trong kết quả tải đơn (mảng errors của Nhanh.vn có thể là chuỗi hoặc đối tượng).
  function chuLoiTai(d) { try { return (Array.isArray(d && d.errors) ? d.errors : []).map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join(' | ').slice(0, 400); } catch (e) { return ''; } }
  async function baoMaHet(san, tenGian, chuLoi, thu) {
    const key = san + '|' + tenGian, hom = ngay(), da = get('nh_ma_het', {});
    if (!thu && da[key] === hom) return 'da_bao';
    const shop = shopCua(tenGian) || tenGian;
    const text = (thu ? '🧪 [THỬ] ' : '') + '🔑 [' + (MAY.ten || 'máy chưa đặt tên') + '] Nhanh.vn mất kết nối ' + SAN[san].ten + ' gian "' + tenGian + '" (' + shop + '): mã truy cập hết hạn hoặc không hợp lệ, Nhanh.vn không tải được đơn ' + SAN[san].ten + ' của gian này.\n'
      + 'Cách nối lại: vào Nhanh.vn → Kết nối sàn → Thêm kết nối → ' + SAN[san].ten + ' → đăng nhập đúng gian "' + tenGian + '" rồi cấp quyền. Trang Kết nối sàn có thể vẫn ghi còn hạn, đừng dựa vào đó.\n'
      + 'Lỗi Nhanh.vn: ' + String(chuLoi || '').replace(/https?:\/\/\S+/g, '[link]').slice(0, 150) + (thu ? '\nĐây là tin thử, chưa có lỗi thật.' : '') + ' [Hệ thống]';
    let ok = false, loi = '';
    if (tk()) { const j = await hubGoiLai({ loai: 'tin', token: tk(), dich: 'he_thong', text }); ok = !!(j && j.ok); loi = j ? (j.loi || '') : 'nơi tổng không trả lời'; }
    else loi = 'máy chưa nối nơi tổng';
    const cho = get('nh_ma_het_cho', {});
    if (ok) { if (!thu) { da[key] = hom; set('nh_ma_het', da); } delete cho[key]; set('nh_ma_het_cho', cho); log((thu ? '[THỬ] ' : '') + 'Đã báo nhóm Cao hệ thống: ' + SAN[san].ten + ' ' + tenGian + ' mất mã truy cập'); return 'ok'; }
    if (!thu) { cho[key] = { san, tenGian, chuLoi: String(chuLoi || '').slice(0, 200), ngay: hom }; set('nh_ma_het_cho', cho); }   // phương án B: lượt sau gửi lại
    log('CHƯA báo được mất mã ' + SAN[san].ten + ' ' + tenGian + ' (' + loi + ') → lượt sau gửi lại');
    return 'cho';
  }
  async function guiLaiMaHet() {   // phương án B: tin mất mã chưa gửi được (trong ngày) -> gửi lại
    const cho = get('nh_ma_het_cho', {});
    for (const k of Object.keys(cho)) { const x = cho[k]; if (x.ngay !== ngay()) { delete cho[k]; set('nh_ma_het_cho', cho); continue; } await baoMaHet(x.san, x.tenGian, x.chuLoi); }
  }
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.nh_thu_ma_het !== 1 || location.hostname !== 'nhanh.vn') return;
    baoMaHet(e.data.san && SAN[e.data.san] ? e.data.san : 'lazada', String(e.data.gian || 'gian thử'), 'access token expired (câu lỗi giả lập để thử)', true).then((r) => log('[THỬ] kết quả: ' + r));
  });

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
    const url = 'https://nhanh.vn' + duong + '?businessId=' + bid;
    // Cách A trên tab Nhanh.vn: fetch của trang. Cách B (chạy ké, hoặc dự phòng khi A lỗi mạng/quá hạn): GM_xmlhttpRequest.
    const quaFetch = async () => {
      const f = await fetch(duong + '?businessId=' + bid, { method: 'POST', credentials: 'include', signal: AbortSignal.timeout(30000), body: new URLSearchParams(body),
        headers: { 'X-Requested-With': 'XMLHttpRequest', 'Npos-Csrf-Token-V1': csrf(), 'App-Version': '3', Accept: 'application/json, text/plain, */*' } });
      return { url: f.url, status: f.status, text: await f.text() };
    };
    const quaGM = async () => {
      const token = (LA_NHANH && csrf()) || await csrfKe();
      if (!token) throw new Error('chạy ké: chưa có mã Nhanh.vn (mở tab Nhanh.vn 1 lần trên máy này)');
      return guiKe(url, new URLSearchParams(body).toString(), token);
    };
    let r;
    try { r = LA_NHANH ? await quaFetch() : await quaGM(); }
    catch (e1) {
      // 1.0.8: lỗi mạng / quá hạn -> thử cách còn lại 1 lần (tab Nhanh.vn: GM_xmlhttpRequest; chạy ké: thử lại sau 2 giây)
      if (dangChay) set('nh_khoa', now());
      try {
        if (!LA_NHANH) await cho(2000);
        r = await quaGM();
        lanMotNgay('doi_cach_' + (LA_NHANH ? 'tab' : 'ke'), 'gọi Nhanh.vn lỗi (' + (e1 && e1.message || e1) + ') → ' + (LA_NHANH ? 'đổi sang GM_xmlhttpRequest' : 'thử lại') + ' được');
      } catch (e2) { throw new Error(String(e1 && e1.message || e1) + ' · cách dự phòng: ' + String(e2 && e2.message || e2)); }
    }
    if (/\/signin/.test(r.url) || r.status === 401) throw Object.assign(new Error('Nhanh.vn đã đăng xuất'), { dangXuat: true });
    const t = r.text;
    let j; try { j = JSON.parse(t); } catch (e) { throw Object.assign(new Error('Nhanh.vn trả không phải dữ liệu đơn' + (/đăng nhập|signin/i.test(t) ? ' (trang đăng nhập)' : '')), { dangXuat: /đăng nhập|signin/i.test(t) }); }
    if (j.code !== 1) {
      throw new Error('Nhanh.vn báo lỗi' + (LA_NHANH ? '' : ' (chạy ké, mã ' + get('nh_csrf_cach', '?') + ')') + ': ' + String((j.messages || []).join(' ')).slice(0, 100));
    }
    return j.data;
  }
  // Bước 1: tải đơn từ sàn về Nhanh.vn — giống hệt nút "Tải đơn" > "Khoảng ngày" > "Hôm nay" > "Tải dữ liệu"
  // (đã đối chiếu lệnh thật của nút ngày 17/12/2026): khoảng ngày theo giờ Việt Nam 00:00:00 → 23:59:59,
  // chạy 2 lượt như 2 nút gạt "Theo ngày tạo" (tab=get) và "Theo ngày cập nhật" (tab=updatestatus).
  // Lưu ý: ô ngày trên trang Nhanh.vn có lúc tự để ngày hôm trước, script không dùng ô đó mà tự tính ngày.
  // 1.0.8 (E12): khi 14 giờ qua có ngày hôm trước (trước 14:00) thì 30 phút 1 lần tải từ 00:00 hôm qua (đơn tối hôm trước).
  function khoangHomNay(t) { const d = ngay(t); return { fromDate: d + ' 00:00:00', toDate: d + ' 23:59:59' }; }
  function khoangTai() {
    const hq = ngay(now() - 14 * 3600000), k = khoangHomNay();
    if (hq === ngay() || now() - get('nh_tai_hq', 0) < 30 * PHUT) return k;
    set('nh_tai_hq', now());
    return { fromDate: hq + ' 00:00:00', toDate: k.toDate, haiNgay: true };
  }
  async function taiDon(san, shopId, k) {
    let loi = 0, ve = 0, maHet = '';
    k = k || khoangHomNay();
    const ts = SAN[san].thamSo;
    for (const luotTai of ['get', 'updatestatus']) {
      let cursor = '';
      for (let page = 1; page <= 10; page++) {
        const b = { shopId, fromDate: k.fromDate, toDate: k.toDate, status: '' };
        if (page === 1 || cursor) b.cursor = cursor;                  // Lazada sang trang 2 không gửi cursor (như nút thật)
        b.page = String(page); b[ts] = luotTai;
        const d = await goi(SAN[san].duong, b);
        ve += Array.isArray(d.success) ? d.success.length : 0; loi += Array.isArray(d.errors) ? d.errors.length : 0;
        const cl = chuLoiTai(d); if (cl && laMaHet(cl)) maHet = cl;   // 1.0.9
        if (Number(d.isFinished) === 1 || ts === 'tab' && !d.cursor && page > 1) break;
        cursor = d.cursor || ''; await cho(400);
      }
      await cho(300);
    }
    return { ve, loi, maHet };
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
  // Bước 2: đọc danh sách đơn từ ngày tuNgay tới hôm nay (mặc định: ngày của 14 giờ trước -> gồm tối hôm trước).
  async function docDon(san, tuNgay) {
    let tat = [];
    tuNgay = tuNgay || ngay(now() - 14 * 3600000);
    const tran = tuNgay === ngay() ? 6 : 12;                         // 1.0.8: 2 ngày thì đọc tối đa 12 trang (50 đơn/trang)
    for (let page = 1; page <= tran; page++) {
      const b = { page: String(page), fromDate: tuNgay, toDate: ngay() };   // 1.0.7: đọc cả hôm qua khi mới qua ngày
      if (san !== 'lazada') b.step = '2';
      if (SAN[san].kenh) b.saleChannels = SAN[san].kenh;
      const d = await goi(SAN[san].duong, b);
      if (!d || Array.isArray(d)) break;
      const kq = Array.isArray(d.result) ? d.result : Object.values(d.result || {});
      tat = tat.concat(kq.filter((o) => o && typeof o === 'object'));
      if (page >= Number(d.totalPages || 1)) break;
      if (page === tran) log(SAN[san].ten + ': có ' + d.totalPages + ' trang đơn, chỉ đọc ' + tran + ' trang đầu — có thể sót');
      await cho(300);
    }
    return tat;
  }
  // 1.0.8 (E5 + luật 5): tin dự phòng CHỈ GHI MÃ ĐƠN, không tên hàng (Nhanh.vn gộp SKU nên tên sai).
  // Giữ khung 3 dòng cũ để nơi tổng 1.1.10 (donTach) vẫn đọc được giờ đặt / mã; chỗ tên hàng thay bằng mã đơn
  // (như thẻ dự phòng trong hợp đồng). Không có ĐVVC vì Nhanh.vn chỉ ghi "Hỏa Tốc". Giờ thanh toán ghi như máy
  // chính (gocHan): chỉ khi trễ hơn giờ đặt quá 5 phút.
  const hm = (t) => { const d = vn(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const dmy = (t) => { const d = vn(t); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
  function tinDon(san, x) {
    const moc = x.gio_dat ? hm(x.gio_dat) + ' - ' + dmy(x.gio_dat) + ' - ' : '';
    const tt = x.gio_tt && x.gio_dat && x.gio_tt > x.gio_dat + 5 * PHUT ? ' (thanh toán ' + hm(x.gio_tt) + ')' : '';
    return '1 đơn hoả tốc ' + x.shop + ' ' + SAN[san].ten + ': ' + x.ma + '\n' + moc + x.ma + tt + '\n(Nhanh.vn dự phòng · máy canh sàn chưa báo đơn này)';
  }
  // 1.0.8: các trường gửi nơi tổng (nơi tổng 1.2 tự dựng thẻ giống máy chính). Bản cũ 1.1.10 chỉ dùng ma/san/shop/text.
  function duLieuDon(san, o) {
    const ma = maCua(o), xl = daXuLy(o), nho = get('nh_xl', {});
    if (xl && !nho[ma]) { nho[ma] = now(); Object.keys(nho).forEach((m) => { if (now() - nho[m] > 36 * 3600000) delete nho[m]; }); set('nh_xl', nho); }
    const x = {
      loai: 'don_du_phong', v: 2, ma, san, shop: shopDon(o),
      gio_dat: gioDat(o),                                            // ms, giờ đặt (info.createdDateTime, giờ VN)
      gio_tt: gioThanhToan(o),                                       // ms, giờ thanh toán nếu Nhanh.vn có ghi, không thì 0
      da_xl: xl,                                                     // true = đã xử lý trên sàn (carrier.carrierCode có giá trị)
      thay_xl: xl ? (nho[ma] || now()) : 0,                          // ms, lúc máy này THẤY đơn đã xử lý lần đầu (như máy chính tính "trong vòng N phút")
      tt_nhanh: ttSo(o),                                             // số trạng thái Nhanh.vn (56 xác nhận, 58 hãng VC huỷ…)
      ten_tt: String((o.info || {}).statusName || '').slice(0, 40),  // chữ trạng thái Nhanh.vn
      gio_cn: msCua((o.info || {}).updatedDateTime) || msCua((o.info || {}).updatedAt),   // ms, lần cập nhật cuối trên Nhanh.vn
      nguon: 'nhanh_may', ban: PHIEN_BAN,
    };
    x.text = tinDon(san, x);
    return x;
  }


  /* ------------------ 1.2: TÊN HÀNG CHO TIN DỰ PHÒNG (anh Cao 31/12 18:03) ------------------
     "khi nhanhvn chưa đồng bộ mã, thì bạn cứ lưu sẵn trong kho riêng của bạn tự tạo, để tự chuyển đổi trước, nhất là các mã bán chạy".
     Đơn Nhanh.vn chỉ có sản phẩm NHANH (gộp màu / loại nên tên sai). Trang "Đơn sàn" (/ecommerce/finance/{san}order) có đơn gốc sàn:
     Shopee modelName = tên phân loại (máy canh sàn 1.3.1 báo đúng tên này), TikTok mã SKU lấy qua bảng liên kết (/ecommerce/tiktok/product).
     A) Đơn hoả tốc sắp gửi nơi tổng: đọc Đơn sàn của ngày đặt, tìm đúng mã -> x.hang (nguồn "ds") + x.cap (cặp cho kho tự học, chỉ
        đơn 1 dòng hàng). Lỗi / chưa thấy -> gửi như cũ (nơi tổng dùng kho, không có thì mã đơn).
     B) Mỗi ngày (sau 21:05, hoặc chưa từng dựng) dựng KHO TÊN từ 30 ngày: cặp sản phẩm Nhanh -> tên sàn của đơn 1 dòng hàng (đơn nhiều dòng
        chỉ khi ghép được theo thành tiền), đếm số đơn; sản phẩm ra nhiều tên = 0 (mơ hồ, nơi tổng không dùng). Gửi nơi tổng loai kho_nap.
        Đo 30 ngày (31/12): nơi tổng chỉ dùng dòng thấy ≥ 3 đơn -> 84/162 đơn hoả tốc ra đúng tên, 0 sai, 78 vẫn mã đơn. */
  const DON_SAN = { shopee: '/ecommerce/finance/shopeeorder', tiktok: '/ecommerce/finance/tiktokorder' };
  const veMang = (r) => (Array.isArray(r) ? r : Object.values(r || {})).filter((x) => x && typeof x === 'object');
  function ghepTen(ds) {   // như máy: bỏ 0đ (nếu còn món khác), gộp trùng, giá cao trước; "TÊN xN, TÊN2 xM"
    const co = ds.filter((x) => Number(x.g) > 0), dung = co.length ? co : ds, gop = {}, thu = [];
    dung.forEach((x) => { const t = String(x.t || '').replace(/\s+/g, ' ').trim(); if (!t) return; if (!gop[t]) { gop[t] = { t, q: 0, g: Number(x.g) || 0 }; thu.push(gop[t]); } gop[t].q += Number(x.q) || 1; gop[t].g = Math.max(gop[t].g, Number(x.g) || 0); });
    thu.sort((a, b) => b.g - a.g);
    return thu.map((x) => x.t + ' x' + x.q).join(', ').slice(0, 150);
  }
  // Bảng liên kết TikTok: mã sàn (itemId-skuId) -> mã SKU người bán. Giữ 24 giờ; gặp mã lạ thì đọc lại (tối đa 1 lần/giờ).
  async function lkTiktok(epLai) {
    const g = get('nh_lk_tt', null);
    if (g && g.m && now() - g.t < 24 * 3600000 && !(epLai && now() - g.t > 3600000)) return g.m;
    const m = {};
    try {
      for (let page = 1; page <= 60; page++) {
        const d = await goi('/ecommerce/tiktok/product', { page: String(page) });
        veMang(d && d.result).forEach((x) => { const sp = x.shopProduct || {}; if (sp.id && sp.code) m[String(sp.id)] = String(sp.code).trim(); });
        if (!d || page >= Number(d.totalPages || 1)) break;
        await cho(250);
      }
      if (Object.keys(m).length) { set('nh_lk_tt', { t: now(), m }); return m; }
    } catch (e) { if (e.dangXuat) throw e; log('bảng liên kết TikTok lỗi (dùng bản đã giữ): ' + e.message); }
    return (g && g.m) || {};
  }
  function tenSan(san, x, lk) {
    if (san === 'shopee') return String(x.modelName || '').replace(/\s+/g, ' ').trim() || String(x.sku || '').trim() || String(x.name || '').slice(0, 40);
    return String(lk[String(x.ecomProductId || '')] || '').trim() || String(x.sku || '').trim();
  }
  // Đơn sàn trong khoảng ngày (tối đa nTrang trang 50 đơn).
  async function docDonSan(san, tu, den, nTrang) {
    let ds = [], el = '';
    for (let page = 1; page <= nTrang; page++) {
      const d = await goi(DON_SAN[san], { elPage: el, currentPage: String(page), fromDate: tu, toDate: den, isGetToTalHits: '1' });
      const r = veMang(d && d.result); ds = ds.concat(r);
      if (!d || !d.elPageNext || !r.length) break;
      el = d.elPageNext; await cho(250);
    }
    return ds;
  }
  // Cặp (gian hàng|sản phẩm Nhanh -> tên sàn, hệ số số lượng) của 1 đơn: chỉ khi ghép chắc (1 dòng ↔ 1 tên, hoặc thành tiền khác nhau).
  function capDon(san, os, on, lk) {
    const sg = {}, ng = {};
    veMang(os.products).filter((x) => Number(x.price) > 0).forEach((x) => { const t = tenSan(san, x, lk); if (!t) return; sg[t] = sg[t] || { q: 0, g: Number(x.price) }; sg[t].q += Number(x.quantity) || 1; });
    veMang(on.products).filter((x) => Number(x.price) > 0).forEach((x) => { const k = String(x.id || ''); if (!k) return; ng[k] = ng[k] || { q: 0, g: Number(x.price) }; ng[k].q += Number(x.quantity) || 1; });
    const sk = Object.keys(sg), nk = Object.keys(ng), shop = String((kenhCua(on).shopId) || (os.shopInfo || {}).id || ''), ra = [];
    if (!shop) return ra;
    if (nk.length === 1 && sk.length === 1) ra.push([shop + '|' + nk[0], sk[0], Math.round(sg[sk[0]].q / ng[nk[0]].q * 1000) / 1000, 1]);
    else if (nk.length === sk.length && nk.length > 1) {
      const a = nk.slice().sort((x, y) => ng[y].g * ng[y].q - ng[x].g * ng[x].q), b = sk.slice().sort((x, y) => sg[y].g * sg[y].q - sg[x].g * sg[x].q);
      const pa = a.map((k) => ng[k].g * ng[k].q);
      if (new Set(pa).size === pa.length) a.forEach((k, i) => ra.push([shop + '|' + k, b[i], Math.round(sg[b[i]].q / ng[k].q * 1000) / 1000, 2]));
    }
    return ra;
  }
  // A) tên hàng cho 1 đơn hoả tốc. Nhớ 36 giờ (nh_ten); chưa thấy trên Đơn sàn thì 5 phút sau đọc lại.
  const DS_NHO = {};   // Đơn sàn đã đọc trong lượt này: san|ngày -> { t, ds }
  async function themTen(san, o, x) {
    if (!DON_SAN[san]) return;
    try {
      const nho = get('nh_ten', {}), e = nho[x.ma];
      if (e && e.h) { x.hang = e.h; x.hn = 'ds'; return; }
      if (e && now() - e.t < 5 * PHUT) return;
      const ng = ngay(x.gio_dat || now()), k = san + '|' + ng;
      if (!DS_NHO[k] || now() - DS_NHO[k].t > 2 * PHUT) DS_NHO[k] = { t: now(), ds: await docDonSan(san, ng, ng, 8) };
      const os = DS_NHO[k].ds.find((d) => String(d.ecomOrderId || '').toUpperCase() === x.ma);
      Object.keys(nho).forEach((m) => { if (now() - nho[m].t > 36 * 3600000) delete nho[m]; });
      if (!os) { nho[x.ma] = { t: now(), h: '' }; set('nh_ten', nho); return; }
      let lk = san === 'tiktok' ? await lkTiktok(false) : {};
      if (san === 'tiktok' && veMang(os.products).some((p) => !lk[String(p.ecomProductId || '')])) lk = await lkTiktok(true);
      const hang = ghepTen(veMang(os.products).map((p) => ({ t: tenSan(san, p, lk), q: Number(p.quantity) || 1, g: Number(p.price) || 0 })));
      nho[x.ma] = { t: now(), h: hang }; set('nh_ten', nho);
      if (!hang) return;
      x.hang = hang; x.hn = 'ds';
      const cap = capDon(san, os, o, lk).filter((c) => c[3] === 1).map((c) => [c[0], c[1], c[2]]);
      if (cap.length) x.cap = cap;
    } catch (e2) { if (e2.dangXuat) throw e2; log(SAN[san].ten + ': đọc Đơn sàn cho tên hàng lỗi (' + x.ma + ', gửi không tên) — ' + e2.message); }
  }
  // B) dựng kho tên 30 ngày (1 tab, 1 lần/ngày sau 21:05; chưa từng dựng thì dựng ngay khi rảnh).
  async function xayKho() {
    const t0 = get('nh_kho_t', 0), d = vn(now()), p = d.getHours() * 60 + d.getMinutes();
    if (!tk() || dangChay) return;
    if (t0 && (now() - t0 < 20 * 3600000 || p < 21 * 60 + 5)) return;
    const kh = get('nh_kho_khoa', 0); if (now() - kh < 40 * PHUT) return;   // tab khác đang dựng
    set('nh_kho_khoa', now());
    const bd = now();
    try {
      const tu = ngay(now() - 30 * 86400000), den = ngay(), A1 = {}, A2 = {};
      const lk = await lkTiktok(true);
      for (const san of ['shopee', 'tiktok']) {
        const dsSan = await docDonSan(san, tu, den, 120); set('nh_kho_khoa', now());
        const nh = {};
        for (let t = now() - 30 * 86400000; t < now(); t += 3 * 86400000) {
          const a = ngay(t), b = ngay(Math.min(now(), t + 2 * 86400000));
          for (let page = 1; page <= 40; page++) {
            const bd2 = { page: String(page), fromDate: a, toDate: b, step: '2' }; if (SAN[san].kenh) bd2.saleChannels = SAN[san].kenh;
            const dd = await goi(SAN[san].duong, bd2);
            veMang(dd && dd.result).forEach((o) => { const m = maCua(o); if (m) nh[m] = o; });
            if (!dd || page >= Number(dd.totalPages || 1)) break;
            await cho(250);
          }
          set('nh_kho_khoa', now());
        }
        dsSan.forEach((os) => {
          const on = nh[String(os.ecomOrderId || '').toUpperCase()]; if (!on) return;
          capDon(san, os, on, lk).forEach((c) => { const A = c[3] === 1 ? A1 : A2, kk = c[1] + '¦' + c[2]; A[c[0]] = A[c[0]] || {}; A[c[0]][kk] = (A[c[0]][kk] || 0) + 1; });
        });
      }
      const kho = {}, n = {};
      new Set(Object.keys(A1).concat(Object.keys(A2))).forEach((k) => {
        const L = A1[k] || A2[k], ls = Object.keys(L); let tong = 0; ls.forEach((l) => { tong += L[l]; });
        n[k] = tong;
        if (ls.length > 1) { kho[k] = 0; return; }
        const i = ls[0].lastIndexOf('¦'); kho[k] = [ls[0].slice(0, i), Number(ls[0].slice(i + 1)) || 1, tong];
      });
      const xep = {}; Object.keys(kho).sort((a, b) => (n[b] || 0) - (n[a] || 0)).forEach((k) => { xep[k] = kho[k]; });   // bán chạy trước
      const so = Object.keys(xep).length;
      if (so < 20) { log('kho tên: chỉ ' + so + ' dòng, không gửi'); set('nh_kho_khoa', 0); return; }
      const j = await hubGoiLai({ loai: 'kho_nap', token: tk(), kho: xep, ban: PHIEN_BAN, ghi: Math.round((now() - bd) / 1000) + ' giây, từ ' + tu });
      if (j && j.ok) { set('nh_kho_t', now()); log('kho tên: gửi nơi tổng ' + so + ' dòng (' + j.dung + ' dùng được) · ' + Math.round((now() - bd) / 1000) + ' giây'); }
      else log('kho tên: nơi tổng chưa nhận (' + (j ? j.loi : 'không trả lời') + '), lần sau thử lại');
    } catch (e) { if (e.dangXuat) { set('nh_kho_khoa', 0); throw e; } log('kho tên lỗi (lần sau thử lại): ' + e.message); }
    set('nh_kho_khoa', 0);
  }

  /* ------------------ 1.0.8: gửi nơi tổng + hàng chờ gửi tại máy ------------------
     nh_gui2 = { mã: { t: lần gửi được cuối, ca, kq: 'da_bao'|'cho'|'dang_cho'|'ok'|'loi:…', xl, tt } }
     nh_cho_gui = { mã: { d: dữ liệu đơn, t: lúc vào hàng chờ, lan: số lần thử, sau: lần thử tới } }
     (kho "nh_da_gui" của bản 1.0.7 để nguyên, chỉ đọc 1 lần để không gửi lại đơn đã xử lý mà 1.0.7 đã gửi) */
  function docGui() {
    let g = get('nh_gui2', null);
    if (!g || typeof g !== 'object') {
      g = {}; const cu = get('nh_da_gui', {}) || {};
      Object.keys(cu).forEach((m) => { const t = Number(cu[m]) || 0; if (t) g[m] = { t, ca: caCua(t), kq: 'cu' }; });
      set('nh_gui2', g);
    }
    Object.keys(g).forEach((m) => { if (!g[m] || now() - (g[m].t || 0) > 36 * 3600000) delete g[m]; });
    return g;
  }
  // Có cần gửi (lại) đơn này không. e = bản ghi đã gửi, x = dữ liệu mới.
  function canGui(e, x) {
    if (!e) return 'moi';
    if (e.kq === 'da_bao' || /^loi:/.test(e.kq || '')) return '';    // nơi tổng ghi đã báo nhóm / mã lạ: thôi
    if (e.xl !== undefined && e.xl !== x.da_xl) return 'doi_xl';      // chưa xử lý -> đã xử lý: gửi ngay
    if (e.tt !== undefined && e.tt !== x.tt_nhanh) return 'doi_tt';  // 56 -> 58…: gửi ngay
    if (x.da_xl) return '';                                         // đơn đã xử lý: không gửi lặp (tránh báo thay đơn cũ)
    if (e.ca !== caCua()) return 'ca_moi';                          // sang ca mới (7:30) mà chưa ai báo: gửi lại
    if (now() - (e.t || 0) >= (PHUT_GUI_LAI - 1) * PHUT) return 'tu_kiem';   // tự kiểm 30 phút (chừa 1 phút lệch nhịp lượt)
    return '';
  }
  async function hubGoiLai(d) {   // thử lại 1 lần sau 3 giây khi không có trả lời
    let j = await hubGoi(d);
    if (!j) { await cho(3000); j = await hubGoi(d); }
    return j;
  }
  // Gửi 1 đơn. Trả 'ok' | 'cho_gui' (giữ hàng chờ tại máy) | 'ngoai_gio' | 'loi'.
  // chiXep = true: nơi tổng vừa không trả lời trong lượt này -> xếp thẳng vào hàng chờ, không gọi (lượt khỏi kéo dài).
  // xem = lúc lượt đọc Nhanh.vn thấy đơn còn mở (gửi lại từ hàng chờ thì giữ mốc cũ, không làm mới).
  async function guiDon(x, lyDo, chiXep, xem) {
    if (!trongGioNT()) return 'ngoai_gio';                            // ngoài 7:30–21:00: không gửi, KHÔNG nhớ
    if (dangChay) set('nh_khoa', now());                              // gia hạn khoá lượt khi nơi tổng trả lời chậm
    const j = tk() && !chiXep ? await hubGoiLai(Object.assign({ token: tk() }, x)) : null;
    const choGui = get('nh_cho_gui', {});
    if (j && j.ok) {
      const g = docGui();
      g[x.ma] = { t: now(), ca: caCua(), kq: j.da_bao ? 'da_bao' : j.dang_cho ? 'dang_cho' : j.cho ? 'cho' : 'ok', xl: x.da_xl, tt: x.tt_nhanh };
      set('nh_gui2', g);
      if (choGui[x.ma]) { delete choGui[x.ma]; set('nh_cho_gui', choGui); }
      log(SAN[x.san].ten + ' ' + x.shop + ': gửi nơi tổng ' + x.ma + (x.da_xl ? ' (đã xử lý)' : '') + ' · ' + lyDo + ' → ' + g[x.ma].kq);
      return 'ok';
    }
    if (j && /^(ma_la|loai_la|shop_la)$/.test(String(j.loi || ''))) {   // nơi tổng từ chối hẳn (mã lạ…): nhớ, không gửi lặp; lỗi khác (ngoại lệ, khoá bận, cần đăng ký) -> hàng chờ
      const g = docGui(); g[x.ma] = { t: now(), ca: caCua(), kq: 'loi:' + String(j.loi).slice(0, 30), xl: x.da_xl, tt: x.tt_nhanh }; set('nh_gui2', g);
      if (choGui[x.ma]) { delete choGui[x.ma]; set('nh_cho_gui', choGui); }
      log(SAN[x.san].ten + ': nơi tổng không nhận ' + x.ma + ' (' + j.loi + ')');
      return 'loi';
    }
    const c = choGui[x.ma] || { t: now(), lan: 0 };
    c.d = x; c.xem = xem || now(); c.lan = (c.lan || 0) + 1; c.sau = now() + Math.min(10, c.lan) * PHUT;
    choGui[x.ma] = c; set('nh_cho_gui', choGui);
    log(SAN[x.san].ten + ': gửi nơi tổng chưa được ' + x.ma + ' (' + (j ? j.loi || 'lỗi' : chiXep ? 'nơi tổng vừa không trả lời' : tk() ? 'mạng' : 'máy chưa nối nơi tổng') + ') → giữ hàng chờ tại máy, lần ' + c.lan);
    return j ? 'cho_gui' : 'khong_tra_loi';
  }
  // Gửi lại hàng chờ tại máy (mỗi phút, giữa các lượt). Chỉ gửi đơn mà lượt đọc Nhanh.vn gần nhất (≤ 3 phút) còn thấy
  // đang mở (c.xem), để không đẩy đơn vừa huỷ; đơn cũ hơn chờ lượt đọc sau xác nhận lại (lượt đọc tự gửi đơn còn mở).
  // Bỏ đơn đã sang ca khác hoặc chờ quá 3 giờ.
  let dangGuiLai = false;
  async function guiLaiCho(trongLuot) {
    const choGui = get('nh_cho_gui', {}), ds = Object.keys(choGui);
    if (!ds.length || dangGuiLai || !trongGioNT()) return 0;
    if (!trongLuot && (dangChay || now() - get('nh_khoa_gl', 0) < 50000)) return 0;   // đang có lượt / tab khác vừa gửi lại
    set('nh_khoa_gl', now()); dangGuiLai = true;
    let n = 0, hong = false;
    try {
      for (const ma of ds) {
        const c = get('nh_cho_gui', {})[ma]; if (!c || !c.d) continue;
        if (now() - c.t > 3 * 3600000 || caCua(c.t) !== caCua()) { const x = get('nh_cho_gui', {}); delete x[ma]; set('nh_cho_gui', x); log('hàng chờ gửi: bỏ ' + ma + ' (chờ quá 3 giờ / sang ca mới, lượt đọc sau sẽ xét lại)'); continue; }
        if (now() < (c.sau || 0) || now() - (c.xem || c.t) > 3 * PHUT) continue;
        const r = await guiDon(c.d, 'gửi lại từ hàng chờ', hong, c.xem || c.t);
        if (r === 'ok') n++; else if (r === 'khong_tra_loi') hong = true;
      }
    } finally { dangGuiLai = false; }
    if (n) log('hàng chờ gửi: gửi lại được ' + n + ' đơn');
    return n;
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
      const shopIds = get('nh_shop', {});
      const cu = get('nh_kq', {}) || {};
      const kTai = cd('tai') && denChinh ? khoangTai() : null;       // 1.0.8: cả hôm qua khi cần (E12)
      for (const san of sanBat()) { try {
        if (SAN[san].chiTai ? !denLzd : !denChinh) { kq[san] = cu[san] || ''; continue; }
        // tải dữ liệu (phương án A) cho TẤT CẢ gian hàng — lỗi thì vẫn đọc đơn đang có (phương án B)
        let tai = '';
        if (cd('tai')) {
          const tat = Object.assign({}, shopIds[san] || {}, await dsShop(san));
          if (!Object.keys(tat).length) tai = 'chưa biết gian hàng ';
          for (const [ten, id] of Object.entries(tat)) {
            try { const r = await taiDon(san, id, SAN[san].chiTai ? null : kTai); tai += (shopCua(ten) || ten) + ' +' + r.ve + (r.loi ? '/' + r.loi + ' lỗi' : '') + (r.maHet ? ' MẤT MÃ TRUY CẬP' : '') + ' ';
              if (r.maHet) { log(SAN[san].ten + ' ' + ten + ': mất mã truy cập — ' + r.maHet); await baoMaHet(san, ten, r.maHet); } }
            catch (e) { if (e.dangXuat) throw e; const mh = laMaHet(e.message); tai += (shopCua(ten) || ten) + (mh ? ' MẤT MÃ TRUY CẬP ' : ' tải lỗi '); log(SAN[san].ten + ' ' + ten + ': tải dữ liệu lỗi — ' + e.message); if (mh) await baoMaHet(san, ten, e.message); }
            await cho(300);
          }
          if (kTai && kTai.haiNgay && !SAN[san].chiTai) tai += '(tải từ hôm qua) ';
          shopIds[san] = Object.assign(shopIds[san] || {}, tat);
        }
        if (SAN[san].chiTai) { set('nh_next_lzd', now() + ckLzd() * PHUT); kq[san] = tai + '· ' + gio(); continue; }
        // đọc đơn 14 giờ qua (phương án A); lỗi thì đọc lại chỉ hôm nay (phương án B, ít trang hơn)
        let ds, docB = '';
        try { ds = await docDon(san); }
        catch (e) {
          if (e.dangXuat || ngay(now() - 14 * 3600000) === ngay()) throw e;
          log(SAN[san].ten + ': đọc đơn 2 ngày lỗi (' + e.message + ') → đọc lại chỉ hôm nay');
          await cho(2000); ds = await docDon(san, ngay()); docB = ' (chỉ đọc được hôm nay)';
        }
        ds.forEach((o) => { const ten = kenhCua(o).sellerName; if (ten && kenhCua(o).shopId) { shopIds[san] = shopIds[san] || {}; shopIds[san][ten] = String(kenhCua(o).shopId); } });
        const ht = ds.filter((o) => o && laHoaToc(san, o) && moiDay(o) && shopDon(o) && maCua(o));
        const mo = ht.filter((o) => !lyDoBo(o));                     // bỏ huỷ (63/64/68), thất bại/hoàn, đã rời kho; giữ 58
        const boHuy = ht.length - mo.length;
        let moi = 0, choGui = 0, hong = false;
        const conMo = {};
        for (const o of mo) {
          const x = duLieuDon(san, o); conMo[x.ma] = 1;
          const lyDo = canGui(docGui()[x.ma], x);                    // docGui() mỗi lần: tab khác vừa gửi thì thấy ngay
          if (!lyDo) continue;
          const hc = get('nh_cho_gui', {})[x.ma];
          if (hc && now() < (hc.sau || 0)) { hc.d = x; hc.xem = now(); const a = get('nh_cho_gui', {}); a[x.ma] = hc; set('nh_cho_gui', a); choGui++; continue; }   // đang chờ gửi lại: cập nhật dữ liệu mới + giờ xác nhận còn mở, chờ tới lượt
          await themTen(san, o, x);                                  // 1.2: tên hàng từ Đơn sàn (lỗi thì gửi như cũ)
          const r = await guiDon(x, lyDo, hong);
          if (r === 'ok') moi++; else if (r === 'cho_gui' || r === 'khong_tra_loi') { choGui++; if (r === 'khong_tra_loi') hong = true; }
        }
        // tự kiểm: đơn trong hàng chờ gửi mà nay đã huỷ / rời kho / không còn hoả tốc -> bỏ khỏi hàng chờ
        const hcTat = get('nh_cho_gui', {});
        let boHc = 0;
        Object.keys(hcTat).forEach((m) => { if (hcTat[m] && hcTat[m].d && hcTat[m].d.san === san && !conMo[m]) { delete hcTat[m]; boHc++; } });
        if (boHc) { set('nh_cho_gui', hcTat); log(SAN[san].ten + ': bỏ ' + boHc + ' đơn khỏi hàng chờ gửi (đã huỷ / rời kho)'); }
        // tín hiệu còn sống nguồn Nhanh.vn cho từng shop của sàn này
        for (const shop of ['SMH', 'THHX']) {
          if (tk() && Object.keys(shopIds[san] || {}).some((t) => shopCua(t) === shop)) await hubGoi({ loai: 'song', token: tk(), san, shop, nguon: 'nhanh', trang: location.hostname, tt: 'ok', ck: ckPhut() * 60, ban: PHIEN_BAN, ct: ds.length + ' đơn 14 giờ' });
        }
        const soXl = mo.filter(daXuLy).length;
        kq[san] = tai + '· ' + ds.length + ' đơn' + docB + ' · ' + mo.length + ' hoả tốc mở' + (soXl ? ' (' + soXl + ' đã xử lý)' : '') + (boHuy ? ' · bỏ ' + boHuy + ' huỷ/xong' : '') + (moi ? ' · gửi nơi tổng ' + moi : '') + (choGui ? ' · ' + choGui + ' chờ gửi lại' : '') + (!trongGioNT() && mo.length ? ' · ngoài 7:30–21:00 chưa gửi' : '');
      } catch (e) { if (e.dangXuat) throw e; kq[san] = 'LỖI: ' + e.message; kq.loi = (kq.loi ? kq.loi + ' | ' : '') + SAN[san].ten + ': ' + e.message; log(SAN[san].ten + ' LỖI (sàn khác vẫn chạy): ' + e.message); if (SAN[san].chiTai) set('nh_next_lzd', now() + 2 * PHUT); }   // 1.0.7: 1 sàn lỗi không bỏ sàn khác
      }
      try { await guiLaiMaHet(); } catch (e) { log('gửi lại tin mất mã lỗi: ' + e.message); }   // 1.0.9 phương án B
      set('nh_shop', shopIds); set('nh_loi_lien', kq.loi ? get('nh_loi_lien', 0) + 1 : 0); if (kq.loi) { set('nh_next', now() + 2 * PHUT); if (get('nh_loi_lien', 0) >= 3) baoHeThong('loi', get('nh_loi_lien', 0) + ' lượt liền có sàn lỗi (' + kq.loi + ').'); }
      const nHc = Object.keys(get('nh_cho_gui', {})).length; if (nHc) kq.choGui = nHc;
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
      '<br>Gửi nơi tổng: chỉ 7:30–21:00 (giờ máy chính)' + (Object.keys(get('nh_cho_gui', {})).length ? ' · <span style="color:#b45309">' + Object.keys(get('nh_cho_gui', {})).length + ' đơn chờ gửi lại</span>' : '') +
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
      '<div style="margin-top:4px;color:#666;font-size:12px">Gửi đơn về nơi tổng luôn chỉ trong 7:30–21:00 như máy chính.</div>' +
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
      if (phutCua(tu, -1) < 0 || phutCua(den, -1) < 0 || phutCua(tu, 0) >= phutCua(den, 0)) { $('__nh_tb').textContent = 'Giờ chạy cần dạng 07:30 và giờ bắt đầu trước giờ kết thúc.'; return; }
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
    const tick = () => { if (document.visibilityState === 'prerender') return; MAY = docMay(); if (!MAY.ten) return; giuLuot(); tuNoi(); luot(false).then(() => guiLaiCho(false)).catch((e) => log('chạy ké lỗi: ' + e.message)); };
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
      const b = NAP.layBao(); if (b) { log('nạp nhanh: ' + b); if (!/chặn chạy mã tải về/.test(b)) baoHeThong('nap_nhanh', 'Nạp nhanh: ' + b); }   // 1.1: tin "chặn chạy mã tải về" chỉ ghi nhật ký
      const moi = NAP.banChoTaiLai(PHIEN_BAN);
      if (!moi || dangChay || document.visibilityState !== 'hidden' || dangGoDo()) return;
      NAP.ghiTaiLai(moi); log('nạp nhanh bản ' + moi + ' từ GitHub → tải lại trang'); location.reload();
    } catch (e) { log('nạp nhanh lỗi: ' + e.message); }
  }, 2 * PHUT);
  setTimeout(() => luot(false), 15000 + Math.random() * 15000);
  setInterval(() => { MAY = docMay(); tuNoi(); luot(false).then(() => guiLaiCho(false)).then(() => xayKho()).catch((e) => log('lượt lỗi: ' + e.message)); veCham(); }, PHUT);   // 1.0.8: mỗi phút gửi lại hàng chờ tại máy; 1.2: dựng kho tên 1 lần/ngày
})();
