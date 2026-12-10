// ==UserScript==
// @name         SPX doc don
// @namespace    tdg
// @version      1.0.2
// @description  Đọc danh sách đơn trên trang quản lý SPX (spx.vn/spx-admin) 15–20 phút/lần, gửi về Apps Script của bot TDG-pancake để ghi mã vận đơn, phí ship, trạng thái.
// @match        https://spx.vn/spx-admin/*
// @run-at       document-idle
// @noframes
// @grant        none
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js
// ==/UserScript==
(function () {
  'use strict';
  var VER = '1.0.2';
  var TU = 1796058000; // 01/12/2026 00:00 giờ VN (giây)
  var KEY = 'tdg_spx_hook';
  function hook() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function rnd(a, b) { return (a + Math.random() * (b - a)) * 60e3; }
  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#fff;border:1px solid #ddd;border-radius:6px;padding:3px 8px;font:11px/1.4 sans-serif;color:#444;box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer';
  badge.title = 'SPX doc don ' + VER + ' – bấm để đặt link Apps Script, bấm đúp để đọc ngay';
  function setBadge(t, bad) { badge.textContent = '🚚 ' + t; badge.style.color = bad ? '#c62828' : '#444'; }
  badge.onclick = function () { var v = prompt('Dán link Apps Script của bot TDG-pancake (giống link trong ⚙ của bot):', hook()); if (v != null) { try { localStorage.setItem(KEY, v.trim()); } catch (e) { } chay(); } };
  badge.ondblclick = function (e) { e.preventDefault(); chay(); };
  (document.body || document.documentElement).appendChild(badge);

  function gui(obj) {
    var h = hook(); if (!h) { setBadge('chưa có link Apps Script – bấm vào đây', true); return Promise.resolve(); }
    obj.action = 'spx'; obj.ver = VER;
    return fetch(h, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj) }).then(function (r) { return r.json(); });
  }
  function trang(offset) {
    return fetch('/shipment/order/logistic/order/list_all_order', {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ issue_type_list: [], page_size: 50, offset: offset, date_range_list: [{ type: 1, start: TU, end: Math.floor(Date.now() / 1000) + 3600 }], tracking_code_info_list: [], language: 'vi' })
    }).then(function (r) { if (r.status === 401 || r.status === 403) throw new Error('bị đăng xuất khỏi SPX'); return r.json(); });
  }
  function gon(it) {
    var o = it.order_info || {}, s = it.sender_info || {}, d = it.deliver_info || {}, f = it.fulfillment_info || {};
    var hold = f.delivery_on_hold_reason || f.on_hold_reason || ''; // 1.0.1: lấy thêm mọi lý do lấy hàng/giao hàng thất bại
    Object.keys(f).forEach(function (k) { if (!hold && /hold_reason|fail_reason/i.test(k) && f[k] && f[k] !== '0') hold = f[k]; });
    return {
      tn: o.spx_tn, sn: o.order_sn, ctime: (o.ctime || 0) * 1000, mtime: (o.mtime || 0) * 1000,
      grp: o.tracking_code_group, grpName: o.tracking_code_group_name || '', sub: o.tracking_code_subgroup_name || '', code: o.tracking_code || '',
      fee: Number(o.actual_shipping_fee) || 0, feeUoc: Number(o.estimated_shipping_fee) || 0, cod: Number(f.cod_amount) || 0,
      hold: typeof hold === 'string' ? hold : String(hold || ''),
      sName: s.sender_name || '', sPhone: s.sender_phone || '', sAddr: [s.sender_detail_address, s.sender_district, s.sender_state].filter(Boolean).join(', '),
      dName: d.deliver_name || '', dPhone: d.deliver_phone || '', dAddr: [d.deliver_detail_address, d.deliver_district, d.deliver_state].filter(Boolean).join(', ')
    };
  }
  // 1.0.1: đơn đang có vấn đề (giao/lấy hàng không thành công, đang hoàn) → đọc trang chi tiết lấy đúng câu chữ SPX ghi
  var LD_KEY = 'tdg_spx_lydo2';
  function ldMem() { try { return JSON.parse(localStorage.getItem(LD_KEY) || '{}'); } catch (e) { return {}; } }
  // 1.0.2: đơn gửi đi đang "chuẩn bị giao tới người mua" (F600) → đọc số tài xế để bot nhắn khách
  function laShop(p) { return String(p || '').replace(/\D/g, '').slice(-9) === '903658237'; }
  function dangDiGiao(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel|return/.test(n)) return false; return laShop(o.sPhone) && (o.code === 'F600' || /out for delivery/.test(n)); }
  function coVanDe(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel/.test(n)) return false; return !!o.hold || /fail|return|rts|hold/.test(n); }
  function lyDo(o) {
    var mem = ldMem(); var key = o.sn + '|' + o.mtime;
    if (mem[key]) { o.lyDo = mem[key].t; o.lyDoLuc = mem[key].at; if (mem[key].ship) o.ship = mem[key].ship; return Promise.resolve(); }
    return fetch('/shipment/order/logistic/order/get_order_info?order_sn=' + encodeURIComponent(o.sn) + '&language_code=vi', { credentials: 'include' }).then(function (r) { return r.json(); }).then(function (j) {
      var dd = (j || {}).data || {}; var rs = (dd.sls_tracking_info || {}).records || [];
      var dp = ''; (function tim(x) { if (!x || typeof x !== 'object' || dp) return; Object.keys(x).forEach(function (k) { if (dp) return; if (/driver_phone/i.test(k) && x[k]) dp = String(x[k]); else if (typeof x[k] === 'object') tim(x[k]); }); })(dd);
      rs = rs.slice().sort(function (a, b) { return (b.actual_time || 0) - (a.actual_time || 0); });
      var hit = rs.filter(function (x) { var t = [x.reason_desc, x.seller_description, x.description].join(' '); if (/thành công/i.test(t) && !/không thành công/i.test(t)) return false; return /không thành công|thất bại|hoàn|từ chối|hẹn lại|không liên lạc|sai địa chỉ|lấy hàng/i.test(t); })[0] || rs[0];
      var moi = rs.slice().sort(function (a, b) { return (b.actual_time || 0) - (a.actual_time || 0); })[0] || {};
      if (dangDiGiao(o) && dp && (moi.tracking_code === 'F600' || /out for delivery/i.test(moi.milestone_name || ''))) o.ship = dp;
      if (!coVanDe(o)) { mem[key] = { t: '', at: 0, ship: o.ship || '' }; var ks0 = Object.keys(mem); if (ks0.length > 300) ks0.slice(0, ks0.length - 300).forEach(function (k) { delete mem[k]; }); try { localStorage.setItem(LD_KEY, JSON.stringify(mem)); } catch (e) { } return; }
      if (!hit) return;
      o.lyDo = String(hit.seller_description || hit.description || hit.reason_desc || '').trim(); o.lyDoLuc = (hit.actual_time || 0) * 1000;
      if (hit.reason_desc && o.lyDo.toLowerCase().indexOf(String(hit.reason_desc).toLowerCase()) < 0) o.lyDo += ' (' + hit.reason_desc + ')';
      mem[key] = { t: o.lyDo, at: o.lyDoLuc, ship: o.ship || '' }; var ks = Object.keys(mem); if (ks.length > 300) ks.slice(0, ks.length - 300).forEach(function (k) { delete mem[k]; });
      try { localStorage.setItem(LD_KEY, JSON.stringify(mem)); } catch (e) { }
    }).catch(function () { });
  }
  var dangChay = false, loiLienTiep = 0;
  function chay() {
    if (dangChay) return; dangChay = true; setBadge('đang đọc đơn…');
    var all = [];
    var doc = function (off) {
      return trang(off).then(function (j) {
        if (!j || j.retcode !== 0) throw new Error('SPX trả lỗi ' + (j && (j.retcode + ' ' + (j.message || ''))));
        var ds = (j.data && j.data.list) || []; ds.forEach(function (x) { all.push(gon(x)); });
        if (ds.length === 50 && off < 1000) return doc(off + 50);
      });
    };
    doc(0).then(function () { var vd = all.filter(function (o) { return coVanDe(o) || dangDiGiao(o); }); return vd.reduce(function (p, o) { return p.then(function () { return lyDo(o); }); }, Promise.resolve()); }).then(function () { return gui({ orders: all }); }).then(function (r) {
      loiLienTiep = 0; setBadge(all.length + ' đơn · gửi ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + (r && r.ok === false ? ' · Apps Script lỗi' : ''), r && r.ok === false);
    }).catch(function (e) {
      loiLienTiep++; setBadge('lỗi: ' + e.message, true);
      gui({ loi: String(e.message || e) }).catch(function () { });
      if (loiLienTiep >= 2) setTimeout(function () { location.reload(); }, 5000); // tự tải lại trang khi lỗi 2 lần liên tiếp
    }).then(function () { dangChay = false; });
  }
  setTimeout(chay, 8000);
  (function hen() { var h = new Date().getHours(); setTimeout(function () { chay(); hen(); }, h >= 7 && h < 12 ? rnd(5, 8) : rnd(15, 20)); })(); // 1.0.2: buổi sáng shipper đi giao → đọc dày hơn
})();
