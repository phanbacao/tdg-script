/* ============================================================================
   NƠI TỔNG CANH ĐƠN HOẢ TỐC — Google Apps Script (web app + trigger mỗi phút)
   Bản 1.0.2 (17/12/2026) — tạm TẮT gọi đổ chuông, mất canh chỉ nhắn nhóm Cao hệ thống
                            (bật lại: Script Property GOI_DIEN = 1)
   Bản 1.0.1 (17/12/2026) — thêm báo cáo máy nào đã lên bản mới, máy Cao luôn là Main

   Mọi máy canh đơn (Tampermonkey trên Shopee/TikTok, script Nhanh.vn) gửi tín
   hiệu về đây. Nơi tổng:
   1. Nhận tin báo đơn/hệ thống, CHỐNG TRÙNG (2 máy cùng thấy 1 đơn chỉ báo 1 lần)
      rồi bắn vào đúng nhóm Lark (webhook không tính lượt API của Lark).
   2. Nhận tín hiệu "còn sống" của từng máy. Trong giờ canh (7:40–21:00), shop nào
      KHÔNG còn máy nào đọc được đơn quá 5 phút thì: nhắn nhóm Cao hệ thống
      (gọi đổ chuông qua app CAOA chỉ khi GOI_DIEN = 1), 5 phút 1 lần, tối đa 5 lần. Có máy canh
      lại thì báo "✅ đã canh lại".
   3. Giữ đơn dự phòng từ Nhanh.vn 10 phút, script sàn không nhắc tới mã đó thì báo.
   4. Trang trạng thái (mở link web app): máy nào đang canh, bản nào, GitHub bản nào.
   5. Báo cáo bản: GitHub có bản mới thì sau 2 tiếng nhắn nhóm Cao hệ thống máy nào
      đã lên / chưa lên (8 tiếng còn máy chưa lên thì nhắc thêm 1 lần). Máy Main
      (máy Cao) luôn đứng đầu; chỉ 1 tên máy được là Main (Script Property MAIN_TEN).

   Không có mật khẩu hay link bí mật nào trong file này. Webhook Lark do chính
   máy canh đơn gửi lên lần đầu (máy đã có link trong Tampermonkey), lưu ở
   Script Properties của tài khoản Google này.

   Script Properties Cao tự dán (Project Settings → Script Properties):
   - LARK_APP_ID, LARK_APP_SECRET : app Lark CAOA (để gọi đổ chuông)
   - CAO_EMAIL hoặc CAO_OPEN_ID   : tài khoản Lark của Cao (người được gọi)
   - HC_URL (không bắt buộc)      : link Healthchecks riêng của nơi tổng
   - GOI_DIEN (không bắt buộc)    : 1 = gọi đổ chuông Cao khi mất canh; để trống = chỉ nhắn nhóm
   ========================================================================== */

const CFG = {
  TZ: 'Asia/Ho_Chi_Minh',
  GIO_BD: 7 * 60 + 40, GIO_KT: 21 * 60,        // phút trong ngày
  PHUT_TRUOC_KHI_GOI: 5,                       // mất canh bao lâu thì báo + gọi
  PHUT_GIUA_2_LAN: 5,
  SO_LAN_TOI_DA: 5,
  PHUT_GIU_NHANH: 10,                          // đơn Nhanh.vn chờ script sàn bao lâu
  HOOK_RE: /^https:\/\/open\.larksuite\.com\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9-]+$/,
  LARK: 'https://open.larksuite.com',
  SHOPS: [['shopee', 'SMH'], ['shopee', 'THHX'], ['tiktok', 'SMH'], ['tiktok', 'THHX']],
  GITHUB: 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/',
  FILES: ['shopee-SMH', 'shopee-THHX', 'tiktok-SMH', 'tiktok-THHX', 'nhanh-hoatoc', 'giu-dang-nhap-san'],
  TEN_FILE: { 'shopee-SMH': 'Shopee SMH', 'shopee-THHX': 'Shopee THHX', 'tiktok-SMH': 'TikTok SMH', 'tiktok-THHX': 'TikTok THHX', 'nhanh-hoatoc': 'Nhanh.vn dự phòng', 'giu-dang-nhap-san': 'Giữ đăng nhập sàn' },
  GIO_BAO_BAN: [2, 8],                         // báo bản mới sau 2 tiếng, nhắc lần cuối sau 8 tiếng
  NGAY_MAY_NGHI: 3,                            // máy không gửi tín hiệu quá 3 ngày = máy nghỉ, không tính
  PHIEN_BAN: '1.0.2',
};

const P = function () { return PropertiesService.getScriptProperties(); };
function docJ(k, mac) { try { const v = P().getProperty(k); return v ? JSON.parse(v) : (mac === undefined ? null : mac); } catch (e) { return mac === undefined ? null : mac; } }
function ghiJ(k, v) { P().setProperty(k, JSON.stringify(v)); }
function sha(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function tenShop(san, shop) { return shop + ' ' + (san === 'shopee' ? '🟠' : '⚫'); }
function phutTrongNgay(t) {
  const s = Utilities.formatDate(new Date(t), CFG.TZ, 'H:m').split(':');
  return Number(s[0]) * 60 + Number(s[1]);
}
function trongGio(t) { const m = phutTrongNgay(t); return m >= CFG.GIO_BD && m < CFG.GIO_KT; }
function dauCaHomNay(t) {   // mốc 7:40 hôm nay (ms)
  return t - (phutTrongNgay(t) - CFG.GIO_BD) * 60000 - (new Date(t).getSeconds() * 1000);
}
function gioPhut(t) { return Utilities.formatDate(new Date(t || Date.now()), CFG.TZ, 'HH:mm'); }
function traJson(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------------------- nhận từ các máy ---------------------------- */
function doPost(e) {
  let r;
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    r = xuLy(d);
  } catch (err) { r = { ok: false, loi: 'ngoai_le: ' + err }; }
  r.kt = Number(P().getProperty('LAN_KT') || 0);   // lần kiểm gần nhất của nơi tổng (máy dùng để biết nơi tổng còn chạy)
  r.hub = CFG.PHIEN_BAN;
  return traJson(r);
}

function xuLy(d) {
  if (d.loai === 'dang_ky') return dangKy(d);
  const may = docJ('MAY|' + String(d.token || ''));
  if (!may) return { ok: false, loi: 'can_dang_ky' };
  may.token = String(d.token);
  ghiBan(may, d);
  if (d.loai === 'ban') return { ok: true, main: laMain(may) };
  if (d.loai === 'bao_cao_ban') return { ok: true, bang: bangBan(Date.now()) };
  if (d.loai === 'song') return song(may, d);
  if (d.loai === 'tin') return guiTin(may, d);
  if (d.loai === 'don_du_phong') return donDuPhong(may, d);
  if (d.loai === 'ma_ghep') return taoMaGhep(may);
  if (d.loai === 'otp') return layOtp(may, d);
  return { ok: false, loi: 'loai_la' };
}

// Đăng ký máy: máy có link webhook (khoá = sha256 webhook nhóm hệ thống) hoặc có mã ghép.
function dangKy(d) {
  const ten = String(d.ten || '').slice(0, 40).trim() || 'máy chưa đặt tên';
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    let token = String(d.token || '');
    let may = token ? docJ('MAY|' + token) : null;
    if (!may) {
      const hooks = docJ('HOOKS');
      const h = d.hooks || {};
      let duoc = false;
      if (!hooks || !hooks.he_thong) {
        // lần đầu: nhận webhook từ máy có sẵn link (khoá phải khớp link)
        if (CFG.HOOK_RE.test(h.he_thong || '') && sha(h.he_thong) === d.k && CFG.HOOK_RE.test(h.don || '')) {
          ghiJ('HOOKS', { don: h.don, he_thong: h.he_thong, qua_han: CFG.HOOK_RE.test(h.qua_han || '') ? h.qua_han : '' });
          duoc = true;
        }
      } else if (d.k && d.k === sha(hooks.he_thong)) {
        duoc = true;
        if (!hooks.qua_han && CFG.HOOK_RE.test(h.qua_han || '')) { hooks.qua_han = h.qua_han; ghiJ('HOOKS', hooks); }
      } else if (d.ma) {
        const g = docJ('GHEP');
        if (g && g.ma === String(d.ma).trim() && Date.now() < g.het) { duoc = true; P().deleteProperty('GHEP'); }
        else return { ok: false, loi: 'ma_ghep_sai' };
      }
      if (!duoc) return { ok: false, loi: 'can_ma_ghep' };
      token = Utilities.getUuid().replace(/-/g, '');
      may = { tao: Date.now() };
    }
    may.ten = ten; may.ban = String(d.ban || ''); may.file = String(d.file || '').slice(0, 30); may.t = Date.now();
    // Máy Main = máy Cao. Tên máy đầu tiên tick "hiện bảng đầy đủ" thành Main và giữ mãi;
    // máy khác tick thì không được (và báo nhóm hệ thống 1 lần). Đổi Main: sửa MAIN_TEN trong Script Properties.
    let mainTen = P().getProperty('MAIN_TEN');
    if (d.cao && !mainTen) { mainTen = ten; P().setProperty('MAIN_TEN', ten); }
    may.cao = !!d.cao && ten === mainTen;
    ghiJ('MAY|' + token, may);
    if (d.cao && !may.cao) {
      const c = CacheService.getScriptCache();
      if (!c.get('GIA_MAIN|' + ten)) { c.put('GIA_MAIN|' + ten, '1', 21600); tinNhom('he_thong', 'orange', '⚠ Máy "' + ten + '" muốn làm máy Main', 'Máy Main là "' + mainTen + '". Máy này vẫn chạy như máy phụ (chấm nhỏ).', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now())); }
    }
    return { ok: true, token: token, main: may.cao, main_ten: mainTen };
  } finally { lock.releaseLock(); }
}

function laMain(may) { return !!may.cao && may.ten === P().getProperty('MAIN_TEN'); }
// Ghi bản đang chạy + lần cuối thấy máy (chỉ ghi khi đổi bản hoặc đã quá 20 phút, để đỡ tốn lượt ghi)
function ghiBan(may, d) {
  const ban = String(d.ban || '').slice(0, 12), now = Date.now();
  if (d.file && !may.file) may.file = String(d.file).slice(0, 30);
  if ((ban && ban !== may.ban) || now - (may.t || 0) > 20 * 60000) {
    if (ban) may.ban = ban;
    may.t = now;
    const tk = may.token; delete may.token;
    ghiJ('MAY|' + tk, may);
    may.token = tk;
  }
}
function soBan(a, b) {   // so 2 bản: -1 a cũ hơn, 0 bằng, 1 a mới hơn
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const u = x[i] || 0, v = y[i] || 0; if (u !== v) return u < v ? -1 : 1; }
  return 0;
}
// Bảng bản: mỗi tên máy × mỗi script → bản đang chạy (lấy lần thấy mới nhất nếu máy từng đăng ký lại)
function bangBan(now, tatCa) {
  tatCa = tatCa || P().getProperties();
  const gh = banGithub(), mainTen = tatCa.MAIN_TEN || '';
  const may = {};
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('MAY|') !== 0) return;
    let m; try { m = JSON.parse(tatCa[k]); } catch (e) { return; }
    const f = m.file === 'giu-dang-nhap' ? 'giu-dang-nhap-san' : m.file;
    if (!f || !m.ten) return;
    may[m.ten] = may[m.ten] || { ten: m.ten, main: m.ten === mainTen, file: {} };
    const cu = may[m.ten].file[f];
    if (!cu || (m.t || 0) > cu.t) may[m.ten].file[f] = { ban: m.ban || '', t: m.t || 0 };
  });
  const ds = Object.keys(may).map(function (t) {
    const m = may[t];
    m.cuoi = Math.max.apply(null, Object.keys(m.file).map(function (f) { return m.file[f].t; }).concat([0]));
    m.nghi = now - m.cuoi > CFG.NGAY_MAY_NGHI * 86400000;
    Object.keys(m.file).forEach(function (f) { const x = m.file[f]; x.gh = gh[f] || ''; x.moi = !x.gh || !x.ban || soBan(x.ban, x.gh) >= 0; });
    m.du = Object.keys(m.file).every(function (f) { return m.file[f].moi; });
    return m;
  }).sort(function (a, b) { return (b.main - a.main) || (a.nghi - b.nghi) || a.ten.localeCompare(b.ten); });
  return { gh: gh, may: ds, main: mainTen };
}
// GitHub có bản mới → sau 2 tiếng báo nhóm máy nào đã lên/chưa lên, sau 8 tiếng nhắc lần cuối nếu còn máy chưa lên
function kiemBanMoi(now) {
  const gh = banGithub(), ghi = docJ('GH_MOI', {});
  let doi = false;
  Object.keys(gh).forEach(function (f) {
    if (!gh[f]) return;
    if (!ghi[f]) { ghi[f] = { ban: gh[f], luc: now, bao: 9 }; doi = true; return; }   // lần đầu: chỉ ghi nhận, không báo
    if (ghi[f].ban !== gh[f]) { ghi[f] = { ban: gh[f], luc: now, bao: 0 }; doi = true; }
  });
  if (doi) ghiJ('GH_MOI', ghi);
  if (!trongGio(now)) return;
  const canBao = Object.keys(ghi).filter(function (f) { const g = ghi[f]; return g.bao < CFG.GIO_BAO_BAN.length && now - g.luc >= CFG.GIO_BAO_BAN[g.bao] * 3600000; });
  if (!canBao.length) return;
  const bang = bangBan(now);
  const dong = [];
  let conCho = false;
  canBao.forEach(function (f) {
    const g = ghi[f], co = bang.may.filter(function (m) { return !m.nghi && m.file[f]; });
    const len = co.filter(function (m) { return m.file[f].moi; }).map(function (m) { return m.ten + (m.main ? ' (Main)' : ''); });
    const chua = co.filter(function (m) { return !m.file[f].moi; }).map(function (m) { return m.ten + (m.main ? ' (Main)' : '') + ' đang ' + m.file[f].ban + ', thấy lúc ' + gioPhut(m.file[f].t); });
    if (g.bao === 1 && !chua.length) { g.bao = 9; return; }   // lần nhắc: mọi máy đã lên thì thôi
    dong.push('• ' + (CFG.TEN_FILE[f] || f) + ' bản ' + g.ban + '\n   ✅ Đã lên: ' + (len.join(', ') || 'chưa máy nào') + (chua.length ? '\n   ⏳ Chưa lên: ' + chua.join('; ') : ''));
    if (chua.length) conCho = true;
    g.bao = chua.length ? g.bao + 1 : 9;
  });
  ghiJ('GH_MOI', ghi);
  if (!dong.length) return;
  tinNhom('he_thong', conCho ? 'orange' : 'green', (conCho ? '⏳' : '✅') + ' Báo cáo lên bản mới', dong.join('\n') + (conCho ? '\nMáy chưa lên: mở Tampermonkey trên máy đó → Kiểm tra cập nhật.' : ''), '[Hệ thống] nơi tổng · ' + gioPhut(now));
}

function taoMaGhep(may) {
  if (!may.cao) return { ok: false, loi: 'chi_may_cao' };
  const ma = String(Math.floor(100000 + Math.random() * 900000));
  ghiJ('GHEP', { ma: ma, het: Date.now() + 30 * 60000 });
  return { ok: true, ma: ma, het_phut: 30 };
}

// Tín hiệu còn sống: tt = 'ok' (vừa đọc được đơn) | 'dang_xuat' | 'loi' | 'ngoai_gio'
function song(may, d) {
  const san = String(d.san), shop = String(d.shop), nguon = d.nguon === 'nhanh' ? 'nhanh' : 'san';
  if (['shopee', 'tiktok'].indexOf(san) < 0 || ['SMH', 'THHX'].indexOf(shop) < 0) return { ok: false, loi: 'shop_la' };
  const k = ['S', san, shop, nguon, may.token].join('|');
  const cu = docJ(k, {}), now = Date.now(), tt = String(d.tt || 'ok');
  const v = {
    t: now, tt: tt, ten: may.ten, ban: String(d.ban || ''), ck: Math.max(30, Math.min(900, Number(d.ck) || 60)),
    ok: tt === 'ok' ? now : (cu.ok || 0),
    dx: CAN_NGUOI.indexOf(tt) >= 0 ? (CAN_NGUOI.indexOf(cu.tt) >= 0 && cu.dx ? cu.dx : now) : 0,
    ct: String(d.ct || '').slice(0, 80),
  };
  ghiJ(k, v);
  return { ok: true };
}

/* ------------------------------ gửi tin Lark ------------------------------ */
const MA_DON_RE = /\b(?=[0-9A-Z]*\d)(?=[0-9A-Z]*[0-9]{4})[0-9A-Z]{12,20}\b/g;
function maDon(text) { return (String(text || '').match(MA_DON_RE) || []).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
function khoaTrung(dich, text) {
  const s = String(text || '')
    .replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '')
    .replace(/\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g, '')
    .replace(/trong vòng \d+ phút/g, 'trong vòng')
    .replace(/\s+/g, ' ').trim();
  return 'T|' + dich + '|' + sha(s).slice(0, 40);
}

function guiTin(may, d) {
  const hooks = docJ('HOOKS', {});
  const dich = ['don', 'he_thong', 'qua_han'].indexOf(d.dich) >= 0 ? d.dich : 'don';
  const url = hooks[dich] || hooks.don;
  if (!url) return { ok: false, loi: 'chua_co_hook' };
  const text = String(d.text || '');
  const ma = maDon(text);
  const khoa = khoaTrung(dich, text);
  const c = CacheService.getScriptCache();
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (c.get(khoa)) return { ok: true, trung: true };
    c.put(khoa, '1', ma.length ? 21600 : 600);
  } finally { lock.releaseLock(); }
  let body = d.body;
  if (!body || typeof body !== 'object') body = { msg_type: 'text', content: { text: text } };
  let kq = postLark(url, body);
  if (!kq.ok && kq.tuChoi && body.msg_type !== 'text' && text) kq = postLark(url, { msg_type: 'text', content: { text: text } });
  if (!kq.ok) { c.remove(khoa); return { ok: false, loi: kq.loi, tu_choi: !!kq.tuChoi }; }
  if (ma.length && dich !== 'he_thong') ma.forEach(function (m) { c.put('M|' + m, '1', 21600); });
  return { ok: true };
}

function postLark(url, body) {
  try {
    const r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
    let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    const ok = j.code === 0 || j.StatusCode === 0;
    return ok ? { ok: true } : { ok: false, tuChoi: r.getResponseCode() < 500, loi: 'lark ' + r.getResponseCode() + ' ' + String(r.getContentText()).slice(0, 120) };
  } catch (e) { return { ok: false, loi: 'mang: ' + e }; }
}

function theDon(mau, tieuDe, than, chan) {
  const el = [];
  if (than) el.push({ tag: 'markdown', content: than });
  if (chan) el.push({ tag: 'markdown', content: "<font color='grey'>" + chan + '</font>', text_size: 'notation' });
  return { msg_type: 'interactive', card: { schema: '2.0', header: { template: mau, title: { tag: 'plain_text', content: tieuDe } }, body: { elements: el } } };
}
function tinNhom(dich, mau, tieuDe, than, chan) {
  const hooks = docJ('HOOKS', {});
  const url = hooks[dich] || hooks.he_thong;
  if (!url) return { ok: false, loi: 'chua_co_hook' };
  let kq = postLark(url, theDon(mau, tieuDe, than, chan));
  if (!kq.ok) kq = postLark(url, { msg_type: 'text', content: { text: tieuDe + (than ? '\n' + than : '') + ' [Hệ thống]' } });
  return kq;
}

/* ------------------------ đơn dự phòng từ Nhanh.vn ------------------------ */
function donDuPhong(may, d) {
  const ma = String(d.ma || '').trim();
  if (!/^[0-9A-Z]{10,22}$/.test(ma)) return { ok: false, loi: 'ma_la' };
  if (CacheService.getScriptCache().get('M|' + ma)) return { ok: true, da_bao: true };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ds = docJ('CHO_NHANH', []);
    if (ds.some(function (x) { return x.ma === ma; })) return { ok: true, dang_cho: true };
    ds.push({ ma: ma, san: String(d.san || ''), shop: String(d.shop || ''), text: String(d.text || '').slice(0, 600), t: Date.now(), may: may.ten });
    while (ds.length > 60) ds.shift();
    ghiJ('CHO_NHANH', ds);
  } finally { lock.releaseLock(); }
  return { ok: true, cho: true };
}
function xuLyChoNhanh(now) {
  const ds = docJ('CHO_NHANH', []);
  if (!ds.length) return;
  const c = CacheService.getScriptCache(), giu = [];
  ds.forEach(function (x) {
    if (c.get('M|' + x.ma)) return;                                   // máy sàn đã nhắc mã này
    if (now - x.t < CFG.PHUT_GIU_NHANH * 60000) { giu.push(x); return; }
    if (!trongGio(now)) return;                                       // ngoài giờ canh thì bỏ
    const kq = guiTin({ ten: 'Nhanh.vn' }, { dich: 'don', text: x.text });
    if (!kq.ok && !kq.tu_choi && now - x.t < 60 * 60000) giu.push(x);
  });
  ghiJ('CHO_NHANH', giu);
}

/* ------------------- kiểm mỗi phút: shop nào mất canh ------------------- */
function kiemTra() {
  const now = Date.now(), p = P();
  p.setProperty('LAN_KT', String(now));
  try { xuLyChoNhanh(now); } catch (e) { console.log('cho nhanh loi', e); }
  if (phutTrongNgay(now) % 10 === 0) { try { kiemBanMoi(now); } catch (e) { console.log('ban moi loi', e); } }
  const hc = p.getProperty('HC_URL');
  if (hc && phutTrongNgay(now) % 5 === 0) { try { UrlFetchApp.fetch(hc, { muteHttpExceptions: true }); } catch (e) {} }
  const tatCa = p.getProperties();
  const gio = trongGio(now);
  CFG.SHOPS.forEach(function (ss) {
    const san = ss[0], shop = ss[1], tien = 'S|' + san + '|' + shop + '|san|';
    const nguon = [];
    Object.keys(tatCa).forEach(function (k) {
      if (k.indexOf(tien) !== 0) return;
      try { const v = JSON.parse(tatCa[k]); if (now - v.t < 36 * 3600000) nguon.push(v); else p.deleteProperty(k); } catch (e) {}
    });
    const kMat = 'MAT|' + san + '|' + shop;
    let mat = tatCa[kMat] ? JSON.parse(tatCa[kMat]) : null;
    if (!nguon.length) { if (mat) p.deleteProperty(kMat); return; }   // shop chưa có máy nào canh thì bỏ qua
    const coCanh = nguon.some(dangCanh(now));
    if (coCanh || !gio) {
      if (mat && mat.lan > 0 && coCanh) {
        const ai = nguon.filter(dangCanh(now)).map(function (v) { return v.ten; }).join(', ');
        tinNhom('he_thong', 'green', '✅ ' + tenShop(san, shop) + ' · đã có máy canh lại · gián đoạn ' + Math.round((now - mat.tu) / 60000) + ' phút', 'Máy đang canh: ' + ai, '[Hệ thống] nơi tổng · ' + gioPhut(now));
      }
      if (mat) p.deleteProperty(kMat);
      return;
    }
    if (!mat) { mat = { tu: Math.max(now, dauCaHomNay(now)), lan: 0, cuoi: 0 }; ghiJ(kMat, mat); return; }
    const phutMat = (now - mat.tu) / 60000;
    if (phutMat < CFG.PHUT_TRUOC_KHI_GOI || mat.lan >= CFG.SO_LAN_TOI_DA) return;
    if (now - mat.cuoi < CFG.PHUT_GIUA_2_LAN * 60000 - 20000) return;
    mat.lan++; mat.cuoi = now; ghiJ(kMat, mat);
    baoDong(san, shop, nguon, mat, now);
  });
}
function cuaSo(ck) { return Math.max(5 * 60000, 2.2 * (ck || 60) * 1000); }
// Máy còn canh: không ở trạng thái cần người (đăng xuất / xác minh) và lần đọc đơn được gần nhất còn mới.
// Lỗi đọc thoáng qua ('loi') chưa tính là mất canh cho tới khi quá cửa sổ.
const CAN_NGUOI = ['dang_xuat', 'xac_minh'];
function dangCanh(now) { return function (v) { return CAN_NGUOI.indexOf(v.tt) < 0 && now - (v.ok || 0) <= cuaSo(v.ck) && now - v.t <= cuaSo(v.ck); }; }

function moTaNguon(v, now) {
  const p = Math.round((now - v.t) / 60000);
  if (v.tt === 'dang_xuat') return v.ten + ': đăng xuất ' + Math.round((now - (v.dx || v.t)) / 60000) + ' phút';
  if (v.tt === 'xac_minh') return v.ten + ': sàn bắt xác minh (cần người bấm)';
  if (now - v.t > cuaSo(v.ck)) return v.ten + ': im lặng ' + p + ' phút (máy tắt, mất mạng hoặc tab đóng)';
  if (v.tt === 'loi') return v.ten + ': lỗi đọc đơn ' + Math.round((now - (v.ok || v.t)) / 60000) + ' phút' + (v.ct ? ' (' + v.ct + ')' : '');
  return v.ten + ': ' + v.tt;
}

function baoDong(san, shop, nguon, mat, now) {
  const phut = Math.round((now - mat.tu) / 60000);
  const tieuDe = '📞 ' + tenShop(san, shop) + ' · không máy nào canh được ' + phut + ' phút';
  const chiTiet = nguon.map(function (v) { return '- ' + moTaNguon(v, now); }).join('\n');
  // Cao dặn 17/12: tạm chưa gọi, chỉ nhắn nhóm. Bật lại gọi: Script Property GOI_DIEN = 1.
  if (String(P().getProperty('GOI_DIEN') || '') !== '1') {
    tinNhom('he_thong', 'red', tieuDe.replace('📞', '⚠️'), chiTiet,
      '[Hệ thống] nơi tổng · lần ' + mat.lan + '/' + CFG.SO_LAN_TOI_DA + ' · chỉ nhắn nhóm (tắt gọi) · ' + gioPhut(now));
    return;
  }
  const goi = goiCao(tieuDe + '\n' + chiTiet.replace(/^- /gm, ''));
  const chan = '[Hệ thống] nơi tổng · lần ' + mat.lan + '/' + CFG.SO_LAN_TOI_DA + ' · '
    + (goi.ok ? 'đã gọi đổ chuông Cao (' + goi.cach + ')' : 'chưa gọi được: ' + goi.loi) + ' · ' + gioPhut(now);
  tinNhom('he_thong', 'red', tieuDe, chiTiet + (goi.ok ? '' : '\n<at id=all></at>'), chan);
}

/* ----------------------- gọi đổ chuông qua app Lark ----------------------- */
function larkToken() {
  const c = CacheService.getScriptCache(), cu = c.get('LARK_TOKEN');
  if (cu) return cu;
  const p = P(), id = p.getProperty('LARK_APP_ID'), sec = p.getProperty('LARK_APP_SECRET');
  if (!id || !sec) throw new Error('chưa dán LARK_APP_ID / LARK_APP_SECRET');
  const r = JSON.parse(UrlFetchApp.fetch(CFG.LARK + '/open-apis/auth/v3/tenant_access_token/internal',
    { method: 'post', contentType: 'application/json', payload: JSON.stringify({ app_id: id, app_secret: sec }), muteHttpExceptions: true }).getContentText());
  if (r.code !== 0) throw new Error('lấy token lỗi ' + r.code + ' ' + r.msg);
  c.put('LARK_TOKEN', r.tenant_access_token, Math.min(6000, (r.expire || 7200) - 300));
  return r.tenant_access_token;
}
function larkApi(method, path, body) {
  const r = UrlFetchApp.fetch(CFG.LARK + path, {
    method: method, contentType: 'application/json; charset=utf-8', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + larkToken() }, payload: body ? JSON.stringify(body) : undefined,
  });
  let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { j = { code: -1, msg: r.getContentText().slice(0, 120) }; }
  return j;
}
function caoOpenId() {
  const p = P();
  let id = p.getProperty('CAO_OPEN_ID');
  if (id) return id;
  const email = p.getProperty('CAO_EMAIL');
  if (!email) throw new Error('chưa dán CAO_EMAIL hoặc CAO_OPEN_ID');
  const r = larkApi('post', '/open-apis/contact/v3/users/batch_get_id?user_id_type=open_id', { emails: [email] });
  const u = r.data && r.data.user_list && r.data.user_list[0];
  if (r.code !== 0 || !u || !u.user_id) throw new Error('không tìm được Cao theo email (' + r.code + ' ' + r.msg + ')');
  p.setProperty('CAO_OPEN_ID', u.user_id);
  return u.user_id;
}
function goiCao(noiDung) {
  try {
    const id = caoOpenId();
    const m = larkApi('post', '/open-apis/im/v1/messages?receive_id_type=open_id',
      { receive_id: id, msg_type: 'text', content: JSON.stringify({ text: noiDung }) });
    if (m.code !== 0) return { ok: false, loi: 'app nhắn lỗi ' + m.code + ' ' + m.msg };
    const mid = m.data.message_id;
    const r = larkApi('patch', '/open-apis/im/v1/messages/' + mid + '/urgent_phone?user_id_type=open_id', { user_id_list: [id] });
    if (r.code === 0) return { ok: true, cach: 'gọi điện' };
    const r2 = larkApi('patch', '/open-apis/im/v1/messages/' + mid + '/urgent_app?user_id_type=open_id', { user_id_list: [id] });
    if (r2.code === 0) return { ok: true, cach: 'rung trong app, gọi điện lỗi ' + r.code + ' ' + r.msg };
    return { ok: false, loi: 'gọi lỗi ' + r.code + ' ' + r.msg };
  } catch (e) { return { ok: false, loi: String(e.message || e) }; }
}

/* ------------------------- mã OTP từ Gmail (bước C) ------------------------- */
// Máy bị đăng xuất, bấm gửi mã -> hỏi nơi tổng mã mới nhất tới SAU thời điểm bấm.
function layOtp(may, d) {
  const san = d.san === 'tiktok' ? 'tiktok' : 'shopee';
  const sau = Number(d.sau) || (Date.now() - 5 * 60000);
  const q = (san === 'shopee' ? 'from:(shopee) ' : 'from:(tiktok) ') + 'newer_than:1h';
  const tk = ScriptApp.getOAuthToken();
  const h = { Authorization: 'Bearer ' + tk };
  const ds = JSON.parse(UrlFetchApp.fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&q=' + encodeURIComponent(q), { headers: h, muteHttpExceptions: true }).getContentText());
  const list = ds.messages || [];
  for (let i = 0; i < list.length; i++) {
    const m = JSON.parse(UrlFetchApp.fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/' + list[i].id + '?format=full', { headers: h, muteHttpExceptions: true }).getContentText());
    if (Number(m.internalDate) < sau - 30000) continue;
    const den = ((m.payload && m.payload.headers) || []).filter(function (x) { return /^to$/i.test(x.name); }).map(function (x) { return x.value; }).join(' ');
    if (d.tk && den.toLowerCase().indexOf(String(d.tk).toLowerCase()) < 0) continue;
    const chu = (m.snippet || '') + ' ' + layChu(m.payload);
    const k = /(?:mã|code|OTP)[^0-9]{0,40}(\d{4,8})/i.exec(chu) || /\b(\d{6})\b/.exec(chu);
    if (k) return { ok: true, otp: k[1], luc: Number(m.internalDate) };
  }
  return { ok: false, loi: 'chua_co_ma' };
}
function layChu(pl) {
  if (!pl) return '';
  let s = '';
  if (pl.body && pl.body.data && /text\/(plain|html)/.test(pl.mimeType || '')) {
    try { s += Utilities.newBlob(Utilities.base64DecodeWebSafe(pl.body.data)).getDataAsString().replace(/<[^>]+>/g, ' '); } catch (e) {}
  }
  (pl.parts || []).forEach(function (x) { s += ' ' + layChu(x); });
  return s.slice(0, 20000);
}

/* ------------------------------ trang trạng thái ------------------------------ */
function banGithub() {
  const c = CacheService.getScriptCache(), cu = c.get('GH');
  if (cu) return JSON.parse(cu);
  const kq = {};
  CFG.FILES.forEach(function (f) {
    try {
      const r = UrlFetchApp.fetch(CFG.GITHUB + f + '.user.js', { muteHttpExceptions: true });
      const m = /@version\s+([\d.]+)/.exec(r.getContentText().slice(0, 3000));
      kq[f] = m ? m[1] : '';
    } catch (e) { kq[f] = ''; }
  });
  c.put('GH', JSON.stringify(kq), 1800);
  return kq;
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

function htmlBangBan(now, tatCa) {
  const bb = bangBan(now, tatCa);
  const f = CFG.FILES.filter(function (x) { return bb.gh[x] || bb.may.some(function (m) { return m.file[x]; }); });
  let h = '<h3>Máy nào đã lên bản mới</h3><table><tr><th>Máy</th>' + f.map(function (x) { return '<th>' + esc(CFG.TEN_FILE[x] || x) + '<br><small>GitHub ' + esc(bb.gh[x] || '?') + '</small></th>'; }).join('') + '<th>Lần cuối thấy</th></tr>';
  if (!bb.may.length) h += '<tr><td colspan=' + (f.length + 2) + '>Chưa có máy nào nối nơi tổng</td></tr>';
  bb.may.forEach(function (m) {
    h += '<tr' + (m.nghi ? ' style="opacity:.5"' : '') + '><td><b>' + esc(m.ten) + '</b>' + (m.main ? ' ★ Main' : '') + (m.nghi ? ' (nghỉ)' : '') + '</td>'
      + f.map(function (x) { const v = m.file[x]; return !v ? '<td>—</td>' : '<td class="' + (v.moi ? 'ok' : 'loi') + '">' + esc(v.ban || '?') + (v.moi ? ' ✓' : ' ✗') + '</td>'; }).join('')
      + '<td>' + (m.cuoi ? gioPhut(m.cuoi) + ' · ' + Utilities.formatDate(new Date(m.cuoi), CFG.TZ, 'dd/MM') : '—') + '</td></tr>';
  });
  return h + '</table><p>✓ = đã lên bản mới nhất · ✗ = chưa lên · — = máy không cài script đó · mờ = máy không gửi tín hiệu quá ' + CFG.NGAY_MAY_NGHI + ' ngày.</p>';
}

function doGet(e) {
  const now = Date.now(), tatCa = P().getProperties(), gh = banGithub();
  const kt = Number(tatCa.LAN_KT || 0);
  const may = {};
  Object.keys(tatCa).forEach(function (k) { if (k.indexOf('MAY|') === 0) try { may[k.slice(4)] = JSON.parse(tatCa[k]); } catch (x) {} });
  let hang = '';
  CFG.SHOPS.concat([['nhanh', 'Nhanh.vn']]).forEach(function (ss) {
    Object.keys(tatCa).filter(function (k) { return ss[0] === 'nhanh' ? /^S\|[^|]+\|[^|]+\|nhanh\|/.test(k) : k.indexOf('S|' + ss[0] + '|' + ss[1] + '|san|') === 0; }).forEach(function (k) {
      let v; try { v = JSON.parse(tatCa[k]); } catch (x) { return; }
      const tk = k.split('|')[4], m = may[tk] || {}, file = m.file || '';
      const phut = Math.round((now - v.t) / 60000);
      const song = dangCanh(now)(v);
      const moi = gh[file] && v.ban && v.ban !== gh[file];
      hang += '<tr><td>' + esc(ss[0] === 'nhanh' ? 'Nhanh.vn · ' + k.split('|')[2] + ' ' + k.split('|')[1] : tenShop(ss[0], ss[1])) + '</td><td>' + esc(v.ten) + (m.cao ? ' ★' : '')
        + '</td><td class="' + (song ? 'ok' : 'loi') + '">' + esc(song ? 'đang canh' : moTaNguon(v, now).replace(/^[^:]+: /, '')) + '</td><td>' + phut + ' phút trước</td><td'
        + (moi ? ' class="loi"' : '') + '>' + esc(v.ban) + (gh[file] ? (moi ? ' → GitHub ' + esc(gh[file]) : ' ✓') : '') + '</td></tr>';
    });
  });
  const html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nơi tổng canh đơn</title>'
    + '<style>body{font:15px system-ui,sans-serif;margin:16px;color:#151311;background:#f4f2ee}table{border-collapse:collapse;width:100%;background:#fff}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}.ok{color:#14853b;font-weight:700}.loi{color:#c0341d;font-weight:700}</style></head><body>'
    + '<h2>Nơi tổng canh đơn hoả tốc</h2><p>Lần kiểm gần nhất: ' + (kt ? gioPhut(kt) + ' (' + Math.round((now - kt) / 60000) + ' phút trước)' : 'chưa chạy') + ' · '
    + (trongGio(now) ? 'trong giờ canh' : 'ngoài giờ canh') + ' · nơi tổng bản ' + CFG.PHIEN_BAN + '</p>'
    + '<table><tr><th>Shop</th><th>Máy</th><th>Tình trạng</th><th>Tín hiệu</th><th>Bản script</th></tr>' + (hang || '<tr><td colspan=5>Chưa có máy nào gửi tín hiệu</td></tr>') + '</table>'
    + '<p>★ = máy Main (máy Cao). Bản đỏ = máy chưa lên bản mới trên GitHub.</p>' + htmlBangBan(now, tatCa) + '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Nơi tổng canh đơn');
}

/* ------------------------------ cài đặt 1 lần ------------------------------ */
// Chạy hàm này 1 lần (nút Run) để tạo trigger kiểm mỗi phút.
function caiDat() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'kiemTra') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('kiemTra').timeBased().everyMinutes(1).create();
  kiemTra();
  return 'đã cài trigger kiemTra mỗi phút';
}
// Thử gọi đổ chuông Cao (chạy tay để kiểm app CAOA).
function thuGoi() { const k = JSON.stringify(goiCao('🧪 Thử gọi từ nơi tổng canh đơn hoả tốc')); console.log(k); return k; }
