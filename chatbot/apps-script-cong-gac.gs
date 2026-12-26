
// ===================== (3.4 · 26/12/2026) lệnh xshop: ghi khách đã mua ở shop còn lại (SMH ↔ THHX) vào 1 file Google Sheet RIÊNG TƯ do Apps Script tự tạo (không nằm trong Sheet Bộ não đang xuất bản web; mã file chỉ lưu ở Script Properties) =====================
// ===================== (3.3 · 24/12/2026) báo sống giữ thêm: tuổi danh sách chờ (wage, giây), vòng đang kẹt (bz), số lần dùng phương án B/C trong 24 giờ (nb/nc), số dòng nhật ký bị bỏ (drop) =====================
// ===================== (3.2 · 23/12/2026) lệnh maBot: máy Cao đẩy mã lên tab MÃ BOT (cần mã quản trị) =====================
// ===================== (3.1 · 23/12/2026) KIỂM KẾT QUẢ GHI + MÁY BÁO CÒN SỐNG =====================
// - Mỗi dòng bot gửi có mã riêng (rid): dòng đã ghi rồi mà gửi lại (bot gửi lại khi chưa chắc) thì bỏ qua, không ghi trùng (nhớ 6 tiếng).
// - Trả về rõ ràng {ok:true} khi doPost_cu ghi xong, {ok:false,error} khi doPost_cu lỗi → bot biết dòng nào cần gửi lại.
// - kind 'song': máy báo còn sống 15 phút/lần (giữ trong Thuộc tính tập lệnh TDG_SONG, không ghi Sheet). kind 'songXem': đọc lại để máy Cao
//   và dự án "TDG-duoke canh máy" (báo nhóm Lark khi không máy nào chạy) kiểm tra. Không cần quyền mới (không UrlFetch, không trình kích hoạt).
// ===================== (3.0 · 17/12/2026) CHẶN GHI TỪ NGOÀI =====================
// Link /exec ai cũng gửi được, nên mọi lệnh ghi đi qua cổng gác này trước rồi mới tới doPost_cu (mã cũ, giữ nguyên).
// - Lệnh thường của bot (nhật ký, phản hồi, hỏi–đáp, lời dặn, bảng máy, theo dõi khách): vẫn nhận, nhưng chỉ đúng các tab cho phép và giới hạn độ dài.
// - Lệnh quan trọng (mã khoá cấu hình nhân sự, đường chính AI, giới hạn Claude, mở lại Claude, thu hồi khoá, đẩy mã MÃ BOT, sửa ô bất kỳ…):
//   chỉ nhận khi kèm MÃ QUẢN TRỊ của máy Cao. Máy Cao tự tạo mã, chỉ cất trên máy; Apps Script chỉ cất dấu băm SHA-256 (Thuộc tính tập lệnh TDG_QT).
// - Mã quản trị chỉ đăng ký được khi chưa có. Muốn đăng ký lại (đổi máy Cao): chạy hàm xoaMaQuanTri() trong trình chỉnh sửa này.
var QT_PROP_ = 'TDG_QT';
var GAC_TAB_THUONG_ = { 'CLAUDE – NHẬT KÝ': 1, 'LỜI DẶN': 1, 'DUOKE – MÁY': 1 };
var GAC_KIND_THUONG_ = { '': 1, 'feedback': 1, 'regroup': 1, 'follow': 1, 'presale': 1 };
function qtHash_(t) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t), Utilities.Charset.UTF_8).map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function qtList_() { var v = PropertiesService.getScriptProperties().getProperty(QT_PROP_) || ''; return v ? v.split(',') : []; }
function laQuanTri_(d) { var t = d && d.qt; if (!t || String(t).length < 20) return false; var h = qtHash_(t); return qtList_().indexOf(h) >= 0; }
function xoaMaQuanTri() { PropertiesService.getScriptProperties().deleteProperty(QT_PROP_); Logger.log('Đã xoá mã quản trị. Máy Cao mở Duoke sẽ tự đăng ký lại.'); }
function gacTraVe_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function gacLyDo_(d, raw) {
  if (raw.length > 300000) return 'quá dài';
  if (laQuanTri_(d)) return '';
  var kind = String(d.kind || '');
  if (!GAC_KIND_THUONG_[kind]) return 'lệnh "' + kind + '" cần mã quản trị';
  if (kind !== 'feedback') return '';
  var act = String(d.action || ''), tab = String(d.tab || '');
  if (act === 'editCell' && tab === 'ĐƯỜNG TRUYỀN') {
    if (String(d.matchText || '') === 'Claude trạng thái' && String(d.setCol || '') === 'Giá trị' && /^kho[áa]/i.test(String(d.value || ''))) return ''; // máy nào cũng được TỰ KHOÁ Claude khi dùng bất thường
    return 'sửa ĐƯỜNG TRUYỀN cần mã quản trị';
  }
  if (act === 'editCell' || act === 'addRow') { if (!GAC_TAB_THUONG_[tab]) return 'ghi tab "' + tab + '" cần mã quản trị'; }
  else if (act && act !== 'addQA' && act !== 'setGroup') return 'thao tác "' + act + '" cần mã quản trị';
  var vals = [d.value, d.question, d.answer, d.dung, d.khachHoi, d.botNoi, d.ghiChu];
  for (var i = 0; i < vals.length; i++) if (vals[i] && String(vals[i]).length > 20000) return 'ô quá dài';
  return '';
}
function doPost(e) {
  var raw = String((e && e.postData && e.postData.contents) || '');
  var d; try { d = JSON.parse(raw || '{}') || {}; } catch (x) { return doPost_cu(e); }
  if (d.kind === 'qtReg') { // máy Cao đăng ký mã quản trị (chỉ khi chưa có)
    var t = String(d.qt || ''); if (t.length < 20) return gacTraVe_({ ok: false, error: 'mã quá ngắn' });
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var ls = qtList_(), h = qtHash_(t);
      if (ls.indexOf(h) >= 0) return gacTraVe_({ ok: true, coQt: true, cuaMay: true });
      if (ls.length) return gacTraVe_({ ok: false, coQt: true, cuaMay: false, error: 'đã có mã quản trị của máy khác' });
      PropertiesService.getScriptProperties().setProperty(QT_PROP_, h);
      return gacTraVe_({ ok: true, coQt: true, cuaMay: true, moi: true });
    } finally { lock.releaseLock(); }
  }
  if (d.kind === 'qtCheck') return gacTraVe_({ ok: true, coQt: qtList_().length > 0, cuaMay: laQuanTri_(d) });
  if (d.kind === 'maBot') { if (!laQuanTri_(d)) return gacTraVe_({ ok: false, error: 'Chặn: đẩy mã MÃ BOT cần mã quản trị' }); return maBot_(d); }
  if (d.kind === 'song') return songGhi_(d, raw);
  if (d.kind === 'xshop') return xshopGhi_(d, raw); // (3.4)
  if (d.kind === 'xshopLink') { if (!laQuanTri_(d)) return gacTraVe_({ ok: false, error: 'Chặn: cần mã quản trị' }); var xid = PropertiesService.getScriptProperties().getProperty(XSHOP_PROP_); return gacTraVe_({ ok: true, url: xid ? 'https://docs.google.com/spreadsheets/d/' + xid + '/edit' : '' }); }
  if (d.kind === 'songXem') return gacTraVe_({ ok: true, song: songDoc_(), now: Date.now() });
  var why = gacLyDo_(d, raw);
  if (why) { console.warn('Chặn ghi: ' + why + ' · ' + String(d.kind || '') + '/' + String(d.action || '') + '/' + String(d.tab || '') + ' · ' + String(d.nguoi || '')); return gacTraVe_({ ok: false, error: 'Chặn: ' + why }); }
  var rid = String(d.rid || '').slice(0, 40), cache = rid ? CacheService.getScriptCache() : null;
  if (cache && cache.get('rid_' + rid)) return gacTraVe_({ ok: true, rid: rid, trung: true }); // đã ghi rồi → không ghi lại
  if (d.qt || d.rid) { delete d.qt; delete d.rid; e = { postData: { contents: JSON.stringify(d), type: 'text/plain' }, parameter: (e && e.parameter) || {} }; } // không ghi mã quản trị / mã dòng vào Sheet
  var out, txt = '', j = null;
  try { out = doPost_cu(e); } catch (x) { console.error('doPost_cu lỗi: ' + x); return gacTraVe_({ ok: false, error: 'Lỗi ghi: ' + String(x && x.message || x).slice(0, 200) }); }
  try { txt = out && out.getContent ? String(out.getContent()) : ''; } catch (x) { txt = ''; }
  try { j = JSON.parse(txt); } catch (x) { j = null; }
  if (j && j.ok === false) return gacTraVe_({ ok: false, error: String(j.error || j.message || 'doPost_cu báo lỗi').slice(0, 200) });
  if (cache) cache.put('rid_' + rid, '1', 21600);
  if (j && typeof j === 'object' && !Array.isArray(j)) { if (!('ok' in j)) j.ok = true; if (rid) j.rid = rid; return gacTraVe_(j); } // giữ nguyên các trường doPost_cu trả về
  return gacTraVe_({ ok: true, rid: rid, cu: txt.slice(0, 500) });
}
var SONG_PROP_ = 'TDG_SONG';
function songDoc_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty(SONG_PROP_) || '{}') || {}; } catch (x) { return {}; } }
function songGhi_(d, raw) {
  if (raw.length > 2000) return gacTraVe_({ ok: false, error: 'Chặn: quá dài' });
  var mid = String(d.mid || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20); if (!mid) return gacTraVe_({ ok: false, error: 'Chặn: thiếu mã máy' });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var m = songDoc_(), now = Date.now();
    m[mid] = { t: now, who: String(d.who || '').slice(0, 40), ver: String(d.ver || '').slice(0, 12), ed: d.ed === 'chat' ? 'chat' : 'full', host: String(d.host || '').slice(0, 30), dn: !!d.dn, kb: Number(d.kb) || 0, q: Number(d.q) || 0, cho: Number(d.cho) || 0, auto: !!d.auto, gok: Number(d.gok) || 0, gloi: Number(d.gloi) || 0, hok: Number(d.hok) || 0, hloi: Number(d.hloi) || 0, noai: Number(d.noai) || 0, wage: Number(d.wage) || 0, bz: String(d.bz || '').replace(/[^a-z]/g, '').slice(0, 5), nb: Number(d.nb) || 0, nc: Number(d.nc) || 0, drop: Number(d.drop) || 0 }; // (3.3) tình trạng vòng chạy + số lần phương án B/C trong 24 giờ
    Object.keys(m).forEach(function (k) { if (now - (m[k].t || 0) > 14 * 86400000) delete m[k]; });
    var ks = Object.keys(m).sort(function (a, b) { return m[b].t - m[a].t; }); ks.slice(40).forEach(function (k) { delete m[k]; });
    PropertiesService.getScriptProperties().setProperty(SONG_PROP_, JSON.stringify(m));
    return gacTraVe_({ ok: true });
  } finally { lock.releaseLock(); }
}
// (3.2) ĐẨY MÃ LÊN TAB MÃ BOT TỪ MÁY CAO: mỗi lần 1 ô (dòng 2 = bản máy Cao, dòng 3 = bản nhân sự; ô E–M, '#' + mã), ghi số bản (B:C) sau cùng.
function maBot_(d) {
  var row = d.ed === 'full' ? 2 : d.ed === 'chat' ? 3 : 0; if (!row) return gacTraVe_({ ok: false, error: 'thiếu bản (full/chat)' });
  var sh = ss_().getSheetByName('MÃ BOT'); if (!sh) return gacTraVe_({ ok: false, error: 'không thấy tab MÃ BOT' });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (d.o !== undefined && d.o !== null && d.o !== '') {
      var o = Number(d.o), t = String(d.text || ''); if (!(o >= 0 && o < 9)) return gacTraVe_({ ok: false, error: 'ô sai' });
      if (t.length > 49800) return gacTraVe_({ ok: false, error: 'ô quá 49800 ký tự' });
      sh.getRange(row, 5 + o).setValue('#' + t); SpreadsheetApp.flush();
      return gacTraVe_({ ok: true, o: o, n: t.length });
    }
    if (d.ver) { sh.getRange(row, 2, 1, 2).setValues([['#' + String(d.ver).slice(0, 12), String(d.luc || '').slice(0, 30)]]); SpreadsheetApp.flush(); return gacTraVe_({ ok: true, ver: d.ver }); }
    return gacTraVe_({ ok: false, error: 'thiếu ô hoặc số bản' });
  } finally { lock.releaseLock(); }
}

// (3.4) KHÁCH ĐÃ MUA Ở SHOP CÒN LẠI → file Sheet riêng tư "TDG-duoke – Khách mua cả 2 shop (riêng tư)". Mỗi khách 1 dòng (khoá = sàn|mã khách), thấy lại thì cập nhật dòng cũ, không ghi trùng.
var XSHOP_PROP_ = 'XSHOP_SHEET_ID';
var XSHOP_COT_ = ['Khoá', 'Lần cuối thấy', 'Sàn', 'Khách', 'Mã khách', 'Shop đang chat', 'Shop đã mua', 'Số đơn', 'Đơn huỷ', 'Ngày mua gần nhất', 'Mã đơn gần nhất', 'Máy'];
function xshopSheet_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty(XSHOP_PROP_), f = null;
  if (id) { try { f = SpreadsheetApp.openById(id); } catch (x) { f = null; } }
  if (!f) { f = SpreadsheetApp.create('TDG-duoke – Khách mua cả 2 shop (riêng tư)'); p.setProperty(XSHOP_PROP_, f.getId()); var s0 = f.getSheets()[0]; s0.setName('KHÁCH 2 SHOP'); s0.getRange(1, 1, 1, XSHOP_COT_.length).setValues([XSHOP_COT_]).setFontWeight('bold'); s0.setFrozenRows(1); }
  return f.getSheets()[0];
}
function xshopGhi_(d, raw) {
  if (raw.length > 3000) return gacTraVe_({ ok: false, error: 'Chặn: quá dài' });
  var t = function (v, n) { return String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").slice(0, n); };
  var san = t(d.san, 20), ma = t(d.maKhach, 40); if (!san || !ma) return gacTraVe_({ ok: false, error: 'Chặn: thiếu sàn hoặc mã khách' });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sh = xshopSheet_(), khoa = san + '|' + ma;
    var row = [khoa, Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm'), san, t(d.khach, 60), "'" + ma, t(d.shopChat, 60), t(d.shopDaMua, 120), Number(d.soDon) || 0, Number(d.donHuy) || 0, t(d.ganNhat, 20), "'" + t(d.maDon, 40), t(d.may, 30)];
    var hit = sh.getRange('A:A').createTextFinder(khoa).matchEntireCell(true).findNext();
    if (hit) sh.getRange(hit.getRow(), 1, 1, row.length).setValues([row]); else sh.appendRow(row);
    return gacTraVe_({ ok: true, moi: !hit });
  } finally { lock.releaseLock(); }
}
