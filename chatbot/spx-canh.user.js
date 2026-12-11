// ==UserScript==
// @name         SPX canh
// @namespace    tdg
// @version      1.0
// @description  Canh script "SPX doc don": chạy trên tab Pancake / Duoke (luôn mở). SPX ngừng gửi dữ liệu quá lâu (7h–12h: 15 phút, giờ khác: 30 phút) hoặc không có tab SPX → tự mở tab SPX mới, báo nhóm Cao hệ thống.
// @match        https://pancake.vn/*
// @match        https://ai.duoke.com/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js
// ==/UserScript==
(function () {
  'use strict';
  var VER = '1.0';
  var SPX_URL = 'https://spx.vn/spx-admin/order/trackings';
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  var TAB = location.host + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  function g(k, d) { try { var v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function nhat(t) { var a = g('nhatky', []); a.unshift(new Date().toLocaleString('vi-VN') + ' · ' + t); s('nhatky', a.slice(0, 40)); try { console.log('[SPX canh] ' + t); } catch (e) { } }
  // Link Apps Script: lấy từ cấu hình bot TDG-pancake trên tab Pancake (lưu lại để tab Duoke dùng chung)
  function hook() {
    try { var c = JSON.parse(W.localStorage.getItem('tdgp_cfg_v1') || '{}'); if (c.hook && c.hook !== g('hook', '')) s('hook', c.hook); } catch (e) { }
    return g('hook', '');
  }
  function post(obj) {
    var h = hook(); if (!h) return Promise.reject(new Error('chưa có link Apps Script (mở tab Pancake có bot TDG-pancake 1 lần)'));
    obj.action = 'spx'; obj.ver = 'canh ' + VER;
    return fetch(h, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj) }).then(function (r) { return r.json(); });
  }
  function bao(t) { nhat(t); return post({ bao: t }).catch(function () { }); }
  // Chỉ 1 tab làm việc canh (tab Pancake hoặc Duoke, tab nào nhận trước); tab kia đứng chờ, tab chính tắt thì tab kia nhận thay sau 3 phút
  function laChinh() { var l = g('chinh', null); if (!l || l.id === TAB || Date.now() - l.at > 3 * 60e3) { s('chinh', { id: TAB, at: Date.now() }); return true; } return false; }
  var tabMo = null; // tab SPX do bộ canh này mở
  function moTabSpx(lyDo) {
    try { if (tabMo && !tabMo.closed) tabMo.close(); } catch (e) { }
    try { tabMo = GM_openInTab(SPX_URL, { active: false, insert: true, setParent: true }); } catch (e) { nhat('Không mở được tab SPX: ' + e.message); return false; }
    var st = g('st', {}); st.moLuc = Date.now(); st.lan = (st.lan || 0) + 1; st.lyDo = lyDo; s('st', st);
    nhat('Đã tự mở tab SPX mới (lần ' + st.lan + ') – ' + lyDo);
    return true;
  }
  function kiemTra() {
    if (!laChinh()) return;
    post({ hoi: 1 }).then(function (r) {
      if (!r || !r.ok) throw new Error('Apps Script trả lỗi');
      var last = Number(r.spxLast) || 0, now = Date.now(), h = new Date().getHours();
      var han = (h >= 7 && h < 12 ? 15 : 30) * 60e3;
      var st = g('st', {});
      if (last && now - last <= han) { // SPX đang gửi bình thường
        if (st.lan) { bao('🔄 Script SPX ngừng gửi dữ liệu từ ' + hhmm(st.tu) + ' → bộ canh đã tự mở lại tab SPX lúc ' + hhmm(st.moLuc) + (st.lan > 1 ? ' (' + st.lan + ' lần)' : '') + ', SPX đã gửi lại lúc ' + hhmm(last)); }
        s('st', {}); return;
      }
      if (!st.tu) st.tu = last || now;
      var phut = Math.round((now - (last || st.tu)) / 60e3);
      if (st.moLuc && now - st.moLuc < 10 * 60e3) { s('st', st); return; } // vừa mở tab, chờ script SPX chạy (10 phút)
      if (st.lan >= 2 && !st.daBao) { st.daBao = 1; s('st', st); bao('❗ Script SPX ngừng gửi dữ liệu ' + phut + ' phút, bộ canh đã tự mở lại tab SPX ' + st.lan + ' lần vẫn chưa gửi lại được' + (r.loi ? ' (lỗi SPX: ' + r.loi + ')' : '') + ' – cần kiểm tra tay trên Chrome máy CAO PC'); }
      if (st.lan >= 2 && st.moLuc && now - st.moLuc < 30 * 60e3) return; // sau 2 lần thì 30 phút mới thử lại 1 lần
      s('st', st);
      moTabSpx('SPX ngừng gửi ' + phut + ' phút' + (r.loi ? ' (' + r.loi + ')' : ''));
    }).catch(function (e) { nhat('Không hỏi được Apps Script: ' + e.message); });
  }
  setInterval(function () { var l = g('chinh', null); if (l && l.id === TAB) s('chinh', { id: TAB, at: Date.now() }); }, 60e3);
  (function hen() { setTimeout(function () { kiemTra(); hen(); }, (3 + Math.random() * 2) * 60e3); })(); // 3–5 phút/lần, giờ ngẫu nhiên
  setTimeout(kiemTra, 20000 + Math.random() * 20000);
  W.TDG_SPX_CANH = { ver: VER, kiemTra: kiemTra, nhatKy: function () { return g('nhatky', []); }, trangThai: function () { return g('st', {}); } };
})();
