// ==UserScript==
// @name         SPX canh
// @namespace    tdg
// @version      1.1.4
// @description  Chạy trên tab Pancake / Duoke (luôn mở). 1.1: tự đọc danh sách đơn SPX bằng tài khoản đang đăng nhập trên Chrome rồi gửi về Apps Script (không cần tab SPX thức). Đọc SPX bị lỗi / bị văng tài khoản → tự mở tab SPX để tự đăng nhập lại, báo nhóm Cao hệ thống. 1.1.4: tab SPX do script tự mở thì tự đóng khi đã đọc lại được SPX (đỡ RAM). 1.1.3: nhật ký tại máy (TDG_SPX_CANH.nk()), giờ VN cố định, không gửi trùng với tab SPX, kiểm đủ số đơn, gửi lỗi thì kiểm rồi gửi lại 1 lần.
// @match        https://pancake.vn/*
// @match        https://ai.duoke.com/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      spx.vn
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js
// ==/UserScript==
(function () {
  'use strict';
  var VER = '1.1.4';
  var SPX = 'https://spx.vn';
  var SPX_URL = SPX + '/spx-admin/order/trackings';
  var TU = 1796058000; // 01/12/2026 00:00 giờ VN (giây)
  var CUA_SO = 60 * 86400; // 1.1.3: chỉ đọc đơn 60 ngày gần nhất (trước đây đọc từ 01/12 mãi mãi → danh sách phình, quá 1.050 đơn là mất đơn)
  var TRAN = 2000; // 1.1.3: offset tối đa (41 trang × 50 đơn)
  var LYDO_HAN = 4 * 60e3; // 1.1.3: đọc lý do tối đa 4 phút/lần, quá thì gửi không kèm lý do (phương án B)
  function tuLuc() { return Math.max(TU, Math.floor(Date.now() / 1000) - CUA_SO); }
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  var TAB = location.host + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  function g(k, d) { try { var v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  // 1.1.3: giờ VN cố định (UTC+7), không phụ thuộc múi giờ đặt trên máy
  function pad(n) { return ('0' + n).slice(-2); }
  function vn(t) { return new Date((t == null ? Date.now() : t) + 7 * 3600e3); }
  function hhmm(t) { var d = vn(t); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); }
  function gioVN() { return vn().getUTCHours(); }
  function ngayGio(t) { var d = vn(t); return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()); }
  function cho(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function nhat(t) { var a = g('nhatky', []); a.unshift(ngayGio() + ' · ' + location.host.replace(/^(www|ai)\./, '') + ' · ' + t); s('nhatky', a.slice(0, 60)); try { console.log('[SPX canh] ' + t); } catch (e) { } }
  // ---------- 1.1.3: nhật ký tại máy theo quy ước chung (GM 'tdg_nk', 500 dòng, 7 ngày; không ghi link, token, thông tin khách) ----------
  var NK_K = 'tdg_nk', NOI = location.host.replace(/^(www|ai)\./, '').replace(/\..*$/, '');
  function nk(buoc, kq, loi, pa, ms, ghi) {
    try {
      var a = g(NK_K, []); if (!Array.isArray(a)) a = []; var now = Date.now();
      a.push({ t: now, may: '', noi: NOI, ban: VER, buoc: String(buoc).slice(0, 40), kq: kq || 'ok', loi: loi ? String(loi).replace(/https?:\/\/\S+/g, '[link]').slice(0, 200) : '', pa: pa || 'A', ms: Math.round(ms || 0), ghi: ghi ? String(ghi).slice(0, 80) : '' });
      a = a.filter(function (x) { return x && now - x.t < 7 * 864e5; }); if (a.length > 500) a = a.slice(a.length - 500);
      s(NK_K, a);
    } catch (e) { }
  }
  function nkDoc() { var a = g(NK_K, []); return Array.isArray(a) ? a : []; }
  function nkTomTat() { var a = nkDoc(), m = Date.now() - 3600e3; return 'Nhật ký: ' + a.length + ' dòng, ' + a.filter(function (x) { return x.kq === 'loi' && x.t > m; }).length + ' lỗi 1 giờ qua'; }
  function hook() {
    try { var c = JSON.parse(W.localStorage.getItem('tdgp_cfg_v1') || '{}'); if (c.hook && c.hook !== g('hook', '')) s('hook', c.hook); } catch (e) { }
    return g('hook', '');
  }
  // 1.1: mọi lời gọi ra ngoài đi bằng đường riêng của Tampermonkey (trang Duoke/Pancake không chặn được)
  function xhr(method, url, body, headers) {
    return new Promise(function (ok, loi) {
      try {
        GM_xmlhttpRequest({
          method: method, url: url, data: body, headers: headers || {}, timeout: 60000, anonymous: false,
          onload: function (r) { ok(r); }, onerror: function () { loi(new Error('mất kết nối tới ' + url.split('/')[2])); },
          onabort: function () { loi(new Error('lời gọi bị huỷ (' + url.split('/')[2] + ')')); }, // 1.1.3: thiếu onabort thì lời hứa treo mãi, tab thôi canh
          ontimeout: function () { loi(new Error('quá 60 giây không trả lời (' + url.split('/')[2] + ')')); }
        });
      } catch (e) { loi(e); }
    });
  }
  function json(r) { try { return JSON.parse(r.responseText); } catch (e) { return null; } }
  function post(obj) {
    var h = hook(); if (!h) return Promise.reject(new Error('chưa có link Apps Script (mở tab Pancake có bot TDG-pancake 1 lần)'));
    obj.action = 'spx'; obj.ver = 'canh ' + VER;
    return xhr('POST', h, JSON.stringify(obj), { 'Content-Type': 'text/plain;charset=utf-8' }).then(function (r) { var j = json(r); if (!j) throw new Error('Apps Script trả về không đọc được (mã ' + r.status + ')'); return j; });
  }
  function bao(t) { nhat(t); return post({ bao: t }).then(function () { nk('bao_nhom', 'ok', '', 'C', 0, t.slice(0, 60)); }, function (e) { nk('bao_nhom', 'loi', e.message, 'C'); }); }

  // ---------- Đọc SPX (giống script SPX doc don 1.0.4) ----------
  function SpxDangXuat(m) { var e = new Error(m); e.dangXuat = true; return e; }
  function spx(path, body) {
    return xhr(body ? 'POST' : 'GET', SPX + path, body ? JSON.stringify(body) : undefined, { 'Content-Type': 'application/json', 'Accept': 'application/json, text/plain, */*', 'Referer': SPX_URL }).then(function (r) {
      if (r.status === 401 || r.status === 403 || /authenticate\/login/.test(r.finalUrl || '')) throw SpxDangXuat('SPX bị văng tài khoản (mã ' + r.status + ')');
      var j = json(r);
      if (!j && /^\s*</.test(r.responseText || '') && /login|đăng nhập|authenticate/i.test(r.responseText || '')) throw SpxDangXuat('SPX trả trang đăng nhập (mã ' + r.status + ')'); // 1.1.3
      if (!j) throw new Error('SPX trả về không đọc được (mã ' + r.status + ')');
      return j;
    });
  }
  function trang(off) { return spx('/shipment/order/logistic/order/list_all_order', { issue_type_list: [], page_size: 50, offset: off, date_range_list: [{ type: 1, start: tuLuc(), end: Math.floor(Date.now() / 1000) + 3600 }], tracking_code_info_list: [], language: 'vi' }); }
  function gon(it) {
    var o = it.order_info || {}, sd = it.sender_info || {}, d = it.deliver_info || {}, f = it.fulfillment_info || {};
    var hold = f.delivery_on_hold_reason || f.on_hold_reason || '';
    Object.keys(f).forEach(function (k) { if (!hold && /hold_reason|fail_reason/i.test(k) && f[k] && f[k] !== '0') hold = f[k]; });
    return {
      tn: o.spx_tn, sn: o.order_sn, ctime: (o.ctime || 0) * 1000, mtime: (o.mtime || 0) * 1000,
      grp: o.tracking_code_group, grpName: o.tracking_code_group_name || '', sub: o.tracking_code_subgroup_name || '', code: o.tracking_code || '',
      fee: Number(o.actual_shipping_fee) || 0, feeUoc: Number(o.estimated_shipping_fee) || 0, cod: Number(f.cod_amount) || 0,
      hold: typeof hold === 'string' ? hold : String(hold || ''),
      sName: sd.sender_name || '', sPhone: sd.sender_phone || '', sAddr: [sd.sender_detail_address, sd.sender_district, sd.sender_state].filter(Boolean).join(', '),
      dName: d.deliver_name || '', dPhone: d.deliver_phone || '', dAddr: [d.deliver_detail_address, d.deliver_district, d.deliver_state].filter(Boolean).join(', ')
    };
  }
  function laShop(p) { return String(p || '').replace(/\D/g, '').slice(-9) === '903658237'; }
  function dangDiGiao(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel|return/.test(n)) return false; return laShop(o.sPhone) && (o.code === 'F600' || /out for delivery/.test(n)); }
  function coVanDe(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel/.test(n)) return false; return !!o.hold || /fail|return|rts|hold/.test(n); }
  function lyDo(o) {
    var mem = g('lydo', {}); var key = o.sn + '|' + o.mtime;
    if (mem[key]) { o.lyDo = mem[key].t; o.lyDoLuc = mem[key].at; if (mem[key].ship) o.ship = mem[key].ship; return Promise.resolve(); }
    function luu() { var ks = Object.keys(mem); if (ks.length > 300) ks.slice(0, ks.length - 300).forEach(function (k) { delete mem[k]; }); s('lydo', mem); }
    return spx('/shipment/order/logistic/order/get_order_info?order_sn=' + encodeURIComponent(o.sn) + '&language_code=vi').then(function (j) {
      var dd = (j || {}).data || {}; var rs = (dd.sls_tracking_info || {}).records || [];
      var dp = ''; (function tim(x) { if (!x || typeof x !== 'object' || dp) return; Object.keys(x).forEach(function (k) { if (dp) return; if (/driver_phone/i.test(k) && x[k]) dp = String(x[k]); else if (typeof x[k] === 'object') tim(x[k]); }); })(dd);
      rs = rs.slice().sort(function (a, b) { return (b.actual_time || 0) - (a.actual_time || 0); });
      var hit = rs.filter(function (x) { var t = [x.reason_desc, x.seller_description, x.description].join(' '); if (/thành công/i.test(t) && !/không thành công/i.test(t)) return false; return /không thành công|thất bại|hoàn|từ chối|hẹn lại|không liên lạc|sai địa chỉ|lấy hàng/i.test(t); })[0] || rs[0];
      var moi = rs[0] || {};
      if (dangDiGiao(o) && dp && (moi.tracking_code === 'F600' || /out for delivery/i.test(moi.milestone_name || ''))) o.ship = dp;
      if (!coVanDe(o)) { mem[key] = { t: '', at: 0, ship: o.ship || '' }; return luu(); }
      if (!hit) return;
      o.lyDo = String(hit.seller_description || hit.description || hit.reason_desc || '').trim(); o.lyDoLuc = (hit.actual_time || 0) * 1000;
      if (hit.reason_desc && o.lyDo.toLowerCase().indexOf(String(hit.reason_desc).toLowerCase()) < 0) o.lyDo += ' (' + hit.reason_desc + ')';
      mem[key] = { t: o.lyDo, at: o.lyDoLuc, ship: o.ship || '' }; luu();
    }).catch(function (e) { if (e.dangXuat) throw e; });
  }
  // 1.1.3: đọc hết các trang; trả { ds: danh sách đã bỏ trùng theo mã vận đơn, tong: tổng SPX báo, cham: chạm trần }
  function locTrung(all) {
    var m = {}, kq = [];
    all.forEach(function (o) { if (!o.tn) { kq.push(o); return; } var c = m[o.tn]; if (!c) { m[o.tn] = o; kq.push(o); } else if ((o.mtime || 0) > (c.mtime || 0)) { kq[kq.indexOf(c)] = o; m[o.tn] = o; } });
    return kq;
  }
  function docDs() {
    var all = [], tong = null, cham = false;
    function doc(off) {
      return trang(off).then(function (j) {
        if (j.retcode !== 0) { if (/login|auth|đăng nhập|token|session/i.test(j.message || '')) throw SpxDangXuat('SPX bị văng tài khoản (' + j.retcode + ')'); throw new Error('SPX trả lỗi ' + j.retcode + ' ' + (j.message || '')); }
        if (tong == null && j.data && j.data.total != null && !isNaN(Number(j.data.total))) tong = Number(j.data.total);
        var ds = (j.data && j.data.list) || []; ds.forEach(function (x) { all.push(gon(x)); });
        if (ds.length === 50) { if (off + 50 <= TRAN) return doc(off + 50); cham = true; }
      });
    }
    return doc(0).then(function () { return { ds: locTrung(all), tong: tong, cham: cham }; });
  }
  function layLyDo(all) {
    var vd = all.filter(function (o) { return coVanDe(o) || dangDiGiao(o); }), t1 = Date.now(), bo = 0;
    return vd.reduce(function (p, o) { return p.then(function () { if (Date.now() - t1 > LYDO_HAN) { bo++; return; } return lyDo(o); }); }, Promise.resolve()).then(function () {
      if (bo) nk('ly_do', 'loi', 'quá ' + (LYDO_HAN / 60e3) + ' phút, bỏ ' + bo + '/' + vd.length + ' đơn – gửi không kèm lý do, lần sau đọc tiếp', 'B', Date.now() - t1);
    });
  }
  // 1.1.3: gửi về Apps Script; lỗi → chờ 20 giây, hỏi Apps Script xem lần gửi vừa rồi đã vào chưa (không gửi trùng), chưa vào mới gửi lại 1 lần (B)
  // base = giờ gửi cuối (giờ máy chủ Apps Script) trước khi gửi → so giờ máy chủ với giờ máy chủ, không lệch đồng hồ máy
  function guiDon(all, base) {
    var t1 = Date.now();
    function nhan(r, pa) {
      if (!r || r.ok === false) { var e = new Error('Apps Script báo lỗi khi nhận đơn: ' + ((r && r.error) || 'không rõ')); e.as = true; e.traLoi = true; throw e; }
      nk('gui_as', 'ok', '', pa, Date.now() - t1, all.length + ' đơn'); return all.length;
    }
    return post({ orders: all }).then(function (r) { return nhan(r, 'A'); }).catch(function (e) {
      nk('gui_as', 'loi', e.message, 'A', Date.now() - t1);
      var kiem = e.traLoi ? Promise.resolve(null) : cho(20000).then(function () { return post({ hoi: 1 }); }); // Apps Script đã trả lỗi rõ → biết chắc chưa ghi, gửi lại luôn
      return kiem.then(function (h) {
        if (h && (Number(h.spxLast) || 0) > (base || 0)) { nk('gui_as', 'ok', 'lần gửi trước đã vào Apps Script – không gửi lại', 'B', Date.now() - t1); return all.length; }
        return post({ orders: all }).then(function (r) { return nhan(r, 'B'); });
      }).catch(function (e2) { e2.as = true; throw e2; });
    });
  }
  function docSpx(ep, last0) {
    var t0 = Date.now(), pa = 'A';
    return docDs().then(function (r) {
      if (r.tong && r.ds.length < r.tong && !r.cham) { // thiếu đơn (danh sách xô trang khi có đơn mới) → B: đọc lại 1 lần
        nk('doc_spx', 'loi', 'thiếu ' + (r.tong - r.ds.length) + '/' + r.tong + ' đơn – đọc lại', 'A', Date.now() - t0);
        pa = 'B';
        return docDs().then(function (r2) { return r2.ds.length >= r.ds.length ? r2 : r; });
      }
      return r;
    }).then(function (r) {
      var all = r.ds;
      if (!all.length) throw new Error('SPX trả về 0 đơn (bất thường)');
      var thieu = r.tong && all.length < r.tong ? r.tong - all.length : 0;
      nk('doc_spx', thieu || r.cham ? 'loi' : 'ok', thieu ? 'vẫn thiếu ' + thieu + '/' + r.tong + ' đơn, vẫn gửi phần đọc được' : r.cham ? 'chạm trần ' + (TRAN + 50) + ' đơn – có thể thiếu đơn' : '', pa, Date.now() - t0, all.length + ' đơn');
      return layLyDo(all).then(function () { return all; });
    }).then(function (all) {
      // 1.1.3: trong lúc đọc mà tab SPX (script SPX doc don) đã gửi → không gửi trùng (Apps Script đếm 3 lần liên tiếp mới đổi trạng thái)
      return post({ hoi: 1 }).then(function (h) {
        var last = Number(h && h.spxLast) || 0;
        if (!ep && last0 != null && last > last0) { nk('gui_as', 'bo_qua', '', 'A', 0, 'tab SPX đã gửi lúc ' + hhmm(last) + ' trong lúc đọc'); return -1; }
        return guiDon(all, last);
      }, function () { return guiDon(all, last0 || 0); });
    }).then(function (n) {
      if (n >= 0) { nhat('Đã tự đọc SPX: ' + n + ' đơn, gửi về Apps Script (' + Math.round((Date.now() - t0) / 1000) + 's)'); s('docOk', Date.now()); }
      return n;
    });
  }

  // ---------- Chỉ 1 tab làm việc; hỏi Apps Script lỗi 2 lần liên tiếp thì nhường tab kia ----------
  function laChinh() {
    var l = g('chinh', null), nh = g('nhuong', null);
    if (nh && nh.id === TAB && Date.now() - nh.at < 15 * 60e3) return false;
    if (!l || l.id === TAB || Date.now() - l.at > 3 * 60e3) { s('chinh', { id: TAB, at: Date.now() }); return true; }
    return false;
  }
  var loiHoi = 0;
  function nhuong(lyDo) { s('nhuong', { id: TAB, at: Date.now() }); s('chinh', null); nhat('Nhường việc canh cho tab khác (' + lyDo + ')'); nk('nhuong_tab', 'loi', lyDo, 'B'); }

  var tabMo = null, tabMoLuc = 0;
  function moTabSpx(lyDo) {
    try { if (tabMo && !tabMo.closed) tabMo.close(); } catch (e) { }
    try { tabMo = GM_openInTab(SPX_URL, { active: false, insert: true, setParent: true }); } catch (e) { nhat('Không mở được tab SPX: ' + e.message); nk('mo_tab_spx', 'loi', e.message, 'B'); return false; }
    tabMoLuc = Date.now();
    var st = g('st', {}); st.moLuc = Date.now(); st.lan = (st.lan || 0) + 1; st.lyDo = lyDo; s('st', st);
    nhat('Đã tự mở tab SPX mới (lần ' + st.lan + ') – ' + lyDo); nk('mo_tab_spx', 'ok', lyDo, 'B', 0, 'lần ' + st.lan);
    return true;
  }
  // 1.1.4 (26/12, anh Cao: tab tốn RAM; đo 11:44 tab SPX 447 MB): tab SPX do CHÍNH script này mở (tabMo) thì tự đóng
  // khi dữ liệu SPX đã chảy lại (tự đọc được hoặc tab SPX vừa gửi) và tab đã mở đủ 3 phút (cho kịp tự đăng nhập).
  // Không đụng tab SPX anh tự mở (script không có quyền đóng tab mình không mở). Đóng lỗi thì thôi, chỉ ghi nhật ký.
  function dongTabTuMo(lyDo) {
    try {
      if (!tabMo || tabMo.closed) return;
      if (Date.now() - tabMoLuc < 3 * 60e3) return;
      tabMo.close(); tabMo = null;
      nhat('Đã tự đóng tab SPX do script mở (' + lyDo + ')'); nk('dong_tab_spx', 'ok', lyDo, 'A');
    } catch (e) { nk('dong_tab_spx', 'loi', e.message, 'A'); }
  }
  var dangLam = false, dangLamLuc = 0, luot = 0;
  function kiemTra(ep) {
    if (dangLam) { // 1.1.3: lần trước treo quá 20 phút (mạng treo không báo lỗi) → bỏ lần đó, chạy lại, không để tab thôi canh
      if (Date.now() - dangLamLuc < 20 * 60e3) return Promise.resolve();
      nk('treo', 'loi', 'lần kiểm trước treo quá 20 phút – bỏ, chạy lại', 'B'); dangLam = false;
    }
    if (!laChinh() && !ep) return Promise.resolve(); // 1.1.2: docNgay() chạy được cả ở tab phụ
    var my = ++luot; dangLam = true; dangLamLuc = Date.now();
    return post({ hoi: 1 }).then(function (r) {
      if (!r || !r.ok) throw new Error('Apps Script trả lỗi');
      loiHoi = 0;
      var last = Number(r.spxLast) || 0, now = Date.now(), h = gioVN(), sang = h >= 7 && h < 12;
      var han = (sang ? 15 : 30) * 60e3;
      var nhip = (sang ? 5 + Math.random() * 3 : 15 + Math.random() * 5) * 60e3; // giống nhịp đọc của tab SPX
      var st = g('st', {});
      if (!ep && last && now - last < nhip) { // vừa có dữ liệu (tab SPX hoặc lần trước) → chưa cần đọc
        if (st.tu && now - last < 2 * 60e3 + nhip) { ketThucSuCo(st, last); }
        dongTabTuMo('dữ liệu SPX đã mới');
        return;
      }
      var docOk0 = g('docOk', 0);
      return docSpx(ep, last).then(function () { ketThucSuCo(g('st', {}), Date.now()); dongTabTuMo('đã tự đọc SPX được'); }, function (e) {
        nhat('Tự đọc SPX lỗi: ' + e.message);
        if (e.as) { nk('gui_as', 'loi', e.message + ' – giữ nguyên, lần sau đọc gửi lại', 'C'); return; } // 1.1.3: lỗi phía Apps Script → mở tab SPX không giúp được
        nk('doc_spx', 'loi', e.message, 'A');
        st = g('st', {});
        if (!st.tu) st.tu = last || now;
        st.loi = e.message; s('st', st);
        var phut = Math.round((now - (last || st.tu)) / 60e3);
        var khacGui = last && last - docOk0 > 2 * 60e3; // 1.1.3: dữ liệu mới nhất do tab SPX gửi (không phải tab này) → tab SPX vẫn sống
        if (last && now - last <= han && (!e.dangXuat || khacGui)) return; // lỗi lẻ, dữ liệu chưa cũ → lần sau đọc lại
        if (st.moLuc && now - st.moLuc < 10 * 60e3) return; // vừa mở tab SPX, chờ tự đăng nhập (10 phút)
        if (st.lan >= 2 && !st.daBao) { st.daBao = 1; s('st', st); bao('❗ Bộ canh đọc SPX không được ' + phut + ' phút (' + e.message + '), đã tự mở lại tab SPX ' + st.lan + ' lần vẫn chưa được – cần kiểm tra tay trên Chrome máy CAO PC'); }
        if (st.lan >= 2 && st.moLuc && now - st.moLuc < 30 * 60e3) return;
        moTabSpx(e.message);
      });
    }).catch(function (e) {
      loiHoi++; nhat('Không hỏi được Apps Script: ' + e.message + ' (lần ' + loiHoi + ')'); nk('hoi_as', 'loi', e.message, 'A', 0, 'lần ' + loiHoi);
      if (loiHoi >= 2) { loiHoi = 0; nhuong('hỏi Apps Script lỗi 2 lần liên tiếp'); }
    }).then(function () { if (my === luot) dangLam = false; });
  }
  function ketThucSuCo(st, luc) {
    if (!st || !st.tu) return;
    nk('het_su_co', 'ok', '', 'A', Date.now() - st.tu, 'từ ' + hhmm(st.tu));
    if (Date.now() - st.tu > 10 * 60e3) bao('🔄 SPX có sự cố từ ' + hhmm(st.tu) + (st.loi ? ' (' + st.loi + ')' : '') + (st.lan ? ' → bộ canh đã tự mở lại tab SPX ' + (st.lan > 1 ? st.lan + ' lần' : 'lúc ' + hhmm(st.moLuc)) : '') + ', dữ liệu SPX đã gửi lại lúc ' + hhmm(luc));
    s('st', {});
  }
  s('chinh', { id: TAB, at: Date.now() }); // 1.1.1: tab mở sau cùng nhận việc canh (tab chạy bản cũ tự thôi giữ việc)
  setInterval(function () { var l = g('chinh', null); if (l && l.id === TAB) s('chinh', { id: TAB, at: Date.now() }); }, 60e3);
  (function hen() { setTimeout(function () { kiemTra(); hen(); }, (3 + Math.random() * 2) * 60e3); })(); // 3–5 phút/lần, giờ ngẫu nhiên
  setTimeout(kiemTra, 20000 + Math.random() * 20000);
  try { W.tdgNhatKy_spxCanh = function () { var a = nkDoc(); try { console.table(a.map(function (x) { return Object.assign({ gio: ngayGio(x.t) }, x); })); } catch (e) { } return nkTomTat(); }; } catch (e) { }
  W.TDG_SPX_CANH = { ver: VER, kiemTra: kiemTra, nk: nkDoc, nkTomTat: nkTomTat, docNgay: function () { return kiemTra(true); }, nhatKy: function () { return g('nhatky', []); }, trangThai: function () { return g('st', {}); }, docThu: function () { return trang(0).then(function (j) { return { retcode: j.retcode, so: ((j.data || {}).list || []).length, tong: (j.data || {}).total }; }); } };
})();
