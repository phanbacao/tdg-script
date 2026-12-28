// ==UserScript==
// @name         Giu dang nhap Lazada
// @namespace    tdg-script
// @version      1.0.7
// @description  Giữ đăng nhập Lazada Seller Center: chạy ngầm giữ phiên (không F5, gõ cửa được cả từ tab Duoke/Pancake/Lark), nghe ngóng phát hiện văng tức thì, bị văng thì đi thẳng trang đăng nhập, xin Chrome tài khoản đã lưu rồi tự đăng nhập lại, Lazada hỏi OTP thì tự lấy mã trong Gmail, cần người thì báo Lark "Cao hệ thống". Tự cập nhật qua GitHub.
// @match        https://sellercenter.lazada.vn/*
// @match        https://mail.google.com/*
// @match        https://ai.duoke.com/*
// @match        https://pancake.vn/*
// @match        https://zgml41unmm8.sg.larksuite.com/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        unsafeWindow
// @grant        GM_notification
// @connect      open.larksuite.com
// @connect      mail.google.com
// @connect      sellercenter.lazada.vn
// @connect      raw.githubusercontent.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-lazada.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-lazada.user.js
// ==/UserScript==

/* ============================================================================
   GIỮ ĐĂNG NHẬP LAZADA SELLER CENTER — cài trên Chrome Quatang (máy CAO PC)
   Bản 1.0.7 (28/12/2026) — CHẠY KÉ TAB LARK (anh Cao 28/12 10:44: "đôi khi tôi tắt duoke pancake đi cho nhẹ máy, khi nào dùng tôi
     mới bật chúng lên" → "có thể dùng link https://zgml41unmm8.sg.larksuite.com/ để mượn đăng nhập ké"). 28/12 9:41–10:43 nhóm Cao hệ thống
     báo "Giữ đăng nhập Lazada im lặng" vì không còn tab Lazada/Duoke/Pancake nào để chạy. Nay tab Lark (Chrome Quatang) cũng gõ cửa
     giữ phiên + gửi tín hiệu sống như tab Duoke/Pancake. Chỉ chạy ngầm (GM_xmlhttpRequest), không làm hiện tab Lark, không gõ gì vào
     Lark. Bị văng thì vẫn mở tab Lazada chạy nền (không lên trước) để tự đăng nhập như cũ.
   Bản 1.0.6 (24/12/2026, tổng kiểm tra đêm): máy CAOPC đã lên 1.0.5 lúc 23:33 nhưng CHƯA ghép nơi tổng (anh Cao chưa đồng ý ghép)
     → tin lỗi không tới Lark, chỉ hiện thông báo trên máy. Sửa:
   - Không tự ghép nơi tổng nữa: chỉ ghép khi có ô "Cho nối nơi tổng" được đánh dấu hoặc nhập mã ghép (trước đây máy Main mở ghép
     cho script khác là Lazada cũng tự ghép, nhập link Lark dự phòng cũng tự ghép).
   - Chưa ghép thì báo Lark thẳng bằng link Lark dự phòng lưu trong máy (ô cài đặt, không lên GitHub) → không còn mất tin.
   - Lên bản mới chỉ ghi nhật ký tại máy, không gửi tin Lark nữa (tránh gửi tin khi cài thử).
   - Gồm nhật ký bước (giờ, máy, bản, bước, kết quả, lỗi, phương án A/B/C, mất bao lâu; 7 ngày / 1000 dòng; không ghi mật khẩu,
     mã OTP, link) và kiểm tab khác đã vào xong trước khi chạy dự phòng.
   Bản 1.0.5 (23/12/2026): Cao dặn chung cho mọi script "mỗi bước có dự phòng + một ông làm, một ông kiểm tra".
   - Kiểm lại sau khi vào: 1 phút và 5 phút sau khi tự đăng nhập, gõ cửa kiểm lại; văng lại thì báo Lark ngay.
   - Mã OTP: Gmail đăng xuất / đọc ngầm lỗi → mở thẻ Gmail dự phòng ngay và báo Lark sớm (không chờ đủ 3 phút);
     60 giây chưa có thư mã thì bấm "Gửi lại mã" 1 lần.
   - Sai mật khẩu: nhận ra chữ "sai mật khẩu" của Lazada → báo Lark ngay, không thử lần 2 bằng mật khẩu đó;
     mật khẩu cũ đã sai thì thôi dùng (chuyển sang chờ người bấm).
   - Ông kiểm tra bên ngoài: gửi tín hiệu sống 5 phút/lần về nơi tổng canh đơn (cổng chung); script im quá
     15 phút (7:40–21:00) thì nơi tổng báo nhóm "Cao hệ thống". Lazada văng quá 10 phút chưa vào lại → báo.
   - Báo Lark: gửi qua nơi tổng (nơi tổng tự gửi lại khi Lark lỗi). Dự phòng: link Lark riêng cất trong máy
     (ô cài đặt, KHÔNG để trong GitHub) → nếu chưa có thì hiện thông báo trên máy + giữ tin chờ gửi lại.
     Bản 1.0.5 bỏ link Lark ghi thẳng trong mã (kho GitHub công khai).
   - Nhật ký bước (tổng kiểm tra 24/12): mỗi bước ghi giờ, máy, bản, bước, kết quả, lỗi, phương án đã dùng (A/B/C),
     mất bao lâu; lưu trong máy, tự bỏ dòng quá 7 ngày, tối đa 1000 dòng; không ghi mật khẩu, mã OTP, link Lark.
     Xem: nút "Tải nhật ký" trong bảng cài đặt. Trước khi chạy dự phòng, kiểm tab khác đã vào xong chưa để khỏi đăng nhập trùng.
   Bản 1.0.4 (19/12/2026): Cao chọn "B. Cả gói tăng tốc + lấy mật khẩu từ Chrome như sonmochuong".
   Tăng tốc:
   - Phát hiện văng → đi THẲNG trang đăng nhập (kèm redirect_url về trang đang làm), bỏ bước về trang chủ.
   - Dò ô nhập ngay khi trang hiện (theo dõi thay đổi trang + 0,2 giây/lần, trước là 0,5 giây/lần).
   - Chờ giả người còn ~1–2 giây tổng (trước 2,5–5,5 giây).
   - Mã OTP: 30 giây đầu đọc Gmail 2–3 giây/lần (trước 5–8 giây), 15 giây chưa thấy mới mở tab Gmail
     dự phòng (trước 30 giây). Lazada cho chọn cách nhận mã thì chọn Email.
   - Tab khác đang đăng nhập: tab này kiểm 2 giây/lần, tab kia vào xong là tải lại ngay (trước chờ tròn 90 giây).
   - Gõ cửa giữ phiên 4–6 phút/lần (trước 9–11 phút).
   - Nhật ký ghi thời gian từng bước: văng → trang đăng nhập → điền → hỏi OTP → có mã → vào xong.
   Mật khẩu:
   - Cách chính: xin trình quản lý mật khẩu của Chrome tài khoản đã lưu cho sellercenter.lazada.vn
     (navigator.credentials, kiểu không hỏi). Mật khẩu chỉ nằm trong bộ nhớ lúc điền: không lưu, không ghi
     nhật ký, không gửi đi đâu ngoài form đăng nhập của chính trang Lazada.
   - Dự phòng 1: mật khẩu cũ bản 1.0.3 đã lưu trên máy (nếu còn). Bản 1.0.4 KHÔNG lưu mật khẩu mới; trong
     bảng cài đặt có nút "Xoá mật khẩu cũ" để bỏ hẳn khi cách Chrome đã chạy ổn.
   - Dự phòng 2: Chrome hiện bảng chọn tài khoản / Chrome đã điền sẵn nhưng giấu chữ → thanh đỏ trên trang
     + báo Lark: người bấm chọn tài khoản hoặc bấm 1 lần bất kỳ đâu là script tự đăng nhập.
   Tự cập nhật: Tampermonkey tự tải bản mới từ GitHub (@updateURL). Script tự hỏi GitHub ~1 giờ/lần,
   ghi nhật ký, báo Lark khi đã lên bản mới, và báo nếu GitHub có bản mới hơn 8 tiếng mà máy chưa lên.
   ============================================================================ */

(function () {
  'use strict';

  const PHIEN_BAN = '1.0.7';
  const TEN_SCRIPT = 'Giu dang nhap Lazada ' + PHIEN_BAN;
  const TK_MAC_DINH = 'sonmochuong22@gmail.com';
  // 1.0.5: không còn link Lark trong mã. Tin đi qua nơi tổng canh đơn (link /exec đã có trong các script canh đơn).
  const HUB_URL = 'https://script.google.com/macros/s/AKfycby0UVAKWlJjNywXoP8iC68d7bcz4FV99xOpZ370Rc0gU13E7t4dS4Qxpxbq5OJUb5Sy4A/exec';
  const TEN_NHIP = 'Giữ đăng nhập Lazada';
  const NHIP_PHUT = 5, NHIP_HAN = 15, NHIP_GIO = '7:40-21:00';
  const HOOK_RE = /^https:\/\/open\.larksuite\.com\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9-]+$/;
  const PHUT = 60 * 1000;
  const GIU_PHIEN_MIN = 4, GIU_PHIEN_MAX = 6;     // 1.0.4: giữ phiên ngẫu nhiên 4–6 phút/lần (1.0.3: 9–11)
  const DANG_NHAP_TOI_DA = 2, CUA_SO_THU = 30;    // tối đa 2 lần tự đăng nhập / 30 phút
  const BAO_LARK_CACH = 30;                        // cùng 1 loại lỗi chỉ báo 1 lần / 30 phút
  const OTP_CHO_TOI_DA = 3 * PHUT;                 // chờ mã OTP tối đa 3 phút
  const OTP_MO_TAB_SAU = 15 * 1000;                // 1.0.4: đọc ngầm 15 giây chưa thấy mã thì mở thêm tab Gmail dự phòng (1.0.3: 30)
  const OTP_DAY_TRONG = 30 * 1000;                 // 1.0.4: 30 giây đầu đọc Gmail dày (2–3 giây/lần)
  const LINK_CAP_NHAT = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-lazada.user.js';
  const urlDangNhap = (ve) => '/apps/seller/login?login=1' + (ve ? '&redirect_url=' + encodeURIComponent(ve) : '');
  const nhipOTP = (t0) => (now() - t0 < OTP_DAY_TRONG ? 2000 + Math.random() * 1000 : 4000 + Math.random() * 3000);
  const TIEU_DE_OTP = 'Xác minh tài khoản Lazada';
  const BO_LUOT_NEU_THAO_TAC = 10 * PHUT;          // trong 10 phút qua có thao tác thì bỏ lượt giữ phiên

  // ---------- Lưu trữ & tiện ích chung ----------
  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const now = () => Date.now();
  const cho = (ms) => new Promise((r) => setTimeout(r, ms));
  const gio = (t) => new Date(t || now()).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const ngayGio = (t) => new Date(t || now()).toLocaleString('vi-VN');
  const $ = (id) => document.getElementById(id);
  let nhan = null, bang = null;

  function ghiNhatKy(msg) {
    const log = get('lzd_log', []);
    log.push({ t: now(), msg });
    while (log.length > 500) log.shift();
    set('lzd_log', log);
    console.log('[' + TEN_SCRIPT + '] ' + msg);
    capNhatNhan();
  }

  // 1.0.5: NHẬT KÝ BƯỚC (theo tổng kiểm tra 24/12): mỗi dòng = giờ, máy, bản, bước, kết quả, lỗi, phương án đã dùng, mất bao lâu.
  // Lưu trong máy (Tampermonkey), tự bỏ dòng cũ hơn 7 ngày, tối đa 1000 dòng. Không ghi mật khẩu, mã OTP, link Lark hay mã nối.
  const NK_NGAY = 7, NK_MAX = 1000;
  const sach = (x) => String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '[link]').replace(/\b\d{6}\b/g, '[mã]').slice(0, 160);
  function nk(buoc, kq, pa, loi, ms) {
    try {
      const a = get('lzd_nk', []);
      a.push({ t: now(), may: get('lzd_tenMay', 'CAOPC'), ban: PHIEN_BAN, buoc, kq, pa: pa || '', loi: loi ? sach(loi) : '', ms: ms == null ? null : Math.round(ms) });
      const han = now() - NK_NGAY * 24 * 60 * PHUT;
      let bo = 0; while (bo < a.length && a[bo].t < han) bo++;
      const b = a.slice(Math.max(bo, a.length - NK_MAX));
      set('lzd_nk', b);
    } catch (e) {}
  }
  function nkChu(x) { return ngayGio(x.t) + ' | ' + x.may + ' | ' + x.ban + ' | ' + x.buoc + ' | ' + x.kq + ' | ' + (x.loi || '-') + ' | ' + (x.pa || '-') + ' | ' + (x.ms == null ? '-' : (x.ms / 1000).toFixed(1) + 's'); }

  // 1.0.4: mốc thời gian từng bước của 1 lượt văng → vào lại (để đo chỗ chậm thật)
  const TEN_MOC = [['trangDN', 'tới trang đăng nhập'], ['dien', 'điền + bấm'], ['otpHien', 'Lazada hỏi OTP'], ['otpCo', 'có mã OTP'], ['xong', 'vào xong']];
  function batDauMoc() {
    const m = get('lzd_moc', {});
    if (m.vang && now() - m.vang < 10 * PHUT && !m.xong) return;
    set('lzd_moc', { vang: now() });
  }
  function datMoc(ten) {
    const m = get('lzd_moc', {});
    if (!m.vang || now() - m.vang > 10 * PHUT) { set('lzd_moc', { vang: now(), [ten]: now() }); return; }
    if (!m[ten]) { m[ten] = now(); set('lzd_moc', m); }
  }
  function chuoiMoc() {
    const m = get('lzd_moc', {});
    if (!m.vang) return '';
    let truoc = m.vang;
    const phan = [];
    TEN_MOC.forEach(([k, ten]) => { if (m[k]) { phan.push(ten + ' +' + ((m[k] - truoc) / 1000).toFixed(1) + 's'); truoc = m[k]; } });
    return phan.length ? 'Mốc: ' + phan.join(' · ') + ' · tổng ' + ((truoc - m.vang) / 1000).toFixed(1) + 's' : '';
  }

  // ---------- Gmail: đọc mã OTP ----------
  const taiKhoan = () => get('lzd_account', TK_MAC_DINH);
  const gmailNhanMa = () => get('lzd_gmail', '') || [get('lzd_tkDung', ''), taiKhoan()].find((x) => String(x).includes('@')) || TK_MAC_DINH;
  const urlFeed = () => 'https://mail.google.com/mail/feed/atom?authuser=' + encodeURIComponent(gmailNhanMa());
  const urlThu = (id) => 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(gmailNhanMa()) + '&view=pt&search=all&th=' + id;
  const urlTabGmail = () => 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(gmailNhanMa()) + '#search/from%3Asupport.lazada.vn+newer_than%3A1d';

  function tachMa(html) {
    const txt = String(html).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    let m, cuoi = null;
    const re = /Mã xác nhận tài khoản của bạn là\s*:?\s*(\d{6})/g;          // đúng mẫu thư Lazada đang gửi
    while ((m = re.exec(txt))) cuoi = m[1];
    if (!cuoi) {                                                              // dự phòng nếu Lazada đổi câu chữ
      const re2 = /(?:mã xác nhận|mã xác minh|mã otp|verification code)[^0-9]{0,80}(\d{6})/gi;
      while ((m = re2.exec(txt))) cuoi = m[1];
    }
    return cuoi;                                                              // lấy mã CUỐI = thư mới nhất trong chuỗi thư
  }
  function thuOtpTuFeed(xml, tuLuc) {
    return String(xml).split('<entry>').slice(1).map((e) => {
      const title = (e.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      const issued = Date.parse((e.match(/<issued>([^<]+)<\/issued>/) || [])[1] || '');
      const href = ((e.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '').replace(/&amp;/g, '&');
      const id = (href.match(/message_id=([0-9a-f]+)/i) || [])[1];
      return { title, issued, id };
    }).filter((x) => x.title.includes(TIEU_DE_OTP) && x.id && x.issued >= tuLuc - 90 * 1000).sort((a, b) => b.issued - a.issued);
  }
  async function docMaNgam(tuLuc, layTrang) {
    const xml = await layTrang(urlFeed());
    if (!/<feed/.test(xml)) throw new Error('Gmail không trả hộp thư (có thể đã đăng xuất Gmail)');
    const ds = thuOtpTuFeed(xml, tuLuc);
    if (!ds.length) return null;
    return tachMa(await layTrang(urlThu(ds[0].id)));
  }
  const layBangGM = (url) => new Promise((res, rej) => GM_xmlhttpRequest({
    method: 'GET', url, timeout: 20000,
    onload: (r) => (r.status === 200 ? res(r.responseText) : rej(new Error('Gmail trả lỗi ' + r.status))),
    onerror: () => rej(new Error('lỗi mạng khi đọc Gmail')), ontimeout: () => rej(new Error('Gmail quá giờ')),
  }));
  const layBangFetch = (url) => fetch(url, { credentials: 'include', cache: 'no-store' }).then((r) => (r.ok ? r.text() : Promise.reject(new Error('Gmail trả lỗi ' + r.status))));

  function gioTrenGmail(s) {          // "14:29 Thứ 4, 9 thg 12, 2026"
    const m = (s || '').match(/(\d{1,2}):(\d{2}).*?(\d{1,2}) thg (\d{1,2}),? (\d{4})/);
    return m ? new Date(+m[5], +m[4] - 1, +m[3], +m[1], +m[2]).getTime() : NaN;
  }
  async function docMaTuDanhSach(tuLuc) { // dự phòng trong tab Gmail: đọc cả thư đã đọc
    const dong = [...document.querySelectorAll('tr.zA')].filter((r) => (r.innerText || '').includes(TIEU_DE_OTP));
    for (const r of dong) {
      const tEl = r.querySelector('.xW span[title], span[title]');
      const t = tEl ? gioTrenGmail(tEl.getAttribute('title')) : NaN;
      if (!(t >= tuLuc - 2 * PHUT)) continue;
      const idEl = r.querySelector('[data-legacy-thread-id]');
      if (!idEl) continue;
      const ma = tachMa(await layBangFetch(urlThu(idEl.getAttribute('data-legacy-thread-id'))));
      if (ma) return ma;
    }
    return null;
  }

  // Phần chạy trong tab Gmail (chỉ khi script Lazada đang cần mã)
  function chayGmail() {
    const yc = get('lzd_otpWanted', null);
    if (!yc || now() - yc.t > 4 * PHUT) return;
    const laTabDuPhong = /support(\.|%2E)lazada/i.test(location.hash);
    ghiNhatKy('Tab Gmail dự phòng: bắt đầu tìm mã OTP');
    const t0 = now();
    const vong = async () => {
      const yc2 = get('lzd_otpWanted', null);
      if (!yc2 || yc2.t !== yc.t) { if (laTabDuPhong) window.close(); return; }   // bên Lazada đã có mã
      if (now() - t0 > OTP_CHO_TOI_DA) { ghiNhatKy('Tab Gmail dự phòng: quá 3 phút không thấy mã'); return; }
      let ma = null;
      try { ma = await docMaNgam(yc.since, layBangFetch); } catch (e) {}
      if (!ma) { try { ma = await docMaTuDanhSach(yc.since); } catch (e) {} }
      if (ma) {
        set('lzd_otpCode', { code: ma, since: yc.since, t: now() });
        ghiNhatKy('Tab Gmail dự phòng: đã lấy được mã (' + Math.round((now() - t0) / 1000) + ' giây)');
        if (laTabDuPhong) setTimeout(() => { try { window.close(); } catch (e) {} }, 2000);
        return;
      }
      setTimeout(vong, nhipOTP(t0));                                        // 1.0.4: 30 giây đầu 2–3 giây/lần
    };
    setTimeout(vong, 1000);
  }

  // ---------- Nhận biết trang ----------
  const path = () => location.pathname;
  const laTrangDangNhap = (p) => (p || path()).startsWith('/apps/seller/login');
  const laTrangDangKy = (p) => (p || path()).startsWith('/apps/register');
  const biVang = (p) => laTrangDangNhap(p) || laTrangDangKy(p);
  const dangTamDung = () => now() < get('lzd_pauseUntil', 0);
  const phutTu = (t) => (t ? Math.round((now() - t) / PHUT) + ' phút' : 'chưa rõ');

  // Ghi chi tiết mỗi lần phát hiện bị văng (để sau này chỉnh tần suất theo số liệu thật)
  function ghiBiVang(cach) {
    if (now() - get('lzd_vangDaGhi', 0) < 2 * PHUT) return;
    set('lzd_vangDaGhi', now());
    if (!get('lzd_vangTu', 0)) set('lzd_vangTu', now());             // 1.0.5: mốc bắt đầu văng (cho tín hiệu sống + báo văng lâu)
    batDauMoc();
    const tay = now() - get('lzd_manualLogout', 0) < 5 * PHUT;
    ghiNhatKy('BỊ VĂNG (' + cach + ')' + (tay ? ' – do người bấm Đăng xuất' : ' – do sàn') +
      ' | từ lần giữ phiên OK cuối: ' + phutTu(get('lzd_lastKeep', 0)) +
      ' | từ thao tác cuối: ' + phutTu(get('lzd_lastActivity', 0)) +
      ' | từ lần đăng nhập cuối: ' + phutTu(get('lzd_lastLoginOk', 0)));
    if (tay) set('lzd_manualLogout', 0);
  }

  function henLanSau() {
    const ms = (GIU_PHIEN_MIN + Math.random() * (GIU_PHIEN_MAX - GIU_PHIEN_MIN)) * PHUT;
    set('lzd_nextKeep', now() + ms);
  }
  // ---------- Báo Lark ----------
  // ---------- Nơi tổng (1.0.5): cổng chung gửi tin + tín hiệu sống ----------
  function hubGoi(d, han) {
    return new Promise((res) => {
      try {
        GM_xmlhttpRequest({
          method: 'POST', url: HUB_URL, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          data: JSON.stringify(d), timeout: han || 20000,
          onload: (r) => { let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
            if (j && j.kt) set('lzd_hubKt', Number(j.kt));
            if (j && j.loi === 'can_dang_ky') set('lzd_hubToken', '');
            if (j) set('lzd_hubOk', now()); res(j); },
          onerror: () => res(null), ontimeout: () => res(null),
        });
      } catch (e) { res(null); }
    });
  }
  async function sha256Hex(x) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(x)));
    return Array.from(new Uint8Array(b)).map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  // Nối máy với nơi tổng: có link Lark dự phòng trong máy → tự nhận; không thì chờ máy Main mở ghép, hoặc mã ghép
  let dangNoiHub = false;
  async function hubToken() {
    let tk = get('lzd_hubToken', '');
    if (tk) return tk;
    if (!get('lzd_choNoi', false) && !get('lzd_maGhep', '')) return '';   // 1.0.6: chỉ ghép khi anh cho phép (ô cài đặt) hoặc có mã ghép
    if (dangNoiHub || now() - get('lzd_hubThuNoi', 0) < 2 * PHUT) return '';
    dangNoiHub = true; set('lzd_hubThuNoi', now());
    try {
      const d = { loai: 'dang_ky', ten: get('lzd_tenMay', 'CAOPC'), file: 'giu-dang-nhap-lazada', ban: PHIEN_BAN };
      const hook = get('lzd_hookDuPhong', '');
      if (HOOK_RE.test(hook)) { try { d.k = await sha256Hex(hook); } catch (e) {} d.hooks = { he_thong: hook }; }
      const ma = get('lzd_maGhep', ''); if (ma) d.ma = ma;
      const j = await hubGoi(d);
      if (j && j.ok && j.token) { set('lzd_hubToken', j.token); set('lzd_maGhep', ''); set('lzd_choNoi', true); set('lzd_hubLoiNoi', ''); ghiNhatKy('Đã nối nơi tổng (máy "' + d.ten + '")'); return j.token; }
      const loi = j ? (j.loi || 'lỗi') : 'không liên lạc được';
      if (get('lzd_hubLoiNoi', '') !== loi) { set('lzd_hubLoiNoi', loi); ghiNhatKy('Chưa nối được nơi tổng: ' + loi + (loi === 'can_ma_ghep' ? ' (chờ máy Main mở ghép 15 phút, script tự thử lại 2 phút/lần)' : '')); }
      if (loi === 'ma_ghep_sai') set('lzd_maGhep', '');
      return '';
    } finally { dangNoiHub = false; }
  }
  const hubSong = () => { const kt = get('lzd_hubKt', 0); return now() - get('lzd_hubOk', 0) < 15 * PHUT && (!kt || now() - kt < 15 * PHUT); };

  // Dự phòng: gửi thẳng link Lark riêng cất trong máy (không có trong GitHub)
  function guiThang(text) {
    return new Promise((res) => {
      const hook = get('lzd_hookDuPhong', '');
      if (!HOOK_RE.test(hook)) return res(false);
      GM_xmlhttpRequest({
        method: 'POST', url: hook, headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify({ msg_type: 'text', content: { text: '[Hệ thống] ' + text } }), timeout: 20000,
        onload: (r) => { let ok = r.status === 200; try { const j = JSON.parse(r.responseText); if (j.code && j.code !== 0) ok = false; } catch (e) {} res(ok); },
        onerror: () => res(false), ontimeout: () => res(false),
      });
    });
  }
  // Gửi 1 tin: nơi tổng → link dự phòng trong máy → thông báo trên máy + giữ chờ gửi lại (tối đa 6 giờ)
  async function guiTinLark(loai, text) {
    let tk = ''; try { tk = await hubToken(); } catch (e) { ghiNhatKy('Nối nơi tổng lỗi (' + e.message + ') → dùng đường dự phòng'); }
    if (tk) {
      const j = await hubGoi({ loai: 'tin', token: tk, dich: 'he_thong', text });
      if (j && j.ok) { nk('bao_lark', 'ok', 'A: nơi tổng', loai, null); ghiNhatKy('Đã báo Lark qua nơi tổng: ' + loai + (j.gui_lai ? ' (Lark đang lỗi, nơi tổng tự gửi lại)' : j.trung ? ' (trùng, đã gửi gần đây)' : '')); return true; }
      ghiNhatKy('Nơi tổng chưa nhận tin ' + loai + ' (' + (j ? j.loi : 'không liên lạc được') + ') → thử đường dự phòng');
    }
    if (await guiThang(text)) { nk('bao_lark', 'ok', 'B: link dự phòng trong máy', loai, null); ghiNhatKy('Đã báo Lark qua link dự phòng trong máy: ' + loai); return true; }
    try { GM_notification({ title: 'Giữ đăng nhập Lazada', text: text.slice(0, 200), timeout: 0 }); } catch (e) {}
    const hang = get('lzd_hangCho', []);
    if (!hang.some((x) => x.text === text)) { hang.push({ loai, text, t: now() }); while (hang.length > 20) hang.shift(); set('lzd_hangCho', hang); }
    nk('bao_lark', 'cho_gui_bu', 'C: thông báo trên máy + hàng chờ', loai + (tk ? '' : ' (chưa nối nơi tổng)'), null);
    ghiNhatKy('Chưa báo Lark được "' + loai + '" → hiện thông báo trên máy, giữ tin chờ gửi lại');
    return false;
  }
  let dangGuiHang = false;
  async function guiHangCho() {
    if (dangGuiHang) return;
    const hang = get('lzd_hangCho', []).filter((x) => now() - x.t < 6 * 60 * PHUT);
    if (!hang.length) { if (get('lzd_hangCho', []).length) set('lzd_hangCho', []); return; }
    if (now() - get('lzd_hangKhoa', 0) < 50 * 1000) return;            // nhiều tab: 1 tab gửi
    dangGuiHang = true; set('lzd_hangKhoa', now());
    try {
      const con = [];
      for (const x of hang) {
        const tk = await hubToken();
        let ok = false;
        if (tk) { const j = await hubGoi({ loai: 'tin', token: tk, dich: 'he_thong', text: x.text + ' (gửi bù, tin lúc ' + gio(x.t).slice(0, 5) + ')' }); ok = !!(j && j.ok); }
        if (!ok) ok = await guiThang(x.text + ' (gửi bù, tin lúc ' + gio(x.t).slice(0, 5) + ')');
        if (ok) { ghiNhatKy('Đã gửi bù tin Lark: ' + x.loai); nk('gui_bu_lark', 'ok', 'hàng chờ', x.loai, now() - x.t); } else con.push(x);
      }
      set('lzd_hangCho', con);
    } finally { dangGuiHang = false; }
  }
  // Tín hiệu sống: 5 phút/lần, 1 tab gửi. tt = tình trạng phiên Lazada (ok / văng / chờ người)
  async function guiNhip(tt) {
    if (now() - get('lzd_nhipLan', 0) < (NHIP_PHUT - 0.5) * PHUT) return;
    set('lzd_nhipLan', now());
    const tk = await hubToken();
    if (!tk) return;
    const j = await hubGoi({ loai: 'nhip', token: tk, ten: TEN_NHIP, han: NHIP_HAN, gio: NHIP_GIO, mo_ta: 'Lazada Seller Center, gõ cửa 4–6 phút', tt: tt || 'ok', ban: PHIEN_BAN });
    if (!(j && j.ok) || get('lzd_nhipLoi', 0)) nk('nhip_song', j && j.ok ? 'ok' : 'loi', 'nơi tổng', j && j.ok ? 'nhận lại sau lỗi' : (j ? j.loi : 'không liên lạc được'), null);   // chỉ ghi khi lỗi / hết lỗi
    if (j && j.ok) { if (get('lzd_nhipLoi', 0)) { set('lzd_nhipLoi', 0); ghiNhatKy('Tín hiệu sống: nơi tổng nhận lại bình thường'); } }
    else {
      const tu = get('lzd_nhipLoi', 0) || now(); set('lzd_nhipLoi', tu);
      // Phương án B: nơi tổng không nhận liền 10 phút trong giờ canh → tự báo qua đường dự phòng, 1 lần/giờ
      const h = new Date(), p = h.getHours() * 60 + h.getMinutes();
      if (now() - tu >= 10 * PHUT && p >= 460 && p <= 1260 && now() - get('lzd_nhipBaoB', 0) > 60 * PHUT) {
        set('lzd_nhipBaoB', now());
        if (await guiThang('⚠ Giữ đăng nhập Lazada: nơi tổng canh đơn không nhận tín hiệu sống ' + Math.round((now() - tu) / PHUT) + ' phút (' + (j ? j.loi : 'không liên lạc được') + '). Nơi tổng có thể đang lỗi.')) ghiNhatKy('Nơi tổng không nhận nhịp 10 phút → đã báo qua link dự phòng');
        else ghiNhatKy('Nơi tổng không nhận nhịp 10 phút, chưa có link dự phòng trong máy');
      }
    }
  }
  function ttPhien() { return dangTamDung() ? 'tam_dung' : (now() - get('lzd_vangTu', 0) < 60 * PHUT && get('lzd_vangTu', 0) ? 'vang' : 'ok'); }

  function baoLark(loai, noiDung, boQuaChan) {
    const daBao = get('lzd_lark_sent', {});
    if (!boQuaChan && daBao[loai] && now() - daBao[loai] < BAO_LARK_CACH * PHUT) {
      ghiNhatKy('Bỏ qua báo Lark "' + loai + '" (đã báo trong ' + BAO_LARK_CACH + ' phút qua)');
      return;
    }
    daBao[loai] = now(); set('lzd_lark_sent', daBao);
    const text = (loai === 'len_ban' || loai === 'thu' ? 'ℹ️ Thông báo – Lazada Seller Center\n' : '⚠️ Hệ thống báo lỗi – Lazada Seller Center\n') + noiDung +
      '\nTài khoản: ' + taiKhoan() + '\nGiờ: ' + ngayGio() + '\n— ' + TEN_SCRIPT;
    guiTinLark(loai, text);
  }

  // ---------- Gõ cửa từ tab khác (Duoke / Pancake) khi không có tab Lazada nào mở ----------
  function moTabNenDangNhap(tenTab) {
    set('lzd_bgTabAt', now()); set('lzd_bgCheck', now()); set('lzd_returnUrl', '');
    let h = null;
    try { h = GM_openInTab('https://sellercenter.lazada.vn/', { active: false, insert: true }); } catch (e) { ghiNhatKy('Không mở được tab Lazada chạy nền: ' + e.message); return; }
    ghiNhatKy('Mở tab Lazada chạy nền để tự đăng nhập (từ tab ' + tenTab + ')');
    const t0 = now();
    const iv = setInterval(() => {
      if (get('lzd_lastLoginOk', 0) > t0 || get('lzd_bgFalse', 0) > t0) {
        clearInterval(iv);
        setTimeout(() => { try { h && h.close(); } catch (e) {} set('lzd_bgTabAt', 0); ghiNhatKy('Đã đóng tab Lazada chạy nền (' + Math.round((now() - t0) / 1000) + ' giây)'); }, 5000);
      } else if (now() - t0 > 6 * PHUT) {
        clearInterval(iv); try { h && h.close(); } catch (e) {} set('lzd_bgTabAt', 0);
        ghiNhatKy('Tab Lazada chạy nền quá 6 phút chưa đăng nhập được → đóng (lỗi đăng nhập nếu có đã báo Lark)');
      }
    }, 3000);
  }
  function goCuaTuTabKhac(tenTab) {
    if (get('lzd_remoteOff', false)) return;
    if (now() - get('lzd_lazadaAlive', 0) < 3 * PHUT) return;          // đang có tab Lazada mở → để tab Lazada lo
    if (get('lzd_bgTabAt', 0) && now() - get('lzd_bgTabAt', 0) < 6 * PHUT) return;
    if (now() < get('lzd_nextKeep', 0)) return;
    if (now() - get('lzd_keepLock', 0) < 2 * PHUT) return;
    const tt = get('lzd_lastActivity', 0);
    if (tt && now() - tt < BO_LUOT_NEU_THAO_TAC) { henLanSau(); ghiNhatKy('(tab ' + tenTab + ') Bỏ lượt giữ phiên – vừa có thao tác ' + phutTu(tt) + ' trước'); return; }
    set('lzd_keepLock', now()); henLanSau();
    const t0 = now();
    const loi = (ly) => { ghiNhatKy('Gõ cửa từ tab ' + tenTab + ' lỗi (' + ly + ') – 2 phút sau thử lại'); set('lzd_nextKeep', now() + 2 * PHUT); };
    GM_xmlhttpRequest({
      method: 'GET', url: 'https://sellercenter.lazada.vn/', timeout: 30000,
      onload: (r) => {
        let p = '/';
        try { p = new URL(r.finalUrl || 'https://sellercenter.lazada.vn/').pathname; } catch (e) {}
        const giay = ((now() - t0) / 1000).toFixed(1);
        if (biVang(p)) { ghiBiVang('phát hiện khi gõ cửa từ tab ' + tenTab); moTabNenDangNhap(tenTab); }
        else if (r.status >= 200 && r.status < 400) { set('lzd_lastKeep', now()); set('lzd_vangTu', 0); set('lzd_bgFalseCount', 0); ghiNhatKy('Giữ phiên OK – gõ cửa từ tab ' + tenTab + ' (' + giay + ' giây)'); }
        else loi('máy chủ trả ' + r.status);
      },
      onerror: () => loi('mất mạng'), ontimeout: () => loi('quá 30 giây'),
    });
  }
  function chayTabKhac(tenTab) {
    setTimeout(() => goCuaTuTabKhac(tenTab), 20000 + Math.random() * 20000);
    setInterval(() => goCuaTuTabKhac(tenTab), PHUT);
  }

  // 1.0.5: văng quá 10 phút chưa vào lại → báo (dù tự đăng nhập đang chờ người hay đã dừng)
  function kiemVangLau() {
    const tu = get('lzd_vangTu', 0);
    if (!tu || dangTamDung() || now() - tu < 10 * PHUT) return;
    baoLark('vang_lau', 'Lazada đã bị đăng xuất ' + Math.round((now() - tu) / PHUT) + ' phút mà chưa vào lại được. Cần người mở Lazada trên Browser Quatang CAOPC xem.');
  }
  // Để kiểm từ xa (Claude đọc bằng JS trên trang Lazada): bản đang chạy + 30 dòng nhật ký bước cuối, không có mật khẩu
  function ganNhatKyBuoc() { try { if (!/lazada\.vn$/.test(location.host)) return; document.documentElement.setAttribute('data-lzd-ban', PHIEN_BAN); document.documentElement.setAttribute('data-lzd-nk', JSON.stringify(get('lzd_nk', []).slice(-30).map(nkChu))); } catch (e) {} }
  async function vongKiemTra() { ganNhatKyBuoc(); try { kiemVangLau(); await guiNhip(ttPhien()); await guiHangCho(); } catch (e) {} }
  if (location.host !== 'mail.google.com') { setTimeout(vongKiemTra, 15000 + Math.random() * 15000); setInterval(vongKiemTra, PHUT); }

  if (location.host === 'mail.google.com') { chayGmail(); return; }
  if (location.host === 'ai.duoke.com') { chayTabKhac('Duoke'); return; }
  if (location.host === 'pancake.vn') { chayTabKhac('Pancake'); return; }
  if (location.host === 'zgml41unmm8.sg.larksuite.com') { chayTabKhac('Lark'); return; }   // 1.0.7: anh Cao hay tắt Duoke/Pancake cho nhẹ máy -> chạy ké tab Lark

  // ===================== PHẦN CHẠY TRÊN LAZADA =====================

  // ---------- Ghi thao tác (người hoặc Claude bấm/gõ trên bất kỳ tab Lazada nào) ----------
  let lanGhiThaoTac = 0;
  const ghiThaoTac = (e) => {
    if (e && e.target && e.target.closest && e.target.closest('#lzdgk-bang, #lzdgk-nhan, #lzdgk-do')) return;
    if (now() - lanGhiThaoTac < 30 * 1000) return;            // tối đa 1 lần / 30 giây cho nhẹ
    lanGhiThaoTac = now(); set('lzd_lastActivity', now());
  };
  document.addEventListener('mousedown', ghiThaoTac, true);
  document.addEventListener('keydown', ghiThaoTac, true);

  // Người bấm nút "Đăng xuất" → ghi nhận để nhật ký phân biệt văng do sàn hay do bấm tay
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    const theoBieuTuong = t.closest('.icon-layout-logout, [class*="logout" i]') ||
      (t.children && t.children.length <= 3 && t.querySelector && t.querySelector('.icon-layout-logout, [class*="logout" i]'));
    const nutChu = t.closest('button, a, [role=button], li');
    const theoChu = nutChu && /^(đăng xuất|log ?out)$/i.test((nutChu.textContent || '').trim());
    if (theoBieuTuong || theoChu) {
      set('lzd_manualLogout', now());
      ghiNhatKy('Có người bấm "Đăng xuất"' + (theoBieuTuong ? ' (biểu tượng Đăng xuất)' : ' (chữ Đăng xuất)'));
    }
  }, true);

  // ---------- Giao diện: nhãn nhỏ + bảng cài đặt + khung thông báo ----------
  const css = document.createElement('style');
  css.textContent = `
    #lzdgk-nhan{position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:2147483646;background:#1f2937;color:#fff;font:12px/1.3 Arial,sans-serif;
      padding:5px 12px;border-radius:14px;cursor:pointer;opacity:.85;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap}
    #lzdgk-nhan:hover{opacity:1}
    #lzdgk-bang{position:fixed;left:50%;top:36px;transform:translateX(-50%);z-index:2147483646;width:340px;background:#fff;color:#111;border:1px solid #ccc;
      border-radius:10px;padding:12px;font:13px/1.4 Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);display:none}
    #lzdgk-bang input{width:100%;box-sizing:border-box;padding:6px;margin:3px 0 8px;border:1px solid #bbb;border-radius:6px}
    #lzdgk-bang button{margin:3px 4px 3px 0;padding:6px 9px;border:0;border-radius:6px;background:#0f62fe;color:#fff;cursor:pointer;font-size:12px}
    #lzdgk-bang button.phu{background:#6b7280}
    #lzdgk-tt{margin-top:6px;color:#0a7d27;min-height:16px}
    #lzdgk-log{max-height:180px;overflow:auto;background:#f3f4f6;border-radius:6px;padding:6px;font-size:11px;display:none;white-space:pre-wrap}
    #lzdgk-do{position:fixed;top:34px;left:0;right:0;z-index:2147483645;color:#fff;font:bold 14px Arial,sans-serif;
      padding:10px 40px 10px 14px;text-align:center}
    #lzdgk-do span{position:absolute;right:14px;top:8px;cursor:pointer;font-size:18px}`;
  document.documentElement.appendChild(css);

  nhan = document.createElement('div'); nhan.id = 'lzdgk-nhan';
  bang = document.createElement('div'); bang.id = 'lzdgk-bang';
  bang.innerHTML = `
    <b>Giữ đăng nhập Lazada</b> <small>(${TEN_SCRIPT})</small><br><br>
    Tài khoản cố định:<input id="lzdgk-tk" autocomplete="off">
    <div id="lzdgk-mkinfo" style="margin:0 0 8px;font-size:12px;color:#374151"></div>
    Gmail nhận mã OTP:<input id="lzdgk-gmail" autocomplete="off" placeholder="Để trống = dùng tài khoản cố định">
    Tên máy (nơi tổng):<input id="lzdgk-tenmay" autocomplete="off" placeholder="CAOPC">
    Link Lark dự phòng (chỉ lưu máy này, không lên GitHub):<input id="lzdgk-hook" type="password" autocomplete="off" placeholder="Để trống = giữ link đã lưu">
    Mã ghép nơi tổng (chỉ khi chưa nối):<input id="lzdgk-maghep" autocomplete="off" inputmode="numeric" placeholder="Bỏ trống nếu máy Main đã mở ghép">
    <label style="display:block;margin:0 0 6px;font-size:13px"><input id="lzdgk-chonoi" type="checkbox" style="width:auto;margin:0 6px 0 0">Cho nối nơi tổng canh đơn (tín hiệu sống + gửi tin hộ)</label>
    <div id="lzdgk-hubinfo" style="margin:0 0 8px;font-size:12px;color:#374151"></div>
    <button id="lzdgk-luu">Lưu</button><button id="lzdgk-giu" class="phu">Giữ phiên ngay</button>
    <button id="lzdgk-xemlog" class="phu">Nhật ký</button><button id="lzdgk-tailog" class="phu">Tải nhật ký</button><button id="lzdgk-thulark" class="phu">Gửi thử Lark</button>
    <button id="lzdgk-thugmail" class="phu">Thử đọc Gmail</button><button id="lzdgk-thuchrome" class="phu">Thử xin Chrome tài khoản</button>
    <button id="lzdgk-xoamk" class="phu" style="display:none">Xoá mật khẩu cũ</button>
    <button id="lzdgk-dung" class="phu">Tạm dừng tự đăng nhập 1 giờ</button>
    <div id="lzdgk-cn" style="margin-top:6px;font-size:12px"></div>
    <div id="lzdgk-tt"></div><div id="lzdgk-log"></div>`;
  document.body.appendChild(nhan); document.body.appendChild(bang);
  const trangThai = (s, loi) => { const e = $('lzdgk-tt'); if (!e) return; e.style.color = loi ? '#d92d20' : '#0a7d27'; e.textContent = s; };

  function capNhatNhan() {
    if (!nhan) return;
    const last = get('lzd_lastKeep', 0);
    const coMk = true;                                                // 1.0.4: mật khẩu lấy từ Chrome lúc cần, không bắt buộc lưu
    const dung = dangTamDung();
    const capNhat = get('lzd_capNhat', null);
    nhan.textContent = '🔒 Giữ đăng nhập' + (last ? ' • ' + gio(last).slice(0, 5) : '') + (capNhat && capNhat.ban ? ' • có bản mới ' + capNhat.ban : '') +
      (dung ? ' • tạm dừng tự đăng nhập đến ' + gio(get('lzd_pauseUntil', 0)).slice(0, 5) : '') + ' • ' + PHIEN_BAN;
    nhan.style.background = dung ? '#6b7280' : (coMk ? '#1f2937' : '#b54708');
    const nutDung = $('lzdgk-dung');
    if (nutDung) nutDung.textContent = dung ? 'Bật lại tự đăng nhập' : 'Tạm dừng tự đăng nhập 1 giờ';
    if ($('lzdgk-log') && $('lzdgk-log').style.display === 'block') hienLog();
  }
  function hienLog() {
    const log = get('lzd_log', []).slice(-40).reverse();
    $('lzdgk-log').textContent = log.map((x) => gio(x.t) + ' ' + new Date(x.t).toLocaleDateString('vi-VN').slice(0, 5) + ' – ' + x.msg).join('\n') || '(chưa có)';
  }
  function moBang() {
    bang.style.display = bang.style.display === 'block' ? 'none' : 'block';
    $('lzdgk-tk').value = taiKhoan();
    $('lzdgk-gmail').value = get('lzd_gmail', '');
    $('lzdgk-tenmay').value = get('lzd_tenMay', 'CAOPC'); $('lzdgk-hook').value = ''; $('lzdgk-maghep').value = ''; $('lzdgk-chonoi').checked = !!get('lzd_choNoi', false);
    $('lzdgk-hubinfo').textContent = 'Nơi tổng: ' + (get('lzd_hubToken', '') ? 'đã nối' : 'chưa nối' + (get('lzd_hubLoiNoi', '') ? ' (' + get('lzd_hubLoiNoi', '') + ')' : '')) +
      (get('lzd_hubToken', '') && get('lzd_nhipLan', 0) ? ' • tín hiệu sống gần nhất ' + gio(get('lzd_nhipLan', 0)).slice(0, 5) : '') +
      ' • link Lark dự phòng: ' + (HOOK_RE.test(get('lzd_hookDuPhong', '')) ? 'đã có' : 'chưa có') +
      (get('lzd_hangCho', []).length ? ' • ' + get('lzd_hangCho', []).length + ' tin chờ gửi lại' : '');
    hienMk();
    trangThai('');
    const cn = get('lzd_capNhat', null), oCn = $('lzdgk-cn');
    oCn.innerHTML = '';
    const dong = document.createElement('span');
    dong.textContent = 'Bản đang chạy ' + PHIEN_BAN + (cn && cn.ban ? ' • GitHub có bản ' + cn.ban + ' (Tampermonkey tự cài, hoặc ' : ' • tự cập nhật qua GitHub');
    oCn.appendChild(dong);
    if (cn && cn.ban) {
      const a = document.createElement('a'); a.href = LINK_CAP_NHAT; a.target = '_blank'; a.textContent = 'bấm để cài ngay';
      oCn.appendChild(a); oCn.appendChild(document.createTextNode(')'));
    }
  }
  function hienMk() {
    const cu = !!get('lzd_pass', '');
    $('lzdgk-mkinfo').textContent = 'Mật khẩu: lấy từ Chrome lúc cần (không lưu trong script).' +
      (cu ? ' Còn mật khẩu cũ bản 1.0.3 lưu trên máy, chỉ dùng khi Chrome không đưa.' : '') +
      (get('lzd_nguonMk', '') ? ' Lần đăng nhập gần nhất dùng: ' + get('lzd_nguonMk', '') + '.' : '');
    $('lzdgk-xoamk').style.display = cu ? '' : 'none';
  }
  nhan.onclick = moBang;
  $('lzdgk-luu').onclick = () => {
    const tk = $('lzdgk-tk').value.trim(), gm = $('lzdgk-gmail').value.trim();
    const tenMay = $('lzdgk-tenmay').value.trim(), hook = $('lzdgk-hook').value.trim(), maGhep = $('lzdgk-maghep').value.replace(/\D/g, '');
    if (!tk) return trangThai('Chưa nhập tài khoản.', true);
    if (hook && !HOOK_RE.test(hook)) return trangThai('Link Lark dự phòng không đúng dạng link bot Lark.', true);
    set('lzd_account', tk); set('lzd_gmail', gm);
    if (tenMay && tenMay !== get('lzd_tenMay', 'CAOPC')) { set('lzd_tenMay', tenMay); set('lzd_hubToken', ''); }
    if (hook) set('lzd_hookDuPhong', hook);
    if (maGhep) { set('lzd_maGhep', maGhep); set('lzd_hubThuNoi', 0); }
    const choNoi = $('lzdgk-chonoi').checked; set('lzd_choNoi', choNoi);
    if (!choNoi && !maGhep && get('lzd_hubToken', '')) { set('lzd_hubToken', ''); ghiNhatKy('Anh bỏ dấu "Cho nối nơi tổng" → ngừng gửi qua nơi tổng'); }
    $('lzdgk-hook').value = ''; $('lzdgk-maghep').value = '';
    if (!get('lzd_hubToken', '') && (choNoi || maGhep)) { set('lzd_hubThuNoi', 0); hubToken(); }
    set('lzd_attempts', []);
    trangThai('Đã lưu ' + gio());
    ghiNhatKy('Đã lưu cài đặt tài khoản ' + tk + ' – Gmail nhận mã: ' + gmailNhanMa());
    if (biVang()) setTimeout(xuLyBiVang, 800);
  };
  $('lzdgk-giu').onclick = () => { trangThai('Đang giữ phiên… (tối đa ~45 giây)'); giuPhien(true); };
  $('lzdgk-xemlog').onclick = () => { const l = $('lzdgk-log'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; hienLog(); };
  $('lzdgk-tailog').onclick = () => {
    const log = get('lzd_log', []);
    const txt = 'NHẬT KÝ BƯỚC (giờ | máy | bản | bước | kết quả | lỗi | phương án | mất bao lâu)\r\n' + get('lzd_nk', []).map(nkChu).join('\r\n') +
      '\r\n\r\nNHẬT KÝ CHI TIẾT\r\n' + log.map((x) => ngayGio(x.t) + ' – ' + x.msg).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' }));
    a.download = 'Nhat ky Giu dang nhap Lazada.txt';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    trangThai('Đã tải nhật ký (' + log.length + ' dòng).');
  };
  $('lzdgk-thulark').onclick = () => { trangThai('Đang gửi thử Lark…'); baoLark('thu', '[GỬI THỬ] Kiểm tra kết nối báo lỗi, không phải lỗi thật.', true); setTimeout(() => trangThai('Đã gửi – xem nhóm Lark "Cao hệ thống" và Nhật ký.'), 3000); };
  $('lzdgk-thugmail').onclick = async () => {
    trangThai('Đang thử đọc hộp thư ' + gmailNhanMa() + '…');
    try {
      const xml = await layBangGM(urlFeed());
      if (!/<feed/.test(xml)) throw new Error('Gmail không trả hộp thư (có thể đã đăng xuất Gmail)');
      const ten = (xml.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      trangThai('Đọc ngầm Gmail OK: ' + ten);
      ghiNhatKy('Thử đọc Gmail OK – ' + ten);
    } catch (e) {
      trangThai('Đọc ngầm Gmail lỗi: ' + e.message + ' – khi cần mã, script sẽ mở tab Gmail dự phòng.', true);
      ghiNhatKy('Thử đọc Gmail lỗi: ' + e.message);
    }
  };
  $('lzdgk-thuchrome').onclick = async () => {      // chỉ chạy khi người bấm; chỉ hiện tên tài khoản, không hiện mật khẩu
    trangThai('Đang xin Chrome tài khoản đã lưu (kiểu không hỏi)…');
    const k = await xinChrome('silent', 6000);
    if (k.c) {
      const id = k.c.id; k.c = null;
      const khop = giongTk(id, taiKhoan());
      trangThai('Chrome đưa được tài khoản ' + id + (khop ? ' (khớp tài khoản cố định) – khi văng script tự vào được.' : ' – KHÁC tài khoản cố định ' + taiKhoan() + '.'), !khop);
      ghiNhatKy('Thử xin Chrome: đưa được tài khoản ' + id + (khop ? ' (khớp)' : ' (khác tài khoản cố định)'));
    } else {
      trangThai('Chrome chưa tự đưa: ' + k.loi + (get('lzd_pass', '') ? ' – khi văng sẽ dùng mật khẩu cũ dự phòng.' : ' – khi văng sẽ cần 1 cú bấm của người.'), true);
      ghiNhatKy('Thử xin Chrome: ' + k.loi);
    }
  };
  $('lzdgk-xoamk').onclick = () => {
    if (!confirm('Xoá mật khẩu Lazada cũ (bản 1.0.3) đang lưu trên máy này? Sau khi xoá, script chỉ lấy mật khẩu từ Chrome.')) return;
    set('lzd_pass', ''); set('lzd_passSai', null); hienMk();
    trangThai('Đã xoá mật khẩu cũ. Từ giờ script chỉ lấy mật khẩu từ Chrome.');
    ghiNhatKy('Người bấm xoá mật khẩu cũ lưu trên máy');
  };
  $('lzdgk-dung').onclick = () => {
    if (dangTamDung()) { set('lzd_pauseUntil', 0); trangThai('Đã bật lại tự đăng nhập.'); ghiNhatKy('Bật lại tự đăng nhập'); if (biVang()) setTimeout(xuLyBiVang, 800); }
    else { set('lzd_pauseUntil', now() + 60 * PHUT); trangThai('Đã tạm dừng tự đăng nhập đến ' + gio(now() + 60 * PHUT).slice(0, 5) + ' (vẫn giữ phiên ngầm).'); ghiNhatKy('Tạm dừng tự đăng nhập 1 giờ (để đăng nhập tay tài khoản khác)'); }
    capNhatNhan();
  };
  try { GM_registerMenuCommand('Cài đặt / Nhật ký', moBang); } catch (e) {}

  function khung(msg, mau) {
    let d = $('lzdgk-do');
    if (!d) { d = document.createElement('div'); d.id = 'lzdgk-do'; document.body.appendChild(d); }
    d.style.background = mau;
    d.innerHTML = '⚠️ ' + msg + ' <span title="Đóng">✕</span>';
    d.querySelector('span').onclick = () => d.remove();
  }
  const khungDo = (m) => khung(m, '#d92d20');
  const khungVang = (m) => khung(m, '#b54708');

  // ---------- 1. Giữ phiên chạy ngầm (không F5 trang) ----------
  let dangGiu = false, nguonGoCua = '';
  function giuPhien(bamTay, nguon) {
    if (dangGiu) return;
    nguonGoCua = nguon || (bamTay ? 'bấm tay' : 'đến lượt');
    if (!bamTay) {
      if (now() < get('lzd_nextKeep', 0)) return;
      if (now() - get('lzd_keepLock', 0) < 2 * PHUT) return;        // nhiều tab: chỉ 1 tab làm
      const tt = get('lzd_lastActivity', 0);
      if (tt && now() - tt < BO_LUOT_NEU_THAO_TAC) {
        henLanSau();
        ghiNhatKy('Bỏ lượt giữ phiên – vừa có thao tác ' + phutTu(tt) + ' trước (phiên đang được dùng)');
        return;
      }
    }
    dangGiu = true; set('lzd_keepLock', now()); henLanSau();
    const dem = get('lzd_keepCount', 0) + 1; set('lzd_keepCount', dem);
    const dayDu = !bamTay && dem % 3 === 0;                          // cứ 3 lượt thì 1 lượt tải đầy đủ cho chắc
    if (dayDu) giuPhienDayDu(bamTay, now(), false); else giuPhienNhe(bamTay, now(), false);
  }
  function xongGiuPhien(bamTay, t0, cach) {
    dangGiu = false;
    const s = ((now() - t0) / 1000).toFixed(1);
    set('lzd_lastKeep', now()); set('lzd_vangTu', 0);
    ghiNhatKy('Giữ phiên OK – ' + cach + ' (' + s + ' giây) – lý do gõ cửa: ' + nguonGoCua);
    nk('giu_phien', 'ok', cach, '', now() - t0);
    if (bamTay) trangThai('Giữ phiên OK lúc ' + gio() + ' – ' + cach + ' (' + s + ' giây)');
    capNhatNhan();
  }
  function phatHienVang(bamTay, cach) {
    dangGiu = false;
    nk('giu_phien', 'van_ra', cach, 'phiên đã hết', null);
    ghiBiVang('phát hiện khi giữ phiên ' + cach + ', lý do gõ cửa: ' + nguonGoCua);
    if (bamTay) trangThai('Phát hiện bị văng – đang tự đăng nhập lại…', true);
    set('lzd_returnUrl', location.href);
    batDauMoc();
    location.href = urlDangNhap(location.href);                       // 1.0.4: đi thẳng trang đăng nhập (1.0.3: về trang chủ trước)
  }
  // Cách nhẹ: 1 yêu cầu (~43 KB), máy chủ tự chuyển sang trang đăng nhập nếu đã bị văng
  function giuPhienNhe(bamTay, t0, laDuPhong) {
    const ten = laDuPhong ? 'nhẹ (dự phòng)' : 'nhẹ';
    fetch('/', { credentials: 'include', cache: 'no-store' }).then((r) => {
      const p = new URL(r.url).pathname;
      if (biVang(p)) return phatHienVang(bamTay, ten);
      if (!r.ok) throw new Error('máy chủ trả ' + r.status);
      xongGiuPhien(bamTay, t0, ten);
    }).catch((e) => {
      if (!laDuPhong) { ghiNhatKy('Giữ phiên nhẹ lỗi (' + e.message + ') → thử tải đầy đủ'); nk('giu_phien', 'loi', 'A: nhẹ → chuyển B', e.message, now() - t0); return giuPhienDayDu(bamTay, t0, true); }
      dangGiu = false; nk('giu_phien', 'loi', 'C: dừng an toàn, 2 phút sau thử lại', e.message, now() - t0);
      ghiNhatKy('Giữ phiên thất bại cả 2 cách (' + e.message + ') – 2 phút sau thử lại');
      if (bamTay) trangThai('Giữ phiên thất bại – mạng có vấn đề? 2 phút sau thử lại.', true);
      set('lzd_nextKeep', now() + 2 * PHUT);
    });
  }
  // Cách đầy đủ: mở trang chủ trong khung ẩn (~227 yêu cầu) – chạy cả phần mã của trang để làm mới phiên
  function giuPhienDayDu(bamTay, t0, laDuPhong) {
    const ten = laDuPhong ? 'đầy đủ (dự phòng)' : 'đầy đủ';
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;width:1px;height:1px;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
    f.setAttribute('aria-hidden', 'true');
    let xong = false;
    const ketThuc = (ok, p, ghiChu) => {
      if (xong) return; xong = true;
      setTimeout(() => f.remove(), 8000);
      if (ok && biVang(p)) return phatHienVang(bamTay, ten);
      if (ok) return xongGiuPhien(bamTay, t0, ten);
      if (!laDuPhong) { ghiNhatKy('Giữ phiên đầy đủ lỗi (' + ghiChu + ') → thử cách nhẹ'); nk('giu_phien', 'loi', 'A: đầy đủ → chuyển B', ghiChu, now() - t0); return giuPhienNhe(bamTay, t0, true); }
      dangGiu = false; nk('giu_phien', 'loi', 'C: dừng an toàn, 2 phút sau thử lại', ghiChu, now() - t0);
      ghiNhatKy('Giữ phiên thất bại cả 2 cách (' + ghiChu + ') – 2 phút sau thử lại');
      set('lzd_nextKeep', now() + 2 * PHUT);
    };
    f.onload = () => setTimeout(() => {
      try { ketThuc(true, f.contentWindow.location.pathname); } catch (e) { ketThuc(false, '', 'không đọc được khung'); }
    }, 4000);
    setTimeout(() => ketThuc(false, '', 'quá 45 giây'), 45000);
    f.src = '/?_giuphien=' + now();
    document.body.appendChild(f);
  }


  // ---------- Nghe ngóng: đọc câu trả lời máy chủ mà chính trang Lazada nhận được ----------
  let lanNghi = 0;
  function nghiVang(lyDo) {
    if (now() - lanNghi < 60 * 1000 || dangGiu || biVang() || now() - get('lzd_vangDaGhi', 0) < 60 * 1000) return;
    lanNghi = now();
    ghiNhatKy('Nghe ngóng: ' + lyDo + ' → gõ cửa kiểm tra ngay');
    giuPhien(true, 'nghe ngóng');
  }
  function ngheNgong() {
    const w = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
    const DAU_HIEU = /FAIL_SYS_SESSION_EXPIRED|SESSION_EXPIRED|FAIL_SYS_USER_VALIDATE|FAIL_SYS_LOGIN|NOT_LOGIN|"notLogin"\s*:\s*true|"needLogin"\s*:\s*true|"isLogin"\s*:\s*false/i;
    const kiem = (status, url, text) => {
      try {
        const u = url ? new URL(url, location.href) : null;
        const ten = u ? u.host.replace('.lazada.vn', '') + u.pathname.slice(0, 50) : '';
        if (status === 401) return nghiVang('máy chủ trả mã 401 (' + ten + ')');
        if (u && u.host === location.host && biVang(u.pathname)) return nghiVang('yêu cầu bị chuyển sang trang đăng nhập (' + ten + ')');
        const m = text ? String(text).slice(0, 4000).match(DAU_HIEU) : null;
        if (m) return nghiVang('máy chủ báo "' + m[0].slice(0, 40) + '" (' + ten + ')');
      } catch (e) {}
    };
    try {
      const XP = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
      if (XP && !XP.__lzdgk) {
        XP.__lzdgk = true;
        const gocSend = XP.send;
        XP.send = function () {
          try {
            this.addEventListener('load', function () {
              let t = '';
              try { if (this.responseType === '' || this.responseType === 'text') t = this.responseText; else if (this.responseType === 'json') t = JSON.stringify(this.response); } catch (e) {}
              kiem(this.status, this.responseURL, t);
            });
          } catch (e) {}
          return gocSend.apply(this, arguments);
        };
      }
      if (w.fetch && !w.fetch.__lzdgk) {
        const gocFetch = w.fetch;
        const fetchMoi = function () {
          return gocFetch.apply(this, arguments).then((r) => {
            try {
              kiem(r.status, r.url, '');
              if (/json|text\/plain/.test((r.headers && r.headers.get('content-type')) || '')) r.clone().text().then((t) => kiem(0, '', t)).catch(() => {});
            } catch (e) {}
            return r;
          });
        };
        fetchMoi.__lzdgk = true;
        w.fetch = fetchMoi;
      }
      ghiNhatKyMotLan('Nghe ngóng đã bật trên tab Lazada');
    } catch (e) { ghiNhatKy('Không bật được nghe ngóng: ' + e.message); }
  }
  let daGhiNgheNgong = false;
  function ghiNhatKyMotLan(m) { if (!daGhiNgheNgong && now() - get('lzd_ngheNgongLog', 0) > 6 * 60 * PHUT) { daGhiNgheNgong = true; set('lzd_ngheNgongLog', now()); ghiNhatKy(m); } }

  // Tab Lazada được chọn/mở lại sau một lúc → gõ cửa ngay, không đợi tới lượt
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || biVang()) return;
    const cuoi = Math.max(get('lzd_lastKeep', 0), get('lzd_lastActivity', 0));
    if (now() - cuoi < 3 * PHUT) return;
    ghiNhatKy('Tab Lazada được mở lại sau ' + phutTu(cuoi) + ' không dùng → gõ cửa kiểm tra ngay');
    giuPhien(true, 'mở lại tab');
  });

  // ---------- 2. Bị văng → tự đăng nhập ----------
  // 1.0.4: dò ngay khi trang thay đổi (MutationObserver) + dự phòng 0,2 giây/lần (1.0.3: 0,5 giây/lần)
  function choPhanTu(sel, ms) {
    return new Promise((res) => {
      const t0 = now();
      const tim = () => { try { return typeof sel === 'function' ? sel() : document.querySelector(sel); } catch (e) { return null; } };
      let xong = false, mo = null, iv = null;
      const ket = (e) => { if (xong) return; xong = true; try { mo && mo.disconnect(); } catch (x) {} clearInterval(iv); res(e); };
      const thu = () => { const e = tim(); if (e) ket(e); else if (now() - t0 > ms) ket(null); };
      try { mo = new MutationObserver(thu); mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
      iv = setInterval(thu, 200);
      thu();
    });
  }
  function dienO(input, val) {
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, val);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true }));
  }
  function soLanThuGanDay() {
    const a = get('lzd_attempts', []).filter((t) => now() - t < CUA_SO_THU * PHUT);
    set('lzd_attempts', a); return a.length;
  }
  const dangHien = (e) => !!e && e.offsetParent !== null;
  function coThanhTruot() {
    return !!document.querySelector('[id^="nc_"], .nc-container, .nc_wrapper, [class*="slider"][class*="verify"], iframe[src*="captcha"], iframe[src*="punish"], [class*="baxia"]');
  }
  function timDauHieuCanNguoi() {
    if (coThanhTruot()) return 'thanh trượt / mã xác minh';
    const txt = (document.body.innerText || '').toLowerCase();
    if (/mã otp|nhập mã|mã xác (minh|thực)|xác minh danh tính|verification code/.test(txt)) return 'mã OTP / xác minh';
    return '';
  }
  const SAI_MK = /sai mật khẩu|mật khẩu (không đúng|chưa đúng|sai)|incorrect password|wrong password|password is incorrect|(tài khoản|tên đăng nhập|email) hoặc mật khẩu (không đúng|sai|chưa đúng)|invalid (account|username) or password/i;
  function laSaiMatKhau() { const l = thongBaoLoiTrang(); return SAI_MK.test(l) ? l : ''; }
  function xuLySaiMatKhau(loi) {
    const nguon = get('lzd_nguonMk', '');
    const cu = /mật khẩu cũ/.test(nguon);
    if (cu) set('lzd_passSai', { t: now(), tk: taiKhoan() });          // thôi dùng mật khẩu cũ (không xoá, anh tự xoá bằng nút trong bảng)
    const a = get('lzd_attempts', []); while (a.length < DANG_NHAP_TOI_DA) a.push(now()); set('lzd_attempts', a);   // không thử lần 2 bằng mật khẩu sai
    baoThatBai('Lazada báo SAI MẬT KHẨU ("' + loi.slice(0, 80) + '") – mật khẩu lấy từ: ' + (nguon || '?') +
      (cu ? '. Script thôi dùng mật khẩu cũ lưu trên máy; lần văng sau sẽ chờ người bấm' : '') + '. Có thể mật khẩu Lazada vừa được đổi', 'sai_mat_khau');
  }
  function thongBaoLoiTrang() {
    const e = document.querySelector('.next-message-content, .next-form-item-help, [class*="error-msg"], [class*="errorMsg"], .ant-form-item-explain-error');
    return e ? e.textContent.trim().slice(0, 150) : '';
  }

  // Tìm ô nhập mã OTP (6 ô rời hoặc 1 ô), cả trong khung cùng trang
  function timOTP() {
    const docs = [document];
    document.querySelectorAll('iframe').forEach((f) => { try { if (f.contentDocument) docs.push(f.contentDocument); } catch (e) {} });
    for (const d of docs) {
      const hien = [...d.querySelectorAll('input')].filter((i) => dangHien(i) && !/^(account|password|confirmPassword|phone)$/.test(i.id) &&
        !/^(hidden|checkbox|radio|submit|button)$/.test(i.type) && !i.closest('#lzdgk-bang'));
      const o1 = hien.filter((i) => i.maxLength === 1);
      if (o1.length >= 6) return { kieu: 'nhieu', o: o1.slice(0, 6), doc: d };
      const mot = hien.find((i) => i.maxLength === 6 || /otp|code|mã|verif|xác/i.test((i.placeholder || '') + ' ' + (i.name || '') + ' ' + (i.id || '') + ' ' + (i.getAttribute('aria-label') || '') + ' ' + (i.autocomplete || '')));
      if (mot) return { kieu: 'mot', o: [mot], doc: d };
    }
    return null;
  }
  function dienOTP(kq, ma) {
    if (kq.kieu === 'nhieu') kq.o.forEach((o, i) => { dienO(o, ma[i]); o.dispatchEvent(new KeyboardEvent('keyup', { key: ma[i], bubbles: true })); });
    else dienO(kq.o[0], ma);
  }
  // Chỉ tìm nút nằm gần các ô mã (không bấm nhầm nút "Đăng nhập" của khung đăng nhập phía sau → tránh Lazada gửi mã mới)
  function timNutXacNhan(kq) {
    let p = kq.o[0].parentElement, ds = [];
    for (let i = 0; i < 6 && p && !ds.length; i++, p = p.parentElement) {
      ds = [...p.querySelectorAll('button, [role=button]')].filter((b) => dangHien(b) && !b.classList.contains('login-button') &&
        !/gửi lại|otp|lấy mã|resend/i.test(b.textContent));
    }
    return ds.find((b) => /xác nhận|xác minh|tiếp tục|^gửi|confirm|verify|submit/i.test(b.textContent.trim())) ||
      ds.find((b) => /đăng nhập/i.test(b.textContent.trim())) || null;
  }

  // 1.0.5: nút "Gửi lại mã" gần ô mã (chỉ nút đang bấm được)
  function timNutGuiLai(kq) {
    let p = kq && kq.o && kq.o[0] ? kq.o[0].parentElement : document.body, ds = [];
    for (let i = 0; i < 7 && p && !ds.length; i++, p = p.parentElement) {
      ds = [...p.querySelectorAll('button, a, span, [role=button]')].filter((b) => dangHien(b) && !b.disabled &&
        !/disabled/i.test(b.className || '') && /^(gửi lại( mã)?|lấy lại mã|gửi lại otp|resend( code| otp)?|send again)$/i.test((b.textContent || '').trim()));
    }
    return ds[0] || null;
  }
  function baoThatBai(ly, loai) {
    set('lzd_pending', 0); set('lzd_otpWanted', null); set('lzd_loginLock', 0);
    nk('dang_nhap', 'that_bai', 'C: dừng an toàn + báo Lark', (loai || '') + ': ' + ly, now() - get('lzd_since', now()));
    ghiNhatKy('Tự đăng nhập thất bại – ' + ly + ' (sau ' + Math.round((now() - get('lzd_since', now())) / 1000) + ' giây)');
    khungDo(ly + ' – cần người đăng nhập tay.');
    baoLark(loai, ly + '. Cần người vào đăng nhập tay trên Browser Quatang CAOPC.');
  }

  // Sau khi bấm Đăng nhập: vào được luôn / hỏi OTP / thanh trượt / hỏng
  async function theoDoiSauDangNhap(tuLuc, gioiHan) {
    const t0 = now();
    const daChon = [];
    while (now() - t0 < gioiHan) {
      const kq = timOTP();
      if (kq) return xuLyOTP(kq, tuLuc);
      if (coThanhTruot()) return baoThatBai('Lazada yêu cầu kéo thanh trượt / mã xác minh', 'can_nguoi');
      const saiMk = laSaiMatKhau(); if (saiMk) return xuLySaiMatKhau(saiMk);     // 1.0.5: báo ngay, không chờ hết 30 giây
      // 1.0.4: Lazada cho chọn cách nhận mã → chọn Email (mã về Gmail để script tự đọc)
      const qe = [...document.querySelectorAll('button, [role=button], a, li, div[class*="item" i]')].find((b) => dangHien(b) && !daChon.includes(b) &&
        /^(email|qua email|bằng email|xác minh (qua|bằng) email|via email|by email)$/i.test((b.textContent || '').trim()));
      if (qe) { daChon.push(qe); ghiNhatKy('Lazada cho chọn cách nhận mã → chọn Email'); tuLuc = now(); qe.click(); await cho(1500); continue; }
      if (!biVang()) {                         // đã vào trong (hoặc sang trang khác) → đợi chút xem có hỏi OTP không
        await cho(1000);
        if (timOTP()) continue;
        return sauDangNhap();
      }
      await cho(400);
    }
    const canNguoi = timDauHieuCanNguoi(), loi = thongBaoLoiTrang();
    baoThatBai(canNguoi ? 'Lazada yêu cầu ' + canNguoi : ('Bấm Đăng nhập nhưng không vào được' + (loi ? ': ' + loi : '')), canNguoi ? 'can_nguoi' : 'dang_nhap_loi');
  }

  // ---------- 2b. Lazada hỏi OTP → tự lấy mã trong Gmail ----------
  let dangLayOTP = false;
  async function xuLyOTP(kq, tuLuc) {
    if (dangLayOTP) return; dangLayOTP = true;
    set('lzd_pending', now());               // gia hạn: đang trong lượt tự đăng nhập
    set('lzd_coOTP', now()); datMoc('otpHien');
    const t0 = now();
    ghiNhatKy('Lazada hỏi mã OTP (' + (kq.kieu === 'nhieu' ? '6 ô' : '1 ô') + ') → lấy mã trong Gmail ' + gmailNhanMa());
    khungVang('Lazada hỏi mã OTP – đang lấy mã trong Gmail… (tối đa 3 phút)');
    set('lzd_otpCode', null);
    let ma = null, tabDuPhong = null, loiNgam = '', lan = 0, daBaoGmail = false, daGuiLai = false;
    while (now() - t0 < OTP_CHO_TOI_DA) {
      lan++;
      try { ma = await docMaNgam(tuLuc, layBangGM); } catch (e) { loiNgam = e.message; }
      if (!ma) { const c = get('lzd_otpCode', null); if (c && c.since === tuLuc && c.code) ma = c.code; }
      if (ma) break;
      // 1.0.5: đọc ngầm lỗi (Gmail đăng xuất…) → báo Lark sớm, vẫn chờ tiếp bằng thẻ Gmail dự phòng
      if (loiNgam && !daBaoGmail && lan >= 2) {
        daBaoGmail = true;
        ghiNhatKy('Đọc ngầm Gmail lỗi 2 lần (' + loiNgam + ') → báo Lark sớm, vẫn chờ mã qua thẻ Gmail dự phòng');
        nk('otp', 'loi', 'A: đọc ngầm Gmail → B: thẻ Gmail dự phòng', loiNgam, now() - t0);
        baoLark('gmail_loi', 'Lazada đang hỏi mã OTP nhưng script đọc Gmail ' + gmailNhanMa() + ' bị lỗi: ' + loiNgam + '. Có thể Gmail trên Browser Quatang CAOPC đã đăng xuất. Script vẫn chờ mã tới 3 phút.');
      }
      // 1.0.5: 60 giây chưa có thư mã → bấm "Gửi lại mã" 1 lần
      if (!daGuiLai && now() - t0 > 60 * 1000) {
        daGuiLai = true;
        const nutGL = timNutGuiLai(timOTP() || kq);
        nk('otp', nutGL ? 'gui_lai_ma' : 'loi', 'C: bấm Gửi lại mã', nutGL ? '' : 'không thấy nút gửi lại', now() - t0);
        if (nutGL) { ghiNhatKy('60 giây chưa có thư mã → bấm "' + nutGL.textContent.trim() + '" 1 lần'); nutGL.click(); }
        else ghiNhatKy('60 giây chưa có thư mã, không thấy nút gửi lại mã (hoặc nút đang khoá)');
      }
      if (!tabDuPhong && (now() - t0 > OTP_MO_TAB_SAU || (loiNgam && lan >= 2))) {
        set('lzd_otpWanted', { since: tuLuc, t: now() });
        try { tabDuPhong = GM_openInTab(urlTabGmail(), { active: false, insert: true }) || {}; ghiNhatKy('Đọc ngầm chưa thấy mã' + (loiNgam ? ' (' + loiNgam + ')' : '') + ' → mở tab Gmail dự phòng'); }
        catch (e) { tabDuPhong = {}; ghiNhatKy('Không mở được tab Gmail dự phòng: ' + e.message); }
      }
      khungVang('Lazada hỏi mã OTP – đang lấy mã trong Gmail… ' + Math.round((now() - t0) / 1000) + ' giây (tối đa 180 giây)');
      await cho(nhipOTP(t0));                                               // 1.0.4: 30 giây đầu 2–3 giây/lần (1.0.3: 5–8 giây)
    }
    set('lzd_otpWanted', null);
    if (tabDuPhong && tabDuPhong.close) setTimeout(() => { try { tabDuPhong.close(); } catch (e) {} }, 1500);
    const s = Math.round((now() - t0) / 1000);
    if (!ma) {
      const sms = /sms|số điện thoại/i.test(document.body.innerText || '') ? ' (có thể Lazada gửi mã qua SMS)' : '';
      dangLayOTP = false;
      return baoThatBai('Lazada hỏi mã OTP nhưng ' + s + ' giây không thấy thư mã trong Gmail ' + gmailNhanMa() + sms + (loiNgam ? ' – lỗi đọc ngầm: ' + loiNgam : ''), 'otp_loi');
    }
    datMoc('otpCo'); nk('otp', 'ok', tabDuPhong ? 'B: thẻ Gmail dự phòng' : 'A: đọc ngầm Gmail', '', now() - t0);
    ghiNhatKy('Đã lấy được mã OTP sau ' + s + ' giây (' + lan + ' lượt) → điền mã');
    const kq2 = timOTP() || kq;
    dienOTP(kq2, ma);
    khungVang('Đã điền mã OTP – đang chờ Lazada xác nhận…');
    await cho(2000);
    if (biVang() && timOTP()) {
      const nut = timNutXacNhan(kq2);
      if (nut) { ghiNhatKy('Lazada chưa tự chuyển → bấm nút "' + nut.textContent.trim() + '"'); nut.click(); }
    }
    const tC = now();
    while (now() - tC < 30000) {
      await cho(500);
      if (!biVang() && !timOTP()) { dangLayOTP = false; return sauDangNhap(); }
    }
    dangLayOTP = false;
    const loi = thongBaoLoiTrang();
    baoThatBai('Đã điền mã OTP nhưng không vào được' + (loi ? ': ' + loi : ''), 'otp_loi');
  }

  // ---------- 2a. Lấy tài khoản để đăng nhập (1.0.4) ----------
  // Mật khẩu chỉ nằm trong biến cục bộ lúc điền: không lưu, không ghi nhật ký, không gửi đi đâu ngoài form của trang.
  function cacNavigator() {
    const a = [];
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow.navigator && unsafeWindow.navigator !== navigator) a.push(unsafeWindow.navigator); } catch (e) {}
    a.push(navigator);
    return a;
  }
  // kieu: 'silent' = không hỏi (Chrome chỉ đưa khi lưu đúng 1 tài khoản và bật "Tự động đăng nhập");
  //       'optional' = Chrome hiện bảng chọn tài khoản, chờ người bấm chọn
  async function xinChrome(kieu, han, tinHieu) {
    let loiCuoi = '';
    for (const nav of cacNavigator()) {
      try {
        if (!nav.credentials || !nav.credentials.get) { loiCuoi = 'không có navigator.credentials'; continue; }
        const tuyChon = { password: true, mediation: kieu };
        if (tinHieu) tuyChon.signal = tinHieu;
        const c = await Promise.race([nav.credentials.get(tuyChon), cho(han).then(() => 'het_gio')]);
        if (c === 'het_gio') return { loi: 'Chrome chưa trả lời sau ' + Math.round(han / 1000) + ' giây' };
        if (c && c.type === 'password' && c.id && c.password) return { c };
        return { loi: kieu === 'silent'
          ? 'Chrome không tự đưa tài khoản (chưa lưu mật khẩu, lưu từ 2 tài khoản trở lên, tắt "Tự động đăng nhập" hoặc trang đã chặn tự đăng nhập)'
          : 'chưa ai chọn tài khoản trong bảng của Chrome' };
      } catch (e) {
        if (e && e.name === 'AbortError') return { loi: 'đã đóng bảng chọn tài khoản' };
        loiCuoi = (e && e.name) || 'lỗi';
      }
    }
    return { loi: 'trình duyệt không cho xin tài khoản (' + loiCuoi + ')' };
  }
  const giongTk = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const daCaiTk = () => { try { return !!GM_getValue('lzd_account'); } catch (e) { return false; } };
  function goChu(o, v) { try { o.focus(); if (o.select) o.select(); document.execCommand('insertText', false, v); } catch (e) {} }

  // Điền + bấm Đăng nhập (dùng chung cho cách tự động và cách chờ người)
  async function dienVaBam(oTk, oMk, nut, tk, mk, nguon) {
    oTk = document.contains(oTk) ? oTk : document.querySelector('input#account');
    oMk = document.contains(oMk) ? oMk : document.querySelector('input#password');
    nut = document.contains(nut) ? nut : document.querySelector('button.login-button');
    if (!oTk || !oMk || !nut) { mk = ''; set('lzd_loginLock', 0); return baoThatBai('Trang đăng nhập đổi giữa chừng, không thấy ô nhập / nút Đăng nhập', 'doi_giao_dien'); }
    set('lzd_loginLock', now());
    await cho(300 + Math.random() * 300);                       // 1.0.4: chờ giả người ~1–2 giây tổng (1.0.3: 2,5–5,5 giây)
    dienO(oTk, tk);
    await cho(200 + Math.random() * 200);
    dienO(oMk, mk);
    await cho(250);
    if (oTk.value !== tk || oMk.value !== mk) {                 // dự phòng: trang không nhận cách điền nhanh → gõ kiểu bàn phím
      ghiNhatKy('Ô nhập chưa nhận chữ → điền lại kiểu gõ phím');
      goChu(oTk, tk); goChu(oMk, mk);
      await cho(250);
    }
    const daNhan = !!oMk.value && oTk.value === tk;
    mk = '';                                                      // không giữ mật khẩu lại
    nk('dien_o', daNhan ? 'ok' : 'loi', 'A: điền nhanh, B: gõ phím', daNhan ? '' : 'trang không nhận chữ', null);
    if (!daNhan) { set('lzd_loginLock', 0); return baoThatBai('Điền tài khoản / mật khẩu nhưng trang Lazada không nhận chữ', 'dang_nhap_loi'); }
    await cho(200 + Math.random() * 300);
    const a = get('lzd_attempts', []); a.push(now()); set('lzd_attempts', a);
    const tuLuc = now();
    set('lzd_pending', tuLuc); set('lzd_since', tuLuc); set('lzd_nguonMk', nguon); set('lzd_tkDung', tk);
    datMoc('dien');
    ghiNhatKy('Đã điền tài khoản ' + tk + ' (mật khẩu: ' + nguon + ') và bấm Đăng nhập (lần ' + soLanThuGanDay() + '/' + DANG_NHAP_TOI_DA + ' trong ' + CUA_SO_THU + ' phút)');
    nut.click();
    // Dự phòng: 5 giây sau vẫn đứng yên ở trang đăng nhập (không hỏi mã, không báo lỗi) → bấm lại 1 lần
    setTimeout(() => {
      if (biVang() && document.contains(nut) && oMk.value && !timOTP() && !coThanhTruot() && !thongBaoLoiTrang() && !dangLayOTP) {
        ghiNhatKy('Bấm Đăng nhập 5 giây vẫn đứng yên → bấm lại 1 lần'); nk('bam_dang_nhap', 'bam_lai', 'B: bấm lại sau 5 giây', 'đứng yên', 5000); nut.click();
      }
    }, 5000);
    theoDoiSauDangNhap(tuLuc, 30000);                             // nếu trang tải lại thì phần Khởi động bên dưới làm tiếp
  }

  // Dự phòng cuối: chờ người (bấm chọn tài khoản trong bảng của Chrome, hoặc 1 cú bấm khi Chrome đã điền sẵn nhưng giấu chữ)
  let dangChoNguoi = false;
  async function choNguoi(oTk, oMk, nut, lyDo) {
    if (dangChoNguoi) return; dangChoNguoi = true;
    const dienSan = () => { try { return oMk.matches(':-webkit-autofill') || oMk.matches(':autofill'); } catch (e) { return false; } };
    nk('lay_mat_khau', 'cho_nguoi', 'C: chờ người + báo Lark', lyDo, null);
    ghiNhatKy('Chưa tự lấy được mật khẩu (' + lyDo + ') → chờ người: chọn tài khoản trong bảng của Chrome, hoặc bấm 1 lần trên trang nếu Chrome đã điền sẵn');
    khungDo('Lazada bị đăng xuất, script chưa tự lấy được mật khẩu. Anh bấm chọn tài khoản trong bảng của Chrome (nếu hiện), hoặc bấm 1 lần bất kỳ đâu trên trang này: script tự đăng nhập tiếp.');
    baoLark('cho_nguoi', 'Lazada bị đăng xuất nhưng Chrome không tự đưa mật khẩu (' + lyDo + '). Cần người mở tab Lazada trên Browser Quatang CAOPC: bấm chọn tài khoản trong bảng của Chrome, hoặc bấm 1 lần trên trang, script tự đăng nhập tiếp.');
    let xong = false;
    const ab = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const suKien = ['pointerdown', 'keydown', 'mousedown', 'touchstart'];
    const ketThuc = () => { xong = true; dangChoNguoi = false; try { ab && ab.abort(); } catch (e) {} suKien.forEach((ev) => document.removeEventListener(ev, khiBam, true)); };
    const gui = (tk, mk, nguon) => { if (xong) return; ketThuc(); dienVaBam(oTk, oMk, nut, tk, mk, nguon); };
    // Cách 1: bảng chọn tài khoản của Chrome
    xinChrome('optional', 10 * PHUT, ab && ab.signal).then((k) => {
      if (k.c && !xong) { const c = k.c; k.c = null; ghiNhatKy('Người đã chọn tài khoản ' + c.id + ' trong bảng của Chrome'); gui(c.id, c.password, 'Chrome (người chọn)'); }
    });
    // Cách 2: Chrome đã điền sẵn nhưng giấu chữ tới khi người bấm (chỉ nhận khi ô còn là chữ Chrome điền, tránh gửi mật khẩu người gõ dở)
    async function khiBam() {
      for (let i = 0; i < 12 && !xong; i++) {
        if (dienSan() && oTk.value.trim() && oMk.value) { await cho(150); return gui(oTk.value.trim(), oMk.value, 'Chrome điền sẵn (sau cú bấm của người)'); }
        await cho(250);
      }
    }
    suKien.forEach((ev) => document.addEventListener(ev, khiBam, true));
    // Cách 3: tự kiểm 3 giây/lần trong 10 phút (Chrome có thể nhả chữ sau; người tự đăng nhập tay thì thôi)
    const t1 = now();
    while (!xong && now() - t1 < 10 * PHUT) {
      await cho(3000);
      if (xong) return;
      if (!biVang() || !document.contains(oMk)) { ketThuc(); return; }
      if (dienSan() && oTk.value.trim() && oMk.value) return gui(oTk.value.trim(), oMk.value, 'Chrome nhả chữ');
    }
    if (!xong) { ketThuc(); ghiNhatKy('Chờ người 10 phút không thấy → thôi chờ (đăng nhập tay vẫn được, script vẫn quay về trang cũ)'); }
  }

  let dangXuLy = false;
  async function xuLyBiVang() {
    if (dangXuLy) return; dangXuLy = true;
    try {
      ghiBiVang('mở trang thấy đã bị đăng xuất');
      if (dangTamDung()) { ghiNhatKy('Đang tạm dừng tự đăng nhập – bỏ qua'); return; }

      if (laTrangDangKy()) {                                       // 1.0.4: mở thẳng trang đăng nhập, không chờ tìm chữ "Đăng nhập"
        let ve = '';
        try { ve = new URLSearchParams(location.search).get('redirect_url') || ''; } catch (e) {}
        if (!/^https:\/\/sellercenter\.lazada\.vn\//.test(ve) || biVang(new URL(ve).pathname)) ve = get('lzd_returnUrl', '') || '';
        ghiNhatKy('Bị văng ra trang Đăng ký → mở thẳng trang Đăng nhập');
        location.replace(urlDangNhap(ve));
        return;
      }

      if (!laTrangDangNhap()) return;
      datMoc('trangDN');
      if (timOTP()) { ghiNhatKy('Trang đang hỏi mã OTP do người đăng nhập tay – script không can thiệp'); return; }

      if (soLanThuGanDay() >= DANG_NHAP_TOI_DA) {
        ghiNhatKy('Đã tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút → dừng để tránh bị khoá tài khoản');
        khungDo('Đã thử tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần không được – dừng để tránh bị khoá tài khoản. Cần người đăng nhập tay.');
        baoLark('qua_so_lan', 'Đã tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút không thành công, script tạm dừng để tránh bị khoá tài khoản.');
        return;
      }

      const oTk = await choPhanTu('input#account', 20000);
      const oMk = oTk && await choPhanTu('input#password', 5000);
      const nut = oMk && await choPhanTu('button.login-button', 5000);
      if (!oTk || !oMk || !nut) {
        const ly = 'Không tìm thấy ' + (!oTk ? 'ô tài khoản ' : '') + (oTk && !oMk ? 'ô mật khẩu ' : '') + (oMk && !nut ? 'nút Đăng nhập' : '') + ' (Lazada có thể đã đổi giao diện)';
        ghiNhatKy(ly); khungDo(ly + ' – cần người đăng nhập tay.');
        baoLark('doi_giao_dien', ly + '. Cần sửa script.');
        return;
      }
      const canNguoiTruoc = timDauHieuCanNguoi();
      if (canNguoiTruoc) {
        ghiNhatKy('Trang đăng nhập đang đòi ' + canNguoiTruoc);
        khungDo('Lazada đòi ' + canNguoiTruoc + ' – cần người đăng nhập tay.');
        baoLark('can_nguoi', 'Lazada đòi ' + canNguoiTruoc + ' khi đăng nhập. Cần người vào đăng nhập tay trên Browser Quatang CAOPC.');
        return;
      }
      // Khoá giữa các tab: 1.0.4 kiểm 2 giây/lần, tab kia vào xong là tải lại ngay (1.0.3: chờ tròn 90 giây)
      const khoa = get('lzd_loginLock', 0);
      if (now() - khoa < 90 * 1000) {
        ghiNhatKy('Tab khác đang tự đăng nhập – tab này chờ, kiểm 2 giây/lần');
        while (now() - khoa < 92 * 1000) {
          await cho(2000);
          if (get('lzd_lastLoginOk', 0) > khoa) { ghiNhatKy('Tab khác đã đăng nhập xong → tải lại tab này'); location.href = '/'; return; }
          if (!get('lzd_loginLock', 0)) break;                     // tab kia đã thôi (thất bại / chờ người)
        }
        setTimeout(xuLyBiVang, 300);
        return;
      }
      set('lzd_loginLock', now());

      // Cách chính: xin Chrome tài khoản đã lưu (không hỏi)
      let tk = '', mk = '', nguon = '';
      const tXin = now();
      let kq = await xinChrome('silent', 6000);
      if (kq.c) {
        if (daCaiTk() && !giongTk(kq.c.id, taiKhoan())) {
          ghiNhatKy('Chrome đưa tài khoản ' + kq.c.id + ', khác tài khoản cố định ' + taiKhoan() + ' → không dùng');
          kq = { loi: 'Chrome đưa tài khoản khác tài khoản cố định' };
        } else { tk = kq.c.id; mk = kq.c.password; nguon = 'Chrome'; kq = { loi: '' }; }
      } else ghiNhatKy('Xin Chrome tài khoản: ' + kq.loi);
      nk('lay_mat_khau', mk ? 'ok' : 'loi', 'A: Chrome (không hỏi)', mk ? '' : kq.loi, now() - tXin);
      // Dự phòng 1: mật khẩu cũ bản 1.0.3 còn lưu trên máy
      const passSai = get('lzd_passSai', null);
      if (!mk && get('lzd_pass', '') && passSai) ghiNhatKy('Mật khẩu cũ lưu trên máy đã bị Lazada báo sai lúc ' + ngayGio(passSai.t) + ' → không dùng');
      // Trước khi chạy dự phòng: kiểm tab khác đã vào xong chưa (tránh đăng nhập trùng)
      if (!mk && get('lzd_lastLoginOk', 0) > tXin - 1000) { set('lzd_loginLock', 0); nk('dang_nhap', 'bo_qua', 'tab khác đã vào', '', now() - tXin); ghiNhatKy('Tab khác vừa đăng nhập xong → không chạy dự phòng, tải lại tab này'); location.href = '/'; return; }
      if (!mk && get('lzd_pass', '') && !passSai) { tk = taiKhoan(); mk = get('lzd_pass', ''); nguon = 'mật khẩu cũ lưu trên máy (dự phòng)'; nk('lay_mat_khau', 'ok', 'B: mật khẩu cũ lưu trên máy', '', null); }
      else if (!mk) nk('lay_mat_khau', 'loi', 'B: mật khẩu cũ', passSai ? 'đã bị Lazada báo sai' : 'không có mật khẩu cũ', null);
      if (!mk) { set('lzd_loginLock', 0); choNguoi(oTk, oMk, nut, kq.loi + (passSai && get('lzd_pass', '') ? '; mật khẩu cũ lưu trên máy đã bị Lazada báo sai' : '')); return; }   // dự phòng 2: chờ người
      const m2 = mk; mk = '';
      await dienVaBam(oTk, oMk, nut, tk, m2, nguon);
    } finally { dangXuLy = false; }
  }

  // ---------- 3. Sau khi đăng nhập thành công → quay lại trang đang làm ----------
  function sauDangNhap() {
    const pending = get('lzd_pending', 0);
    if (pending && now() - pending < 4 * PHUT) {
      const giay = Math.round((now() - get('lzd_since', pending)) / 1000), coOTP = get('lzd_coOTP', 0) > get('lzd_since', pending) - 1000;
      set('lzd_pending', 0); set('lzd_attempts', []); set('lzd_otpWanted', null); set('lzd_loginLock', 0);
      set('lzd_lastLoginOk', now()); set('lzd_vangDaGhi', 0); set('lzd_bgCheck', 0); set('lzd_bgFalseCount', 0);
      set('lzd_lastKeep', now()); henLanSau();
      const lark = get('lzd_lark_sent', {}); ['can_nguoi', 'dang_nhap_loi', 'qua_so_lan', 'chua_mat_khau', 'otp_loi', 'cho_nguoi', 'doi_giao_dien', 'gmail_loi', 'sai_mat_khau', 'vang_lai'].forEach((k) => delete lark[k]); set('lzd_lark_sent', lark);
      const d = $('lzdgk-do'); if (d) d.remove();
      const ve = get('lzd_returnUrl', '');
      set('lzd_returnUrl', '');
      datMoc('xong'); set('lzd_vangTu', 0);
      set('lzd_kiemSau', { t: now(), lan: 0 });                       // 1.0.5: kiểm lại sau 1 phút và 5 phút
      nk('dang_nhap', 'ok', get('lzd_nguonMk', '?') + (coOTP ? ' + OTP' : ''), '', now() - get('lzd_since', pending));
      ghiNhatKy('Tự đăng nhập THÀNH CÔNG sau ' + giay + ' giây' + (coOTP ? ' (có nhập mã OTP)' : ' (không hỏi OTP)') + ' – mật khẩu: ' + get('lzd_nguonMk', '?') + (ve ? ' → quay lại trang đang làm' : ''));
      const mc = chuoiMoc(); if (mc) ghiNhatKy(mc);
      let cung = false; try { const u = new URL(ve); cung = u.pathname + u.search === location.pathname + location.search; } catch (e) {}
      if (ve && !cung && !biVang(new URL(ve).pathname)) setTimeout(() => { location.href = ve; }, 1500);   // Lazada đã tự về đúng trang (redirect_url) thì thôi
    }
  }

  // ---------- Kiểm lại sau khi vào (1.0.5): "một ông làm, một ông kiểm tra" ----------
  function kiemPhien() {
    return fetch('/', { credentials: 'include', cache: 'no-store' }).then((r) => {
      if (biVang(new URL(r.url).pathname)) return false;
      return r.ok ? true : null;
    }).catch(() => null);
  }
  let dangKiemSau = false;
  async function kiemSauDangNhap() {
    const k = get('lzd_kiemSau', null);
    if (!k || dangKiemSau || biVang()) return;
    const moc = k.lan === 0 ? 60 * 1000 : 5 * PHUT;
    if (now() - k.t < moc) return;
    if (now() - k.t > 30 * PHUT) { set('lzd_kiemSau', null); return; }
    dangKiemSau = true;
    const kq = await kiemPhien();
    dangKiemSau = false;
    const phut = Math.round((now() - k.t) / 60000 * 10) / 10;
    if (kq === true) {
      ghiNhatKy('Kiểm lại sau khi vào (' + phut + ' phút): vẫn còn phiên'); nk('kiem_lai', 'ok', 'sau ' + phut + ' phút', '', null);
      set('lzd_kiemSau', k.lan === 0 ? { t: k.t, lan: 1 } : null);
    } else if (kq === false) {
      set('lzd_kiemSau', null);
      ghiNhatKy('KIỂM LẠI: vào xong nhưng văng lại sau ' + phut + ' phút'); nk('kiem_lai', 'van_lai', 'báo Lark + tự đăng nhập lại', 'văng sau ' + phut + ' phút', null);
      baoLark('vang_lai', 'Lazada vừa tự đăng nhập xong nhưng ' + phut + ' phút sau lại bị đăng xuất. Script sẽ tự đăng nhập lại (tối đa ' + DANG_NHAP_TOI_DA + ' lần / ' + CUA_SO_THU + ' phút); văng lặp lại thì cần người xem.');
      giuPhien(true, 'kiểm lại sau khi vào');
    } else ghiNhatKy('Kiểm lại sau khi vào: chưa rõ (mất mạng?) – lát kiểm tiếp');
  }

  // ---------- Tự cập nhật (1.0.4) ----------
  // Tampermonkey tự tải bản mới qua @updateURL. Script chỉ: ghi nhật ký + báo Lark khi máy đã lên bản mới,
  // hỏi GitHub ~1 giờ/lần (chỉ 1 tab hỏi), GitHub có bản mới hơn 8 tiếng mà máy chưa lên thì báo Lark.
  function banCuHon(a, b) {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p < q; }
    return false;
  }
  function baoLenBan() {
    const cu = get('lzd_banDangChay', '') || (get('lzd_log', []).length ? '1.0.3 hoặc cũ hơn' : '');
    if (get('lzd_banDangChay', '') === PHIEN_BAN) return;
    set('lzd_banDangChay', PHIEN_BAN);
    const cn = get('lzd_capNhat', null); if (cn && !banCuHon(PHIEN_BAN, cn.ban)) set('lzd_capNhat', null);
    if (cu) { ghiNhatKy('ĐÃ LÊN BẢN ' + PHIEN_BAN + ' (trước đó ' + cu + ')'); nk('len_ban', 'ok', 'chỉ ghi nhật ký tại máy (1.0.6: không gửi Lark)', 'trước đó ' + cu, null); }
    else ghiNhatKy('Bản ' + PHIEN_BAN + ' chạy lần đầu trên máy này');
  }
  function kiemBanMoi() {
    setTimeout(kiemBanMoi, (50 + Math.random() * 20) * PHUT);
    if (now() - get('lzd_cnLan', 0) < 45 * PHUT) return;          // nhiều tab: chỉ 1 tab hỏi GitHub mỗi ~1 giờ
    set('lzd_cnLan', now());
    try {
      GM_xmlhttpRequest({
        method: 'GET', url: LINK_CAP_NHAT + '?t=' + now(), timeout: 30000, headers: { 'Cache-Control': 'no-cache' },
        onload: (r) => {
          const m = /@version\s+([\d.]+)/.exec(String(r.responseText || ''));
          if (!m || r.status >= 400) { ghiNhatKy('Kiểm tra bản mới: không đọc được GitHub (mã ' + r.status + ')'); return; }
          const ban = m[1];
          if (!banCuHon(PHIEN_BAN, ban)) { set('lzd_capNhat', null); capNhatNhan(); return; }
          let cn = get('lzd_capNhat', null);
          if (!cn || cn.ban !== ban) { cn = { ban, t: now() }; set('lzd_capNhat', cn); }
          const gioCho = (now() - cn.t) / 3600000;
          ghiNhatKy('Kiểm tra bản mới: GitHub có bản ' + ban + ', máy đang chạy ' + PHIEN_BAN + ' (thấy từ ' + gioCho.toFixed(1) + ' giờ trước) – chờ Tampermonkey tự cài');
          if (gioCho >= 8 && !cn.bao) {
            cn.bao = 1; set('lzd_capNhat', cn);
            baoLark('chua_len_ban', 'GitHub đã có bản ' + ban + ' hơn 8 tiếng mà máy này vẫn chạy bản ' + PHIEN_BAN + '. Cần mở Tampermonkey → Kiểm tra cập nhật, hoặc bấm nhãn "🔒 Giữ đăng nhập" trên trang Lazada → "bấm để cài ngay".', true);
          }
          capNhatNhan();
        },
        onerror: () => ghiNhatKy('Kiểm tra bản mới: mất kết nối GitHub'),
        ontimeout: () => ghiNhatKy('Kiểm tra bản mới: GitHub quá lâu không trả lời'),
      });
    } catch (e) { ghiNhatKy('Kiểm tra bản mới lỗi: ' + e.message); }
  }
  try { baoLenBan(); } catch (e) {}
  setTimeout(kiemBanMoi, (2 + Math.random() * 3) * PHUT);

  // ---------- Khởi động ----------
  capNhatNhan();
  set('lzd_lazadaAlive', now());
  setInterval(() => set('lzd_lazadaAlive', now()), PHUT);       // báo cho tab Duoke/Pancake biết đang có tab Lazada lo việc gõ cửa
  const pendingLucMo = get('lzd_pending', 0);
  if (pendingLucMo && now() - pendingLucMo < 4 * PHUT) {
    // trang vừa tải lại sau khi bấm Đăng nhập / điền OTP → xem kết quả
    theoDoiSauDangNhap(get('lzd_since', pendingLucMo), 12000);
  } else if (biVang()) {
    xuLyBiVang();
  }
  if (!biVang() && !(pendingLucMo && now() - pendingLucMo < 4 * PHUT)) {
    const bg = get('lzd_bgCheck', 0);
    if (bg && now() - bg < 2 * PHUT) {
      // tab Duoke/Pancake báo bị văng, nhưng mở tab Lazada lại thấy vẫn đăng nhập → báo nhầm
      set('lzd_bgCheck', 0); set('lzd_bgFalse', now());
      const n = get('lzd_bgFalseCount', 0) + 1; set('lzd_bgFalseCount', n);
      ghiNhatKy('Tab Duoke/Pancake báo bị văng nhưng thực tế vẫn đăng nhập (lần ' + n + ')');
      if (n >= 2) {
        set('lzd_remoteOff', true);
        ghiNhatKy('Tắt gõ cửa từ tab Duoke/Pancake vì báo nhầm 2 lần (Tampermonkey không mang được đăng nhập Lazada sang tab khác)');
        baoLark('go_cua_tu_xa', 'Gõ cửa từ tab Duoke/Pancake báo nhầm 2 lần nên đã tự tắt. Khi không mở tab Lazada thì không giữ phiên được – cần sửa script.');
      }
    }
  }
  if (!biVang()) {
    ngheNgong();
    if (!get('lzd_nextKeep', 0) || get('lzd_nextKeep', 0) - now() > GIU_PHIEN_MAX * PHUT) henLanSau();
    setInterval(() => giuPhien(false), PHUT);
    setInterval(kiemSauDangNhap, 20000);                              // 1.0.5
  }
})();