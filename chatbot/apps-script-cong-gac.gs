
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
  var why = gacLyDo_(d, raw);
  if (why) { console.warn('Chặn ghi: ' + why + ' · ' + String(d.kind || '') + '/' + String(d.action || '') + '/' + String(d.tab || '') + ' · ' + String(d.nguoi || '')); return gacTraVe_({ ok: false, error: 'Chặn: ' + why }); }
  if (d.qt) { delete d.qt; e = { postData: { contents: JSON.stringify(d), type: 'text/plain' }, parameter: (e && e.parameter) || {} }; } // không ghi mã quản trị vào Sheet
  return doPost_cu(e);
}
