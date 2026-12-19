// ==UserScript==
// @name         Giu dang nhap Lazada
// @namespace    tdg-script
// @version      1.0.3
// @description  Giữ đăng nhập Lazada Seller Center: chạy ngầm giữ phiên (không F5, gõ cửa được cả từ tab Duoke/Pancake), nghe ngóng phát hiện văng tức thì, bị văng thì tự đăng nhập lại 1 tài khoản cố định, Lazada hỏi OTP thì tự lấy mã trong Gmail, cần người thì báo Lark "Cao hệ thống".
// @match        https://sellercenter.lazada.vn/*
// @match        https://mail.google.com/*
// @match        https://ai.duoke.com/*
// @match        https://pancake.vn/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        unsafeWindow
// @connect      open.larksuite.com
// @connect      mail.google.com
// @connect      sellercenter.lazada.vn
// ==/UserScript==

(function () {
  'use strict';

  const PHIEN_BAN = '1.0.3';
  const TEN_SCRIPT = 'Giu dang nhap Lazada ' + PHIEN_BAN;
  const TK_MAC_DINH = 'sonmochuong22@gmail.com';
  const WEBHOOK = 'https://open.larksuite.com/open-apis/bot/v2/hook/3507babc-87bc-4080-9ab9-73d5b11efd92';
  const PHUT = 60 * 1000;
  const GIU_PHIEN_MIN = 9, GIU_PHIEN_MAX = 11;   // giữ phiên ngẫu nhiên 9–11 phút/lần
  const DANG_NHAP_TOI_DA = 2, CUA_SO_THU = 30;    // tối đa 2 lần tự đăng nhập / 30 phút
  const BAO_LARK_CACH = 30;                        // cùng 1 loại lỗi chỉ báo 1 lần / 30 phút
  const OTP_CHO_TOI_DA = 3 * PHUT;                 // chờ mã OTP tối đa 3 phút
  const OTP_MO_TAB_SAU = 30 * 1000;                // đọc ngầm 30 giây chưa thấy mã thì mở thêm tab Gmail dự phòng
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

  // ---------- Gmail: đọc mã OTP ----------
  const taiKhoan = () => get('lzd_account', TK_MAC_DINH);
  const gmailNhanMa = () => get('lzd_gmail', '') || (taiKhoan().includes('@') ? taiKhoan() : TK_MAC_DINH);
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
      setTimeout(vong, 4000 + Math.random() * 3000);
    };
    setTimeout(vong, 3000);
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
  function baoLark(loai, noiDung, boQuaChan) {
    const daBao = get('lzd_lark_sent', {});
    if (!boQuaChan && daBao[loai] && now() - daBao[loai] < BAO_LARK_CACH * PHUT) {
      ghiNhatKy('Bỏ qua báo Lark "' + loai + '" (đã báo trong ' + BAO_LARK_CACH + ' phút qua)');
      return;
    }
    daBao[loai] = now(); set('lzd_lark_sent', daBao);
    const text = '⚠️ Hệ thống báo lỗi – Lazada Seller Center\n' + noiDung +
      '\nTài khoản: ' + taiKhoan() + '\nGiờ: ' + ngayGio() + '\n— ' + TEN_SCRIPT;
    const gui = (lan) => {
      GM_xmlhttpRequest({
        method: 'POST', url: WEBHOOK, headers: { 'Content-Type': 'application/json' },
        data: JSON.stringify({ msg_type: 'text', content: { text } }), timeout: 20000,
        onload: (r) => {
          let ok = r.status === 200;
          try { const j = JSON.parse(r.responseText); if (j.code && j.code !== 0) ok = false; } catch (e) {}
          if (ok) ghiNhatKy('Đã báo Lark: ' + loai);
          else if (lan < 2) setTimeout(() => gui(lan + 1), 30000);
          else ghiNhatKy('Báo Lark thất bại: ' + r.status + ' ' + (r.responseText || '').slice(0, 120));
        },
        onerror: () => { if (lan < 2) setTimeout(() => gui(lan + 1), 30000); else ghiNhatKy('Báo Lark thất bại (mất mạng?)'); },
        ontimeout: () => { if (lan < 2) setTimeout(() => gui(lan + 1), 30000); else ghiNhatKy('Báo Lark thất bại (quá giờ)'); },
      });
    };
    gui(1);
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
        else if (r.status >= 200 && r.status < 400) { set('lzd_lastKeep', now()); set('lzd_bgFalseCount', 0); ghiNhatKy('Giữ phiên OK – gõ cửa từ tab ' + tenTab + ' (' + giay + ' giây)'); }
        else loi('máy chủ trả ' + r.status);
      },
      onerror: () => loi('mất mạng'), ontimeout: () => loi('quá 30 giây'),
    });
  }
  function chayTabKhac(tenTab) {
    setTimeout(() => goCuaTuTabKhac(tenTab), 20000 + Math.random() * 20000);
    setInterval(() => goCuaTuTabKhac(tenTab), PHUT);
  }

  if (location.host === 'mail.google.com') { chayGmail(); return; }
  if (location.host === 'ai.duoke.com') { chayTabKhac('Duoke'); return; }
  if (location.host === 'pancake.vn') { chayTabKhac('Pancake'); return; }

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
    Mật khẩu (chỉ lưu trên máy này):<input id="lzdgk-mk" type="password" autocomplete="new-password" placeholder="Để trống = giữ mật khẩu đã lưu">
    Gmail nhận mã OTP:<input id="lzdgk-gmail" autocomplete="off" placeholder="Để trống = dùng tài khoản cố định">
    <button id="lzdgk-luu">Lưu</button><button id="lzdgk-giu" class="phu">Giữ phiên ngay</button>
    <button id="lzdgk-xemlog" class="phu">Nhật ký</button><button id="lzdgk-tailog" class="phu">Tải nhật ký</button><button id="lzdgk-thulark" class="phu">Gửi thử Lark</button>
    <button id="lzdgk-thugmail" class="phu">Thử đọc Gmail</button>
    <button id="lzdgk-dung" class="phu">Tạm dừng tự đăng nhập 1 giờ</button>
    <div id="lzdgk-tt"></div><div id="lzdgk-log"></div>`;
  document.body.appendChild(nhan); document.body.appendChild(bang);
  const trangThai = (s, loi) => { const e = $('lzdgk-tt'); if (!e) return; e.style.color = loi ? '#d92d20' : '#0a7d27'; e.textContent = s; };

  function capNhatNhan() {
    if (!nhan) return;
    const last = get('lzd_lastKeep', 0);
    const coMk = !!get('lzd_pass', '');
    const dung = dangTamDung();
    nhan.textContent = '🔒 Giữ đăng nhập' + (last ? ' • ' + gio(last).slice(0, 5) : '') + (coMk ? '' : ' • chưa có mật khẩu') +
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
    $('lzdgk-mk').value = '';
    $('lzdgk-gmail').value = get('lzd_gmail', '');
    trangThai(get('lzd_pass', '') ? 'Đã có mật khẩu lưu trên máy này.' : 'Chưa có mật khẩu – hãy nhập rồi bấm Lưu.', !get('lzd_pass', ''));
  }
  nhan.onclick = moBang;
  $('lzdgk-luu').onclick = () => {
    const tk = $('lzdgk-tk').value.trim(), mk = $('lzdgk-mk').value, gm = $('lzdgk-gmail').value.trim();
    if (!tk) return trangThai('Chưa nhập tài khoản.', true);
    set('lzd_account', tk); set('lzd_gmail', gm);
    if (mk) set('lzd_pass', mk);
    $('lzdgk-mk').value = '';
    set('lzd_attempts', []);
    trangThai('Đã lưu ' + gio() + (mk ? ' (đã cập nhật mật khẩu)' : ''));
    ghiNhatKy('Đã lưu cài đặt tài khoản ' + tk + (mk ? ' + mật khẩu mới' : '') + ' – Gmail nhận mã: ' + gmailNhanMa());
    if (biVang()) setTimeout(xuLyBiVang, 800);
  };
  $('lzdgk-giu').onclick = () => { trangThai('Đang giữ phiên… (tối đa ~45 giây)'); giuPhien(true); };
  $('lzdgk-xemlog').onclick = () => { const l = $('lzdgk-log'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; hienLog(); };
  $('lzdgk-tailog').onclick = () => {
    const log = get('lzd_log', []);
    const txt = log.map((x) => ngayGio(x.t) + ' – ' + x.msg).join('\r\n');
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
    set('lzd_lastKeep', now());
    ghiNhatKy('Giữ phiên OK – ' + cach + ' (' + s + ' giây) – lý do gõ cửa: ' + nguonGoCua);
    if (bamTay) trangThai('Giữ phiên OK lúc ' + gio() + ' – ' + cach + ' (' + s + ' giây)');
    capNhatNhan();
  }
  function phatHienVang(bamTay, cach) {
    dangGiu = false;
    ghiBiVang('phát hiện khi giữ phiên ' + cach + ', lý do gõ cửa: ' + nguonGoCua);
    if (bamTay) trangThai('Phát hiện bị văng – đang tự đăng nhập lại…', true);
    set('lzd_returnUrl', location.href);
    location.href = '/';                                              // về trang chủ rồi bấm "Đăng nhập"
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
      if (!laDuPhong) { ghiNhatKy('Giữ phiên nhẹ lỗi (' + e.message + ') → thử tải đầy đủ'); return giuPhienDayDu(bamTay, t0, true); }
      dangGiu = false;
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
      if (!laDuPhong) { ghiNhatKy('Giữ phiên đầy đủ lỗi (' + ghiChu + ') → thử cách nhẹ'); return giuPhienNhe(bamTay, t0, true); }
      dangGiu = false;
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
  function choPhanTu(sel, ms) {
    return new Promise((res) => {
      const t0 = now();
      const iv = setInterval(() => {
        const e = typeof sel === 'function' ? sel() : document.querySelector(sel);
        if (e) { clearInterval(iv); res(e); } else if (now() - t0 > ms) { clearInterval(iv); res(null); }
      }, 500);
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

  function baoThatBai(ly, loai) {
    set('lzd_pending', 0); set('lzd_otpWanted', null); set('lzd_loginLock', 0);
    ghiNhatKy('Tự đăng nhập thất bại – ' + ly + ' (sau ' + Math.round((now() - get('lzd_since', now())) / 1000) + ' giây)');
    khungDo(ly + ' – cần người đăng nhập tay.');
    baoLark(loai, ly + '. Cần người vào đăng nhập tay trên Browser Quatang CAOPC.');
  }

  // Sau khi bấm Đăng nhập: vào được luôn / hỏi OTP / thanh trượt / hỏng
  async function theoDoiSauDangNhap(tuLuc, gioiHan) {
    const t0 = now();
    while (now() - t0 < gioiHan) {
      const kq = timOTP();
      if (kq) return xuLyOTP(kq, tuLuc);
      if (coThanhTruot()) return baoThatBai('Lazada yêu cầu kéo thanh trượt / mã xác minh', 'can_nguoi');
      if (!biVang()) {                         // đã vào trong (hoặc sang trang khác) → đợi chút xem có hỏi OTP không
        await cho(1500);
        if (timOTP()) continue;
        return sauDangNhap();
      }
      await cho(1000);
    }
    const canNguoi = timDauHieuCanNguoi(), loi = thongBaoLoiTrang();
    baoThatBai(canNguoi ? 'Lazada yêu cầu ' + canNguoi : ('Bấm Đăng nhập nhưng không vào được' + (loi ? ': ' + loi : '')), canNguoi ? 'can_nguoi' : 'dang_nhap_loi');
  }

  // ---------- 2b. Lazada hỏi OTP → tự lấy mã trong Gmail ----------
  let dangLayOTP = false;
  async function xuLyOTP(kq, tuLuc) {
    if (dangLayOTP) return; dangLayOTP = true;
    set('lzd_pending', now());               // gia hạn: đang trong lượt tự đăng nhập
    set('lzd_coOTP', now());
    const t0 = now();
    ghiNhatKy('Lazada hỏi mã OTP (' + (kq.kieu === 'nhieu' ? '6 ô' : '1 ô') + ') → lấy mã trong Gmail ' + gmailNhanMa());
    khungVang('Lazada hỏi mã OTP – đang lấy mã trong Gmail… (tối đa 3 phút)');
    set('lzd_otpCode', null);
    let ma = null, tabDuPhong = null, loiNgam = '', lan = 0;
    while (now() - t0 < OTP_CHO_TOI_DA) {
      lan++;
      try { ma = await docMaNgam(tuLuc, layBangGM); } catch (e) { loiNgam = e.message; }
      if (!ma) { const c = get('lzd_otpCode', null); if (c && c.since === tuLuc && c.code) ma = c.code; }
      if (ma) break;
      if (!tabDuPhong && now() - t0 > OTP_MO_TAB_SAU) {
        set('lzd_otpWanted', { since: tuLuc, t: now() });
        try { tabDuPhong = GM_openInTab(urlTabGmail(), { active: false, insert: true }) || {}; ghiNhatKy('Đọc ngầm chưa thấy mã' + (loiNgam ? ' (' + loiNgam + ')' : '') + ' → mở tab Gmail dự phòng'); }
        catch (e) { tabDuPhong = {}; ghiNhatKy('Không mở được tab Gmail dự phòng: ' + e.message); }
      }
      khungVang('Lazada hỏi mã OTP – đang lấy mã trong Gmail… ' + Math.round((now() - t0) / 1000) + ' giây (tối đa 180 giây)');
      await cho(5000 + Math.random() * 3000);
    }
    set('lzd_otpWanted', null);
    if (tabDuPhong && tabDuPhong.close) setTimeout(() => { try { tabDuPhong.close(); } catch (e) {} }, 1500);
    const s = Math.round((now() - t0) / 1000);
    if (!ma) {
      const sms = /sms|số điện thoại/i.test(document.body.innerText || '') ? ' (có thể Lazada gửi mã qua SMS)' : '';
      dangLayOTP = false;
      return baoThatBai('Lazada hỏi mã OTP nhưng ' + s + ' giây không thấy thư mã trong Gmail ' + gmailNhanMa() + sms + (loiNgam ? ' – lỗi đọc ngầm: ' + loiNgam : ''), 'otp_loi');
    }
    ghiNhatKy('Đã lấy được mã OTP sau ' + s + ' giây (' + lan + ' lượt) → điền mã');
    const kq2 = timOTP() || kq;
    dienOTP(kq2, ma);
    khungVang('Đã điền mã OTP – đang chờ Lazada xác nhận…');
    await cho(3000);
    if (biVang() && timOTP()) {
      const nut = timNutXacNhan(kq2);
      if (nut) { ghiNhatKy('Lazada chưa tự chuyển → bấm nút "' + nut.textContent.trim() + '"'); nut.click(); }
    }
    const tC = now();
    while (now() - tC < 30000) {
      await cho(1000);
      if (!biVang() && !timOTP()) { dangLayOTP = false; return sauDangNhap(); }
    }
    dangLayOTP = false;
    const loi = thongBaoLoiTrang();
    baoThatBai('Đã điền mã OTP nhưng không vào được' + (loi ? ': ' + loi : ''), 'otp_loi');
  }

  let dangXuLy = false;
  async function xuLyBiVang() {
    if (dangXuLy) return; dangXuLy = true;
    try {
      ghiBiVang('mở trang thấy đã bị đăng xuất');
      if (dangTamDung()) { ghiNhatKy('Đang tạm dừng tự đăng nhập – bỏ qua'); return; }

      if (laTrangDangKy()) {
        const link = await choPhanTu(() => [...document.querySelectorAll('a')].find((a) => /^đăng nhập$/i.test(a.textContent.trim()) && /\/apps\/seller\/login/.test(a.href)), 15000);
        const url = link ? link.href : '/apps/seller/login?login=1';
        ghiNhatKy('Bị văng ra trang Đăng ký → mở trang Đăng nhập' + (link ? '' : ' (không thấy chữ "Đăng nhập", mở thẳng link dự phòng)'));
        location.href = url;
        return;
      }

      if (!laTrangDangNhap()) return;
      if (timOTP()) { ghiNhatKy('Trang đang hỏi mã OTP do người đăng nhập tay – script không can thiệp'); return; }

      const mk = get('lzd_pass', ''), tk = taiKhoan();
      if (!mk) {
        ghiNhatKy('Bị văng nhưng chưa cài mật khẩu → không tự đăng nhập được');
        khungDo('Lazada bị đăng xuất. Script chưa có mật khẩu – bấm nhãn "🔒 Giữ đăng nhập" góc dưới trái để cài.');
        baoLark('chua_mat_khau', 'Lazada bị đăng xuất nhưng script chưa cài mật khẩu nên không tự đăng nhập được.');
        return;
      }
      if (soLanThuGanDay() >= DANG_NHAP_TOI_DA) {
        ghiNhatKy('Đã tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút → dừng để tránh bị khoá tài khoản');
        khungDo('Đã thử tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần không được – dừng để tránh bị khoá tài khoản. Cần người đăng nhập tay.');
        baoLark('qua_so_lan', 'Đã tự đăng nhập ' + DANG_NHAP_TOI_DA + ' lần trong ' + CUA_SO_THU + ' phút không thành công, script tạm dừng để tránh bị khoá tài khoản.');
        return;
      }

      const oTk = await choPhanTu('input#account', 20000);
      const oMk = await choPhanTu('input#password', 5000);
      const nut = await choPhanTu('button.login-button', 5000);
      if (!oTk || !oMk || !nut) {
        const ly = 'Không tìm thấy ' + (!oTk ? 'ô tài khoản ' : '') + (!oMk ? 'ô mật khẩu ' : '') + (!nut ? 'nút Đăng nhập' : '') + ' (Lazada có thể đã đổi giao diện)';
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
      const khoa = get('lzd_loginLock', 0);
      if (now() - khoa < 90 * 1000) {
        const cho2 = 90 * 1000 - (now() - khoa) + 2000 + Math.random() * 3000;
        ghiNhatKy('Tab khác đang tự đăng nhập – tab này chờ ' + Math.round(cho2 / 1000) + ' giây rồi kiểm tra lại');
        setTimeout(() => {
          if (get('lzd_lastLoginOk', 0) > khoa) { ghiNhatKy('Tab khác đã đăng nhập xong → tải lại tab này'); location.href = '/'; }
          else xuLyBiVang();
        }, cho2);
        return;
      }
      set('lzd_loginLock', now());

      await cho(1000 + Math.random() * 1500);
      dienO(oTk, tk);
      await cho(600 + Math.random() * 800);
      dienO(oMk, mk);
      await cho(800 + Math.random() * 800);
      const a = get('lzd_attempts', []); a.push(now()); set('lzd_attempts', a);
      const tuLuc = now();
      set('lzd_pending', tuLuc); set('lzd_since', tuLuc);
      ghiNhatKy('Đã điền tài khoản ' + tk + ' và bấm Đăng nhập (lần ' + soLanThuGanDay() + '/' + DANG_NHAP_TOI_DA + ' trong ' + CUA_SO_THU + ' phút)');
      nut.click();
      theoDoiSauDangNhap(tuLuc, 30000);   // nếu trang tải lại thì phần Khởi động bên dưới làm tiếp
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
      const lark = get('lzd_lark_sent', {}); ['can_nguoi', 'dang_nhap_loi', 'qua_so_lan', 'chua_mat_khau', 'otp_loi'].forEach((k) => delete lark[k]); set('lzd_lark_sent', lark);
      const d = $('lzdgk-do'); if (d) d.remove();
      const ve = get('lzd_returnUrl', '');
      set('lzd_returnUrl', '');
      ghiNhatKy('Tự đăng nhập THÀNH CÔNG sau ' + giay + ' giây' + (coOTP ? ' (có nhập mã OTP)' : ' (không hỏi OTP)') + (ve ? ' → quay lại trang đang làm' : ''));
      if (ve && ve !== location.href && !biVang(new URL(ve).pathname)) setTimeout(() => { location.href = ve; }, 2500);
    }
  }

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
  }
})();