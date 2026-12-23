// ==UserScript==
// @name         SPX doc don
// @namespace    tdg
// @version      1.0.8
// @description  Đọc danh sách đơn trên trang quản lý SPX (spx.vn/spx-admin) 15–20 phút/lần, gửi về Apps Script của bot TDG-pancake để ghi mã vận đơn, phí ship, trạng thái. 1.0.3: bị văng tài khoản thì tự đăng nhập lại bằng tài khoản lưu trong ⚙. 1.0.8: nhật ký tại máy, giờ VN cố định, chặn vòng tải lại trang, không thử lại mật khẩu sai, không gửi trùng với bộ canh, kiểm đủ số đơn.
// @match        https://spx.vn/spx-admin/*
// @match        https://account.spx.vn/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js
// ==/UserScript==
(function () {
  'use strict';
  var VER = '1.0.8';
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window; // 1.0.3: gọi SPX bằng đúng trang (giữ đăng nhập)
  var LS = W.localStorage; var pfetch = function (u, o) { return W.fetch(u, o); };
  var TU = 1796058000; // 01/12/2026 00:00 giờ VN (giây)
  var CUA_SO = 60 * 86400; // 1.0.8: chỉ đọc đơn 60 ngày gần nhất (trước đây đọc từ 01/12 mãi mãi → quá 1.050 đơn là mất đơn)
  var TRAN = 2000; // 1.0.8: offset tối đa (41 trang × 50 đơn)
  var LYDO_HAN = 4 * 60e3; // 1.0.8: đọc lý do tối đa 4 phút/lần, quá thì gửi không kèm lý do (phương án B)
  function tuLuc() { return Math.max(TU, Math.floor(Date.now() / 1000) - CUA_SO); }
  var KEY = 'tdg_spx_hook';
  function hook() { var h = ''; try { h = GM_getValue('hook', '') || ''; } catch (e) { } if (!h) { try { h = LS.getItem(KEY) || ''; if (h) GM_setValue('hook', h); } catch (e) { } } return h; }
  function hetGio(ms, w) { try { var ac = new (w || window).AbortController(); setTimeout(function () { ac.abort(); }, ms); return ac.signal; } catch (e) { return undefined; } } // 1.0.6: mạng treo không làm đứng tab
  function rnd(a, b) { return (a + Math.random() * (b - a)) * 60e3; }
  function cho(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // 1.0.8: giờ VN cố định (UTC+7), không phụ thuộc múi giờ đặt trên máy
  function pad(n) { return ('0' + n).slice(-2); }
  function vn(t) { return new Date((t == null ? Date.now() : t) + 7 * 3600e3); }
  function gioVN() { return vn().getUTCHours(); }
  function ngayGio(t) { var d = vn(t); return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()); }
  // ---------- 1.0.8: nhật ký tại máy theo quy ước chung (GM 'tdg_nk', 500 dòng, 7 ngày; không ghi mật khẩu, link, thông tin khách) ----------
  var NK_K = 'tdg_nk';
  function nk(buoc, kq, loi, pa, ms, ghi) {
    try {
      var a = GM_getValue(NK_K, []); if (!Array.isArray(a)) a = []; var now = Date.now();
      a.push({ t: now, may: '', ban: VER, buoc: String(buoc).slice(0, 40), kq: kq || 'ok', loi: loi ? String(loi).replace(/https?:\/\/\S+/g, '[link]').slice(0, 200) : '', pa: pa || 'A', ms: Math.round(ms || 0), ghi: ghi ? String(ghi).slice(0, 80) : '' });
      a = a.filter(function (x) { return x && now - x.t < 7 * 864e5; }); if (a.length > 500) a = a.slice(a.length - 500);
      GM_setValue(NK_K, a);
    } catch (e) { }
  }
  function nkDoc() { try { var a = GM_getValue(NK_K, []); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function nkTomTat() { var a = nkDoc(), m = Date.now() - 3600e3; return 'Nhật ký: ' + a.length + ' dòng, ' + a.filter(function (x) { return x.kq === 'loi' && x.t > m; }).length + ' lỗi 1 giờ qua'; }
  try { W.tdgNhatKy_spxDocDon = function () { var a = nkDoc(); try { console.table(a.map(function (x) { return Object.assign({ gio: ngayGio(x.t) }, x); })); } catch (e) { } return nkTomTat(); }; } catch (e) { }
  // 1.0.8: mọi lần tự tải lại trang đi qua đây – tối đa 4 lần/giờ, quá thì dừng tự tải lại (C), báo nhóm 1 lần, vẫn đọc tiếp theo lịch
  function taiLai(lyDo, ms) {
    var r = g('taiLai', { n: 0, dau: 0 }), now = Date.now();
    if (now - (r.dau || 0) > 3600e3) r = { n: 0, dau: now };
    if (r.n >= 4) {
      if (!r.daBao) { r.daBao = 1; s('taiLai', r); nk('tai_lai', 'loi', 'đã tự tải lại 4 lần trong 1 giờ – dừng tự tải lại (' + lyDo + ')', 'C'); bao('❗ Tab SPX trên máy CAO PC đã tự tải lại 4 lần trong 1 giờ vẫn lỗi (' + lyDo + ') – tạm dừng tự tải lại, cần kiểm tra tay'); }
      return false;
    }
    r.n++; s('taiLai', r); nk('tai_lai', 'ok', lyDo, 'B', 0, 'lần ' + r.n + '/4 trong giờ');
    setTimeout(function () { location.reload(); }, ms || 3000); return true;
  }
  if (location.host === 'account.spx.vn') { dangNhap(); return; }
  thanhCauHinh();
  daVaoLai();
  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#fff;border:1px solid #ddd;border-radius:6px;padding:3px 8px;font:11px/1.4 sans-serif;color:#444;box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer';
  badge.title = 'SPX doc don ' + VER + ' – bấm để đặt link Apps Script, bấm đúp để đọc ngay';
  function setBadge(t, bad) { badge.textContent = '🚚 ' + t; badge.style.color = bad ? '#c62828' : '#444'; }
  // 1.0.6: bấm 1 lần mới hỏi link (đợi xem có bấm đúp không), bấm đúp thì đọc ngay
  var hoiLink = null;
  badge.onclick = function () { clearTimeout(hoiLink); hoiLink = setTimeout(datLink, 350); };
  function datLink() { var v = prompt('Dán link Apps Script của bot TDG-pancake (giống link trong ⚙ của bot):', hook()); if (v != null) { try { LS.setItem(KEY, v.trim()); GM_setValue('hook', v.trim()); } catch (e) { } chay(); } }
  badge.ondblclick = function (e) { e.preventDefault(); clearTimeout(hoiLink); chay(true); }; // 1.0.7: bấm đúp = đọc ngay, kể cả khi bộ canh vừa gửi
  (document.body || document.documentElement).appendChild(badge);

  function gui(obj) {
    var h = hook(); if (!h) { setBadge('chưa có link Apps Script – bấm vào đây', true); return Promise.resolve(); }
    obj.action = 'spx'; obj.ver = VER;
    return fetch(h, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj), signal: hetGio(60000) }).then(function (r) { return r.json(); });
  }
  function trang(offset) {
    return pfetch('/shipment/order/logistic/order/list_all_order', {
      method: 'POST', credentials: 'include', signal: hetGio(60000, W), headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ issue_type_list: [], page_size: 50, offset: offset, date_range_list: [{ type: 1, start: tuLuc(), end: Math.floor(Date.now() / 1000) + 3600 }], tracking_code_info_list: [], language: 'vi' })
    }).then(function (r) { if (r.status === 401 || r.status === 403) { var e = new Error('bị đăng xuất khỏi SPX (mã ' + r.status + ') – tải lại để tự đăng nhập'); e.dangXuat = true; throw e; } return r.json(); }); // 1.0.8: tải lại qua taiLai() (có giới hạn), trước đây 403 lặp lại là tải lại trang mãi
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
  function ldMem() { try { return JSON.parse(LS.getItem(LD_KEY) || '{}'); } catch (e) { return {}; } }
  // 1.0.2: đơn gửi đi đang "chuẩn bị giao tới người mua" (F600) → đọc số tài xế để bot nhắn khách
  function laShop(p) { return String(p || '').replace(/\D/g, '').slice(-9) === '903658237'; }
  function dangDiGiao(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel|return/.test(n)) return false; return laShop(o.sPhone) && (o.code === 'F600' || /out for delivery/.test(n)); }
  function coVanDe(o) { var n = (o.grpName + ' ' + o.sub).toLowerCase(); if (o.grp === 3 || o.grp === 6 || /delivered|cancel/.test(n)) return false; return !!o.hold || /fail|return|rts|hold/.test(n); }
  function lyDo(o) {
    var mem = ldMem(); var key = o.sn + '|' + o.mtime;
    if (mem[key]) { o.lyDo = mem[key].t; o.lyDoLuc = mem[key].at; if (mem[key].ship) o.ship = mem[key].ship; return Promise.resolve(); }
    return pfetch('/shipment/order/logistic/order/get_order_info?order_sn=' + encodeURIComponent(o.sn) + '&language_code=vi', { credentials: 'include', signal: hetGio(30000, W) }).then(function (r) { return r.json(); }).then(function (j) {
      var dd = (j || {}).data || {}; var rs = (dd.sls_tracking_info || {}).records || [];
      var dp = ''; (function tim(x) { if (!x || typeof x !== 'object' || dp) return; Object.keys(x).forEach(function (k) { if (dp) return; if (/driver_phone/i.test(k) && x[k]) dp = String(x[k]); else if (typeof x[k] === 'object') tim(x[k]); }); })(dd);
      rs = rs.slice().sort(function (a, b) { return (b.actual_time || 0) - (a.actual_time || 0); });
      var hit = rs.filter(function (x) { var t = [x.reason_desc, x.seller_description, x.description].join(' '); if (/thành công/i.test(t) && !/không thành công/i.test(t)) return false; return /không thành công|thất bại|hoàn|từ chối|hẹn lại|không liên lạc|sai địa chỉ|lấy hàng/i.test(t); })[0] || rs[0];
      var moi = rs.slice().sort(function (a, b) { return (b.actual_time || 0) - (a.actual_time || 0); })[0] || {};
      if (dangDiGiao(o) && dp && (moi.tracking_code === 'F600' || /out for delivery/i.test(moi.milestone_name || ''))) o.ship = dp;
      if (!coVanDe(o)) { mem[key] = { t: '', at: 0, ship: o.ship || '' }; var ks0 = Object.keys(mem); if (ks0.length > 300) ks0.slice(0, ks0.length - 300).forEach(function (k) { delete mem[k]; }); try { LS.setItem(LD_KEY, JSON.stringify(mem)); } catch (e) { } return; }
      if (!hit) return;
      o.lyDo = String(hit.seller_description || hit.description || hit.reason_desc || '').trim(); o.lyDoLuc = (hit.actual_time || 0) * 1000;
      if (hit.reason_desc && o.lyDo.toLowerCase().indexOf(String(hit.reason_desc).toLowerCase()) < 0) o.lyDo += ' (' + hit.reason_desc + ')';
      mem[key] = { t: o.lyDo, at: o.lyDoLuc, ship: o.ship || '' }; var ks = Object.keys(mem); if (ks.length > 300) ks.slice(0, ks.length - 300).forEach(function (k) { delete mem[k]; });
      try { LS.setItem(LD_KEY, JSON.stringify(mem)); } catch (e) { }
    }).catch(function () { });
  }
  var dangChay = false, chayLuc = 0, luot = 0, loiLienTiep = 0;
  // 1.0.4: nhiều tab SPX cùng mở → chỉ tab mở sau cùng đọc đơn (tab khác đứng chờ, tab chính mất thì tab khác nhận thay)
  var TAB = Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  function laChinh() { var l = g('spxChinh', null); if (!l || l.id === TAB || Date.now() - l.at > 3 * 60e3) { s('spxChinh', { id: TAB, at: Date.now() }); return true; } return false; }
  s('spxChinh', { id: TAB, at: Date.now() });
  setInterval(function () { var l = g('spxChinh', null); if (l && l.id === TAB) s('spxChinh', { id: TAB, at: Date.now() }); }, 60e3);
  // 1.0.4: tự canh trong tab – quá 40 phút chưa gửi được lần nào thì tự tải lại trang (1.0.8: qua taiLai có giới hạn)
  var guiOk = Date.now();
  setInterval(function () { if (laChinh() && Date.now() - guiOk > 40 * 60e3) { nhat('Quá 40 phút chưa gửi được dữ liệu → tự tải lại trang'); if (!taiLai('quá 40 phút chưa gửi được', 1000)) guiOk = Date.now() - 20 * 60e3; } }, 5 * 60e3);
  // 1.0.8: đọc hết các trang; bỏ trùng theo mã vận đơn (trang bị xô khi có đơn mới); so với tổng SPX báo
  function locTrung(all) {
    var m = {}, kq = [];
    all.forEach(function (o) { if (!o.tn) { kq.push(o); return; } var c = m[o.tn]; if (!c) { m[o.tn] = o; kq.push(o); } else if ((o.mtime || 0) > (c.mtime || 0)) { kq[kq.indexOf(c)] = o; m[o.tn] = o; } });
    return kq;
  }
  function docDs() {
    var all = [], tong = null, cham = false;
    function doc(off) {
      return trang(off).then(function (j) {
        if (!j || j.retcode !== 0) throw new Error('SPX trả lỗi ' + (j && (j.retcode + ' ' + (j.message || ''))));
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
  // 1.0.8: gửi lỗi → chờ 20 giây, hỏi Apps Script lần gửi vừa rồi đã vào chưa (so giờ máy chủ với giờ máy chủ), chưa vào mới gửi lại 1 lần (B)
  function guiDon(all, base) {
    var t1 = Date.now();
    function nhan(r, pa) {
      if (!r || r.ok === false) { var e = new Error('Apps Script báo lỗi khi nhận đơn: ' + ((r && r.error) || 'không rõ')); e.as = true; e.traLoi = true; throw e; }
      nk('gui_as', 'ok', '', pa, Date.now() - t1, all.length + ' đơn'); return {};
    }
    return gui({ orders: all }).then(function (r) { return nhan(r, 'A'); }).catch(function (e) {
      nk('gui_as', 'loi', e.message, 'A', Date.now() - t1);
      var kiem = e.traLoi ? Promise.resolve(null) : cho(20000).then(function () { return gui({ hoi: 1 }); });
      return kiem.then(function (h) {
        if (h && (Number(h.spxLast) || 0) > (base || 0)) { nk('gui_as', 'ok', 'lần gửi trước đã vào Apps Script – không gửi lại', 'B', Date.now() - t1); return {}; }
        return gui({ orders: all }).then(function (r) { return nhan(r, 'B'); });
      }).catch(function (e2) { e2.as = true; throw e2; });
    });
  }
  function chay(ep) {
    if (dangChay) { // 1.0.8: lần trước treo quá 20 phút → bỏ lần đó, chạy lại
      if (Date.now() - chayLuc < 20 * 60e3) return;
      nk('treo', 'loi', 'lần đọc trước treo quá 20 phút – bỏ, chạy lại', 'B'); dangChay = false;
    }
    if (!laChinh()) { setBadge('tab phụ – tab SPX khác đang đọc đơn'); return; }
    if (!hook()) { setBadge('chưa có link Apps Script – bấm vào đây', true); return; } // 1.0.6: trước đây vẫn báo "gửi" dù không gửi được
    var my = ++luot; dangChay = true; chayLuc = Date.now(); setBadge('đang đọc đơn…');
    function xong() { if (my === luot) dangChay = false; }
    // 1.0.5: bộ canh (tab Pancake/Duoke) cũng tự đọc SPX → vừa có ai gửi trong vài phút thì không đọc trùng
    var h0 = gioVN(), toiThieu = (h0 >= 7 && h0 < 12 ? 4 : 12) * 60e3;
    return gui({ hoi: 1 }).then(function (r) {
      if (!r) throw new Error('chưa có link');
      var last = Number(r.spxLast) || 0;
      if (!ep && last && Date.now() - last < toiThieu) { guiOk = Date.now(); setBadge('bộ canh vừa gửi lúc ' + hhmm(last) + ' – tab này giữ đăng nhập'); return; }
      return docGui(last);
    }, function (e) { nk('hoi_as', 'loi', e.message, 'A'); return docGui(null); }).then(xong, xong);
    function docGui(last0) {
      var t0 = Date.now(), pa = 'A';
      return docDs().then(function (r) {
        if (r.tong && r.ds.length < r.tong && !r.cham) { // thiếu đơn → B: đọc lại 1 lần
          nk('doc_spx', 'loi', 'thiếu ' + (r.tong - r.ds.length) + '/' + r.tong + ' đơn – đọc lại', 'A', Date.now() - t0);
          pa = 'B';
          return docDs().then(function (r2) { return r2.ds.length >= r.ds.length ? r2 : r; });
        }
        return r;
      }).then(function (r) {
        var all = r.ds;
        if (!all.length) throw new Error('SPX trả về 0 đơn (bất thường) – không gửi'); // 1.0.8: trước đây gửi danh sách rỗng, Apps Script tưởng "vẫn có dữ liệu"
        var thieu = r.tong && all.length < r.tong ? r.tong - all.length : 0;
        nk('doc_spx', thieu || r.cham ? 'loi' : 'ok', thieu ? 'vẫn thiếu ' + thieu + '/' + r.tong + ' đơn, vẫn gửi phần đọc được' : r.cham ? 'chạm trần ' + (TRAN + 50) + ' đơn – có thể thiếu đơn' : '', pa, Date.now() - t0, all.length + ' đơn');
        var dn = g('dnThu', null); if (dn && dn.khoa) { s('dnThu', { n: 0, dau: 0, daBao: 0 }); nk('dang_nhap', 'ok', 'đã vào được SPX (đăng nhập tay) – mở lại tự đăng nhập', 'A'); }
        return layLyDo(all).then(function () { return all; });
      }).then(function (all) {
        // 1.0.8: trong lúc đọc mà bộ canh đã gửi → không gửi trùng (Apps Script đếm 3 lần liên tiếp mới đổi trạng thái)
        return gui({ hoi: 1 }).then(function (h) {
          var last = Number(h && h.spxLast) || 0;
          if (!ep && last0 != null && last > last0) { nk('gui_as', 'bo_qua', '', 'A', 0, 'bộ canh đã gửi lúc ' + hhmm(last) + ' trong lúc đọc'); return { trung: last, n: all.length }; }
          return guiDon(all, last).then(function () { return { n: all.length }; });
        }, function () { return guiDon(all, last0 || 0).then(function () { return { n: all.length }; }); });
      }).then(function (kq) {
        loiLienTiep = 0; guiOk = Date.now();
        setBadge(kq.n + ' đơn · ' + (kq.trung ? 'bộ canh gửi ' + hhmm(kq.trung) : 'gửi ' + hhmm(Date.now())));
      }).catch(function (e) {
        setBadge('lỗi: ' + e.message, true);
        if (e.as) { nk('gui_as', 'loi', e.message + ' – giữ nguyên, lần sau đọc gửi lại', 'C'); return; } // lỗi phía Apps Script: tải lại trang không giúp được
        loiLienTiep++; nk('doc_spx', 'loi', e.message, 'A', 0, 'lần ' + loiLienTiep);
        gui({ loi: String(e.message || e) }).catch(function () { });
        if (e.dangXuat) taiLai('SPX báo đăng xuất', 3000); // tải lại để trang tự chuyển sang trang đăng nhập
        else if (loiLienTiep >= 2) taiLai('lỗi ' + loiLienTiep + ' lần liên tiếp: ' + e.message, 5000); // tự tải lại trang khi lỗi 2 lần liên tiếp
      });
    }
  }
  // ================= 1.0.3: TỰ ĐĂNG NHẬP LẠI KHI BỊ VĂNG TÀI KHOẢN =================
  function g(k, d) { try { var v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { GM_setValue(k, v); } catch (e) { } }
  function hhmm(t) { var d = vn(t); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); } // 1.0.8: giờ VN
  function nhat(t) { var a = g('nhatky', []); a.unshift(ngayGio() + ' · ' + t); s('nhatky', a.slice(0, 30)); }
  function bao(t) { nhat(t); var h = hook(); if (!h) { nk('bao_nhom', 'loi', 'chưa có link Apps Script', 'C'); return Promise.resolve(); } return fetch(h, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'spx', ver: VER, bao: t }), signal: hetGio(30000) }).then(function () { nk('bao_nhom', 'ok', '', 'C', 0, t.slice(0, 60)); }, function (e) { nk('bao_nhom', 'loi', e.message, 'C'); }); }
  function cuaSo() { return document.body || document.documentElement; }
  // Thanh nhỏ giữa trên cùng + nút ⚙ (lưu tài khoản / mật khẩu SPX và link Apps Script)
  function thanhCauHinh(ghiChu) {
    var bar = document.createElement('div');
    bar.id = 'tdg-spx-bar';
    bar.style.cssText = 'position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#fff;border:1px solid #ddd;border-radius:14px;padding:2px 4px 2px 10px;font:11px/1.6 sans-serif;color:#444;box-shadow:0 1px 4px rgba(0,0,0,.15);display:flex;gap:6px;align-items:center';
    var chu = document.createElement('span'); var nut = document.createElement('button');
    nut.textContent = '⚙'; nut.title = 'Cấu hình SPX doc don'; nut.style.cssText = 'border:0;background:#f3f3f3;border-radius:10px;cursor:pointer;font-size:12px;padding:0 6px';
    function ve() { var co = g('tk', '') && g('mk', ''); chu.innerHTML = 'SPX doc don ' + VER + ' · ' + (co ? '🔐 đã lưu tài khoản' : '<b style="color:#c62828">chưa lưu tài khoản</b>') + (ghiChu ? ' · ' + ghiChu : ''); }
    var hop = document.createElement('div');
    hop.style.cssText = 'display:none;position:fixed;top:30px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#fff;border:1px solid #ccc;border-radius:8px;padding:10px;font:12px/1.5 sans-serif;color:#333;box-shadow:0 4px 16px rgba(0,0,0,.2);width:300px';
    hop.innerHTML = '<b>Tự đăng nhập lại SPX</b><div style="color:#777;font-size:11px;margin:2px 0 6px">Khi bị văng tài khoản, script tự điền và bấm "Đăng nhập Admin". Chỉ lưu trên Chrome máy này.</div>'
      + '<label>Tài khoản (SĐT / tên / email)<input id="tdg-tk" style="width:100%;box-sizing:border-box;margin:2px 0 6px;padding:4px" autocomplete="off"></label>'
      + '<label>Mật khẩu<input id="tdg-mk" type="password" style="width:100%;box-sizing:border-box;margin:2px 0 6px;padding:4px" autocomplete="new-password"></label>'
      + '<label>Link Apps Script (để báo nhóm Cao hệ thống)<input id="tdg-hk" style="width:100%;box-sizing:border-box;margin:2px 0 6px;padding:4px" autocomplete="off"></label>'
      + '<div style="display:flex;gap:6px"><button id="tdg-luu" style="flex:1;background:#ee4d2d;color:#fff;border:0;border-radius:4px;padding:5px;cursor:pointer">Lưu</button><button id="tdg-xoa" style="background:#eee;border:0;border-radius:4px;padding:5px;cursor:pointer">Xoá tài khoản</button><button id="tdg-dong" style="background:#eee;border:0;border-radius:4px;padding:5px;cursor:pointer">Đóng</button></div>'
      + '<div id="tdg-tb" style="margin-top:6px;font-size:11px;color:#2e7d32"></div><div id="tdg-nk" style="margin-top:6px;font-size:10px;color:#777;max-height:90px;overflow:auto;white-space:pre-line"></div>';
    nut.onclick = function () {
      var mo = hop.style.display === 'none'; hop.style.display = mo ? 'block' : 'none'; if (!mo) return;
      hop.querySelector('#tdg-tk').value = g('tk', ''); hop.querySelector('#tdg-mk').value = g('mk', ''); hop.querySelector('#tdg-hk').value = hook();
      hop.querySelector('#tdg-tb').textContent = ''; hop.querySelector('#tdg-nk').textContent = nkTomTat() + ' (xem đủ: tdgNhatKy_spxDocDon() trong console)\n' + g('nhatky', []).slice(0, 8).join('\n');
    };
    hop.addEventListener('click', function (e) {
      var id = e.target.id; var tb = hop.querySelector('#tdg-tb');
      if (id === 'tdg-luu') {
        var tk = hop.querySelector('#tdg-tk').value.trim(), mk = hop.querySelector('#tdg-mk').value, hk = hop.querySelector('#tdg-hk').value.trim();
        if (!tk || !mk) { tb.style.color = '#c62828'; tb.textContent = 'Cần nhập đủ tài khoản và mật khẩu.'; return; }
        s('tk', tk); s('mk', mk); if (hk) s('hook', hk); s('dnThu', { n: 0, dau: 0, daBao: 0 });
        tb.style.color = '#2e7d32'; tb.textContent = '✓ Đã lưu lúc ' + hhmm(Date.now()) + (location.host === 'account.spx.vn' ? ' – đang thử đăng nhập…' : ''); nhat('Đã lưu tài khoản SPX'); ve();
        if (location.host === 'account.spx.vn') setTimeout(dangNhap, 1500);
      } else if (id === 'tdg-xoa') { s('tk', ''); s('mk', ''); tb.style.color = '#c62828'; tb.textContent = 'Đã xoá tài khoản đã lưu.'; nhat('Đã xoá tài khoản SPX'); ve(); }
      else if (id === 'tdg-dong') hop.style.display = 'none';
    });
    ve(); bar.appendChild(chu); bar.appendChild(nut); cuaSo().appendChild(bar); cuaSo().appendChild(hop);
    return { ve: ve, chu: chu, mo: function () { if (hop.style.display === 'none') nut.click(); } };
  }
  // Trang đăng nhập (account.spx.vn): tự điền + bấm "Đăng nhập Admin", tối đa 3 lần / 30 phút
  var dangLam = false, TB = null;
  function dien(el, v) { var set = Object.getOwnPropertyDescriptor(W.HTMLInputElement.prototype, 'value').set; el.focus(); set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); }
  function hien(el) { return !!(el && el.offsetParent); }
  function dangNhap() {
    if (!TB) TB = thanhCauHinh();
    if (!/\/authenticate\/login/.test(location.pathname)) return;
    if (dangLam) return; dangLam = true;
    var tk = g('tk', ''), mk = g('mk', '');
    var thu = g('dnThu', { n: 0, dau: 0, daBao: 0 }); if (Date.now() - (thu.dau || 0) > 30 * 60e3 && !thu.khoa) thu = { n: 0, dau: 0, daBao: 0 }; // 1.0.8: sai mật khẩu / OTP / robot thì KHÔNG tự thử lại sau 30 phút (tránh khoá tài khoản, tránh gửi OTP liên tục) – chờ đăng nhập tay hoặc bấm ⚙ Lưu lại
    if (!tk || !mk) {
      TB.chu.innerHTML = 'SPX doc don ' + VER + ' · <b style="color:#c62828">bị văng tài khoản – chưa lưu tài khoản, bấm ⚙ để lưu</b>'; TB.mo();
      if (Date.now() - g('baoChuaLuu', 0) > 2 * 3600e3) { s('baoChuaLuu', Date.now()); bao('⚠ SPX trên máy CAO PC bị văng tài khoản, script chưa lưu tài khoản nên không tự đăng nhập được – cần đăng nhập tay (hoặc bấm ⚙ trên trang SPX để lưu tài khoản)'); }
      dangLam = false; return;
    }
    if (thu.n >= 3) {
      TB.chu.innerHTML = 'SPX doc don ' + VER + ' · <b style="color:#c62828">tự đăng nhập không được' + (thu.loi ? ' (' + thu.loi + ')' : '') + ' – cần đăng nhập tay' + (thu.khoa ? ' (hoặc bấm ⚙ Lưu lại để thử tiếp)' : '') + '</b>';
      if (!thu.daBao) { thu.daBao = 1; s('dnThu', thu); nk('dang_nhap', 'loi', 'dừng tự đăng nhập: ' + (thu.loi || ''), 'C'); bao('❗ SPX trên máy CAO PC bị văng tài khoản, script tự đăng nhập không được' + (thu.loi ? ' (' + thu.loi + ')' : '') + ' – cần đăng nhập tay'); }
      dangLam = false; return;
    }
    var cho = 0;
    (function buoc1() {
      var o = [].slice.call(document.querySelectorAll('input')).filter(hien); var otk = o.filter(function (x) { return x.type === 'text' || x.type === 'email' || x.type === 'tel'; })[0]; var omk = o.filter(function (x) { return x.type === 'password'; })[0];
      if (!otk || !omk) { if (++cho < 20) return setTimeout(buoc1, 500); thu.n++; thu.dau = thu.dau || Date.now(); thu.loi = 'không thấy ô tài khoản / mật khẩu'; s('dnThu', thu); nhat('Tự đăng nhập: ' + thu.loi); nk('dang_nhap', 'loi', thu.loi, 'A', 0, 'lần ' + thu.n + '/3'); dangLam = false; return setTimeout(function () { location.reload(); }, 60e3 + Math.random() * 60e3); }
      TB.chu.textContent = 'SPX doc don ' + VER + ' · đang tự đăng nhập lại (lần ' + (thu.n + 1) + '/3)…';
      dien(otk, tk); dien(omk, mk);
      var doi = 0;
      (function buoc2() {
        var nutDN = [].slice.call(document.querySelectorAll('button')).filter(function (b) { return hien(b) && /^đăng nhập( admin)?$/i.test(String(b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim()); })[0];
        if (!nutDN || nutDN.disabled) { if (++doi < 12) return setTimeout(buoc2, 500); thu.n++; thu.dau = thu.dau || Date.now(); thu.loi = nutDN ? 'nút Đăng nhập Admin vẫn bị khoá sau khi điền' : 'không thấy nút Đăng nhập Admin'; s('dnThu', thu); nhat('Tự đăng nhập: ' + thu.loi); nk('dang_nhap', 'loi', thu.loi, 'A', 0, 'lần ' + thu.n + '/3'); dangLam = false; return setTimeout(function () { location.reload(); }, 60e3 + Math.random() * 60e3); }
        thu.n++; thu.dau = thu.dau || Date.now(); thu.loi = ''; s('dnThu', thu); s('dnLuc', Date.now()); nhat('Tự đăng nhập: đã bấm Đăng nhập Admin (lần ' + thu.n + ')'); nk('dang_nhap', 'ok', 'đã bấm Đăng nhập Admin', 'A', 0, 'lần ' + thu.n + '/3');
        nutDN.click();
        setTimeout(function () { // 15 giây sau vẫn ở trang đăng nhập → ghi lý do, thử lại sau 1–2 phút
          if (!/\/authenticate\/login/.test(location.pathname)) return;
          var t = (document.body.innerText || document.body.textContent || '');
          var ly = /otp|mã xác (minh|nhận)|xác minh/i.test(t) ? 'SPX đòi mã xác minh (OTP)' : /không (đúng|chính xác)|sai (mật khẩu|tài khoản)|incorrect|invalid/i.test(t) ? 'SPX báo sai tài khoản hoặc mật khẩu' : /captcha|robot|kéo|trượt/i.test(t) ? 'SPX đòi xác minh không phải robot' : 'vẫn ở trang đăng nhập';
          thu.loi = ly; s('dnThu', thu); s('dnLuc', 0); nhat('Tự đăng nhập không vào được: ' + ly); nk('dang_nhap', 'loi', ly, 'A', 15000, 'lần ' + thu.n + '/3');
          TB.chu.innerHTML = 'SPX doc don ' + VER + ' · <b style="color:#c62828">' + ly + '</b>';
          dangLam = false;
          if (/OTP|sai|robot/.test(ly)) { thu.n = 3; thu.khoa = 1; s('dnThu', thu); return dangNhap(); } // các lỗi này thử lại cũng không được → báo ngay
          setTimeout(function () { location.reload(); }, 60e3 + Math.random() * 60e3);
        }, 15000);
      })();
    })();
  }
  // Trang SPX sau khi tự đăng nhập: báo thành công, mở lại trang Theo dõi đơn hàng
  function daVaoLai() {
    var luc = g('dnLuc', 0); if (!luc || Date.now() - luc > 10 * 60e3) return;
    var thu = g('dnThu', { n: 1 }); s('dnLuc', 0); s('dnThu', { n: 0, dau: 0, daBao: 0 }); nk('dang_nhap', 'ok', 'đã tự đăng nhập lại', 'B', Date.now() - luc, 'lần ' + (thu.n || 1));
    bao('✅ SPX trên máy CAO PC bị văng tài khoản, script đã tự đăng nhập lại lúc ' + hhmm(luc) + (thu.n > 1 ? ' (lần thử thứ ' + thu.n + ')' : ''));
    if (!/\/order\/trackings/.test(location.pathname)) setTimeout(function () { location.href = 'https://spx.vn/spx-admin/order/trackings'; }, 3000);
  }

  setTimeout(chay, 8000);
  (function hen() { var h = gioVN(); setTimeout(function () { chay(); hen(); }, h >= 7 && h < 12 ? rnd(5, 8) : rnd(15, 20)); })(); // 1.0.2: buổi sáng shipper đi giao → đọc dày hơn
})();
