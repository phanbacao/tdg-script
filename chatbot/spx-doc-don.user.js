// ==UserScript==
// @name         SPX doc don
// @namespace    tdg
// @version      1.0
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
  var VER = '1.0';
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
    var hold = f.delivery_on_hold_reason || f.on_hold_reason || '';
    return {
      tn: o.spx_tn, sn: o.order_sn, ctime: (o.ctime || 0) * 1000, mtime: (o.mtime || 0) * 1000,
      grp: o.tracking_code_group, grpName: o.tracking_code_group_name || '', sub: o.tracking_code_subgroup_name || '', code: o.tracking_code || '',
      fee: Number(o.actual_shipping_fee) || 0, feeUoc: Number(o.estimated_shipping_fee) || 0, cod: Number(f.cod_amount) || 0,
      hold: typeof hold === 'string' ? hold : String(hold || ''),
      sName: s.sender_name || '', sPhone: s.sender_phone || '', sAddr: [s.sender_detail_address, s.sender_district, s.sender_state].filter(Boolean).join(', '),
      dName: d.deliver_name || '', dPhone: d.deliver_phone || '', dAddr: [d.deliver_detail_address, d.deliver_district, d.deliver_state].filter(Boolean).join(', ')
    };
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
    doc(0).then(function () { return gui({ orders: all }); }).then(function (r) {
      loiLienTiep = 0; setBadge(all.length + ' đơn · gửi ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + (r && r.ok === false ? ' · Apps Script lỗi' : ''), r && r.ok === false);
    }).catch(function (e) {
      loiLienTiep++; setBadge('lỗi: ' + e.message, true);
      gui({ loi: String(e.message || e) }).catch(function () { });
      if (loiLienTiep >= 2) setTimeout(function () { location.reload(); }, 5000); // tự tải lại trang khi lỗi 2 lần liên tiếp
    }).then(function () { dangChay = false; });
  }
  setTimeout(chay, 8000);
  (function hen() { setTimeout(function () { chay(); hen(); }, rnd(15, 20)); })();
})();
