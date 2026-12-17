// ==UserScript==
// @name         SPX canh
// @namespace    tdg
// @version      1.1.2
// @description  Chạy trên tab Pancake / Duoke (luôn mở). 1.1: tự đọc danh sách đơn SPX bằng tài khoản đang đăng nhập trên Chrome rồi gửi về Apps Script (không cần tab SPX thức). Đọc SPX bị lỗi / bị văng tài khoản → tự mở tab SPX để tự đăng nhập lại, báo nhóm Cao hệ thống.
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
  var VER = '1.1.2';
  var SPX = 'https://spx.vn';
  var SPX_URL = SPX + '/spx-admin/order/trackings';
  var TU = 1796058000; // 01/12/2026 00:00 giờ VN (giây)
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  var TAB = location.host + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  function g(k, d) { try { var v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function nhat(t) { var a = g('nhatky', []); a.unshift(new Date().toLocaleString('vi-VN') + ' · ' + location.host.replace(/^(www|ai)\./, '') + ' · ' + t); s('nhatky', a.slice(0, 60)); try { console.log('[SPX canh] ' + t); } catch (e) { } }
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
  function bao(t) { nhat(t); return post({ bao: t }).catch(function () { }); }

  // ---------- Đọc SPX (giống script SPX doc don 1.0.4) ----------
  function SpxDangXuat(m) { var e = new Error(m); e.dangXuat = true; return e; }
  function spx(path, body) {
    return xhr(body ? 'POST' : 'GET', SPX + path, body ? JSON.stringify(body) : undefined, { 'Content-Type': 'application/json', 'Accept': 'application/json, text/plain, */*', 'Referer': SPX_URL }).then(function (r) {
      if (r.status === 401 || r.status === 403 || /authenticate\/login/.test(r.finalUrl || '')) throw SpxDangXuat('SPX bị văng tài khoản (mã ' + r.status + ')');
      var j = json(r); if (!j) throw new Error('SPX trả về không đọc được (mã ' + r.status + ')');
      return j;
    });
  }
  function trang(off) { return spx('/shipment/order/logistic/order/list_all_order', { issue_type_list: [], page_size: 50, offset: off, date_range_list: [{ type: 1, start: TU, end: Math.floor(Date.now() / 1000) + 3600 }], tracking_code_info_list: [], language: 'vi' }); }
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
  function docSpx() {
    var all = [], t0 = Date.now();
    function doc(off) {
      return trang(off).then(function (j) {
        if (j.retcode !== 0) { if (/login|auth|đăng nhập|token|session/i.test(j.message || '')) throw SpxDangXuat('SPX bị văng tài khoản (' + j.retcode + ')'); throw new Error('SPX trả lỗi ' + j.retcode + ' ' + (j.message || '')); }
        var ds = (j.data && j.data.list) || []; ds.forEach(function (x) { all.push(gon(x)); });
        if (ds.length === 50 && off < 1000) return doc(off + 50);
      });
    }
    return doc(0).then(function () {
      var vd = all.filter(function (o) { return coVanDe(o) || dangDiGiao(o); });
      return vd.reduce(function (p, o) { return p.then(function () { return lyDo(o); }); }, Promise.resolve());
    }).then(function () {
      if (!all.length) throw new Error('SPX trả về 0 đơn (bất thường)');
      return post({ orders: all });
    }).then(function (r) {
      if (r && r.ok === false) throw new Error('Apps Script báo lỗi khi nhận đơn: ' + (r.error || ''));
      nhat('Đã tự đọc SPX: ' + all.length + ' đơn, gửi về Apps Script (' + Math.round((Date.now() - t0) / 1000) + 's)');
      s('docOk', Date.now()); return all.length;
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
  function nhuong(lyDo) { s('nhuong', { id: TAB, at: Date.now() }); s('chinh', null); nhat('Nhường việc canh cho tab khác (' + lyDo + ')'); }

  var tabMo = null;
  function moTabSpx(lyDo) {
    try { if (tabMo && !tabMo.closed) tabMo.close(); } catch (e) { }
    try { tabMo = GM_openInTab(SPX_URL, { active: false, insert: true, setParent: true }); } catch (e) { nhat('Không mở được tab SPX: ' + e.message); return false; }
    var st = g('st', {}); st.moLuc = Date.now(); st.lan = (st.lan || 0) + 1; st.lyDo = lyDo; s('st', st);
    nhat('Đã tự mở tab SPX mới (lần ' + st.lan + ') – ' + lyDo);
    return true;
  }
  var dangLam = false;
  function kiemTra(ep) {
    if (dangLam || (!laChinh() && !ep)) return Promise.resolve(); // 1.1.2: docNgay() chạy được cả ở tab phụ
    dangLam = true;
    return post({ hoi: 1 }).then(function (r) {
      if (!r || !r.ok) throw new Error('Apps Script trả lỗi');
      loiHoi = 0;
      var last = Number(r.spxLast) || 0, now = Date.now(), h = new Date().getHours(), sang = h >= 7 && h < 12;
      var han = (sang ? 15 : 30) * 60e3;
      var nhip = (sang ? 5 + Math.random() * 3 : 15 + Math.random() * 5) * 60e3; // giống nhịp đọc của tab SPX
      var st = g('st', {});
      if (!ep && last && now - last < nhip) { // vừa có dữ liệu (tab SPX hoặc lần trước) → chưa cần đọc
        if (st.tu && now - last < 2 * 60e3 + nhip) { ketThucSuCo(st, last); }
        return;
      }
      return docSpx().then(function () { ketThucSuCo(g('st', {}), Date.now()); }, function (e) {
        nhat('Tự đọc SPX lỗi: ' + e.message);
        st = g('st', {});
        if (!st.tu) st.tu = last || now;
        st.loi = e.message; s('st', st);
        var phut = Math.round((now - (last || st.tu)) / 60e3);
        if (!e.dangXuat && last && now - last <= han) return; // lỗi lẻ, dữ liệu chưa cũ → lần sau đọc lại
        if (st.moLuc && now - st.moLuc < 10 * 60e3) return; // vừa mở tab SPX, chờ tự đăng nhập (10 phút)
        if (st.lan >= 2 && !st.daBao) { st.daBao = 1; s('st', st); bao('❗ Bộ canh đọc SPX không được ' + phut + ' phút (' + e.message + '), đã tự mở lại tab SPX ' + st.lan + ' lần vẫn chưa được – cần kiểm tra tay trên Chrome máy CAO PC'); }
        if (st.lan >= 2 && st.moLuc && now - st.moLuc < 30 * 60e3) return;
        moTabSpx(e.message);
      });
    }).catch(function (e) {
      loiHoi++; nhat('Không hỏi được Apps Script: ' + e.message + ' (lần ' + loiHoi + ')');
      if (loiHoi >= 2) { loiHoi = 0; nhuong('hỏi Apps Script lỗi 2 lần liên tiếp'); }
    }).then(function () { dangLam = false; });
  }
  function ketThucSuCo(st, luc) {
    if (!st || !st.tu) return;
    if (Date.now() - st.tu > 10 * 60e3) bao('🔄 SPX có sự cố từ ' + hhmm(st.tu) + (st.loi ? ' (' + st.loi + ')' : '') + (st.lan ? ' → bộ canh đã tự mở lại tab SPX ' + (st.lan > 1 ? st.lan + ' lần' : 'lúc ' + hhmm(st.moLuc)) : '') + ', dữ liệu SPX đã gửi lại lúc ' + hhmm(luc));
    s('st', {});
  }
  s('chinh', { id: TAB, at: Date.now() }); // 1.1.1: tab mở sau cùng nhận việc canh (tab chạy bản cũ tự thôi giữ việc)
  setInterval(function () { var l = g('chinh', null); if (l && l.id === TAB) s('chinh', { id: TAB, at: Date.now() }); }, 60e3);
  (function hen() { setTimeout(function () { kiemTra(); hen(); }, (3 + Math.random() * 2) * 60e3); })(); // 3–5 phút/lần, giờ ngẫu nhiên
  setTimeout(kiemTra, 20000 + Math.random() * 20000);
  W.TDG_SPX_CANH = { ver: VER, kiemTra: kiemTra, docNgay: function () { return kiemTra(true); }, nhatKy: function () { return g('nhatky', []); }, trangThai: function () { return g('st', {}); }, docThu: function () { return trang(0).then(function (j) { return { retcode: j.retcode, so: ((j.data || {}).list || []).length, tong: (j.data || {}).total }; }); } };
})();
