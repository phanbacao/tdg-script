// ==UserScript==
// @name         Giu dang nhap san (Shopee + TikTok)
// @namespace    tdg-script
// @version      1.0.8
// @description  Giữ tài khoản Shopee, TikTok Seller và Lazada Seller Center luôn đăng nhập: gõ cửa giữ phiên từ bất kỳ trang nào đang mở (Duoke, Pancake, Facebook, Lazada, Shopee, TikTok), bị văng thì tự đăng nhập lại bằng tài khoản riêng của máy, sàn hỏi mã thì tự lấy trong Gmail của máy. Gặp hộp xác minh / thanh trượt thì báo người qua nơi tổng.
// @match        https://banhang.shopee.vn/*
// @match        https://accounts.shopee.vn/*
// @match        https://seller-vn.tiktok.com/*
// @match        https://mail.google.com/*
// @match        https://ai.duoke.com/*
// @match        https://pancake.vn/*
// @match        https://www.facebook.com/*
// @match        https://sellercenter.lazada.vn/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @connect      banhang.shopee.vn
// @connect      seller-vn.tiktok.com
// @connect      sellercenter.lazada.vn
// @connect      mail.google.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/giu-dang-nhap-san.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/giu-dang-nhap-san.user.js
// ==/UserScript==

/* ============================================================================
   GIỮ ĐĂNG NHẬP SÀN — Shopee (banhang.shopee.vn) + TikTok (seller-vn.tiktok.com)
   + Lazada (sellercenter.lazada.vn)
   Bản 1.0.7 (17/12/2026): Cao dặn "gặp hộp xác minh cứ thử F5 trang 2 lần, không được mới báo nhóm" (Cao từng F5
     là hộp tự mất). Gặp hộp xác minh lúc tự đăng nhập hoặc trên trang sàn đã đăng nhập → tải lại trang tối đa 2 lần
     (cách nhau vài giây, tính trong 10 phút); hộp vẫn còn mới báo nhóm. Không chạm vào hộp. Trên trang sàn đã đăng nhập
     chỉ tính hộp đang hiện thật (không dò chữ trên trang để khỏi nhầm với tin tức/thông báo của sàn).
   Bản 1.0.6 (17/12/2026): Cao duyệt "tự làm mới trang trước khi phiên hết hạn": mỗi 30–40 phút tab đang mở trang
     sàn tải ngầm trang chủ người bán (khung ẩn) để sàn tự gia hạn phiên, đỡ bị văng và đỡ gặp hộp xác minh.
     Tin báo "cần người" ghi rõ sàn, shop (SMH/THHX) và tên Chrome. Vẫn không tự giải hộp xác minh.
   Bản 1.0.5 (17/12/2026): thử thật trên Chrome "CAOPC canh đơn smh": Shopee điền đúng nhưng bấm nhầm nút con mắt
     "Hiển thị mật khẩu" (cũng là nút gửi, không chữ, nằm ngang ô mật khẩu) nên không vào được. Giờ chỉ bấm nút có chữ
     "Đăng nhập"; nút không chữ hoặc nút hiện/ẩn mật khẩu bị loại.
   Bản 1.0.4 (17/12/2026): thử thật trên Chrome "CAOPC canh đơn smh":
   - Shopee: trang đăng nhập luôn có khung rỗng #anti_fraud_captcha (cao 0px) → bản 1.0.3 tưởng
     có thanh trượt, báo "cần người" rồi dừng, không điền, không bấm. Giờ chỉ tính hộp đang hiện thật.
   - TikTok: bấm nút báo lỗi "Failed to construct 'MouseEvent'" (truyền view: window trong
     Tampermonkey) → dừng giữa chừng. Bỏ view, mỗi lần bấm bọc riêng.
   - Bỏ đếm ngược "Tự đăng nhập sau 12 giây": điền xong bấm Đăng nhập luôn.
   Bản 1.0.3 (17/12/2026): sửa theo Cao báo "không hoạt động":
   - Đang có sẵn tab trang đăng nhập (hoặc tab sàn) thì đăng nhập ngay tại tab đó,
     không mở tab mới. Không có tab nào mới mở tab đăng nhập như cũ (phương án B).
   - TikTok: luôn bấm chữ "Đăng nhập bằng email" trước rồi mới điền (bản cũ điền
     email vào ô số điện thoại nên không vào được).
   - Điền xong chờ nút Đăng nhập sáng lên rồi bấm; 4 giây sau vẫn đứng yên thì
     bấm lại 1 lần / gửi form (phương án B). Điền xong đọc lại ô, sai thì điền lại.
   - Tab chuyển sang trang đăng nhập mà không tải lại (kiểu trang một trang) vẫn
     nhận ra và tự đăng nhập.
   Bản 1.0.1 (17/12/2026): thêm Lazada (đăng nhập bằng email/số điện thoại +
   mật khẩu; Lazada hỏi mã thì lấy trong Gmail như Shopee/TikTok; thanh trượt
   của Lazada thì báo người). Ô mã ghép nhận mã dự phòng như script canh đơn.
   Bản 1.0 (17/12/2026)

   1. Giữ phiên: cứ 8–11 phút, MỘT tab bất kỳ đang mở (Duoke, Pancake, Facebook,
      Lazada, Shopee, TikTok, Gmail) gõ cửa sàn bằng một yêu cầu nhẹ, để phiên
      không hết hạn. Nhiều tab cùng mở thì chỉ 1 tab làm (khoá chung).
   2. Bị văng: mở ngầm tab trang đăng nhập của sàn → điền tài khoản + mật khẩu
      riêng của máy → bấm Đăng nhập. Tối đa 3 lần / 30 phút để không bị khoá.
   3. Sàn hỏi mã: lấy mã trong Gmail của máy (cách A: đọc ngầm hộp thư; cách B:
      hỏi nơi tổng; cách C: mở tab Gmail đọc danh sách thư). Shopee gửi liên kết
      xác minh thì mở liên kết đó (chỉ liên kết thuộc shopee.vn).
   4. Hộp xác minh / thanh trượt / ghép hình: script KHÔNG giải — báo người qua
      nơi tổng (nhóm Cao hệ thống) và đổi chấm sang đỏ.

   Mật khẩu chỉ lưu trên máy này (Tampermonkey), không gửi đi đâu ngoài trang
   đăng nhập của chính sàn. Không có link bí mật nào trong file này.

   Giao diện: chạy ngầm, chỉ 1 chấm nhỏ góc phải dưới (không chữ), cạnh chấm của script canh đơn. Bấm 1 lần: xem tình trạng.
   Bấm 3 lần: mở cài đặt. Lần đầu cài: tự mở cài đặt để nhập tên máy + tài khoản. Các lần tự cập nhật sau giữ nguyên cài đặt, không hỏi lại.
   ============================================================================ */

(function () {
  'use strict';

  const PHIEN_BAN = '1.0.8';   // 1.0.8 (tổng kiểm tra 24/12): rời trang đăng nhập phải gõ cửa thấy phiên mới tính thành công; quá 3 lần thì dừng hẳn 3 giờ chờ người; bấm Gửi mã tối đa 1 lần/phút; 2 tab không cùng tự đăng nhập; không F5 khi đang gõ dở; nhật ký kèm bản/trang/máy, ghi mã lấy bằng cách nào, giữ 3 ngày, không lặp; che tài khoản/Gmail trong nhật ký và tin báo; xoá mã đã lấy khỏi kho. 1.0.3: đăng nhập ngay tại tab có sẵn, TikTok bấm "Đăng nhập bằng email" trước, chắc chắn bấm nút Đăng nhập
  const HUB_URL = 'https://script.google.com/macros/s/AKfycby0UVAKWlJjNywXoP8iC68d7bcz4FV99xOpZ370Rc0gU13E7t4dS4Qxpxbq5OJUb5Sy4A/exec';
  const PHUT = 60000;
  const GIU_MIN = 8, GIU_MAX = 11;          // phút giữa 2 lần gõ cửa
  const LAM_MOI_MIN = 30, LAM_MOI_MAX = 40; // 1.0.6: phút giữa 2 lần tải ngầm trang sàn để sàn tự gia hạn phiên
  const THU_TOI_DA = 3, CUA_SO_THU = 30;    // tối đa 3 lần tự đăng nhập / 30 phút
  const OTP_CHO = 3 * PHUT;                 // chờ mã tối đa 3 phút
  const OTP_MO_TAB_SAU = 40000;             // 40 giây chưa thấy mã thì mở tab Gmail
  const BAO_CACH = 30;                      // cùng 1 lỗi chỉ báo 1 lần / 30 phút
  const GIO_BAO = [7 * 60 + 40, 21 * 60];   // chỉ báo người trong 7:40–21:00

  const SAN = {
    shopee: {
      ten: 'Shopee',
      kiemUrl: 'https://banhang.shopee.vn/api/v2/login/',
      dangNhapUrl: 'https://accounts.shopee.vn/seller/login?next=' + encodeURIComponent('https://banhang.shopee.vn/'),
      thuTu: /shopee/i,
      laTrangSan: () => location.host === 'banhang.shopee.vn',
      laTrangDangNhap: () => location.host === 'accounts.shopee.vn',
      conPhien(r) {
        let host = ''; try { host = new URL(r.finalUrl || this.kiemUrl).host; } catch (e) {}
        if (host === 'accounts.shopee.vn') return false;
        if (r.status === 401 || r.status === 403) return false;
        let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
        if (!j) return null;
        if (j.id || j.shopid) return true;
        if (typeof j.errcode === 'number' && j.errcode !== 0) return false;
        return null;
      },
    },
    tiktok: {
      ten: 'TikTok',
      kiemUrl: 'https://seller-vn.tiktok.com/passport/web/account/info/?aid=4068',
      dangNhapUrl: 'https://seller-vn.tiktok.com/account/login',
      thuTu: /tiktok/i,
      laTrangSan: () => location.host === 'seller-vn.tiktok.com' && !/^\/account\/(login|register)/.test(location.pathname),
      laTrangDangNhap: () => location.host === 'seller-vn.tiktok.com' && /^\/account\/login/.test(location.pathname),
      conPhien(r) {
        let u = ''; try { u = new URL(r.finalUrl || this.kiemUrl).pathname; } catch (e) {}
        if (/^\/account\/login/.test(u)) return false;
        if (r.status === 401 || r.status === 403) return false;
        let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
        if (!j) return null;
        if (j.message === 'success' && j.data && (j.data.user_id || j.data.user_id_str)) return true;
        if (j.message === 'error' || (j.data && /session|login|expired/i.test(String(j.data.description || j.data.name || '')))) return false;
        return null;
      },
    },
    lazada: {
      ten: 'Lazada',
      // Chưa có yêu cầu nhẹ chính thức: gõ trang chủ Seller Center. Bị văng thì Lazada chuyển sang
      // trang đăng nhập / đăng ký → biết là văng. Không rõ thì trả null (2 phút sau thử lại).
      kiemUrl: 'https://sellercenter.lazada.vn/',
      dangNhapUrl: 'https://sellercenter.lazada.vn/apps/seller/login?login=1&redirect_url=' + encodeURIComponent('https://sellercenter.lazada.vn/'),
      thuTu: /lazada/i,
      laTrangSan: () => location.host === 'sellercenter.lazada.vn' && !/^\/apps\/(seller\/login|register)/.test(location.pathname),
      laTrangDangNhap: () => location.host === 'sellercenter.lazada.vn' && /^\/apps\/seller\/login/.test(location.pathname),
      conPhien(r) {
        let u = ''; try { u = new URL(r.finalUrl || this.kiemUrl).pathname; } catch (e) {}
        if (/^\/apps\/(seller\/login|register)/.test(u)) return false;
        if (r.status === 401 || r.status === 403) return false;
        const t = String(r.responseText || '');
        let j = null; try { j = JSON.parse(t); } catch (e) {}
        if (j) {
          if (j.success === true || (j.data && (j.data.sellerId || j.data.userId))) return true;
          if (j.success === false && /login|session|unauthor|đăng nhập/i.test(String(j.code || '') + ' ' + String(j.msg || j.message || ''))) return false;
          return null;
        }
        if (/location(?:\.href)?\s*(?:=|\.replace\s*\(|\.assign\s*\()\s*['"][^'"]*\/apps\/(?:seller\/login|register)/i.test(t)) return false;
        if (r.status === 200 && t.length > 200) return true;
        return null;
      },
    },
  };

  /* ---------------------------- lưu trữ & tiện ích ---------------------------- */
  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const now = () => Date.now();
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const gio = (t) => new Date(t || now()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const dangHien = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const chuTrang = () => (document.body ? document.body.innerText || '' : '');
  const coCfg = () => { try { return JSON.parse(get('gdn_cfg', '{}')) || {}; } catch (e) { return {}; } };
  let CFG = coCfg();
  const luuCfg = (c) => { CFG = c; set('gdn_cfg', JSON.stringify(c)); };
  const cauHinhSan = (s) => CFG[s] || {};
  const matKhau = (s) => String(get('gdn_mk_' + s, '') || '');
  const gmailCua = (s) => { const c = cauHinhSan(s); return String(c.gmail || (String(c.tk || '').includes('@') ? c.tk : '') || '').trim(); };
  const sanBat = (s) => !!(cauHinhSan(s).bat && cauHinhSan(s).tk);
  const CAC_SAN = ['shopee', 'tiktok', 'lazada'];

  function log(msg) {
    const a = get('gdn_log', []);
    a.push({ t: now(), b: PHIEN_BAN, h: location.host, may: (CFG && CFG.ten) || '', m: String(msg).slice(0, 300) });   // 1.0.8: kèm bản, trang, máy
    while (a.length > 1500 || (a.length && now() - a[0].t > 3 * 86400000)) a.shift();   // 1.0.8: giữ 3 ngày
    set('gdn_log', a);
    try { console.log('[Giữ đăng nhập ' + PHIEN_BAN + '] ' + msg); } catch (e) {}
  }
  function trongGioBao() {
    const d = new Date(now() + (7 * 60 + new Date().getTimezoneOffset()) * PHUT);   // giờ Việt Nam
    const p = d.getHours() * 60 + d.getMinutes();
    return p >= GIO_BAO[0] && p < GIO_BAO[1];
  }

  /* --------------------------------- nơi tổng --------------------------------- */
  const coHub = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(HUB_URL);
  function hubGoi(d, hanMs) {
    return new Promise((res) => {
      if (!coHub()) return res(null);
      try {
        GM_xmlhttpRequest({
          method: 'POST', url: HUB_URL, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          data: JSON.stringify(d), timeout: hanMs || 20000,
          onload: (r) => { let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
            if (j && j.loi === 'can_dang_ky') set('gdn_hub_token', ''); res(j); },
          onerror: () => res(null), ontimeout: () => res(null),
        });
      } catch (e) { res(null); }
    });
  }
  async function hubDangKy(ma) {
    const d = { loai: 'dang_ky', ten: CFG.ten || '', cao: false, token: get('gdn_hub_token', ''), file: 'giu-dang-nhap-san', ban: PHIEN_BAN };
    if (!d.token && ma) d.ma = String(ma).replace(/\D/g, '');
    const j = await hubGoi(d);
    if (j && j.ok && j.token) { set('gdn_hub_token', j.token); log('nơi tổng: đã nối máy "' + CFG.ten + '"'); }
    return j || { ok: false, loi: 'mang' };
  }
  // 1.0.6: tên shop để tin báo ghi rõ shop nào (đoán từ tài khoản; không rõ thì để trống)
  function tenShop(san) {
    const tk = String((cauHinhSan(san) || {}).tk || '');
    if (/sonmoc|son ?moc|smh/i.test(tk)) return 'SMH';
    if (/tramhuong|haxa|ha ?xa|thhx/i.test(tk)) return 'THHX';
    return '';
  }
  // Báo người: qua nơi tổng (nhóm Cao hệ thống). Không có nơi tổng thì chỉ ghi nhật ký + chấm đỏ.
  async function baoNguoi(san, loai, noiDung) {
    const nkb = get('gdn_nk_bao', {}), kk = san + '|' + loai, ghiNk = now() - (nkb[kk] || 0) > 10 * PHUT; if (ghiNk) { nkb[kk] = now(); set('gdn_nk_bao', nkb); log('CẦN NGƯỜI (' + san + '): ' + noiDung); }   // 1.0.8: không lặp mỗi 90 giây
    const da = get('gdn_da_bao', {});
    const k = san + '|' + loai;
    da[k] = da[k] || 0;
    set('gdn_can_nguoi_' + san, { t: now(), loai, nd: noiDung });
    veCham();
    if (!trongGioBao()) { if (ghiNk) log('ngoài giờ canh (7:40–21:00) → chưa báo nhóm'); return; }
    if (now() - da[k] < BAO_CACH * PHUT) return;
    da[k] = now(); set('gdn_da_bao', da);
    const text = '⚠ [' + (CFG.ten || 'máy chưa đặt tên') + '] ' + SAN[san].ten + ' ' + tenShop(san) + ': ' + noiDung + ' — cần người vào Chrome "' + (CFG.ten || 'máy này') + '" đăng nhập lại / làm hộp xác minh.';
    const j = get('gdn_hub_token', '') ? await hubGoi({ loai: 'tin', token: get('gdn_hub_token', ''), dich: 'he_thong', text }) : null;
    if (!j || !j.ok) log('chưa gửi được tin báo qua nơi tổng' + (get('gdn_hub_token', '') ? '' : ' (máy chưa nối nơi tổng — nhập mã ghép trong cài đặt)'));
  }
  async function baoDaXong(san, giay, coMa) {
    const cn = get('gdn_can_nguoi_' + san, null);
    set('gdn_can_nguoi_' + san, null);
    const da = get('gdn_da_bao', {}); const daBao = Object.keys(da).some((k) => k.indexOf(san + '|') === 0 && now() - da[k] < 6 * 60 * PHUT);
    Object.keys(da).forEach((k) => { if (k.indexOf(san + '|') === 0) delete da[k]; }); set('gdn_da_bao', da);
    log('Tự đăng nhập ' + SAN[san].ten + ' THÀNH CÔNG sau ' + giay + ' giây' + (coMa ? ' (có nhập mã)' : ''));
    veCham();
    if ((cn || daBao) && get('gdn_hub_token', '')) {
      await hubGoi({ loai: 'tin', token: get('gdn_hub_token', ''), dich: 'he_thong', text: '✅ [' + (CFG.ten || '') + '] ' + SAN[san].ten + ': đã tự đăng nhập lại được.' });
    }
  }

  // Báo nơi tổng bản đang chạy (để bảng "máy nào đã lên bản mới" biết): lúc đổi bản và mỗi 1 tiếng
  async function baoBan() {
    const tk = get('gdn_hub_token', ''); if (!tk) return;
    const doiBan = get('gdn_ban_chay', '') !== PHIEN_BAN;
    if (!doiBan && now() - get('gdn_ban_luc', 0) < 60 * PHUT) return;
    set('gdn_ban_luc', now());
    const j = await hubGoi({ loai: 'ban', token: tk, ban: PHIEN_BAN, file: 'giu-dang-nhap-san' });
    if (j && j.ok) { if (doiBan) { log((get('gdn_ban_chay', '') ? 'ĐÃ LÊN BẢN ' + PHIEN_BAN + ' (trước đó ' + get('gdn_ban_chay', '') + ')' : 'bản ' + PHIEN_BAN + ' chạy lần đầu') + ' → đã báo nơi tổng'); set('gdn_ban_chay', PHIEN_BAN); } }
    else set('gdn_ban_luc', now() - 50 * PHUT);   // lỗi mạng: 10 phút sau thử lại
  }

  /* ----------------------------- 1. giữ phiên (gõ cửa) ----------------------------- */
  function goCua(san) {
    return new Promise((res) => {
      const t0 = now();
      try {
        GM_xmlhttpRequest({
          method: 'GET', url: SAN[san].kiemUrl, timeout: 30000, headers: { 'Cache-Control': 'no-cache' },
          onload: (r) => res({ con: SAN[san].conPhien(r), st: r.status, giay: ((now() - t0) / 1000).toFixed(1) }),
          onerror: () => res({ con: null, loi: 'mất mạng' }), ontimeout: () => res({ con: null, loi: 'quá 30 giây' }),
        });
      } catch (e) { res({ con: null, loi: e.message }); }
    });
  }
  const henLanSau = (san, phut) => set('gdn_next_' + san, now() + (phut || (GIU_MIN + Math.random() * (GIU_MAX - GIU_MIN))) * PHUT);

  async function luotGiuPhien(san, bamTay) {
    if (!sanBat(san)) return;
    if (!bamTay && now() < get('gdn_next_' + san, 0)) return;
    if (now() - get('gdn_khoa_' + san, 0) < 2 * PHUT) return;          // tab khác đang làm
    set('gdn_khoa_' + san, now());
    henLanSau(san);
    const kq = await goCua(san);
    set('gdn_khoa_' + san, 0);
    if (kq.con === true) {
      set('gdn_ok_' + san, now());
      set('gdn_trang_' + san, 'ok');
      if (get('gdn_can_nguoi_' + san, null) && !get('gdn_dang_dn_' + san, 0)) baoDaXong(san, 0, false);
      if (bamTay || now() - get('gdn_log_ok_' + san, 0) > 60 * PHUT) { set('gdn_log_ok_' + san, now()); log(SAN[san].ten + ': giữ phiên OK (' + kq.giay + ' giây, ' + location.host + ')'); }
    } else if (kq.con === false) {
      set('gdn_trang_' + san, 'vang');
      log(SAN[san].ten + ': phát hiện BỊ VĂNG khi gõ cửa từ ' + location.host);
      batDauDangNhapLai(san, 'gõ cửa');
    } else {
      henLanSau(san, 2);
      log(SAN[san].ten + ': gõ cửa chưa rõ kết quả (' + (kq.loi || 'mã ' + kq.st) + ') → 2 phút sau thử lại');
    }
    veCham();
  }

  // 1.0.6 (Cao duyệt 17/12): "tự làm mới trang trước khi phiên hết hạn".
  // Gõ cửa (đọc thông tin tài khoản) không chạy mã của sàn nên có khi không gia hạn phiên. Mỗi 30–40 phút,
  // tab đang mở trang của chính sàn tải ngầm trang chủ người bán trong 1 khung ẩn cùng nguồn: sàn tự chạy mã
  // của nó và gia hạn phiên như khi người tải lại trang. Tab đang xem không bị tải lại; script khác không chạy
  // trong khung (@noframes). Xong thì gõ cửa ngay để xác nhận phiên còn.
  const TRANG_LAM_MOI = { shopee: 'https://banhang.shopee.vn/', tiktok: 'https://seller-vn.tiktok.com/homepage', lazada: 'https://sellercenter.lazada.vn/' };
  function lamMoiPhien(san) {
    if (!sanBat(san) || !SAN[san].laTrangSan() || !TRANG_LAM_MOI[san]) return;
    if (get('gdn_trang_' + san, '') !== 'ok') return;                              // đang văng: để phần đăng nhập lo
    if (now() < get('gdn_lm_next_' + san, 0)) return;
    if (now() - get('gdn_lm_khoa_' + san, 0) < 3 * PHUT) return;                 // tab khác đang làm
    set('gdn_lm_khoa_' + san, now());
    set('gdn_lm_next_' + san, now() + (LAM_MOI_MIN + Math.random() * (LAM_MOI_MAX - LAM_MOI_MIN)) * PHUT);
    const f = document.createElement('iframe');
    f.id = '__gdn_lm'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');   // không cho khung đổi trang của tab đang xem
    f.setAttribute('loading', 'eager');
    f.style.cssText = 'position:fixed;left:-10000px;top:-10000px;width:1200px;height:800px;opacity:0;pointer-events:none;border:0';
    let xong = false;
    const ket = (ghi) => {
      if (xong) return; xong = true;
      try { f.src = 'about:blank'; f.remove(); } catch (e) {}
      set('gdn_lm_khoa_' + san, 0); set('gdn_lm_luc_' + san, now());
      if (ghi || now() - get('gdn_lm_log_' + san, 0) > 3 * 60 * PHUT) { set('gdn_lm_log_' + san, now()); log(SAN[san].ten + ': làm mới phiên (tải ngầm trang sàn) ' + (ghi || 'xong')); }
      set('gdn_next_' + san, 0); setTimeout(() => luotGiuPhien(san, false), 2000);   // gõ cửa ngay để xác nhận
    };
    f.onload = () => setTimeout(() => ket(''), 15000);                              // để mã của sàn chạy 15 giây
    setTimeout(() => ket('quá 60 giây chưa tải xong'), 60000);
    f.src = TRANG_LAM_MOI[san];
    (document.body || document.documentElement).appendChild(f);
  }

  // Mở ngầm tab trang đăng nhập để tab đó tự đăng nhập
  function batDauDangNhapLai(san, lyDo) {
    if (!matKhau(san)) { baoNguoi(san, 'chua_mk', 'bị đăng xuất nhưng máy chưa lưu mật khẩu nên không tự đăng nhập được'); return; }
    const bg = get('gdn_bg_' + san, 0);
    if (bg && now() - bg < 6 * PHUT) return;                          // đang có tab đăng nhập chạy
    if (SAN[san].laTrangDangNhap()) { chayTrangDangNhap(san); return; }   // chính tab này là trang đăng nhập
    // Đang có sẵn tab trang đăng nhập / tab sàn → nhờ tab đó đăng nhập, không mở tab mới
    const hbDn = get('gdn_hb_dn_' + san, null), hbSan = get('gdn_hb_san_' + san, null);
    const dich = hbDn && now() - hbDn.t < 20000 ? hbDn : (hbSan && now() - hbSan.t < 20000 ? hbSan : null);
    if (dich) {
      const goiCu = get('gdn_goi_' + san, null);
      if (goiCu && now() - goiCu.t < 2 * PHUT) return;                  // vừa nhờ rồi
      set('gdn_goi_' + san, { t: now(), id: dich.id });
      log('Nhờ tab ' + (dich === hbDn ? 'trang đăng nhập' : 'sàn') + ' ' + SAN[san].ten + ' đang mở sẵn tự đăng nhập (' + lyDo + ') — không mở tab mới');
      setTimeout(() => {   // phương án B: 40 giây tab đó không nhận việc thì mở tab mới như cũ
        const g = get('gdn_goi_' + san, null);
        if (g && g.id === dich.id && !g.nhan && !get('gdn_dang_dn_' + san, 0)) { log('tab có sẵn không nhận việc → mở tab đăng nhập mới'); set('gdn_goi_' + san, { t: 0, id: '' }); moTabDangNhap(san, lyDo); }
      }, 40000);
      return;
    }
    moTabDangNhap(san, lyDo);
  }
  function moTabDangNhap(san, lyDo) {
    set('gdn_bg_' + san, now());
    let h = null;
    try { h = GM_openInTab(SAN[san].dangNhapUrl, { active: false, insert: true }); }
    catch (e) { log('không mở được tab đăng nhập ' + SAN[san].ten + ': ' + e.message); set('gdn_bg_' + san, 0); return; }
    log('Mở ngầm tab đăng nhập ' + SAN[san].ten + ' (' + lyDo + ')');
    const t0 = now();
    const iv = setInterval(() => {
      if (get('gdn_xong_' + san, 0) > t0 || get('gdn_that_bai_' + san, 0) > t0) {
        clearInterval(iv);
        setTimeout(() => { try { h && h.close && h.close(); } catch (e) {} set('gdn_bg_' + san, 0); }, 6000);
      } else if (now() - t0 > 6 * PHUT) {
        clearInterval(iv); try { h && h.close && h.close(); } catch (e) {} set('gdn_bg_' + san, 0);
        log('Tab đăng nhập ' + SAN[san].ten + ' quá 6 phút chưa xong → đóng');
      }
    }, 3000);
  }

  /* ----------------------------- 2. tự đăng nhập ----------------------------- */
  function dienO(o, v) {
    o.focus();
    const proto = o instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(o, v);
    o.dispatchEvent(new Event('input', { bubbles: true }));
    o.dispatchEvent(new Event('change', { bubbles: true }));
    o.dispatchEvent(new Event('blur', { bubbles: true }));
  }
  function bam(e) {
    if (!e) return;
    try { e.scrollIntoView({ block: 'center' }); } catch (x) {}
    // 1.0.4: không truyền view: window (trong Tampermonkey window là bản sao → TikTok báo lỗi "Failed to construct 'MouseEvent'" và dừng)
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach((t) => { try { e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true })); } catch (x) {} });
    try { e.click(); } catch (x) {}
  }
  const oNhap = () => [...document.querySelectorAll('input')].filter((i) => dangHien(i) && !i.disabled && !/^(hidden|checkbox|radio|submit|button|file)$/.test(i.type) && !i.closest('#__gdn_bang'));
  const oMatKhau = () => oNhap().find((i) => i.type === 'password');
  function oTaiKhoan(pw, tk) {
    let ds = oNhap().filter((i) => i !== pw && i.type !== 'password' && i.maxLength !== 1);
    if (String(tk || '').includes('@')) {   // tài khoản là email: không điền vào ô chỉ nhận số điện thoại
      const khongPhone = ds.filter((i) => i.type !== 'tel' && !(/số điện thoại|phone/i.test([i.placeholder, i.name, i.id].join(' ')) && !/email/i.test([i.placeholder, i.name, i.id].join(' '))));
      if (khongPhone.length) ds = khongPhone;
      const em = ds.find((i) => /email|e-mail/i.test([i.name, i.id, i.placeholder, i.type, i.autocomplete, i.getAttribute('aria-label')].join(' ')));
      if (em) return em;
    }
    const uuTien = ds.find((i) => /loginKey|email|account|user|phone|tài khoản|email|số điện thoại|username/i.test([i.name, i.id, i.placeholder, i.type, i.autocomplete, i.getAttribute('aria-label')].join(' ')));
    if (uuTien) return uuTien;
    if (!pw) return ds[0] || null;
    const pr = pw.getBoundingClientRect();
    return ds.filter((i) => i.getBoundingClientRect().top <= pr.top).pop() || ds[0] || null;
  }
  const nutChu = (re, goc) => [...(goc || document).querySelectorAll('button, [role=button], a, div[class*="btn"], span[class*="btn"]')]
    .filter((b) => dangHien(b) && !b.closest('#__gdn_bang') && re.test((b.innerText || b.textContent || '').trim()) && (b.innerText || '').trim().length < 40);

  // Tìm phần tử bất kỳ (link, chữ, nút) theo chữ hiển thị — lấy phần tử sâu nhất chứa đúng chữ đó
  function timChu(re) {
    const ds = [...document.querySelectorAll('a, button, span, div, p, label, [role=button], [role=tab]')].filter((e) => {
      if (!dangHien(e) || e.closest('#__gdn_bang, #__gdn_dem, #__gdn_tt')) return false;
      const t = (e.innerText || e.textContent || '').trim();
      return t.length < 50 && re.test(t);
    });
    return ds.filter((e) => !ds.some((x) => x !== e && e.contains(x)));
  }
  const giongSoDT = (v) => /^\+?[\d\s.-]{8,}$/.test(String(v || '').trim());
  const nutTat = (b) => !b || b.disabled || b.getAttribute('aria-disabled') === 'true' || /(^|[\s_-])(is-)?disabled/i.test(String(b.className && b.className.baseVal !== undefined ? b.className.baseVal : b.className || ''));
  // Nút Đăng nhập chính: ưu tiên nút gửi trong cùng form với ô mật khẩu, chữ đúng "Đăng nhập"
  function nutDangNhap(pw) {
    const re = /^(đăng nhập|log ?in|sign ?in)$/i;
    const f = pw && pw.closest('form');
    // 1.0.5: nút con mắt "Hiển thị mật khẩu" cũng là type=submit, không chữ, nằm ngang ô mật khẩu → bản cũ bấm nhầm nó.
    // Chỉ nhận nút có chữ; nút có chữ đúng "Đăng nhập" được ưu tiên trước nút submit khác.
    const coChu = (b) => (b.innerText || b.value || '').trim().length > 0;
    const khongPhaiMat = (b) => !/hiển thị|ẩn mật|show|hide|mật khẩu|password/i.test([b.getAttribute('aria-label'), b.title].join(' '));
    const tatCa = f ? [...f.querySelectorAll('button, [role=button], input[type=submit]')].filter((b) => dangHien(b) && coChu(b) && khongPhaiMat(b)) : [];
    const dungChu = tatCa.filter((b) => re.test((b.innerText || b.value || '').trim()));
    const trongForm = dungChu.length ? dungChu : tatCa.filter((b) => b.type === 'submit');
    const ds = trongForm.length ? trongForm : nutChu(re);
    if (ds.length) {
      if (!pw) return ds[0];
      const pr = pw.getBoundingClientRect();
      return ds.filter((b) => b.getBoundingClientRect().top >= pr.top - 5).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0] || ds[0];
    }
    return nutChu(/đăng nhập|log ?in/i).filter((b) => !/bằng|với|with|mã|sms|qr|google|facebook|tiktok|apple/i.test(b.innerText || '')).pop() || null;
  }
  // TikTok: trang đăng nhập mặc định là số điện thoại → bấm "Đăng nhập bằng email"
  async function tiktokSangEmail() {
    if (giongSoDT(cauHinhSan('tiktok').tk)) return true;                      // tài khoản là số điện thoại: giữ chế độ số điện thoại
    const daEmail = () => oNhap().some((i) => i.type !== 'password' && /email|e-mail|tên người dùng|username/i.test([i.placeholder, i.name, i.type, i.getAttribute('aria-label')].join(' ')) && !/số điện thoại|phone/i.test([i.placeholder, i.name].join(' ')));
    for (let lan = 0; lan < 3; lan++) {
      if (daEmail()) return true;
      const ung = timChu(/^(đăng nhập|log ?in|sign ?in)?\s*(bằng|với|qua|with|using|use)?\s*(email|e-mail)(\s*\/.*)?$/i).find((e) => !/mã|code|sms|đăng ký|sign ?up/i.test(e.innerText || ''));
      if (!ung) { await cho(1500); continue; }
      log('TikTok: bấm "' + (ung.innerText || '').trim() + '" để chuyển sang đăng nhập bằng email');
      bam(ung.closest('a, button, [role=button], [role=tab]') || ung);
      await cho(1500);
    }
    return daEmail();
  }
  async function dienChac(o, v) {
    for (let lan = 0; lan < 3; lan++) {
      dienO(o, v); await cho(300);
      if (o.value === v) return true;
      log('ô "' + (o.placeholder || o.name || o.type) + '" chưa nhận chữ → điền lại');
    }
    return o.value === v;
  }

  // 1.0.7: gặp hộp xác minh → tải lại trang (F5) tối đa 2 lần trong 10 phút, cách nhau vài giây; hết lượt mới báo nhóm
  const F5_TOI_DA = 2, F5_CUA_SO = 10;
  function luotF5(san) { return get('gdn_f5_' + san, []).filter((t) => now() - t < F5_CUA_SO * PHUT); }
  function thuF5(san, lyDo) {
    const d = luotF5(san);
    if (d.length >= F5_TOI_DA) { log(SAN[san].ten + ': đã tải lại ' + F5_TOI_DA + ' lần mà vẫn còn ' + lyDo + ' → báo nhóm'); return false; }
    d.push(now()); set('gdn_f5_' + san, d);
    set('gdn_dang_dn_' + san, 0);   // để trang sau khi tải lại tự đăng nhập tiếp, không tưởng "tab khác đang làm"
    log(SAN[san].ten + ': gặp ' + lyDo + ' → tải lại trang (lần ' + d.length + '/' + F5_TOI_DA + '), chưa báo nhóm');
    setTimeout(() => { try { location.reload(); } catch (e) {} }, 4000 + Math.random() * 3000);
    return true;
  }
  function canNguoi(chiHop) {
    // 1.0.4: chỉ tính hộp xác minh ĐANG HIỆN và có nội dung. Shopee luôn để sẵn 1 khung rỗng #anti_fraud_captcha cao 0px
    // → bản cũ tưởng có thanh trượt, báo "cần người" và không điền/bấm gì.
    const hopThat = (e) => {
      const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 30) return false;
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || (cs.opacity !== '' && +cs.opacity === 0)) return false;
      return e.tagName === 'IFRAME' || e.tagName === 'CANVAS' || e.tagName === 'IMG' || e.children.length > 0 || !!(e.innerText || '').trim();
    };
    if ([...document.querySelectorAll('iframe[src*="captcha" i], [id*="captcha" i], [class*="captcha" i], .secsdk-captcha-drag-icon, #secsdk-captcha-drag-wrapper, [class*="slider"][class*="verif" i], [class*="puzzle" i], iframe[src*="verify" i], [id^="nc_"][id$="_n1z"], .nc-container, #nocaptcha, .baxia-dialog, iframe[src*="punish" i]')].some((e) => !e.closest('#__gdn_bang, #__gdn_dem, #__gdn_tt') && hopThat(e))) return 'hộp xác minh / thanh trượt';
    if (chiHop) return '';
    const t = chuTrang().toLowerCase();
    if (/kéo thanh trượt|kéo mảnh ghép|ghép hình|xác minh bạn không phải|drag the slider|complete the puzzle|trượt để xác minh|vui lòng trượt|slide to verify|please slide|i'?m not a robot|tôi không phải là người máy/.test(t)) return 'hộp xác minh / thanh trượt';
    if (/xác minh (bằng|qua) ứng dụng shopee|duyệt đăng nhập trên ứng dụng|approve.*(app|device)|thiết bị (mới|lạ).*xác nhận trên/.test(t)) return 'xác nhận đăng nhập trên điện thoại';
    if (/khuôn mặt|face verification|selfie/.test(t)) return 'xác minh khuôn mặt';
    return '';
  }
  function loiTrang() {
    const e = [...document.querySelectorAll('[class*="error" i], [class*="err-msg" i], [role=alert], .toast, [class*="toast" i]')].find((x) => dangHien(x) && (x.innerText || '').trim().length > 3);
    return e ? e.innerText.trim().slice(0, 150) : '';
  }
  function timOma() {
    const ds = oNhap().filter((i) => i.type !== 'password');
    const o1 = ds.filter((i) => i.maxLength === 1);
    if (o1.length >= 4) return { kieu: 'nhieu', o: o1.slice(0, 6) };
    const mot = ds.find((i) => i.maxLength === 6 || i.maxLength === 4 || i.autocomplete === 'one-time-code' ||
      /otp|code|mã|verif|xác/i.test([i.placeholder, i.name, i.id, i.getAttribute('aria-label')].join(' ')));
    if (mot && /mã|code|otp|xác minh|verif/i.test(chuTrang())) return { kieu: 'mot', o: [mot] };
    return null;
  }
  function dienMa(kq, ma) {
    if (kq.kieu === 'nhieu') kq.o.forEach((o, i) => { dienO(o, ma[i] || ''); o.dispatchEvent(new KeyboardEvent('keyup', { key: ma[i], bubbles: true })); });
    else dienO(kq.o[0], ma);
  }
  const laTrangLienKet = () => !timOma() && /liên kết|đường link|link/i.test(chuTrang()) && /email/i.test(chuTrang()) && /xác (minh|nhận)|verify/i.test(chuTrang());

  // Shopee: trang đăng nhập có thể mở ở chế độ mã QR — tìm cách chuyển sang ô tài khoản + mật khẩu
  let daThuChuyen = [];
  function thuChuyenCheDo() {
    let ung = nutChu(/mật khẩu|password|tài khoản|đăng nhập bằng (email|tài khoản|số điện thoại)|^email$/i).find((b) => !daThuChuyen.includes(b) && !/đặt lại|quên|reset|forgot|tạo|đăng ký|sign ?up|register/i.test(b.innerText || ''));
    if (!ung) {
      // biểu tượng nhỏ không chữ (ổ khoá / máy tính) ở phía trên, gần giữa khung đăng nhập
      const giua = innerWidth / 2;
      ung = [...document.querySelectorAll('svg, img, i, div, span')].filter((e) => {
        if (!dangHien(e) || daThuChuyen.includes(e) || e.closest('#__gdn_bang')) return false;
        const r = e.getBoundingClientRect();
        if (r.width < 10 || r.width > 56 || r.height < 10 || r.height > 56 || r.top > innerHeight * 0.6) return false;
        const conChu = (e.innerText || '').trim().length > 0;
        const bamDuoc = getComputedStyle(e).cursor === 'pointer' || (e.closest('[role=button], a, button') && true);
        return !conChu && bamDuoc && Math.abs(r.left + r.width / 2 - giua) < Math.min(260, innerWidth * 0.3);
      }).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    }
    if (!ung) return false;
    daThuChuyen.push(ung);
    log('trang đăng nhập chưa có ô mật khẩu → bấm thử "' + (((ung.innerText || '').trim()) || (ung.tagName + '.' + String(ung.className && ung.className.baseVal !== undefined ? ung.className.baseVal : ung.className).slice(0, 40))) + '"');
    bam(ung.closest('button, a, [role=button]') || ung);
    return true;
  }

  function soLanThu(san) {
    const a = get('gdn_thu_' + san, []).filter((t) => now() - t < CUA_SO_THU * PHUT);
    set('gdn_thu_' + san, a); return a.length;
  }
  function huyBoiNguoi() {
    return new Promise((res) => {
      const b = document.createElement('div');
      b.id = '__gdn_dem';
      b.style.cssText = 'position:fixed;right:12px;bottom:40px;z-index:2147483647;background:#1f2937;color:#fff;padding:10px 14px;border-radius:10px;font:600 14px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35)';
      let s = 12;
      const ve = () => { b.innerHTML = 'Tự đăng nhập sau ' + s + ' giây… <button style="margin-left:8px;font:600 13px system-ui;padding:3px 10px;border-radius:6px;border:0;cursor:pointer">Huỷ</button>'; b.querySelector('button').onclick = () => { clearInterval(iv); b.remove(); log('người bấm Huỷ tự đăng nhập'); res(true); }; };
      ve(); document.body.appendChild(b);
      const iv = setInterval(() => { s--; if (s <= 0) { clearInterval(iv); b.remove(); res(false); } else ve(); }, 1000);
    });
  }

  let dangLam = false;
  async function chayTrangDangNhap(san) {
    if (dangLam) return; dangLam = true;
    try {
      set('gdn_trang_' + san, 'vang');
      if (!sanBat(san)) { log(SAN[san].ten + ': đang ở trang đăng nhập nhưng máy chưa bật/chưa cài tài khoản → không tự đăng nhập'); return; }
      if (!matKhau(san)) { baoNguoi(san, 'chua_mk', 'bị đăng xuất nhưng máy chưa lưu mật khẩu'); return; }
      const ngam = now() - get('gdn_bg_' + san, 0) < 6 * PHUT;
      const dangDn = get('gdn_dang_dn_' + san, 0);
      if (dangDn && now() - dangDn < 4 * PHUT) return;   // 1.0.8: bỏ ngoại lệ tab ngầm (2 tab cùng điền)          // tab khác đang tự đăng nhập
      const cnc = get('gdn_can_nguoi_' + san, null);
      if (cnc && cnc.loai === 'qua_so_lan' && now() - cnc.t < 3 * 60 * PHUT) { dauHieuThatBai(san); return; }   // 1.0.8 (C): đã quá số lần -> dừng hẳn 3 giờ chờ người, không tự thử tiếp
      if (soLanThu(san) >= THU_TOI_DA) { baoNguoi(san, 'qua_so_lan', 'đã tự đăng nhập ' + THU_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút không được, tạm dừng để tránh bị khoá tài khoản'); dauHieuThatBai(san); return; }
      // 1.0.4: bỏ đếm ngược 12 giây (Cao: đếm xong chả có gì chạy) → đăng nhập luôn
      set('gdn_dang_dn_' + san, now());
      daThuChuyen = [];
      const t0 = now();
      let pw = null;
      if (san === 'tiktok' && !(await tiktokSangEmail())) log('TikTok: chưa thấy ô email sau khi bấm "Đăng nhập bằng email" → thử điền ô đang có');
      while (now() - t0 < 45000) {
        const cn = canNguoi(); if (cn) { if (thuF5(san, cn)) return; baoNguoi(san, 'can_nguoi', 'trang đăng nhập đòi ' + cn + ' (đã tải lại trang ' + F5_TOI_DA + ' lần)'); dauHieuThatBai(san); return; }
        const kqMa = timOma(); if (kqMa) { await xuLyMa(san, kqMa, t0); return; }
        pw = oMatKhau(); if (pw) break;
        if (!thuChuyenCheDo()) await cho(1500); else await cho(1500);
        if (daThuChuyen.length > 4 && !oMatKhau()) break;
      }
      if (!pw) { baoNguoi(san, 'doi_giao_dien', 'không tìm thấy ô mật khẩu trên trang đăng nhập (sàn có thể đã đổi giao diện)'); dauHieuThatBai(san); return; }
      const tk = oTaiKhoan(pw, cauHinhSan(san).tk);
      if (!tk) { baoNguoi(san, 'doi_giao_dien', 'không tìm thấy ô tài khoản trên trang đăng nhập'); dauHieuThatBai(san); return; }
      await cho(800 + Math.random() * 800);
      await dienChac(tk, cauHinhSan(san).tk);
      await cho(500 + Math.random() * 700);
      await dienChac(pw, matKhau(san));
      await cho(700 + Math.random() * 700);
      const a = get('gdn_thu_' + san, []); a.push(now()); set('gdn_thu_' + san, a);
      let nut = nutDangNhap(pw);
      for (let i = 0; i < 10 && nut && nutTat(nut); i++) { await cho(500); nut = nutDangNhap(pw); }   // chờ nút sáng lên
      log(SAN[san].ten + ': đã điền tài khoản ' + String(cauHinhSan(san).tk || '').slice(0, 3) + '*** → bấm "' + (nut ? (nut.innerText || nut.value || 'Đăng nhập').trim() : 'Enter') + '" (lần ' + soLanThu(san) + '/' + THU_TOI_DA + ')' + (nut && nutTat(nut) ? ' — nút vẫn mờ' : ''));
      const guiForm = () => { const f = pw.closest('form'); if (f) { try { f.requestSubmit ? f.requestSubmit() : f.submit(); return true; } catch (e) {} } pw.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })); return false; };
      if (nut) bam(nut); else guiForm();
      set('gdn_tu_luc_' + san, now());
      // Phương án B: 4 giây sau vẫn đứng ở trang đăng nhập, ô còn chữ, không hỏi mã/không lỗi → bấm lại 1 lần
      await cho(4000);
      if (SAN[san].laTrangDangNhap() && document.contains(pw) && pw.value && !timOma() && !canNguoi() && !loiTrang()) {
        const n2 = nutDangNhap(pw);
        log(SAN[san].ten + ': bấm xong vẫn đứng yên → bấm lại' + (n2 ? ' nút "' + (n2.innerText || '').trim() + '"' : ' bằng gửi form'));
        if (n2 && !nutTat(n2)) bam(n2); else guiForm();
      }
      await theoDoi(san, now() - 4000, 60000);
    } catch (e) { log('lỗi khi tự đăng nhập ' + SAN[san].ten + ': ' + e.message); }
    finally { dangLam = false; }
  }
  function dauHieuThatBai(san) { set('gdn_that_bai_' + san, now()); set('gdn_dang_dn_' + san, 0); veCham(); }

  async function theoDoi(san, tuLuc, han) {
    const t0 = now(); let goLuc = 0;
    while (now() - t0 < han) {
      await cho(1500);
      if (!SAN[san].laTrangDangNhap() && now() - goLuc > 8000) {   // 1.0.8: rời trang đăng nhập -> gõ cửa kiểm phiên rồi mới tính thành công
        goLuc = now(); const kp = await goCua(san);
        if (kp.con !== false) return xongDangNhap(san);
        log(SAN[san].ten + ': đã rời trang đăng nhập nhưng gõ cửa vẫn văng → chưa tính thành công, xem trang tiếp');
      }
      const cn = canNguoi(); if (cn) { if (thuF5(san, cn)) return; baoNguoi(san, 'can_nguoi', 'sau khi bấm Đăng nhập, sàn đòi ' + cn + ' (đã tải lại trang ' + F5_TOI_DA + ' lần)'); return dauHieuThatBai(san); }
      const kq = timOma(); if (kq) return xuLyMa(san, kq, tuLuc);
      if (san === 'shopee' && laTrangLienKet()) return xuLyLienKet(san, tuLuc);
      if (san === 'lazada') { const qe = nutChu(/^(email|qua email|bằng email|xác minh (qua|bằng) email|via email|by email)$/i).find((b) => !daThuChuyen.includes(b)); if (qe) { daThuChuyen.push(qe); log('Lazada cho chọn cách nhận mã → chọn Email'); tuLuc = now(); bam(qe); await cho(2000); continue; } }
      const guiMa = now() - get('gdn_bam_gui_' + san, 0) > 60000 ? nutChu(/^(gửi mã|lấy mã|send code|get code|gửi)$/i)[0] : null;   // 1.0.8: tối đa 1 lần/phút
      if (guiMa && /email/i.test(chuTrang())) { set('gdn_bam_gui_' + san, now()); log('sàn cần bấm "' + guiMa.innerText.trim() + '" để gửi mã → bấm'); tuLuc = now(); bam(guiMa); await cho(2000); }
    }
    const loi = loiTrang();
    baoNguoi(san, 'dang_nhap_loi', 'bấm Đăng nhập nhưng không vào được' + (loi ? ': ' + loi : ''));
    dauHieuThatBai(san);
  }
  function xongDangNhap(san) {
    const t = get('gdn_dang_dn_' + san, 0) || get('gdn_tu_luc_' + san, now());
    set('gdn_dang_dn_' + san, 0); set('gdn_thu_' + san, []); set('gdn_f5_' + san, []); set('gdn_xong_' + san, now());
    set('gdn_ok_' + san, now()); set('gdn_trang_' + san, 'ok'); henLanSau(san);
    baoDaXong(san, Math.round((now() - t) / 1000), now() - get('gdn_co_ma_' + san, 0) < 5 * PHUT);
  }

  /* ----------------------------- 3. lấy mã trong Gmail ----------------------------- */
  function tachMa(html) {
    const txt = String(html).replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    let m, cuoi = null;
    const re = /(?:mã xác (?:minh|nhận|thực)|mã OTP|mã đăng nhập|verification code|security code|your code|mã của bạn|mã)[^0-9]{0,80}?(\b\d{4,8}\b)/gi;
    while ((m = re.exec(txt))) cuoi = m[1];
    if (!cuoi) { const m2 = /(?:^|\D)(\d{6})(?:\D|$)/.exec(txt); if (m2) cuoi = m2[1]; }
    return cuoi;
  }
  function tachLienKet(html) {
    const ds = [];
    String(html).replace(/href\s*=\s*["']([^"']+)["']/gi, (x, u) => { ds.push(u.replace(/&amp;/g, '&')); return x; });
    for (let u of ds) {
      try {
        let url = new URL(u);
        if (/(^|\.)google\.com$/.test(url.hostname) && url.pathname === '/url' && url.searchParams.get('q')) url = new URL(url.searchParams.get('q'));
        if (url.protocol !== 'https:') continue;
        if (!(url.hostname === 'shopee.vn' || url.hostname.endsWith('.shopee.vn'))) continue;
        if (/verif|authen|confirm|xac|approve|login|link/i.test(url.pathname + url.search)) return url.href;
      } catch (e) {}
    }
    return null;
  }
  const urlFeed = (g) => 'https://mail.google.com/mail/feed/atom?authuser=' + encodeURIComponent(g);
  const urlThu = (g, id) => 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(g) + '&view=pt&search=all&th=' + id;
  const urlTabGmail = (g, san) => 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(g) + '#search/from%3A' + san + '+newer_than%3A1h';
  const layGM = (url) => new Promise((res, rej) => GM_xmlhttpRequest({
    method: 'GET', url, timeout: 20000,
    onload: (r) => (r.status === 200 ? res(r.responseText) : rej(new Error('Gmail trả mã ' + r.status))),
    onerror: () => rej(new Error('lỗi mạng khi đọc Gmail')), ontimeout: () => rej(new Error('Gmail quá giờ')),
  }));
  function thuTuFeed(xml, tuLuc, re) {
    return String(xml).split('<entry>').slice(1).map((e) => {
      const title = (e.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      const issued = Date.parse((e.match(/<issued>([^<]+)<\/issued>/) || [])[1] || '');
      const tu = ((e.match(/<author>[\s\S]*?<email>([^<]*)<\/email>/) || [])[1] || '') + ' ' + ((e.match(/<author>[\s\S]*?<name>([^<]*)<\/name>/) || [])[1] || '');
      const href = ((e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '').replace(/&amp;/g, '&');
      const id = (href.match(/message_id=([0-9a-f]+)/i) || [])[1];
      return { title, issued, tu, id };
    }).filter((x) => x.id && x.issued >= tuLuc - 90000 && re.test(x.tu + ' ' + x.title)).sort((a, b) => b.issued - a.issued);
  }
  async function docGmailNgam(san, tuLuc) {
    const g = gmailCua(san); if (!g) throw new Error('máy chưa nhập Gmail nhận mã');
    const xml = await layGM(urlFeed(g));
    if (!/<feed/.test(xml)) throw new Error('Gmail không trả hộp thư (Chrome này có thể chưa đăng nhập Gmail ' + String(g).slice(0, 3) + '***)');
    for (const t of thuTuFeed(xml, tuLuc, SAN[san].thuTu).slice(0, 3)) {
      const html = await layGM(urlThu(g, t.id));
      const kq = { ma: tachMa(html), link: san === 'shopee' ? tachLienKet(html) : null };
      if (kq.ma || kq.link) return kq;
    }
    return null;
  }
  async function hoiNoiTong(san, tuLuc) {
    const tk = get('gdn_hub_token', ''); if (!tk) return null;
    const j = await hubGoi({ loai: 'otp', token: tk, san, sau: tuLuc, tk: gmailCua(san) }, 30000);
    return j && j.ok && j.otp ? { ma: String(j.otp), link: null } : null;
  }
  async function layTuGmail(san, tuLuc, canLink) {
    const t0 = now(); let tab = null, loi = '', lan = 0, nguon = '';
    while (now() - t0 < OTP_CHO) {
      lan++;
      let kq = null;
      nguon = 'A đọc ngầm'; try { kq = await docGmailNgam(san, tuLuc); } catch (e) { loi = e.message; }
      if (!kq && !canLink) { nguon = 'B nơi tổng'; kq = await hoiNoiTong(san, tuLuc); }
      if (!kq) { const c = get('gdn_ma_kq', null); if (c && c.san === san && c.tu === tuLuc && (c.ma || c.link)) { kq = c; nguon = 'C tab Gmail'; } }
      if (kq && (canLink ? kq.link : kq.ma)) { if (tab && tab.close) setTimeout(() => { try { tab.close(); } catch (e) {} }, 1500); set('gdn_ma_can', null); set('gdn_ma_kq', null); log('[' + nguon + '] đã lấy được ' + (canLink ? 'liên kết' : 'mã') + ' sau ' + Math.round((now() - t0) / 1000) + ' giây (' + lan + ' lượt)'); return kq; }
      if (!tab && now() - t0 > OTP_MO_TAB_SAU && gmailCua(san)) {
        set('gdn_ma_can', { san, tu: tuLuc, t: now(), g: gmailCua(san) });
        try { tab = GM_openInTab(urlTabGmail(gmailCua(san), san), { active: false, insert: true }) || {}; log('đọc ngầm chưa thấy thư' + (loi ? ' (' + loi + ')' : '') + ' → mở tab Gmail dự phòng'); } catch (e) { tab = {}; }
      }
      await cho(5000 + Math.random() * 3000);
    }
    set('gdn_ma_can', null); set('gdn_ma_kq', null);   // 1.0.8: không để mã/liên kết nằm lại trong kho
    if (tab && tab.close) try { tab.close(); } catch (e) {}
    throw new Error('3 phút không thấy thư của ' + SAN[san].ten + ' trong Gmail ' + (gmailCua(san) ? gmailCua(san).slice(0, 3) + '***' : '(chưa nhập)') + (loi ? ' — ' + loi : ''));
  }
  async function xuLyMa(san, kq, tuLuc) {
    set('gdn_co_ma_' + san, now()); set('gdn_dang_dn_' + san, now());
    log(SAN[san].ten + ' hỏi mã xác minh → lấy mã trong Gmail ' + (gmailCua(san) ? gmailCua(san).slice(0, 3) + '***' : '(chưa nhập)'));
    let r;
    try { r = await layTuGmail(san, tuLuc, false); } catch (e) { baoNguoi(san, 'ma_loi', 'sàn hỏi mã nhưng ' + e.message); return dauHieuThatBai(san); }
    const o = timOma() || kq;
    dienMa(o, r.ma);
    await cho(2500);
    if (SAN[san].laTrangDangNhap() && timOma()) {
      const nut = nutChu(/^(xác nhận|xác minh|tiếp tục|tiếp theo|gửi|đăng nhập|confirm|verify|submit|next|continue|log ?in)$/i).pop();
      if (nut) { log('bấm "' + nut.innerText.trim() + '" sau khi điền mã'); bam(nut); }
    }
    return theoDoi(san, tuLuc, 40000);
  }
  async function xuLyLienKet(san, tuLuc) {
    set('gdn_co_ma_' + san, now()); set('gdn_dang_dn_' + san, now());
    log('Shopee gửi liên kết xác minh qua email → tìm thư trong Gmail ' + (gmailCua(san) ? gmailCua(san).slice(0, 3) + '***' : '(chưa nhập)'));
    let r;
    try { r = await layTuGmail(san, tuLuc, true); } catch (e) { baoNguoi(san, 'ma_loi', 'Shopee gửi liên kết xác minh nhưng ' + e.message); return dauHieuThatBai(san); }
    let h = null; try { h = GM_openInTab(r.link, { active: false, insert: true }); } catch (e) {}
    log('đã mở liên kết xác minh của Shopee (chỉ nhận liên kết thuộc shopee.vn)');
    setTimeout(() => { try { h && h.close && h.close(); } catch (e) {} }, 25000);
    return theoDoi(san, tuLuc, 60000);
  }

  // Tab Gmail dự phòng (cách C): đọc danh sách thư kể cả thư đã đọc
  function chayGmail() {
    const yc = get('gdn_ma_can', null);
    if (!yc || now() - yc.t > 4 * PHUT) return;
    const re = SAN[yc.san].thuTu;
    const t0 = now();
    const vong = async () => {
      const yc2 = get('gdn_ma_can', null);
      if (!yc2 || yc2.tu !== yc.tu || now() - t0 > OTP_CHO) return;
      for (const r of [...document.querySelectorAll('tr.zA')].filter((x) => re.test(x.innerText || '')).slice(0, 4)) {
        const idEl = r.querySelector('[data-legacy-thread-id]'); if (!idEl) continue;
        try {
          const html = await (await fetch(urlThu(yc.g, idEl.getAttribute('data-legacy-thread-id')), { credentials: 'include' })).text();
          const kq = { san: yc.san, tu: yc.tu, ma: tachMa(html), link: yc.san === 'shopee' ? tachLienKet(html) : null };
          if (kq.ma || kq.link) { set('gdn_ma_kq', kq); log('tab Gmail dự phòng: đã thấy thư của ' + SAN[yc.san].ten); return; }
        } catch (e) {}
      }
      setTimeout(vong, 6000);
    };
    setTimeout(vong, 4000);
  }

  /* --------------------------------- giao diện --------------------------------- */
  function mauCham() {
    const ds = CAC_SAN.filter(sanBat);
    if (!CFG.ten || !ds.length) return '#9ca3af';
    if (ds.some((s) => get('gdn_can_nguoi_' + s, null))) return '#dc2626';
    if (ds.some((s) => get('gdn_dang_dn_' + s, 0) && now() - get('gdn_dang_dn_' + s, 0) < 4 * PHUT)) return '#f59e0b';
    if (ds.some((s) => get('gdn_trang_' + s, '') === 'vang')) return '#f59e0b';
    return '#16a34a';
  }
  let soBam = 0, henBam = null;
  function veCham() {
    if (!document.body) return;
    let c = document.getElementById('__gdn_cham');
    if (!c) {
      c = document.createElement('div'); c.id = '__gdn_cham';
      c.style.cssText = 'position:fixed;right:18px;bottom:4px;width:9px;height:9px;border-radius:50%;z-index:2147483646;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.8),0 1px 3px rgba(0,0,0,.4);opacity:.85';
      c.addEventListener('click', () => {
        soBam++; clearTimeout(henBam);
        henBam = setTimeout(() => { const n = soBam; soBam = 0; if (n >= 3) moCaiDat(false); else moTinhTrang(); }, 450);
      });
      document.body.appendChild(c);
    }
    c.style.background = mauCham();
  }
  function moTinhTrang() {
    const cu = document.getElementById('__gdn_tt'); if (cu) { cu.remove(); return; }
    const p = document.createElement('div'); p.id = '__gdn_tt';
    p.style.cssText = 'position:fixed;right:6px;bottom:20px;z-index:2147483647;background:#fff;color:#111;border:1px solid #ccc;border-radius:10px;padding:10px 12px;font:13px/1.45 system-ui,sans-serif;max-width:380px;box-shadow:0 6px 20px rgba(0,0,0,.25)';
    const dong = CAC_SAN.map((s) => {
      if (!sanBat(s)) return '<b>' + SAN[s].ten + '</b>: chưa bật';
      const cn = get('gdn_can_nguoi_' + s, null);
      return '<b>' + SAN[s].ten + '</b>: ' + (cn ? '<span style="color:#dc2626">cần người — ' + cn.nd + '</span>' : (get('gdn_trang_' + s, '') === 'vang' ? 'đang xử lý văng' : 'đang đăng nhập')) +
        ' · giữ phiên lần cuối ' + (get('gdn_ok_' + s, 0) ? gio(get('gdn_ok_' + s, 0)) : '—');
    });
    const nk = get('gdn_log', []).slice(-8).reverse().map((x) => gio(x.t) + ' ' + x.m.replace(/</g, '&lt;')).join('<br>');
    p.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Giữ đăng nhập ' + PHIEN_BAN + ' · ' + (CFG.ten || 'máy chưa đặt tên') + '</div>' + dong.join('<br>') +
      '<div style="margin-top:6px;color:#555;font-size:12px;max-height:160px;overflow:auto">' + (nk || 'chưa có nhật ký') + '</div>';
    document.body.appendChild(p);
  }
  function moCaiDat(lanDau) {
    const cu = document.getElementById('__gdn_bang'); if (cu) cu.remove();
    const tt = document.getElementById('__gdn_tt'); if (tt) tt.remove();
    const p = document.createElement('div'); p.id = '__gdn_bang';
    p.style.cssText = 'position:fixed;right:12px;bottom:20px;z-index:2147483647;background:#fff;color:#111;border:1px solid #bbb;border-radius:12px;padding:14px 16px;width:360px;max-height:85vh;overflow:auto;font:14px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    const o = 'width:100%;box-sizing:border-box;font:14px system-ui,sans-serif;padding:7px 9px;border:1px solid #bbb;border-radius:7px;margin:3px 0 8px';
    const nut = 'font:600 14px system-ui,sans-serif;padding:7px 12px;border-radius:7px;border:1px solid #333;cursor:pointer;margin:4px 6px 0 0;background:#fff';
    const khoi = (s) => {
      const c = cauHinhSan(s);
      return '<div style="border-top:1px solid #eee;padding-top:8px;margin-top:4px"><label style="font-weight:700"><input type="checkbox" id="__g_' + s + '_bat"' + (c.bat ? ' checked' : '') + '> Giữ đăng nhập ' + SAN[s].ten + '</label>' +
        '<div>Tài khoản (email hoặc tên đăng nhập)<input id="__g_' + s + '_tk" style="' + o + '" autocomplete="off"></div>' +
        '<div>Gmail nhận mã (để trống = dùng tài khoản nếu là email)<input id="__g_' + s + '_gm" style="' + o + '" autocomplete="off"></div>' +
        '<div>Mật khẩu (chỉ lưu trên máy này)<input id="__g_' + s + '_mk" type="password" autocomplete="new-password" placeholder="' + (matKhau(s) ? 'Để trống = giữ mật khẩu đã lưu' : 'Chưa lưu mật khẩu') + '" style="' + o + '"></div></div>';
    };
    p.innerHTML = '<div style="font-weight:700;font-size:15px;margin-bottom:6px">Cài đặt giữ đăng nhập sàn ' + PHIEN_BAN + '</div>' +
      (lanDau ? '<div style="color:#b45309;margin-bottom:6px">Lần đầu cài trên máy này: nhập tên máy và tài khoản sàn của máy.</div>' : '') +
      '<div>Tên máy<input id="__g_ten" style="' + o + '" placeholder="VD: MacBook live"></div>' +
      (get('gdn_hub_token', '') ? '<div style="color:#15803d;margin-bottom:6px">Đã nối nơi tổng.</div>' : '<div>Mã ghép (gõ mã dự phòng; bỏ trống nếu máy Cao đã mở ghép)<input id="__g_ma" style="' + o + '" inputmode="numeric" autocomplete="off"></div>') +
      khoi('shopee') + khoi('tiktok') + khoi('lazada') +
      '<div id="__g_tb" style="color:#555;margin:6px 0;min-height:18px"></div>' +
      '<button id="__g_luu" style="' + nut + ';background:#111;color:#fff">Lưu</button><button id="__g_thu" style="' + nut + '">Thử giữ phiên</button><button id="__g_dong" style="' + nut + '">Đóng</button>';
    document.body.appendChild(p);
    const $ = (id) => document.getElementById(id);
    $('__g_ten').value = CFG.ten || '';
    CAC_SAN.forEach((s) => { $('__g_' + s + '_tk').value = cauHinhSan(s).tk || ''; $('__g_' + s + '_gm').value = cauHinhSan(s).gmail || ''; });
    $('__g_dong').onclick = () => p.remove();
    $('__g_thu').onclick = async () => { $('__g_tb').textContent = 'Đang gõ cửa…'; await Promise.all(CAC_SAN.map((s) => luotGiuPhien(s, true))); $('__g_tb').textContent = 'Xong ' + gio() + ' — xem chấm màu / bấm chấm 1 lần để xem nhật ký.'; };
    $('__g_luu').onclick = async () => {
      const ten = $('__g_ten').value.trim();
      if (!ten) { $('__g_tb').textContent = 'Cần nhập tên máy.'; return; }
      const c = { ten };
      CAC_SAN.forEach((s) => {
        c[s] = { bat: $('__g_' + s + '_bat').checked, tk: $('__g_' + s + '_tk').value.trim(), gmail: $('__g_' + s + '_gm').value.trim() };
        const mk = $('__g_' + s + '_mk').value; if (mk) set('gdn_mk_' + s, mk); $('__g_' + s + '_mk').value = '';
      });
      luuCfg(c);
      log('đã lưu cài đặt máy "' + ten + '" (' + CAC_SAN.map((s) => SAN[s].ten + ' ' + (c[s].bat ? 'bật' : 'tắt')).join(', ') + ')');
      let msg = 'Đã lưu ' + gio() + '.';
      const ma = $('__g_ma') ? $('__g_ma').value.trim() : '';
      if (coHub()) { const j = await hubDangKy(ma); msg += j.ok ? ' Đã nối nơi tổng.' : ' Chưa nối được nơi tổng (' + ({ ma_ghep_sai: 'mã sai', can_ma_ghep: 'máy Cao chưa mở ghép — gõ mã dự phòng rồi Lưu lại', tam_khoa: 'tạm khoá 1 giờ vì gõ sai nhiều lần' }[j.loi] || j.loi) + ').'; }
      $('__g_tb').textContent = msg; veCham();
    };
  }

  /* --------------------------------- khởi động --------------------------------- */
  try { GM_registerMenuCommand('Cài đặt giữ đăng nhập sàn', () => moCaiDat(false)); } catch (e) {}
  try { GM_registerMenuCommand('Mở trang nơi tổng', () => GM_openInTab(HUB_URL, { active: true })); } catch (e) {}
  try { GM_registerMenuCommand('Mở Apps Script nơi tổng (sửa)', () => GM_openInTab('https://script.google.com/home/projects/1QellaSnlv0T5sob_wmCWXcOTb5FlQ7YKcemy5jniQ5jr2xKwTXgiy41m/edit', { active: true })); } catch (e) {}
  if (location.host === 'mail.google.com') { chayGmail(); return; }

  veCham();
  if (!CFG.ten) setTimeout(() => moCaiDat(true), 1500);

  // Lazada: văng thì bị chuyển sang trang Đăng ký (có redirect_url) → chuyển sang trang đăng nhập
  if (location.host === 'sellercenter.lazada.vn' && /^\/apps\/register\/index/.test(location.pathname) && sanBat('lazada') && matKhau('lazada')) {
    const sp = new URLSearchParams(location.search); const ve = sp.get('redirect_url');
    if (ve && !sp.get('login')) { log('Lazada: bị chuyển sang trang Đăng ký (văng) → mở trang đăng nhập'); location.replace('https://sellercenter.lazada.vn/apps/seller/login?login=1&redirect_url=' + encodeURIComponent(/^https:\/\/sellercenter\.lazada\.vn\//.test(ve) ? ve : 'https://sellercenter.lazada.vn/')); return; }
  }
  // Đang ở trang đăng nhập của sàn nào → tự đăng nhập
  const sanDN = Object.keys(SAN).find((s) => SAN[s].laTrangDangNhap());
  let lanChayDN = 0;
  if (sanDN) { lanChayDN = now(); setTimeout(() => chayTrangDangNhap(sanDN), 2500); }

  // Báo các tab khác "tab này đang mở trang đăng nhập / trang sàn" và nhận việc tự đăng nhập tại chỗ
  const ID_TAB = Math.random().toString(36).slice(2, 10);
  const nhipTab = () => {
    CAC_SAN.forEach((s) => {
      if (!sanBat(s)) return;
      if (SAN[s].laTrangDangNhap()) set('gdn_hb_dn_' + s, { t: now(), id: ID_TAB });
      else if (SAN[s].laTrangSan()) set('gdn_hb_san_' + s, { t: now(), id: ID_TAB });
      const g = get('gdn_goi_' + s, null);
      if (g && g.id === ID_TAB && !g.nhan && now() - g.t < 2 * PHUT) {
        set('gdn_goi_' + s, Object.assign({}, g, { nhan: now() }));
        if (SAN[s].laTrangDangNhap()) { log(SAN[s].ten + ': nhận việc tự đăng nhập ngay tại tab này'); lanChayDN = now(); chayTrangDangNhap(s); }
        else { log(SAN[s].ten + ': phiên hết → chuyển chính tab sàn này sang trang đăng nhập'); set('gdn_bg_' + s, now()); try { window.name = (window.name || '') + '__gdn_giu_tab'; } catch (e) {} location.assign(SAN[s].dangNhapUrl); }
      }
    });
    // Trang chuyển sang trang đăng nhập mà không tải lại (trang một trang) → vẫn tự đăng nhập
    const s2 = CAC_SAN.find((s) => SAN[s].laTrangDangNhap());
    if (s2 && !dangLam && now() - lanChayDN > 90000 && sanBat(s2)) { lanChayDN = now(); log(SAN[s2].ten + ': tab đang ở trang đăng nhập → tự đăng nhập'); chayTrangDangNhap(s2); }
  };
  nhipTab(); setInterval(nhipTab, 5000);

  // 1.0.7: trang sàn ĐÃ đăng nhập mà hiện hộp xác minh (thấy 2 lần liền, cách 10 giây) → F5 tối đa 2 lần rồi mới báo nhóm
  let thayHop = 0;
  const xemHopTrangSan = () => {
    const s = CAC_SAN.find((x) => SAN[x].laTrangSan() && !SAN[x].laTrangDangNhap());
    if (!s || !sanBat(s) || dangLam) { thayHop = 0; return; }
    const cn = canNguoi(true);
    if (!cn) {
      const d = luotF5(s);
      if (d.length && now() - d[d.length - 1] > 30000) { set('gdn_f5_' + s, []); log(SAN[s].ten + ': tải lại trang xong, hộp xác minh đã mất'); }
      thayHop = 0; return;
    }
    if (++thayHop < 2) return;
    if (document.visibilityState === 'visible' && [...document.querySelectorAll('input,textarea')].some((e) => !/^(hidden|checkbox|radio|password)$/.test(e.type) && e.value !== e.defaultValue && !e.closest('#__gdn_bang'))) { thayHop = 0; baoNguoi(s, 'can_nguoi', 'trang sàn đang hiện ' + cn + ', có ô đang gõ dở nên không tự tải lại'); return; }   // 1.0.8
    thayHop = 0;
    if (thuF5(s, cn)) return;
    baoNguoi(s, 'can_nguoi', 'trang sàn đang hiện ' + cn + ' (đã tải lại trang ' + F5_TOI_DA + ' lần)');
  };
  setInterval(xemHopTrangSan, 10000);

  // Đang ở trang sàn (đã đăng nhập) → nếu vừa có lượt tự đăng nhập thì ghi nhận thành công
  const sanTrong = Object.keys(SAN).find((s) => SAN[s].laTrangSan());
  if (sanTrong && get('gdn_dang_dn_' + sanTrong, 0) && now() - get('gdn_dang_dn_' + sanTrong, 0) < 5 * PHUT) {
    setTimeout(async () => { const kq = await goCua(sanTrong); if (kq.con === true) { xongDangNhap(sanTrong); if (now() - get('gdn_bg_' + sanTrong, 0) < 6 * PHUT && history.length <= 3 && !/__gdn_giu_tab/.test(window.name || '')) setTimeout(() => { try { window.close(); } catch (e) {} }, 4000); } }, 4000);
  }

  // Giữ phiên: mỗi phút xem đã tới lượt chưa (lần đầu sau 20–40 giây)
  const vong = () => { CAC_SAN.forEach((s) => { luotGiuPhien(s, false); lamMoiPhien(s); }); baoBan(); veCham(); };
  // 1.0.6: đang báo "cần người" mà tab sàn đã vào được (người vừa đăng nhập / làm hộp xác minh) → gõ cửa sớm để xoá báo động
  CAC_SAN.forEach((s) => { if (get('gdn_can_nguoi_' + s, null) && SAN[s].laTrangSan()) set('gdn_next_' + s, 0); });
  setTimeout(vong, 20000 + Math.random() * 20000);
  setInterval(vong, PHUT);
  // Mở lại tab sau lúc máy ngủ → gõ cửa ngay
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    CAC_SAN.forEach((s) => { if (now() - get('gdn_ok_' + s, 0) > 15 * PHUT) set('gdn_next_' + s, 0); });
    setTimeout(vong, 3000);
  });
})();
