// ===================== TDG-duoke canh máy 1.0 (23/12/2026) =====================
// "Ông kiểm tra" độc lập với bot: chạy trên máy chủ Google 15 phút/lần (trình kích hoạt của Apps Script, không tốn lượt Claude, không tốn lượt API Lark).
// Đọc giờ báo sống của các máy chạy TDG-duoke (Apps Script "TDG-duoke nhật ký" giữ, bot báo 15 phút/lần), rồi báo nhóm Lark qua webhook khi:
//   1. Trong giờ làm (8:00–22:00) 35 phút liền không có máy nào chạy bot mà đang đăng nhập Duoke → khách nhắn có thể không ai thấy.
//   2. Một máy còn hơn 50 dòng nhật ký chưa lên được Sheet.
//   3. Không đọc được bảng máy (webhook lỗi).
// Mỗi loại báo tối đa 1 lần/giờ; hết lỗi thì báo 1 tin "đã ổn lại".
// Cài: chạy hàm caiDat() 1 lần (Google hỏi quyền lần đầu). Link webhook nhóm Lark đặt ở Thuộc tính tập lệnh LARK_HOOK (không ghi vào mã). Gửi thử: chạy guiThu().
var EXEC_ = 'https://script.google.com/macros/s/AKfycbzvHuG_u0_S_bpsw4E9d4xX8zM5-JyKu40byNGFAJE3Wb_ykfdw5PzJ-z2js83oXUzQMQ/exec';
var GIO_LAM_ = [8, 22];
var PHUT_ = 60000;

function canhMay() {
  var p = PropertiesService.getScriptProperties();
  var gio = Number(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'H'));
  var song = null, loi = '';
  for (var lan = 1; lan <= 2 && !song; lan++) { // đọc lỗi thì thử lại 1 lần
    try {
      var r = UrlFetchApp.fetch(EXEC_, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ kind: 'songXem' }), muteHttpExceptions: true, followRedirects: true });
      var j = JSON.parse(r.getContentText()); if (j && j.ok && j.song) song = j.song; else loi = 'trả về không đúng';
    } catch (e) { loi = String(e.message || e).slice(0, 150); Utilities.sleep(5000); }
  }
  if (!song) { bao_(p, 'webhook', '⚠ TDG-duoke canh máy: không đọc được bảng máy (' + loi + '). Bot vẫn có thể đang chạy, nhưng em không kiểm được.'); return; }
  het_(p, 'webhook', '✓ TDG-duoke canh máy: đọc lại được bảng máy.');
  var now = Date.now();
  var ms = Object.keys(song).map(function (k) { var m = song[k]; m.id = k; return m; }).filter(function (m) { return !/^THỬ/i.test(m.who || ''); });
  var con = ms.filter(function (m) { return now - (m.t || 0) < 35 * PHUT_; });
  var dn = con.filter(function (m) { return m.dn; });
  var ten = function (a) { return a.map(function (m) { return (m.who || m.id) + (m.ed === 'chat' ? ' (nhân sự)' : ' (máy Cao)'); }).join(', '); };
  if (gio >= GIO_LAM_[0] && gio < GIO_LAM_[1]) {
    if (!dn.length) bao_(p, 'khongmay', '⚠ TDG-duoke: 35 phút qua không có máy nào chạy bot mà đang đăng nhập Duoke – khách nhắn có thể không ai thấy. Mở ai.duoke.com trên máy trực chat.' + (con.length ? ' Máy đang bật nhưng CHƯA ĐĂNG NHẬP Duoke: ' + ten(con) + '.' : ''));
    else het_(p, 'khongmay', '✓ TDG-duoke chạy lại: ' + ten(dn) + '.');
  }
  var ket = con.filter(function (m) { return (m.q || 0) >= 50; });
  if (ket.length) bao_(p, 'ket', '⚠ TDG-duoke: ' + ten(ket) + ' còn nhiều dòng nhật ký chưa lên được Sheet (' + ket.map(function (m) { return m.q; }).join(', ') + ' dòng). Bot vẫn tự gửi lại; cần xem nếu kéo dài.');
  else het_(p, 'ket', '✓ TDG-duoke: nhật ký các máy đã lên Sheet đủ.');
  console.log('canhMay ' + gio + 'h · máy sống: ' + con.length + ' · đăng nhập: ' + dn.length + ' · kẹt: ' + ket.length);
}
function bao_(p, key, msg) { var k = 'BAO_' + key, last = Number(p.getProperty(k)) || 0; if (Date.now() - last < 60 * PHUT_) return; if (guiLark_(msg)) p.setProperty(k, String(Date.now())); }
function het_(p, key, msg) { var k = 'BAO_' + key; if (p.getProperty(k)) { if (guiLark_(msg)) p.deleteProperty(k); } }
function guiLark_(msg) {
  var hook = PropertiesService.getScriptProperties().getProperty('LARK_HOOK'); if (!hook) { console.warn('Chưa đặt Thuộc tính tập lệnh LARK_HOOK (link webhook nhóm Lark)'); return false; }
  for (var lan = 1; lan <= 2; lan++) { // lỗi thì thử lại 1 lần
    try {
      var r = UrlFetchApp.fetch(hook, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ msg_type: 'text', content: { text: msg } }), muteHttpExceptions: true });
      var j = JSON.parse(r.getContentText() || '{}'); if (r.getResponseCode() === 200 && (j.code === 0 || j.StatusCode === 0)) return true;
      console.warn('Lark trả: ' + r.getContentText().slice(0, 200));
    } catch (e) { console.warn('Lark lỗi: ' + e); }
    Utilities.sleep(3000);
  }
  return false;
}
function caiDat() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'canhMay') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('canhMay').timeBased().everyMinutes(15).create();
  canhMay();
  console.log('Đã cài: canhMay chạy 15 phút/lần');
}
function guiThu() { console.log('Gửi thử: ' + guiLark_('[GỬI THỬ] TDG-duoke canh máy đã nối nhóm này – không phải lỗi. Từ giờ nhóm sẽ nhận báo khi không máy nào chạy bot Duoke trong giờ làm.')); }
