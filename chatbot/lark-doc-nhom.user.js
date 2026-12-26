// ==UserScript==
// @name         TDG Lark doc nhom
// @namespace    tdg
// @version      1.1.2
// @description  1.1: tab tin nhắn Lark chỉ mở theo giờ (3:00, 7:00, 13:15, 19:00), đọc xong tự đóng. Đọc nhóm Lark "Tạo đơn TDG" (kèm mã SPX trong chuỗi trả lời) và "Tiền vào" ngay trên trang Lark đã đăng nhập, gửi về Apps Script của bot TDG-pancake – không tốn lượt API Lark. Chạy trên Chrome Quatang máy CAOPC.
// @match        https://*.larksuite.com/next/messenger*
// @match        https://*.larksuite.com/*
// @match        https://docs.google.com/*
// @match        https://script.google.com/*
// @match        https://pancake.vn/*
// @match        https://ai.duoke.com/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        window.close
// @grant        GM_addElement
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/lark-doc-nhom.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/lark-doc-nhom.user.js
// ==/UserScript==
(function () { // 1.1.1 (B): tab do script mở ở NỀN → giả lập "đang hiện" trước khi Lark chạy để Lark vẽ danh sách nhóm
  try {
    if (!/^\/next\/messenger/.test(location.pathname) || !document.hidden) return;
    var mo = GM_getValue('moTheo'); if (!mo || mo.nhan || mo.xong || mo.kieu !== 'nen' || Date.now() - mo.at > 3 * 60e3) return;
    GM_addElement('script', { textContent: "(function(){try{Object.defineProperty(Document.prototype,'hidden',{get:function(){return false},configurable:true});Object.defineProperty(Document.prototype,'visibilityState',{get:function(){return 'visible'},configurable:true});Document.prototype.hasFocus=function(){return true};window.requestAnimationFrame=function(cb){return setTimeout(function(){cb(performance.now())},16)};window.cancelAnimationFrame=function(i){clearTimeout(i)};}catch(e){}})();" });
  } catch (e) { }
})();
function tdgLarkMain() {
  'use strict';
  var VER = '1.1.2';
  // 1.1.2 (26/12): sửa lỗi nặng – đường dự phòng ô tìm kiếm từng lùi về cả trang khi khung tìm kiếm đóng, gõ "Tạo đơn TDG" đè vào ô nhập tin nhắn. Giờ chỉ bấm/gõ trong khung còn mở, kiểm con trỏ ngay trước khi gõ; tab nền không dùng ô tìm kiếm.
  // 1.1.1 (26/12, tab mở nền 15:38 không thấy nhóm; anh Cao chọn thử cả A và B): B = mở nền có giả lập "đang hiện"; nền vẫn không thấy nhóm trong 45 giây
  // thì A = mở lại tab HIỆN LÊN (~30 giây) khi máy rảnh tay 2 phút (chờ tối đa 30 phút), ưu tiên mở từ trang anh đang xem để đóng xong trả về trang đó.
  // Nền hỏng 2 mốc liền thì mở hiện luôn (mỗi ngày vẫn thử nền 1 lần). Mỗi lần đọc gửi kèm ketQua để Apps Script 1.6.2 ghi dòng 'lark-doc' vào PANCAKE – NHẬT KÝ.
  // 1.1 (26/12, anh Cao: không giữ tab tin nhắn Lark mở suốt): tới giờ (GIO_DOC) một trang thường mở sẵn (Pancake > Duoke > Lark khác > Google) mở tab tin nhắn ở nền,
  // tab đó đọc nhóm Tạo đơn TDG, gửi Apps Script, trả dấu chưa đọc rồi tự đóng. Lỡ giờ (máy tắt, mất mạng, văng Lark) thì đọc bù ngay khi có trang chạy lại, đọc đủ từ lần thành công trước.
  // Kiểm: chỉ tính xong khi Apps Script nhận; lỗi thì thử lại (tối đa 3 lần/mốc, cách 15 phút), quá 3 lần báo Apps Script để báo nhóm. Tab treo quá 12 phút tự đóng. Chỉ đóng tab do script mở.
  // 1.0.9 (tổng kiểm tra 24/12): nhật ký tại máy (GM 'tdg_nk', 500 dòng / 7 ngày, xem: tdgNhatKy_larkDoc() trong Console); lời gọi Apps Script bị huỷ không còn treo mãi.
  function nk(buoc, kq, loi, pa, ms, ghi) { try { var a = GM_getValue('tdg_nk'); if (!Array.isArray(a)) a = []; var now = Date.now(); a.push({ t: now, may: (GM_getValue('may') || ''), ban: VER, buoc: buoc, kq: kq, loi: String(loi || '').slice(0, 200), pa: pa || 'A', ms: ms || 0, ghi: ghi || '' }); a = a.filter(function (x) { return now - x.t < 7 * 864e5; }); if (a.length > 500) a = a.slice(a.length - 500); GM_setValue('tdg_nk', a); } catch (e) { } }
  try { (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).tdgNhatKy_larkDoc = function () { try { var a = GM_getValue('tdg_nk') || []; console.table(a.map(function (x) { return { gio: new Date(x.t).toLocaleString('vi-VN'), ban: x.ban, buoc: x.buoc, kq: x.kq, pa: x.pa, ms: x.ms, loi: x.loi, ghi: x.ghi }; })); return a.length + ' dòng'; } catch (e) { return e.message; } }; } catch (e) { }
  var LARK_MSG = 'https://zgml41unmm8.sg.larksuite.com/next/messenger/';
  function gg(k, d) { try { var v = GM_getValue(k); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  var GIO_DOC = (function () { var a = gg('gioDoc', null); return Array.isArray(a) && a.length ? a : ['03:00', '07:00', '13:15', '19:00']; })(); // giờ máy (giờ Việt Nam)
  var HAN_TAB = 12 * 60e3, CACH_THU = 15 * 60e3, THU_TOI_DA = 4, RANH = 2 * 60e3, CHO_RANH = 30 * 60e3;
  (function () { var t0 = 0; ['mousedown', 'keydown', 'wheel', 'mousemove'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!e.isTrusted) return; var n = Date.now(); if (n - t0 > 20e3) { t0 = n; ss('tayLuc', n); } }, true); }); })(); // 1.1.1: lúc anh động tay gần nhất (mọi trang có script)
  function mocGanNhat(now) { // mốc đọc gần nhất đã qua (tính cả hôm qua)
    var d = new Date(now), best = 0;
    for (var lui = 0; lui < 2; lui++) GIO_DOC.forEach(function (h) { var p = String(h).split(':'); var t = new Date(d.getFullYear(), d.getMonth(), d.getDate() - lui, +p[0], +(p[1] || 0)).getTime(); if (t <= now && t > best) best = t; });
    return best;
  }
  function denHan(now) { return gg('lanXongDon', 0) < mocGanNhat(now); }
  function guiAS(obj) { // gửi Apps Script từ trang bất kỳ (link lưu trong Tampermonkey, không lên GitHub)
    var h = gg('hook', ''); if (!h) return Promise.reject(new Error('chưa có link Apps Script'));
    obj.ver = VER;
    return new Promise(function (ok, no) { GM_xmlhttpRequest({ method: 'POST', url: h, data: JSON.stringify(obj), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, timeout: 90000, onload: function (r) { try { var j = JSON.parse(r.responseText); if (j && j.ok) ok(j); else no(new Error((j && j.error) || 'Apps Script trả lỗi')); } catch (e) { no(new Error('Apps Script trả ' + r.status)); } }, onerror: function () { no(new Error('mạng lỗi')); }, ontimeout: function () { no(new Error('quá 90 giây')); }, onabort: function () { no(new Error('lời gọi bị huỷ')); } }); });
  }
  if (/tdg-doc-thu/.test(location.hash)) { ss('lanXongDon', 0); ss('moTheo', null); nk('thu_ngay', 'ok', '', 'A', 0, location.hostname); } // 1.1.1: mở trang có #tdg-doc-thu để thử đọc ngay (không cần chờ mốc)
  if (!/^\/next\/messenger/.test(location.pathname)) { moTheoGio(); return; }
  function moTheoGio() { // các trang thường mở sẵn: chọn 1 trang làm người mở tab, tới giờ thì mở tab tin nhắn ở nền rồi đóng khi xong
    var host = location.hostname, hang = /pancake\.vn$/.test(host) ? 0 : /duoke\.com$/.test(host) ? 1 : /larksuite\.com$/.test(host) ? 2 : /script\.google\.com$/.test(host) ? 3 : 4;
    var toi = 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), cua = null;
    function laNguoiMo(now) { var nm = gg('nguoiMo', null); if (!nm || now - nm.at > 3 * 60e3 || nm.tab === toi || hang < nm.hang) { ss('nguoiMo', { tab: toi, hang: hang, at: now, host: host }); return true; } return false; }
    function dongCua(lydo) { if (cua) { try { cua.close(); } catch (e) { } nk('dong_tab', 'ok', lydo, 'B'); cua = null; } }
    function buoc() {
      var now = Date.now(), mo = gg('moTheo', null);
      if (mo && mo.nguoi === toi && cua && (mo.xong || mo.loi || now - mo.at > HAN_TAB + 60e3)) dongCua(mo.xong ? 'tab tự báo xong' : mo.loi ? 'tab báo lỗi' : 'quá hạn'); // dự phòng nếu tab không tự đóng được
      var chinh = laNguoiMo(now);
      if (gg('dung107', false) || !denHan(now)) return;
      if (now - gg('song', 0) < 90e3) return;                         // đang có tab tin nhắn sống (anh tự mở hoặc tab vừa mở): tab đó tự đọc
      var moc = mocGanNhat(now), cung = !!(mo && mo.moc === moc), lan = cung ? (mo.lan || 0) : 0;
      var hien = cung && !mo.xong && mo.loi === 'nen';                // nền vừa hỏng ở mốc này → mở hiện, không chờ 15 phút
      if (!hien && mo && !mo.xong && now - mo.at < CACH_THU) return;  // lần mở trước chưa hết hạn
      if (cung && !mo.xong && lan >= THU_TOI_DA && !mo.daBao) { mo.daBao = 1; ss('moTheo', mo); guiAS({ action: 'larktinlo', nhom: 'Tạo đơn TDG', items: [], loi: 'TDG Lark doc nhom ' + VER + ': mở tab tin nhắn đọc mốc ' + new Date(moc).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' thử ' + lan + ' lần không xong', ketQua: { kq: 'lỗi', kieu: 'mở tab', moc: moc, ghi: 'thử ' + lan + ' lần không xong' } }).catch(function () { }); nk('mo_tab', 'loi', 'quá ' + THU_TOI_DA + ' lần', 'C'); }
      if (lan >= THU_TOI_DA && now - (mo.at || 0) < 2 * CACH_THU) return; // quá số lần: thưa ra 30 phút/lần
      var nenHong = gg('nenHongLien', 0), thuNen = gg('thuNenLuc', 0);
      var kieu = (hien || (cung && lan >= 1 && mo.kieu === 'hien') || (nenHong >= 2 && now - thuNen < 864e5)) ? 'hien' : 'nen';
      if (kieu === 'hien') {                                          // A: chỉ hiện khi máy rảnh tay; ưu tiên trang anh đang xem mở
        var dauCho = (cung && mo.choHien) || now; if (cung && !mo.choHien) { mo.choHien = now; ss('moTheo', mo); }
        var ranh = now - gg('tayLuc', 0) > RANH, quaLau = now - dauCho > CHO_RANH;
        if (!ranh && !quaLau) return;
        var dangXem = document.visibilityState === 'visible' && document.hasFocus();
        if (!dangXem && !(chinh && now - dauCho > 2 * 60e3)) return;  // trang anh đang xem mở trước; 2 phút không có thì người mở chính làm
      } else if (!chinh) return;
      var tk = 't' + now.toString(36);
      ss('moTheo', { token: tk, at: now, nguoi: toi, moc: moc, lan: lan + 1, kieu: kieu, daBao: cung ? mo.daBao : 0 });
      if (kieu === 'nen') ss('thuNenLuc', now);
      try { cua = GM_openInTab(LARK_MSG, { active: kieu === 'hien', insert: true, setParent: true }); nk('mo_tab', 'ok', '', 'A', 0, host + ' · ' + kieu + ' · mốc ' + new Date(moc).toLocaleTimeString('vi-VN') + ' · lần ' + (lan + 1)); } catch (e) { nk('mo_tab', 'loi', e.message, 'B'); }
    }
    setTimeout(buoc, 20e3 + Math.floor(Math.random() * 10e3)); setInterval(buoc, 60e3 + Math.floor(Math.random() * 15e3));
  }
  var NHOM_DON = 'Tạo đơn TDG', NHOM_TIEN = 'Tiền vào';
  var KY_DON = 10 * 60e3;      // đọc nhóm Tạo đơn TDG 10 phút/lần
  var DOC_TIEN = false;        // 1.0.6: tạm bỏ đọc nhóm Tiền vào (anh Cao 19/12: nhân viên tự kiểm tiền) – bật lại = true
  var KY_TIEN = 60e3;          // đọc nhóm Tiền vào 1 phút/lần (nằm sẵn ở nhóm này)
  var NGAY_DON = 3;            // đọc lại chuỗi của tin trong 3 ngày (giống bot quét)
  var NGHI_TAY = 3 * 60e3;     // người đang dùng tab → chờ 3 phút không động tay mới đổi nhóm
  var LS = window.localStorage;
  var tab = 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4);
  var st = { don: 0, tien: 0, loi: '', guiDon: '', guiTien: '', dang: '' };
  var tay = 0; ['mousedown', 'keydown', 'wheel'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.isTrusted && !(e.target && e.target.closest && e.target.closest('#tdg-lark-doc'))) tay = Date.now(); }, true); });
  function g(k, d) { try { var v = GM_getValue(k); return v == null ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  function hook() { var h = g('hook', ''); if (!h) { try { h = LS.getItem('tdg_lark_hook') || ''; if (h) s('hook', h); } catch (e) { } } return h; }
  function cho(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function doi(fn, ms) { var t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) { } await cho(250); } return false; }
  function luc(id) { try { return Number(BigInt(id) >> 32n) * 1000; } catch (e) { return 0; } } // mã tin Lark: 32 bit cao = giây tạo tin
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  // ---------- gửi Apps Script (GM_xmlhttpRequest: không bị trang Lark chặn) ----------
  function gui(obj) {
    var h = hook(); if (!h) return Promise.reject(new Error('chưa có link Apps Script (bấm ô TDG Lark ở góc dưới để dán)'));
    obj.ver = VER;
    return new Promise(function (ok, no) {
      GM_xmlhttpRequest({ method: 'POST', url: h, data: JSON.stringify(obj), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, timeout: 90000,
        onload: function (r) { try { var j = JSON.parse(r.responseText); if (j && j.ok) ok(j); else no(new Error((j && j.error) || 'Apps Script trả lỗi')); } catch (e) { no(new Error('Apps Script trả ' + r.status)); } },
        onerror: function () { no(new Error('mạng lỗi')); }, onabort: function () { no(new Error('lời gọi bị huỷ')); }, ontimeout: function () { no(new Error('quá 90 giây')); } });
    });
  }
  async function guiLai(obj) { var e0, t0 = Date.now(); for (var i = 0; i < 3; i++) { try { var j = await gui(obj); if (i) nk('gui_as', 'ok', '', 'B', Date.now() - t0, 'lần ' + (i + 1)); return j; } catch (e) { e0 = e; nk('gui_as', 'loi', e.message, i ? 'B' : 'A', Date.now() - t0, 'lần ' + (i + 1)); if (/chưa có link/.test(e.message)) break; await cho(15000 * (i + 1)); } } nk('gui_as', 'loi', 'thử 3 lần đều lỗi – giữ tin, lần sau đọc gửi lại', 'C', Date.now() - t0); throw e0; } // dự phòng: thử lại 3 lần

  // ---------- 1 tab duy nhất chạy ----------
  function giuKhoa() { try { var k = JSON.parse(LS.getItem('tdg_lark_doc_khoa') || '{}'); if (k.tab && k.tab !== tab && Date.now() - k.at < 150e3) return false; LS.setItem('tdg_lark_doc_khoa', JSON.stringify({ tab: tab, at: Date.now() })); return true; } catch (e) { return true; } }

  // ---------- đọc trang ----------
  function tieuDe() { var e = document.querySelector('.chatWindow_chatName'); return e ? e.textContent.trim() : ''; }
  function nhanChuot(el) { var r = el.getBoundingClientRect(); var o = { bubbles: true, cancelable: true, composed: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 0, buttons: 1, pointerId: 1, isPrimary: true, pointerType: 'mouse' }; /* 1.0.4: đủ thuộc tính, bấm giữa (Lark bỏ qua cú bấm thiếu); 1.0.2: không dùng view */ ['pointerover', 'pointerenter', 'mouseover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) { el.dispatchEvent(new (t.indexOf('pointer') === 0 ? PointerEvent : MouseEvent)(t, o)); }); }
  function tenFeed(e) { var x = [].slice.call(e.querySelectorAll('*')).filter(function (y) { return y.children.length === 0 && y.textContent.trim() && !(y.closest && y.closest('[class*=ud__badge]')); })[0]; return x ? x.textContent.trim() : ''; } // 1.0.4: bỏ qua số tin chưa đọc đứng trước tên nhóm
  function soChuaDoc(f) { var b = f && f.querySelector('[class*=ud__badge]'); if (!b) return 0; var n = parseInt(b.textContent, 10); return n > 0 ? n : 1; }
  function kyFeed(f) { if (!f) return ''; var c = f.cloneNode(true); [].slice.call(c.querySelectorAll('[class*=ud__badge]')).forEach(function (b) { b.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim().slice(0, 300); } // dấu tin mới nhất (giờ + đoạn xem trước)
  function feedNgay(ten) { return [].slice.call(document.querySelectorAll('[data-feed-id]')).filter(function (e) { return tenFeed(e) === ten; })[0] || null; }
  function bamFeed(f) { f.scrollIntoView({ block: 'center' }); var m = f.querySelector('.a11y_feed_card_main'); var r = f.getBoundingClientRect(), c = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return m || (c && f.contains(c) ? c : f); }
  // 1.0.4: đọc xong đánh dấu lại "chưa đọc" để anh Cao vào Lark vẫn thấy tin mới (chuột phải → Đánh dấu là chưa đọc)
  async function danhDauChuaDoc(ten) {
    for (var lan = 0; lan < 2; lan++) {
      var f = await timFeed(ten); if (!f) continue;
      var m = bamFeed(f); await cho(300); var r = m.getBoundingClientRect();
      m.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 2 }));
      var muc = null, daChua = false;
      await doi(function () { var ds = [].slice.call(document.querySelectorAll('.larkc-contextMenu-wrapper .larkc-contextMenu-item-wrapper')); muc = ds.filter(function (e) { return /Đánh dấu là chưa đọc|Mark as unread/i.test(e.textContent); })[0]; daChua = ds.some(function (e) { return /Bỏ qua tin nhắn chưa đọc|Mark as read/i.test(e.textContent); }); return muc || daChua; }, 3000);
      if (daChua && !muc) { dongMenu(); return true; }
      if (muc) { nhanChuot(muc); if (await doi(function () { return soChuaDoc(feedNgay(ten)) > 0; }, 3000)) { dongMenu(); return true; } }
      dongMenu(); await cho(800);
    }
    throw new Error('không đánh dấu lại "chưa đọc" được nhóm ' + ten);
  }
  function dongMenu() { if (document.querySelector('.larkc-contextMenu-wrapper')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
  async function timFeed(ten) { // danh sách nhóm bên trái chỉ vẽ phần đang hiện → cuộn tìm
    function tim() { return [].slice.call(document.querySelectorAll('[data-feed-id]')).filter(function (e) { return tenFeed(e) === ten; })[0]; }
    var f = tim(); if (f) return f;
    var e0 = document.querySelector('[data-feed-id]'), k = e0 && e0.parentElement;
    while (k && k !== document.body) { var cs = getComputedStyle(k); if (/(auto|scroll)/.test(cs.overflowY) && k.scrollHeight > k.clientHeight + 20) break; k = k.parentElement; }
    if (!k || k === document.body) return null;
    var dau = k.scrollTop; k.scrollTop = 0; await cho(400);
    for (var i = 0; i < 60 && !(f = tim()); i++) { if (k.scrollTop + k.clientHeight >= k.scrollHeight - 5) break; k.scrollTop += k.clientHeight * 0.9; await cho(350); } // 1.0.5: danh sách dài, nhóm ít tin nằm rất sâu
    if (!f) k.scrollTop = dau; return f || null;
  }
  async function moNhom(ten) {
    if (tieuDe() === ten) return true;
    var f = await timFeed(ten);
    if (f) { // 1.0.1: bấm vào phần tử con ở giữa thẻ (bấm thẳng thẻ data-feed-id không mở nhóm)
      var bm = bamFeed(f); await cho(400); nhanChuot(bm);
      if (await doi(function () { return tieuDe() === ten; }, 6000)) return true;
    }
    if (laMo && kieuMo === 'nen') throw new Error('tab nền không thấy nhóm trong danh sách'); // 1.1.2: tab nền không dùng ô tìm kiếm → chuyển sang mở hiện
    // dự phòng: ô tìm kiếm của Lark. 1.1.2: CHỈ bấm/gõ TRONG khung tìm kiếm đang mở; khung đóng thì dừng, không bao giờ gõ vào ô nhập tin nhắn, không phím Enter
    var o = document.querySelector('.appNavbar-search-input'); if (!o) throw new Error('không thấy ô tìm kiếm Lark');
    nhanChuot(o); await doi(function () { return document.querySelector('.larklet-modal-container'); }, 4000);
    var khungTim = function () { return document.querySelector('.larklet-modal-container'); }; /* 1.0.7: Lark vẽ lại khung → luôn lấy khung mới nhất */
    var trongKhung = function (q) { var md = khungTim(); return md ? [].slice.call(md.querySelectorAll(q)) : []; };
    if (!khungTim()) throw new Error('không mở được ô tìm kiếm Lark');
    var rx = new RegExp('^\\s*' + ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\(');
    var ketQua = function () { var t = function (q) { return trongKhung(q).filter(function (e) { return rx.test(e.textContent); })[0]; }; return t('.group-chat-card-info') || t('.common-items-wrapper'); };
    await cho(1500); // 1.0.7: chờ khung tìm kiếm sẵn sàng rồi mới bấm (bấm sớm thì Lark bỏ qua)
    var hang = null;
    var chip = trongKhung('*').filter(function (e) { return e.children.length === 0 && e.textContent.trim() === ten; }).pop(); // ô "Lịch sử tìm kiếm": bấm để điền tên
    if (chip && khungTim() && khungTim().contains(chip)) { nhanChuot(chip); await doi(function () { return (hang = ketQua()); }, 6000); }
    if (!hang) { // dự phòng: gõ tên vào ô tìm kiếm – chỉ khi ô nằm trong khung còn mở và đang giữ con trỏ
      var md2 = khungTim(), ed = md2 && md2.querySelector('input, [contenteditable=true]');
      if (!md2 || !ed || !md2.contains(ed)) throw new Error('khung tìm kiếm đã đóng – không gõ');
      ed.focus(); await cho(150);
      var vanTrong = function () { var m = khungTim(); return !!m && m.contains(ed) && document.activeElement === ed; };
      if (!vanTrong()) throw new Error('ô tìm kiếm không giữ con trỏ – không gõ');
      if (ed.tagName === 'INPUT') { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(ed, ten); ed.dispatchEvent(new Event('input', { bubbles: true })); }
      else { var r = document.createRange(); r.selectNodeContents(ed); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); if (!vanTrong()) throw new Error('khung tìm kiếm vừa đóng – không gõ'); document.execCommand('insertText', false, ten); }
      await doi(function () { return (hang = ketQua()); }, 10000);
    }
    if (!hang) { if (khungTim()) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); throw new Error('tìm không thấy nhóm "' + ten + '"'); }
    if (!khungTim() || !khungTim().contains(hang)) throw new Error('khung tìm kiếm đã đóng – không bấm');
    nhanChuot(hang);
    if (!(await doi(function () { return tieuDe() === ten; }, 8000))) throw new Error('không mở được nhóm "' + ten + '"');
    return true;
  }
  function tinTrang() { return [].slice.call(document.querySelectorAll('.messageItem-wrapper[data-id]')); }
  function khung() { var m = tinTrang()[0]; var p = m && m.parentElement; while (p && p !== document.body) { var cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 20) return p; p = p.parentElement; } return null; }
  async function cuonLen(denLuc, toiDa) { // cuộn lên tới khi tin cũ nhất trước mốc denLuc
    for (var i = 0; i < toiDa; i++) {
      var ms = tinTrang(); if (!ms.length) return; var cu = luc(ms[0].getAttribute('data-id')); if (cu && cu < denLuc) return;
      var k = khung(); if (!k) return; var id0 = ms[0].getAttribute('data-id'); k.scrollTop = 0;
      await doi(function () { var m = tinTrang()[0]; return m && m.getAttribute('data-id') !== id0; }, 5000);
    }
  }
  async function cuonXuong() { var k = khung(); if (k) { k.scrollTop = k.scrollHeight; await cho(600); } }
  function chuTin(e) { // nội dung tin gốc (bỏ tên người gửi, giờ, chuỗi trả lời)
    var c = [].slice.call(e.querySelectorAll('.message-content')).filter(function (x) { return !x.closest('.thread-reply-exposure-view'); })[0];
    var t = c ? c.innerText : ''; return t.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function nguoi(e) { var n = e.querySelector('.message-info-name'); return n ? n.textContent.trim() : ''; }
  function traLoiXem(e) { // trả lời hiện sẵn dưới tin gốc
    return [].slice.call(e.querySelectorAll('.exposure-reply-item')).map(function (x) {
      var idEl = x.closest('[data-doubao-message-id]') || x.querySelector('[data-doubao-message-id]'); var id = idEl ? idEl.getAttribute('data-doubao-message-id') : '';
      var n = x.querySelector('.exposure-reply-item__name'); var ten = n ? n.textContent.trim() : '';
      var t = x.innerText.replace(/\r/g, ''); if (ten && t.indexOf(ten) === 0) t = t.slice(ten.length);
      return { id: id, nguoi: ten, text: t.trim() };
    }).filter(function (r) { return /^\d{15,22}$/.test(r.id); });
  }
  async function traLoiDu(e) { // có "Xem N câu trả lời trước đây" → mở bảng Chủ đề đọc đủ
    var more = e.querySelector('.exposure-reply-more'); if (!more) return null;
    var gocId = e.getAttribute('data-id'); more.click();
    var ok = await doi(function () { var p = document.querySelector('[class*=ReplyThreadDetail]'); return p && p.querySelector('[data-id="' + gocId + '"]') && p.querySelector('.threadMsgWrap-re, [class*=threadMsgWrap-re]'); }, 6000);
    if (!ok) return null; await cho(800);
    var p = document.querySelector('[class*=ReplyThreadDetail]');
    var out = [].slice.call(p.querySelectorAll('[data-id]')).filter(function (x) { return /threadMsgWrap-re/.test(String(x.className)); }).map(function (x) {
      var c = x.querySelector('.message-content'); return { id: x.getAttribute('data-id'), nguoi: nguoi(x), text: c ? c.innerText.replace(/\r/g, '').trim() : '' };
    });
    return out;
  }
  function dongChuDe() { var b = [].slice.call(document.querySelectorAll('[class*=groupDetail] [class*=close], [class*=groupDetail] button')).filter(function (x) { return /close|Đóng/i.test(String(x.className) + (x.getAttribute('aria-label') || '')); })[0]; if (b) b.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }

  async function docDon() {
    await moNhom(NHOM_DON); await doi(function () { return tinTrang().length; }, 8000); await cho(1000);
    var bu = Math.ceil((Date.now() - gg('lanXongDon', Date.now())) / 864e5) + 1; var tu = Date.now() - Math.min(10, Math.max(NGAY_DON, bu)) * 864e5; await cuonLen(tu, 60); // 1.1: lỡ nhiều ngày thì đọc bù tới lần thành công trước (tối đa 10 ngày)
    var items = [], soGoc = 0, soTl = 0;
    var ms = tinTrang(); if (!ms.length) throw new Error('nhóm Tạo đơn TDG không hiện tin nào');
    for (var i = 0; i < ms.length; i++) {
      var e = ms[i]; var id = e.getAttribute('data-id'); var at = luc(id); if (!at || at < tu) continue;
      var t = chuTin(e); if (t) { items.push({ id: id, luc: at, nguoi: nguoi(e), goc: '', text: t }); soGoc++; }
      var tl = traLoiXem(e);
      if (e.querySelector('.exposure-reply-more')) { try { var du = await traLoiDu(e); if (du && du.length) tl = du; } catch (x) { } }
      tl.forEach(function (r) { items.push({ id: r.id, luc: luc(r.id), nguoi: r.nguoi, goc: id, text: r.text }); soTl++; });
    }
    if (document.querySelector('[class*=ReplyThreadDetail]')) dongChuDe();
    await cuonXuong();
    var cu = g('daGuiDon', {}); var moi = items.filter(function (x) { return cu[x.id] !== x.text.length && luc(x.id) > Date.now() - 10 * 864e5; });
    var kq0 = ketQuaDoc ? { kq: 'ok', kieu: ketQuaDoc.kieu, moc: ketQuaDoc.moc, ghi: soGoc + ' tin, ' + soTl + ' trả lời, mới ' + moi.length } : null;
    var j = await guiLai({ action: 'larktinlo', nhom: NHOM_DON, items: moi, ketQua: kq0 });
    moi.forEach(function (x) { cu[x.id] = x.text.length; }); Object.keys(cu).forEach(function (k) { if (luc(k) < Date.now() - 10 * 864e5) delete cu[k]; }); s('daGuiDon', cu);
    st.guiDon = hhmm(Date.now()) + ' · ' + soGoc + ' tin, ' + soTl + ' trả lời, mới ' + moi.length + ' (bảng thêm ' + (j.them || 0) + ')';
    nk('doc_don', 'ok', '', 'A', 0, soGoc + ' tin, ' + soTl + ' trả lời, mới ' + moi.length + ', bảng thêm ' + (j.them || 0));
  }
  async function docTien(lanDau) {
    await moNhom(NHOM_TIEN); await doi(function () { return tinTrang().length; }, 8000);
    if (lanDau) { await cuonLen(Date.now() - 6 * 3600e3, 10); await cuonXuong(); }
    var items = tinTrang().map(function (e) { var id = e.getAttribute('data-id'); return { id: id, luc: luc(id), text: chuTin(e) }; }).filter(function (x) { return x.luc && x.text; });
    var cu = g('daGuiTien', {}); var moi = items.filter(function (x) { return !cu[x.id] && x.luc > Date.now() - 3 * 864e5; }); /* 1.0.3: tin quá 3 ngày không gửi lại mỗi phút */
    var j = await guiLai({ action: 'larktv', nhom: NHOM_TIEN, items: moi }); // gửi cả khi rỗng: báo trang còn chạy
    moi.forEach(function (x) { cu[x.id] = 1; }); Object.keys(cu).forEach(function (k) { if (luc(k) < Date.now() - 3 * 864e5) delete cu[k]; }); s('daGuiTien', cu);
    st.guiTien = hhmm(Date.now()) + ' · ' + items.length + ' tin, mới ' + moi.length + ' (bảng thêm ' + (j.them || 0) + ')';
  }
  function baoMay(loi) { var mid = g('may', ''); if (!mid) { mid = 'LARK-' + Date.now().toString(36); s('may', mid); } gui({ action: 'ver', row: [mid, 'TDG Lark doc nhom (Chrome Quatang)' + (loi ? ' ' + loi : ''), VER, 'Tampermonkey', new Date().toISOString(), (navigator.userAgent.match(/Chrome\/[\d.]+/) || [''])[0]] }).catch(function () { }); }

  // ---------- 1.0.4: chỉ mở nhóm khi có tin mới; đọc xong trả lại dấu "chưa đọc" ----------
  var nhip = {};
  var docLuc = {};
  function cuoiTrang() { var ms = tinTrang(); return ms.length ? ms[ms.length - 1].getAttribute('data-id') : ''; }
  async function chayNhom(ten, lan, kyToiDa, doc) {
    var lanDau = !lan, dangMo = tieuDe() === ten, f = null, co = 0, moi;
    if (dangMo) { var cuoi = cuoiTrang(); moi = !!cuoi && cuoi !== g('cuoi_' + ten, ''); } // nhóm đang mở: xem tin cuối, khỏi cuộn danh sách
    else { f = await timFeed(ten); co = soChuaDoc(f); var dau = kyFeed(f); moi = !!dau && dau !== g('ky_' + ten, ''); }
    if (!lanDau && (f || dangMo) && !moi && Date.now() - (docLuc[ten] || 0) < kyToiDa) { // không có gì mới: không mở nhóm, chỉ báo Apps Script trang còn chạy (4 phút/lần)
      if (Date.now() - (nhip[ten] || 0) > 4 * 60e3) { nhip[ten] = Date.now(); gui({ action: ten === NHOM_DON ? 'larktinlo' : 'larktv', nhom: ten, items: [] }).catch(function () { }); }
      return Date.now();
    }
    var canDanh = co > 0 || (dangMo && moi && !lanDau); // có tin anh Cao chưa đọc (số đỏ), hoặc nhóm đang mở ở tab này nên Lark tự đọc tin mới
    st.dang = 'đọc ' + ten; ve();
    await doc(lanDau); docLuc[ten] = nhip[ten] = Date.now();
    if (canDanh) {
      try { await danhDauChuaDoc(ten); st.chuaDoc = ten + ' ' + hhmm(Date.now()); }
      catch (e) { var m = e.message; st.loi = m; nk('tra_chua_doc', 'loi', m, 'A'); gui({ action: ten === NHOM_DON ? 'larktinlo' : 'larktv', nhom: ten, items: [], loi: m }).catch(function () { }); baoMay('⚠ ' + m); }
    }
    var fs = feedNgay(ten); if (fs) s('ky_' + ten, kyFeed(fs));
    if (tieuDe() === ten) s('cuoi_' + ten, cuoiTrang());
    return Date.now();
  }

  // ---------- vòng chạy ----------
  var lanDon = 0, lanTien = 0, dangChay = false, batDau = Date.now(), ketQuaDoc = null;
  // 1.1: tab do script mở thì đọc ngay 1 lần rồi tự đóng; tab anh tự mở thì chỉ đọc khi tới giờ, không đóng
  var laMo = false, tkMo = '', xongMo = false, kieuMo = '';
  (function () { var mo = gg('moTheo', null); if (mo && !mo.nhan && !mo.xong && Date.now() - mo.at < 3 * 60e3) { mo.nhan = tab; ss('moTheo', mo); laMo = true; tkMo = mo.token; kieuMo = mo.kieu || 'nen'; } })();
  function dongTab(lydo) { nk('tu_dong', 'ok', lydo, 'A'); var mo = gg('moTheo', null); if (mo && mo.token === tkMo) { mo.xong = mo.xong || lydo === 'xong'; if (lydo === 'nen') mo.loi = 'nen'; else if (lydo !== 'xong') mo.loi = mo.loi || lydo; ss('moTheo', mo); } setTimeout(function () { try { window.close(); } catch (e) { } }, 3000); }
  if (laMo) setTimeout(function () { if (!xongMo) { st.loi = 'quá ' + (HAN_TAB / 60e3) + ' phút chưa xong'; gui({ action: 'larktinlo', nhom: NHOM_DON, items: [], loi: 'tab tin nhắn mở theo giờ treo quá 12 phút' }).catch(function () { }); dongTab('quá hạn'); } }, HAN_TAB);
  async function vong() {
    if (xongMo || g('dung107', false) || !giuKhoa() || dangChay) { ve(); return; } // 1.0.2: giữ khoá cả khi đang đọc lâu
    if (!laMo && !denHan(Date.now())) { st.dang = ''; ve(); return; }        // tab anh tự mở: chưa tới giờ thì không đọc
    if (!laMo && Date.now() - tay < NGHI_TAY) { st.dang = '⏸ đang có người dùng tab – chờ'; ve(); return; }
    dangChay = true;
    var mocDoc = mocGanNhat(Date.now()), kieuDoc = laMo ? kieuMo : 'tab anh mở';
    try {
      if (laMo && kieuMo === 'nen' && !(await doi(function () { return document.querySelectorAll('[data-feed-id]').length > 0; }, 45000))) { // B không được → A
        ss('nenHongLien', gg('nenHongLien', 0) + 1); xongMo = true;
        gui({ action: 'larktinlo', nhom: NHOM_DON, items: [], loi: 'tab nền không hiện danh sách nhóm', ketQua: { kq: 'thử lại', kieu: 'nen', moc: mocDoc, ghi: 'tab nền không hiện danh sách nhóm → mở tab hiện' } }).catch(function () { });
        dongTab('nen'); return;
      }
      ketQuaDoc = { kieu: kieuDoc, moc: mocDoc };
      lanDon = await chayNhom(NHOM_DON, 0, 0, docDon);
      if (laMo && kieuMo === 'nen') ss('nenHongLien', 0);                  // lan 0 = đọc đủ, không bỏ qua
      ss('lanXongDon', Date.now()); if (/^Tạo đơn/.test(st.loi)) st.loi = '';
      if (laMo) { xongMo = true; dongTab('xong'); }
    } catch (e) {
      st.loi = 'Tạo đơn: ' + e.message; nk('doc_don', 'loi', e.message, 'B'); var nen = laMo && kieuMo === 'nen';
      gui({ action: 'larktinlo', nhom: NHOM_DON, items: [], loi: e.message, ketQua: { kq: nen ? 'thử lại' : 'lỗi', kieu: kieuDoc, moc: mocDoc, ghi: e.message + (nen ? ' → mở tab hiện' : '') } }).catch(function () { });
      if (laMo) { xongMo = true; if (nen) ss('nenHongLien', gg('nenHongLien', 0) + 1); dongTab(nen ? 'nen' : 'loi'); }                       // đóng tab lỗi; trang mở tab thử lại sau 15 phút
    } finally { dangChay = false; st.dang = ''; ve(); }
    if (!laMo && DOC_TIEN && Date.now() - lanTien >= KY_TIEN) { try { lanTien = await chayNhom(NHOM_TIEN, lanTien, 10 * 60e3, docTien); } catch (e) { st.loi = 'Tiền vào: ' + e.message; lanTien = Date.now(); } }
  }

  // ---------- ô trạng thái ----------
  var o = document.createElement('div'); o.id = 'tdg-lark-doc';
  o.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:2147483647;background:#fff;color:#333;border:1px solid #ccc;border-radius:6px;padding:4px 8px;font:11px/1.45 sans-serif;max-width:340px;box-shadow:0 1px 4px rgba(0,0,0,.2);cursor:pointer';
  o.title = 'Bấm: dán link Apps Script TDG-pancake · Bấm giữ Shift: tạm dừng / chạy lại';
  o.addEventListener('click', function (e) {
    if (e.shiftKey) { s('dung107', !g('dung107', false)); ve(); return; }
    var h = prompt('Link Apps Script của bot TDG-pancake (…/exec):', hook()); if (h != null && /^https:\/\/script\.google\.com\/.+\/exec/.test(h.trim())) { s('hook', h.trim()); baoMay(); }
    ve();
  });
  function ve() {
    o.innerHTML = '<b>TDG Lark doc nhom ' + VER + '</b>' + (g('dung107', false) ? ' · <b style="color:#c62828">tạm dừng</b>' : '') + (!hook() ? ' · <b style="color:#c62828">chưa có link Apps Script</b>' : '')
      + (st.dang ? '<br>⏳ ' + st.dang : '') + '<br>Tạo đơn: ' + (st.guiDon || '–') + (DOC_TIEN ? '<br>Tiền vào: ' + (st.guiTien || '–') : '<br>Tiền vào: tạm tắt') + (st.chuaDoc ? '<br>Trả dấu chưa đọc: ' + st.chuaDoc : '') + (st.loi ? '<br><span style="color:#c62828">⚠ ' + st.loi.replace(/</g, '&lt;') + '</span>' : '');
  }
  document.body.appendChild(o); ve();
  function nhipSong() { if (!xongMo) s('song', Date.now()); }
  nhipSong(); setInterval(nhipSong, 30e3); nk('khoi_dong', 'ok', '', 'A', 0, location.pathname);
  if (hook()) baoMay();
  setTimeout(vong, laMo ? 6000 : 8000); setInterval(vong, 30000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tdgLarkMain, 0); }); else tdgLarkMain();
