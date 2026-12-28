// ==UserScript==
// @name         TDG-pancake
// @namespace    smh.pancake
// @version      1.4.6
// @whatsnew    Chọn AI chính trong ⚙ (Chọn đường truyền: Gemini hoặc Claude, giống TDG-duoke); AI kia tự làm dự phòng khi AI chính lỗi, hết tiền, quá giờ, trả thiếu hoặc hết lượt Claude trong ngày; báo rõ khi cả 2 đều không dùng được
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js
// @description  Bot gợi ý 3 phương án trả lời khách Zalo (Sơn Mộc Hương & Trầm Hương Hà Xá) trên Pancake – tự học từ nhân viên, tự rà soát mỗi đêm, nghe tin thoại, đọc ảnh, 1 ghi chú/khách, cào hội thoại về Sheet bộ não
// @match        https://pancake.vn/*
// @run-at       document-idle
// @require      https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  if (window.__TDGP_LOADED) return;
  window.__TDGP_LOADED = true;

  // ===================== ⑦ CẤU HÌNH =====================
  const VERSION = '1.4.5';
  const KIEM_TIEN = false; // 1.4.3: tạm tắt tự kiểm nhóm Lark "Tiền vào" (anh Cao 19/12) – nhân viên tự kiểm; bật lại = true
  const CORE_URL = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake-core.js';
  const RAW_DIR = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/';
  const RAW_URL = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js';
  const TITLE = 'TDG-pancake ' + VERSION;
  const DEFAULTS = {
    userName: '', geminiKey: '', model: 'gemini-flash-latest', claudeKey: '', claudeModel: 'claude-haiku-5-5', claudeMax: 150, routeMain: 'gemini', // 1.4.5; 1.4.6 routeMain
    sheetPub: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSyjBVTnCd7pyxmiUCqC8pwHrtMFCDA33764izkiBXqdAklXAyGb4K6AFJbNsVLH690C2DYYjvHHmFH',
    hook: '',
    autoSuggest: true, autoFill: true, autoNote: true, readImages: true, blink: true,
    scrape: true, scrapeDays: 183, kbRefreshMin: 30, waitMin: 5, minimized: false, panelW: 470,
    learn: true, selfReview: true,
    promoSMH: 'Mua đơn từ 150k tặng 1 hộp nụ trầm mix bách xanh\nMua đơn từ 300k tặng 1 vòng trầm chuẩn mix sen 8li\nMua đơn từ 500k tặng 1 hộp nụ cao cấp\nMua đơn từ 1 triệu tặng 1 hộp nụ đặc biệt',
    promoTHHX: 'Mua đơn từ 200k tặng 1 hộp vân mây tiêu chuẩn\nMua đơn từ 400k tặng 1 bịch dăm hoặc 1 hộp nụ cao cấp\nMua đơn từ 1 triệu tặng 1 hộp vân mây VIP\nMua đơn từ 2 triệu tặng 1 hộp nụ VIP + 1 bịch dăm',
    freeshipMin: 100000, hsOpen: false,
    txtDotay: 'Dạ cách đo size cổ tay: Bạn có thể dùng tờ 100K quấn quanh cổ tay như thế này, rồi chụp gửi shop, để shop tư vấn size vừa tay cho mình ạ.',
    txtQr: 'Dạ Shop gửi STK ạ',
  };
  // 1.4.1: đọc localStorage an toàn – dữ liệu hỏng không làm chết cả bot
  const jp = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  // 1.4.4: NHẬT KÝ TẠI MÁY (localStorage 'tdg_nk_pancake') – không ghi tên/SĐT/địa chỉ/nội dung tin khách, không ghi link/khoá
  const NK_KEY = 'tdg_nk_pancake';
  function nk(buoc, kq, o) {
    try {
      o = o || {}; const now = Date.now(); let L = []; try { L = JSON.parse(localStorage.getItem(NK_KEY) || '[]'); if (!Array.isArray(L)) L = []; } catch (e) { L = []; }
      const loi = String(o.loi || '').replace(/https?:\/\/\S+/g, '[link]').replace(/key=[^&\s]+/gi, 'key=[ẩn]').slice(0, 200);
      L.push({ t: now, may: localStorage.getItem('tdgp_machine') || '', ban: typeof VERSION === 'string' ? VERSION : '', buoc: String(buoc).slice(0, 40), kq: kq || 'ok', loi, pa: o.pa || 'A', ms: Math.max(0, Math.round(Number(o.ms) || 0)) });
      L = L.filter((x) => x && now - x.t < 7 * 864e5).slice(-500);
      localStorage.setItem(NK_KEY, JSON.stringify(L));
    } catch (e) { }
  }
  let nkTomC = { at: 0, v: '' };
  const nkTom = () => { if (Date.now() - nkTomC.at < 10000) return nkTomC.v; nkTomC.at = Date.now(); try { const L = JSON.parse(localStorage.getItem(NK_KEY) || '[]'); const n1 = L.filter((x) => x.kq === 'loi' && Date.now() - x.t < 3600e3).length; return (nkTomC.v = `Nhật ký: ${L.length} dòng, ${n1} lỗi 1 giờ qua`); } catch (e) { return ''; } };
  window.tdgNhatKy_pancake = (n) => { try { const L = JSON.parse(localStorage.getItem(NK_KEY) || '[]').slice(-(n || 100)).map((x) => Object.assign({ luc: new Date(x.t).toLocaleString('vi-VN') }, x)); console.table(L); return L.length + ' dòng'; } catch (e) { return 'lỗi đọc nhật ký: ' + e.message; } };
  const hetGio = (ms) => { try { return AbortSignal.timeout(ms); } catch (e) { const ac = new AbortController(); setTimeout(() => ac.abort(), ms); return ac.signal; } };
  // 1.4.1: nhiều tab Pancake trên 1 máy → chỉ 1 tab làm việc nền có gửi tin/ghi ô (tab kia mất 15 giây thì tab khác nhận)
  const TAB_ID = Math.random().toString(36).slice(2);
  const laTabChinh = () => { let l = null; try { l = JSON.parse(localStorage.getItem('tdgp_leader') || 'null'); } catch (e) { } if (!l || l.id === TAB_ID || Date.now() - l.at > 15000) { try { localStorage.setItem('tdgp_leader', JSON.stringify({ id: TAB_ID, at: Date.now() })); } catch (e) { } return true; } return false; };
  const CFG_KEY = 'tdgp_cfg_v1';
  const cfg = Object.assign({}, DEFAULTS, jp(CFG_KEY, {}));
  const saveCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { console.warn('[TDG-pancake] không lưu được cấu hình: ' + e.message); } };
  if (!cfg.promoInit123) { if (!String(cfg.promoTHHX || '').trim()) cfg.promoTHHX = DEFAULTS.promoTHHX; cfg.promoInit123 = 1; saveCfg(); }
  const PAGES = {
    'pzl_109540369391108006': { brand: 'Sơn Mộc Hương', short: 'SMH' },
    'pzl_51032425718211751': { brand: 'Trầm Hương Hà Xá', short: 'THHX' },
  };
  const pageOfConv = (convId) => Object.keys(PAGES).find((p) => String(convId || '').includes(p.replace('pzl_', '_') + '_')) || '';

  // ===================== TIỆN ÍCH =====================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pad = (n) => String(n).padStart(2, '0');
  const nowStr = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  const ddmm = () => { const d = new Date(); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
  // 1.4.4: giờ tin Pancake (UTC, không có Z) → giờ máy (VN) dạng "MM-DD HH:mm" cho AI đọc đúng giờ
  const tLoc = (t) => { const x = String(t || ''); const ms = Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(x) ? x : x + 'Z'); if (isNaN(ms)) return x.slice(5, 16).replace('T', ' '); const d = new Date(ms); return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtT = (ts) => { const d = new Date(Number(ts)); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
  const strip = (s) => norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const STOP = new Set('shop minh ban da a oi co khong ko la cho cua va thi de em anh chi nha nhe voi duoc dc roi nay kia do the nao gi may bao nhieu hoi xin cam on vay ah uh ok oke vang ma nhung hay neu khi luc dang se cung con thoi lam den toi ra vao len hon nhat rat qua cai ne ha hong'.split(' '));
  const toks = (s) => strip(s).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((t) => t.length > 1 && !STOP.has(t));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hash = (s) => { let h = 0; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); };
  function overlap(a, b) { const A = new Set(toks(a)), B = toks(b); if (!A.size || !B.length) return 0; let n = 0; B.forEach((t) => { if (A.has(t)) n++; }); return n / Math.sqrt(A.size * B.length); }
  function similarity(a, b) { const g = (s) => { const t = strip(s).replace(/[^a-z0-9]/g, ''); const m = new Map(); for (let i = 0; i < t.length - 1; i++) { const k = t.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; }; const A = g(a), B = g(b); let inter = 0, tot = 0; A.forEach((v, k) => { tot += v; if (B.has(k)) inter += Math.min(v, B.get(k)); }); B.forEach((v) => { tot += v; }); return tot ? (2 * inter) / tot : 0; }

  // ===================== TRẠNG THÁI + NHẬT KÝ =====================
  const S = { stage: '', log: [], active: null, sg: {}, busy: false, busyAt: 0, busyConv: '', tab: 'goi', tabManual: {}, kb: null, kbStatus: 'chưa tải', err: '', scrape: { on: false, stage: 'chờ', done: 0, total: 0, msgs: 0, unsynced: 0, last: '', err: '' }, waiting: [], waitingAt: 0, hist: [], fb: null, outreach: null, typingAt: 0, sending: false, lastFilled: '', donEdit: {}, force: {}, newVer: '' };
  function log(msg, cls, data) {
    S.log.unshift({ t: nowStr(), msg, cls: cls || '' }); if (S.log.length > 100) S.log.length = 100;
    if (cls === 'err') console.warn('[TDG-pancake]', msg);
    if (data !== false) hookSend({ action: 'log', rows: [[new Date().toISOString(), cfg.userName, cls || 'info', msg, data ? JSON.stringify(data).slice(0, 2000) : '']] });
    renderLog();
  }
  async function timed(name, fn, slowMs) { const t0 = Date.now(); const hid0 = document.hidden; try { const r = await fn(); const ms = Date.now() - t0; if (ms > (slowMs || 15000)) { const sleepy = hid0 || document.hidden || ms > 120000; log(`${name} chậm: ${Math.round(ms / 1000)}s${sleepy ? ' (tab ẩn / máy ngủ – không tính lỗi)' : ''}`, sleepy ? '' : 'warn', sleepy ? false : undefined); } return r; } catch (e) { log(`${name} lỗi sau ${Math.round((Date.now() - t0) / 1000)}s: ${e.message}`, 'err'); throw e; } }

  // ===================== API PANCAKE =====================
  async function api(path, opt) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { const r = await fetch(path, Object.assign({ credentials: 'include', signal: hetGio(30000) }, opt || {})); if (r.status === 429 || r.status >= 500) throw new Error('Pancake bận (' + r.status + ')'); return await r.json(); }
      catch (e) { if (attempt === 3) throw e; await sleep(1500 * attempt + rnd(0, 800)); }
    }
  }
  const custOfConv = (convId) => 'pzl_u_' + String(convId).split('_').pop();
  const IGNORE_ATT = ['reaction', 'pzl_chat_recommended'];
  const SYS_RX = /lời mời kết bạn|vừa kết bạn|đã đồng ý kết bạn|Sinh nhật của|SYSTEM MESSAGE|zalo_system|Hãy gửi lời ch/i;
  // 1.3.2: tin bị xoá / thu hồi – Pancake vẫn giữ nội dung (is_removed) → hiện lại xám ngay chỗ "Tin nhắn này đã bị xóa"
  const DELMSG = {};
  function showRemoved() {
    try {
      document.querySelectorAll('.revoked-text').forEach((el) => {
        const box = el.closest('[id^="message_"]'); if (!box || box.querySelector('.tdg-del')) return;
        const d = DELMSG[box.id.slice(8)]; if (!d) return;
        // 1.3.8: thay chữ "Tin nhắn này đã bị xóa" bằng nội dung cũ (xám, nghiêng, không gạch ngang) + nhãn nhỏ "Đã xoá"
        const ST = 'font-style:italic;color:#9a9a9a';
        const FLAG = '<span style="display:inline-block;font-size:9px;line-height:13px;padding:0 4px;margin-right:4px;border-radius:6px;background:#eceff1;color:#8a8f94;font-style:normal;vertical-align:1px">Đã xoá</span>';
        const att = (d.att || []).map((a) => a.type === 'photo' || a.type === 'image'
          ? `<a href="${esc(a.url)}" target="_blank" style="position:relative;display:inline-block;margin-top:3px"><img src="${esc(a.url)}" style="max-width:150px;max-height:150px;border-radius:6px;filter:grayscale(1);opacity:.55;display:block"></a>`
          : a.url ? `<a href="${esc(a.url)}" target="_blank" style="${ST};display:block">▶ ${a.type === 'audio' ? 'tin thoại' : a.type === 'video' ? 'video' : esc(a.type)}</a>` : `<span style="${ST}">[${esc(a.type)}]</span>`).join('');
        if (!d.text && !att) return;
        const div = document.createElement('div'); div.className = 'tdg-del';
        div.style.cssText = 'font-size:13px;line-height:1.4;white-space:pre-wrap';
        div.innerHTML = `${FLAG}${d.text ? `<span style="${ST}">${esc(d.text)}</span>` : ''}${att ? (d.text ? '' : '<br>') + att : ''}`;
        el.style.display = 'none';
        el.parentNode.insertBefore(div, el.nextSibling);
      });
    } catch (e) { }
  }
  setInterval(showRemoved, 1500);
  async function fetchMsgs(pid, convId, custId, pages) {
    let all = [], seen = new Set(), notes = [], count = 0, sysPhones = [];
    for (let i = 0; i < (pages || 1); i++) {
      const j = await api(`/api/v1/pages/${pid}/conversations/${convId}/messages?customer_id=${encodeURIComponent(custId)}${count ? '&current_count=' + count : ''}`);
      if (!j || j.success === false) throw new Error((j && j.message) || 'không đọc được tin nhắn');
      if (i === 0) notes = (j.notes || []).filter((n) => !n.removed_at).map((n) => ({ id: n.id, msg: String(n.message || ''), at: n.created_at }));
      const ms = (j.messages || []).filter((m) => !seen.has(m.id)); if (!ms.length) break;
      ms.forEach((m) => seen.add(m.id)); all = ms.concat(all); count += ms.length;
      if (pages > 1) await sleep(rnd(400, 900));
    }
    const cust = custOfConv(convId);
    const msgs = all.map((m) => {
      const text = String(m.original_message || m.message || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
      const sys = SYS_RX.test(text) || m.type === 'zalo_system_message';
      // 1.2.8: "Bạn vừa gửi lời mời kết bạn tới SĐT: +84935215829" → đó là SĐT của khách
      const fp = sys && text.match(/kết bạn (?:tới|với)\s*(?:SĐT|số)?\s*:?\s*(\+?84|0)\s*(\d[\d .]{7,11}\d)/i); if (fp) { const ph = '0' + fp[2].replace(/\D/g, ''); if (/^0\d{9}$/.test(ph) && !SHOP_PHONES.includes(ph) && !sysPhones.includes(ph)) sysPhones.push(ph); }
      const att = (m.attachments || []).filter((a) => !IGNORE_ATT.includes(a.type)).map((a) => ({ type: a.type, url: a.url || a.file_url || a.origin_url || (a.payload && a.payload.url) || '', sec: a.seconds || 0, desc: a.type === 'location' ? [a.title || a.name, a.description].filter(Boolean).join(' – ') : '' }));
      const k = sys || (!text && !att.length) ? 2 : String((m.from || {}).id) === cust ? 1 : 0;
      if (m.is_removed && k !== 2) { DELMSG[m.id] = { k, text, att, t: m.inserted_at }; const dk = Object.keys(DELMSG); if (dk.length > 3000) dk.slice(0, dk.length - 2500).forEach((x) => delete DELMSG[x]); } // 1.4.4: giới hạn bộ nhớ
      return { id: m.id, t: m.inserted_at, k, del: !!m.is_removed, text: text || (att.find((a) => a.type === 'location') ? '[Khách gửi vị trí] ' + att.find((a) => a.type === 'location').desc : ''), att };
    }).filter((m) => m.k !== 2);
    return { msgs, notes, sysPhones };
  }

  // ===================== ① HỘI THOẠI ĐANG MỞ =====================
  function reactState() {
    const ta = document.getElementById('replyBoxComposer'); if (!ta) return null;
    const fk = Object.keys(ta).find((k) => k.startsWith('__reactFiber')); let f = ta[fk];
    for (let i = 0; i < 60 && f; i++) {
      const mp = f.memoizedProps;
      if (mp && typeof mp === 'object' && typeof mp.selectedConv === 'string' && mp.chatMenuProps) {
        const sc = mp.chatMenuProps.selectedCustomer || {};
        return { convId: mp.selectedConv, pid: String(mp.chatMenuProps.currentPageId || ''), custId: sc.id || sc.customer_id || '', name: sc.name || '', token: (mp.auth && mp.auth.accessToken) || '', live: Array.isArray(mp.messages && mp.messages.data) ? mp.messages.data : null };
      }
      f = f.return;
    }
    return null;
  }
  function domNick() { const el = document.querySelector('.conversation-list-item.selected .name-text'); return el ? el.textContent.trim() : ''; }
  let lastKey = '';
  function watchActive() {
    const st = reactState();
    if (!st || !st.convId) { if (S.active) { S.active = null; render(); } lastKey = ''; return; }
    const pid = pageOfConv(st.convId) || st.pid;
    const key = pid + '|' + st.convId;
    const lastLive = st.live && st.live.length ? st.live[st.live.length - 1].id : '';
    if (key !== lastKey) {
      lastKey = key;
      if (S.active && S.active.convId !== st.convId) S.hist.push(S.active.convId);
      S.active = { convId: st.convId, pid, custId: st.custId, name: st.name || domNick(), page: PAGES[pid] || null, token: st.token, lastLive, opened: Date.now() };
      S.err = ''; S.fb = null; S.outreach = null;
      if (!S.tabManual[st.convId]) S.tab = 'goi';
      render();
      if (!PAGES[pid]) { log('Hội thoại không thuộc 2 Zalo → bỏ qua', '', false); return; }
      if (!st.custId) { log('Không lấy được mã khách – chưa soạn', 'warn'); return; }
      onConversation(false);
    } else if (S.active && lastLive && lastLive !== S.active.lastLive) {
      S.active.lastLive = lastLive; if (st.custId) S.active.custId = st.custId;
      onConversation(true);
    }
  }

  // ===================== ⑤ KHO TRI THỨC =====================
  function parseCSV(text) { const rows = []; let row = [], cell = '', q = false; for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch; } if (cell.length || row.length) { row.push(cell); rows.push(row); } return rows; }
  function rowsToObjects(rows) { if (!rows.length) return []; const h = rows[0].map((x) => norm(x)); return rows.slice(1).filter((r) => r.some((c) => c && c.trim())).map((r) => { const o = {}; h.forEach((k, i) => { o[k] = (r[i] || '').trim(); }); return o; }); }
  const col = (o, ...names) => { for (const n of names) { const nn = norm(n); const keys = Object.keys(o); const k = keys.find((x) => x === nn) || keys.find((x) => x.startsWith(nn)); if (k) return o[k]; } return ''; };
  const WANT = ['SHOP', 'GIỌNG ĐIỆU', 'CHÍNH SÁCH', 'NHÓM SẢN PHẨM', 'SẢN PHẨM', 'HỎI–ĐÁP', 'KHUYẾN MÃI', 'PANCAKE – CHÍNH SÁCH', 'PANCAKE – GIỌNG ĐIỆU', 'PANCAKE – HỎI–ĐÁP', 'PANCAKE – GIÁ', 'PANCAKE – TÊN SP'];
  const KB_KEY = 'tdgp_kb_v1';
  let kbLoading = null; // 1.4.4: 1 lượt tải kho cùng lúc (trước đây mạng treo thì lượt 5 phút sau chồng lên)
  function loadKB(force) {
    if (kbLoading) return kbLoading;
    kbLoading = loadKB0(force).finally(() => { kbLoading = null; });
    return kbLoading;
  }
  async function loadKB0(force) {
    const cached = jp(KB_KEY, null); const tKb = Date.now();
    if (!force && cached && Date.now() - cached.at < cfg.kbRefreshMin * 60000) { S.kb = cached; S.kbStatus = kbSummary(); renderCfgInfo(); return; }
    S.kbStatus = 'đang tải…'; renderCfgInfo();
    await timed('Tải kho tri thức', async () => {
      const base = cfg.sheetPub.replace(/\/(pubhtml|pub).*$/, '');
      // 1.2.3: danh sách bảng (trang pubhtml rất nặng vì có cả bảng CHAT) chỉ tải lại mỗi 12 tiếng; các bảng tải song song
      const GK = 'tdgp_kb_gids'; let gc = null; try { gc = JSON.parse(localStorage.getItem(GK) || 'null'); } catch (e) { }
      let names = gc && gc.base === base && Date.now() - gc.at < 12 * 3600e3 && !force ? gc.names : null;
      if (!names) {
        const html = await (await fetch(base + '/pubhtml?t=' + Date.now(), { signal: hetGio(40000) })).text();
        names = [...html.matchAll(/\{name: "([^"]+)", pageUrl: "[^"]*?gid=(\d+)/g)].map((m) => ({ name: m[1], gid: m[2] }));
        if (!names.length) throw new Error('Không đọc được danh sách bảng của Sheet');
        try { localStorage.setItem(GK, JSON.stringify({ base, at: Date.now(), names })); } catch (e) { }
      }
      const nk = (s) => strip(s).replace(/[^a-z0-9]/g, ''); const tabs = {};
      await Promise.all(WANT.map(async (w) => {
        const t = names.find((n) => nk(n.name) === nk(w)) || (w.startsWith('PANCAKE') ? null : names.find((n) => nk(n.name).startsWith(nk(w)) && !/thật|that/i.test(n.name) && !/^pancake/i.test(n.name)));
        if (!t) return;
        try { tabs[w] = rowsToObjects(parseCSV(await (await fetch(base + '/pub?output=csv&gid=' + t.gid, { signal: hetGio(40000) })).text())); } catch (e) { }
      }));
      const kb = { at: Date.now() };
      kb.voice = {}; (tabs['GIỌNG ĐIỆU'] || []).forEach((o) => { kb.voice[col(o, 'thương hiệu')] = col(o, 'hồ sơ giọng'); });
      kb.voiceP = {}; (tabs['PANCAKE – GIỌNG ĐIỆU'] || []).forEach((o) => { kb.voiceP[col(o, 'thương hiệu')] = col(o, 'hồ sơ giọng', 'nội dung'); });
      kb.policies = (tabs['CHÍNH SÁCH'] || []).map((o) => ({ th: col(o, 'thương hiệu'), muc: col(o, 'mục'), nd: col(o, 'nội dung') })).filter((p) => p.nd);
      kb.policiesP = (tabs['PANCAKE – CHÍNH SÁCH'] || []).map((o) => ({ th: col(o, 'thương hiệu'), muc: col(o, 'mục'), nd: col(o, 'nội dung') })).filter((p) => p.nd);
      kb.groups = (tabs['NHÓM SẢN PHẨM'] || []).map((o) => ({ th: col(o, 'thương hiệu'), nhom: col(o, 'nhóm'), mota: col(o, 'mô tả nhóm'), thanhphan: col(o, 'thành phần'), quycach: col(o, 'kích thước'), cachdung: col(o, 'cách dùng'), baoquan: col(o, 'bảo quản') })).filter((g) => g.nhom);
      kb.products = (tabs['SẢN PHẨM'] || []).map((o) => ({ th: col(o, 'thương hiệu'), nhom: col(o, 'nhóm'), ten: col(o, 'tên đầy đủ'), tenngan: col(o, 'tên ngắn'), gia: col(o, 'khoảng giá'), phanloai: col(o, 'phân loại'), diemrieng: col(o, 'điểm riêng') })).filter((p) => p.ten);
      kb.faq = (tabs['HỎI–ĐÁP'] || []).concat(tabs['PANCAKE – HỎI–ĐÁP'] || []).map((o) => ({ th: col(o, 'thương hiệu'), hoi: col(o, 'câu hỏi', 'khách hỏi'), dap: col(o, 'câu trả lời', 'shop trả lời') })).filter((q) => q.hoi && q.dap);
      kb.names = (tabs['PANCAKE – TÊN SP'] || []).map((o) => ({ goi: col(o, 'gọi là', 'khách gọi'), chuan: col(o, 'tên chuẩn') })).filter((x) => x.goi && x.chuan); // 1.4.5
      kb.prices = (tabs['PANCAKE – GIÁ'] || []).map((o) => ({ th: col(o, 'thương hiệu'), sp: col(o, 'sản phẩm'), gia: col(o, 'giá'), ghichu: col(o, 'ghi chú') })).filter((p) => p.sp);
      kb.web = await giaWeb(force);
      kb.promos = (tabs['KHUYẾN MÃI'] || []).filter((o) => col(o, 'đang chạy')).map((o) => ({ th: col(o, 'thương hiệu'), ct: col(o, 'chương trình'), ad: col(o, 'áp dụng') }));
      kb.hasPancake = !!(kb.policiesP.length || Object.keys(kb.voiceP).length);
      S.kb = kb; try { localStorage.setItem(KB_KEY, JSON.stringify(kb)); } catch (e) { }
      if (!tabs['PANCAKE – GIÁ'] && names === (gc || {}).names) localStorage.removeItem(GK);
      S.kbStatus = kbSummary(); log('Đã tải kho: ' + S.kbStatus, 'ok', false); nk('tai_kho', 'ok', { ms: Date.now() - tKb });
    }, 45000).catch((e) => { S.kbStatus = 'lỗi: ' + e.message; if (cached) { S.kb = cached; S.kbStatus += ' (dùng bản cũ)'; } nk('tai_kho', 'loi', { loi: e.message, pa: cached ? 'B' : 'C', ms: Date.now() - tKb }); });
    renderCfgInfo();
  }
  // 1.3.1: giá web sonmochuong.com (Apps Script đọc trang sản phẩm + giá từng size, lưu 6 giờ); lỗi → dùng bản lưu gần nhất / bảng PANCAKE – GIÁ
  const GW_KEY = 'tdgp_giaweb';
  async function giaWeb(force) {
    let c = null; try { c = JSON.parse(localStorage.getItem(GW_KEY) || 'null'); } catch (e) { }
    if (c && !force && Date.now() - c.got < 6 * 3600e3) return c;
    if (!cfg.hook) return c;
    const t0 = Date.now();
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'giaweb=1&t=' + Date.now(), { signal: hetGio(45000) })).json();
      if (!j || !j.ok || !Array.isArray(j.lines) || !j.lines.length) throw new Error((j && j.error) || 'Apps Script chưa có phần giá web');
      const o = { got: Date.now(), at: j.at, lines: j.lines, cu: !!j.cu }; try { localStorage.setItem(GW_KEY, JSON.stringify(o)); } catch (e) { }
      log(`Đã tải giá web sonmochuong.com: ${j.lines.length} sản phẩm (${Math.round((Date.now() - t0) / 1000)}s)${j.cu ? ' – web đang lỗi, dùng bản lưu gần nhất' : ''}`, 'ok', false); return o;
    } catch (e) { log('Không lấy được giá web (' + e.message + ') → dùng bảng PANCAKE – GIÁ' + (c ? ' + giá web lưu lúc ' + fmtT(c.got) : ''), 'warn', false); nk('gia_web', 'loi', { loi: e.message, pa: 'B', ms: Date.now() - t0 }); return c; }
  }
  function kbSummary() { const k = S.kb; if (!k) return 'chưa tải'; return `${k.products.length} SP · ${k.faq.length} hỏi–đáp · ${k.policies.length + k.policiesP.length} chính sách${k.hasPancake ? ' · có bộ não Pancake' : ' · kiến thức tạm'}`; }

  // ===================== TỰ HỌC (bài học từ nhân viên, dùng chung mọi máy qua Sheet) =====================
  // Bảng PANCAKE – BÀI HỌC: Mã | Thời gian | Người dạy | Kênh | Loại | Nhóm | Tình huống (khách nhắn) | Bot đã soạn | Câu đúng / bài học | Lý do | Mã hội thoại | Dùng
  const LES_KEY = 'tdgp_lessons_v1';
  const LEARN = Object.assign({ at: 0, list: [], local: [] }, jp(LES_KEY, {}));
  const NOTCUST_KEY = 'tdgp_notcust_v1'; const notCust = jp(NOTCUST_KEY, {});
  const saveNotCust = () => { try { localStorage.setItem(NOTCUST_KEY, JSON.stringify(notCust)); } catch (e) { } };
  const saveLearn = () => { try { LEARN.local = LEARN.local.slice(-300); localStorage.setItem(LES_KEY, JSON.stringify({ at: LEARN.at, list: LEARN.list.slice(-3000), local: LEARN.local })); } catch (e) { } };
  const allLessons = () => { const ids = new Set(LEARN.list.map((l) => l.id)); return LEARN.list.concat(LEARN.local.filter((l) => !ids.has(l.id))); };
  const rowToLesson = (r) => (!r || !r[0] || /^(không|ko|bỏ|no)/i.test(String(r[11] || '')) ? null : { id: String(r[0]), ts: Date.parse(r[1]) || 0, who: r[2] || '', br: r[3] || '', type: r[4] || '', nhom: r[5] || '', q: r[6] || '', bot: r[7] || '', a: r[8] || '', why: r[9] || '', conv: r[10] || '' });
  function applyNotCust() {
    allLessons().filter((l) => l.conv && /phải khách|là khách/.test(l.type)).sort((a, b) => a.ts - b.ts).forEach((l) => { if (l.type === 'không phải khách') notCust[l.conv] = l.why || 'không phải khách'; else delete notCust[l.conv]; });
    saveNotCust(); wrongCache = null;
  }
  async function loadLessons(force) {
    if (!cfg.hook || (!force && Date.now() - LEARN.at < 15 * 60000)) return;
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'lessons=1&t=' + Date.now(), { signal: hetGio(45000) })).json();
      if (!j || !j.ok || !Array.isArray(j.rows)) throw new Error((j && j.error) || 'Apps Script chưa có phần bài học');
      LEARN.list = j.rows.map(rowToLesson).filter(Boolean); LEARN.at = Date.now();
      const ids = new Set(LEARN.list.map((l) => l.id)); LEARN.local = LEARN.local.filter((l) => !ids.has(l.id) && Date.now() - l.ts < 3 * 864e5);
      applyNotCust(); saveLearn(); renderCfgInfo(); loadProfiles();
    } catch (e) { LEARN.at = Date.now() - 10 * 60000; log('Không tải được bài học: ' + e.message, 'warn', false); nk('bai_hoc', 'loi', { loi: e.message, pa: 'B' }); }
  }
  function addLesson(o) {
    if (!cfg.learn && !/phải khách|là khách/.test(o.type)) return;
    if (o.type === 'mẫu câu') {
      o.q = cleanQ(o.q); if (!o.q || JUNK_Q.test(o.q) || isTrivial(o.a)) { log('Bỏ bài học rác (tin hệ thống / câu xã giao)', '', false); return; }
      if (PRICE_POLICY_RX.test(o.a)) { o.type = 'chờ duyệt (giá/chính sách)'; o.why = (o.why ? o.why + ' · ' : '') + 'chạm giá/chính sách – Cao duyệt rồi mới học'; }
    }
    const l = Object.assign({ id: 'L' + Date.now().toString(36) + rnd(100, 999), ts: Date.now(), who: cfg.userName || '?', br: '', type: '', nhom: '', q: '', bot: '', a: '', why: '', conv: '' }, o);
    LEARN.local.push(l); saveLearn(); if (/phải khách|là khách|sửa đơn/.test(l.type)) applyNotCust();
    hookSend({ action: 'lesson', rows: [[l.id, new Date(l.ts).toISOString(), l.who, l.br, l.type, l.nhom, String(l.q).slice(0, 800), String(l.bot).slice(0, 1500), String(l.a).slice(0, 1500), l.why, l.conv, /^chờ duyệt/.test(l.type) ? 'Chờ duyệt' : 'Có']] });
    log(`📚 Bot học thêm (${l.type}): ${String(l.a || l.why).slice(0, 70)}`, 'ok', false);
  }
  // Giá trị nhân viên đã sửa lại trong tin đơn (vd địa chỉ Shop bị lấy nhầm) → lần sau không lấy nữa
  let wrongCache = null;
  function wrongVals() {
    if (wrongCache) return wrongCache;
    const w = { dc: new Set(), sdt: new Set() };
    allLessons().filter((l) => l.type === 'sửa đơn').forEach((l) => { const b = parseOrderBlock(l.bot) || {}, a = parseOrderBlock(l.a) || {}; ['dc', 'sdt'].forEach((k) => { if (b[k] && norm(b[k]) !== norm(a[k] || '')) w[k].add(norm(b[k])); }); });
    return (wrongCache = w);
  }
  function learnedFix(d) { try { const w = wrongVals(); if (d.dc && w.dc.has(norm(d.dc))) d.dc = ''; if (d.sdt && w.sdt.has(norm(d.sdt))) d.sdt = ''; } catch (e) { } return d; }
  function lessonsFor(br, text) {
    const L = allLessons().filter((l) => l.br === br);
    const sim = L.filter((l) => /mẫu câu|sửa sai/.test(l.type) && l.q && (l.a || l.why)).map((l) => ({ l, s: overlap(text, l.q) })).filter((x) => x.s > 0.25).sort((a, b) => b.s - a.s || b.l.ts - a.l.ts).slice(0, 6).map((x) => x.l);
    const gen = L.filter((l) => l.type === 'sửa sai' && !sim.includes(l)).slice(-6);
    const out = [];
    if (sim.length) out.push(`\n## BÀI HỌC NHÂN VIÊN ĐÃ DẠY (ưu tiên CAO NHẤT – tình huống giống thì trả lời theo đây)\n${sim.map((l) => `Khách: ${l.q}\n${l.bot ? 'Bot từng soạn (chưa đúng): ' + l.bot.slice(0, 200) + '\n' : ''}Nhân viên dạy: ${l.a || '(không ghi câu)'}${l.why ? ' — lý do: ' + l.why : ''}`).join('\n\n')}`);
    if (gen.length) out.push(`\n## LỖI BOT TỪNG MẮC – TRÁNH LẶP LẠI\n${gen.map((l) => `- ${l.why || 'sai'}${l.a ? ': nên nói "' + l.a.slice(0, 160) + '"' : ''}`).join('\n')}`);
    return out.join('\n');
  }

  // ===================== HỌC CÁCH NÓI TỪ CHAT CŨ =====================
  let PAIRS = [], PSTAT = { chot: 0, vui: 0, xau: 0 };
  const NEG_RX = /thất vọng|lừa đảo|(?<!đánh\s)(?<!\p{L})(lừa|chán|bực)(?!\p{L})|tệ quá|quá tệ|không bao giờ mua|ko mua nữa|không mua nữa|làm ăn kiểu|kém quá|1 sao|một sao|phốt|báo cáo shop/iu;
  const HAPPY_RX = /cảm ơn|cám ơn|thanks|tks|ok|oke|tốt|đẹp|ưng|thích|hài lòng|nhận được rồi|❤|👍|🥰|😍/i;
  async function buildPairs() {
    const out = []; const idx = {};
    await DB.each('conv', (c) => {
      if (!c.msgs) return;
      const ms = c.msgs.filter((m) => m.k !== 2 && (m.text || m.att));
      try { const phs = new Set(); let ords = 0; const seenV = new Set(); ms.forEach((m) => { if (m.k === 1 && m.text) phonesIn(m.text).forEach((x) => phs.add(x)); if (m.k === 0 && m.text && isOrderBlock(m.text)) { const d = parseOrderBlock(m.text); if (d) { if (d.sdt) phs.add(d.sdt); const kv = norm(d.viec).slice(0, 50); if (!seenV.has(kv) && !/^(đổi|thu hồi|gửi bù|bù)/i.test(d.viec || '')) { seenV.add(kv); ords++; } } } }); phs.forEach((x) => { if (!SHOP_PHONES.includes(x)) (idx[x] = idx[x] || []).push({ conv: c.id, br: c.br, name: c.name, orders: ords, lastT: c.t }); }); } catch (e) { }
      const orderIdx = ms.findIndex((m) => m.k === 0 && m.text && isOrderBlock(m.text));
      const custs = ms.filter((m) => m.k === 1 && m.text);
      const neg = custs.some((m) => NEG_RX.test(m.text));
      const lastC = custs[custs.length - 1];
      const happy = !neg && !!lastC && HAPPY_RX.test(lastC.text);
      for (let i = 0; i < ms.length; i++) {
        const m = ms[i]; if (m.k !== 1 || !m.text || m.text.length < 4 || SYS_RX.test(m.text)) continue;
        const rep = []; let j = i + 1;
        while (j < ms.length && ms[j].k === 0) { if (ms[j].text && !isOrderBlock(ms[j].text)) rep.push(ms[j].text); j++; }
        const res = orderIdx > i ? 'chốt' : neg ? 'xấu' : happy ? 'vui' : '';
        if (rep.length) out.push({ br: c.br, q: m.text.slice(0, 300), a: rep.join(' / ').slice(0, 500), res });
      }
    });
    PAIRS = out.slice(-20000);
    Object.keys(PHONE_IDX).forEach((k) => delete PHONE_IDX[k]); Object.assign(PHONE_IDX, idx);
    PSTAT = { chot: PAIRS.filter((p) => p.res === 'chốt').length, vui: PAIRS.filter((p) => p.res === 'vui').length, xau: PAIRS.filter((p) => p.res === 'xấu').length };
    log(`Đã nạp ${PAIRS.length} cặp hỏi–đáp từ chat cũ (${PSTAT.chot} dẫn tới chốt đơn, ${PSTAT.vui} khách hài lòng, ${PSTAT.xau} bị loại vì khách không vui)`, '', false);
  }
  const similarPairs = (br, text, n) => PAIRS.filter((p) => p.br === br && p.res !== 'xấu').map((p) => ({ p, s: overlap(text, p.q) * (p.res === 'chốt' ? 1.35 : p.res === 'vui' ? 1.15 : 1) })).filter((x) => x.s > 0.22).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.p);

  // ===================== MÃ ĐƠN · SĐT · ĐỊA CHỈ · TIN TẠO ĐƠN =====================
  const RX_SHOPEE = /\b\d{6}[A-Z0-9]{8}\b/, RX_TIKTOK = /\b5\d{17}\b/, RX_TRACK = /\b(SPXVN\d{8,}[A-Z]?|VNGH\d{6,}[A-Z]?|GHN[A-Z0-9]{6,}|GHTK[A-Z0-9.]{6,}|\d{12}LEX)\b/i;
  const RX_PHONE = /(?<!\d)(?:\(?\+?84\)?|0)(?:[\s.\-]?\d){9}(?!\d)/g;
  // Địa chỉ + SĐT của Shop: KHÔNG BAO GIỜ là thông tin khách
  const SHOP_PHONES = ['0935907634', '0762222448', '0774222448', '0962222448'];
  const SHOP_NAME_RX = /phan\s*b[aá]\s*c(a|ao)\b|^shop\b|sơn mộc hương|trầm hương hà xá/i;
  const SHOP_ADDR_RX = /3\s*\/\s*29\s*e?\b|182\s*(\/\s*3\s*\/\s*29|lã xuân oai)|lã xuân oai[^\n]{0,20}\b182\b|đường\s*(số\s*)?182[^\n]{0,40}tăng nhơn|76\s*đường\s*(số\s*)?2[^\n]{0,40}vạn phúc|15\s*\/\s*15[^\n]{0,30}tăng phú/i;
  const isShopAddr = (t) => SHOP_ADDR_RX.test(String(t || ''));
  const ADDR_RX = /(phường|xã|quận|huyện|tỉnh|thành phố|tp\.?\s|thị xã|thị trấn|thôn|ấp|khu phố|\bkp\b|khóm|đường|hẻm|ngõ|ngách|số nhà|\bsn\b|tổ \d|chung cư|toà|tòa|lô |\d+\s*\/\s*\d+)/i;
  const CHAT_LINE_RX = /^(dạ|vâng|hôm nay|nay shop|nhờ|cảm ơn|shop (gửi|sẽ|lên|đi)|mình|bạn ơi|anh ơi|chị ơi)(\s|$)|dự kiến|nhận được (hàng|ạ)|kiểm tra (giúp|xem)|đúng chưa|nha ạ$/i;
  function findCodes(text) {
    const t = String(text || '').toUpperCase(); const out = {};
    let m = t.match(RX_TRACK); if (m) out.track = m[0];
    m = t.match(RX_TIKTOK); if (m) out.order = m[0], out.san = 'tiktok';
    if (!out.order) { m = t.match(RX_SHOPEE); if (m && !/^SPXVN/.test(m[0])) out.order = m[0], out.san = 'shopee'; }
    return out;
  }
  function phonesIn(text, keepShop) { return [...String(text || '').matchAll(RX_PHONE)].map((m) => m[0].replace(/[^\d+]/g, '')).map((p) => p.replace(/^\+?84/, '0')).filter((p) => /^0\d{9}$/.test(p) && (keepShop || !SHOP_PHONES.includes(p))); }
  const isOrderBlock = (t) => { const L = String(t || '').split('\n').filter((x) => x.trim()); return L.length >= 4 && phonesIn(t).length > 0 && /thu cod|thu hộ|tổng|ship|đổi|gửi|tặng|thu hồi|\d+\s*(hộp|vòng|sợi|kg|bịch|túi|cây|bộ|mặt|hạt|đốt)/i.test(t); };
  // 1.4.5: câu chat lẫn vào dòng sản phẩm ("Để Shop lên đơn thu hồi…", "nhờ … giúp ạ") – không mở đầu bằng số lượng
  const laCauChat = (x) => !/^\d/.test(x) && /(?<![\p{L}])(ạ|nhé|nha|giúp|giùm|shop|bạn|anh|chị|em|mình|để|nhờ|cảm ơn|vui lòng|hẹn)(?![\p{L}])/iu.test(x);
  // Tách tin tạo đơn (nhân viên hay chép lại trong chat / ghi chú) thành từng phần
  function parseOrderBlock(t) {
    const L = String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const pi = L.findIndex((x) => phonesIn(x).length); if (pi < 0) return null;
    const d = { ten: '', sdt: phonesIn(L[pi])[0], dc: '', viec: '', qua: '', thu: '', ma: '' };
    const isThu = (x) => /thu cod|thu hộ|tổng (cod|tiền)|^tổng\b|miễn phí ship|freeship|free ship|phí ship|đã chuyển khoản|^\d+k?\s*[+*x×]\s*\d+|=\s*\d+\s*k\b/i.test(x);
    const isQua = (x) => /^(tặng|gửi tặng|kèm)(\s|$)/i.test(x);
    const PROD_RX = /(vòng|chuỗi|nhang|nụ trầm|\bnụ\b|lu thống|bách xanh|\d+\s*li\b|\bhạt\b|mặt phật|trụ trúc|charm|\bthan\b|lư xông)/iu;
    const UNIT = '(kg|g|gr|gram|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|mặt|hạt|đốt|lọ|gói|chuỗi|miếng|thác|đế|lư|bình|chai|set|cặp|que|thẻ|ống|cuộn|khoanh|lách|trụ|charm|dây)';
    const isProd = (x) => new RegExp('^\\d+([.,]\\d+)?\\s*(x\\s*)?' + UNIT + '(?=[\\s,.:]|$)', 'iu').test(x) || /^(đổi|thu hồi|gửi bù|gửi đi|gửi lại|gửi thêm|giao|lấy về|lấy|bù)(?=[\s:,.]|$)/iu.test(x) || (/\b(SMH|THHX)\b/.test(x) && !ADDR_RX.test(x)) || (PROD_RX.test(x) && !ADDR_RX.test(x));
    const head = L.slice(0, pi);
    const codeLine = head.find((x) => findCodes(x).order || /^zalo\b/i.test(x));
    if (codeLine) { const c = findCodes(codeLine); if (c.order) d.ma = c.order; }
    const others = head.filter((x) => x !== codeLine && !findCodes(x).order);
    // dòng trước SĐT có thể là tên HOẶC địa chỉ (có người ghi địa chỉ trước SĐT)
    const headAddr = others.filter((x) => ADDR_RX.test(x) && x.length > 12);
    const nameLine = others.filter((x) => !headAddr.includes(x)).pop();
    if (nameLine) d.ten = nameLine.replace(/^(tên|người nhận)\s*[:：]?\s+/i, '').replace(/^khách\s*[:：]\s*/i, '').replace(/\s*(sđt|sdt|số điện thoại|đt)\s*[:：]?.*$/i, '').trim();
    const pLine = L[pi].replace(RX_PHONE, ' ').replace(/(sđt|sdt|số điện thoại|đt)\s*[:：]?/gi, ' ').replace(/[()+]/g, ' ').trim();
    if (!d.ten && pLine && pLine.length < 40 && !ADDR_RX.test(pLine)) d.ten = pLine.replace(/^[\s,.\-_:]+|[\s,.\-_:]+$/g, '');
    const rest = L.slice(pi + 1);
    let i = 0; const dcL = headAddr.map((x) => x.replace(/^(địa chỉ|đ\/c|dc)\s*[:：]?\s*/i, ''));
    while (rest[i] && !isThu(rest[i]) && !isQua(rest[i]) && !isProd(rest[i]) && !CHAT_LINE_RX.test(rest[i]) && dcL.length < 3) { dcL.push(rest[i].replace(/^(địa chỉ|đ\/c|dc)\s*[:：]?\s*/i, '')); i++; }
    d.dc = dcL.join(', ');
    const viec = [];
    for (; i < rest.length; i++) { const x = rest[i]; if (/^(đóng gói|khách dặn)\s*[:：]/i.test(x)) { d.dong = x.replace(/^(đóng gói|khách dặn)\s*[:：]\s*/i, ''); continue; } if (isThu(x)) d.thu = d.thu ? d.thu + ' ' + x : x; else if (isQua(x)) d.qua = d.qua ? d.qua + ', ' + x : x; else if (CHAT_LINE_RX.test(x) && !isProd(x)) continue; else if (!isProd(x) && laCauChat(x)) { d.ghi = d.ghi ? d.ghi + ' / ' + x : x; continue; } else { const mc = x.match(/^([^:：\d]{3,40})[:：]\s*(\S.*)$/u); viec.push(mc && laCauChat(mc[1]) && !/^(gửi|thu hồi|lấy về|tặng|bù)/iu.test(mc[1]) ? mc[2] : x); } } // 1.4.5: "Shop sẽ giao bạn: 108 …" → bỏ phần câu chat trước dấu : // 1.4.5: câu chat không phải sản phẩm → ghi chú
    d.viec = viec.join('\n');
    if (isShopAddr(d.dc)) d.dc = '';
    return d;
  }
  // ===================== 1.4.5: ĐƠN HIỆN TẠI (không lấy nhầm đơn cũ) =====================
  // Mốc "đơn đã xong" = mới nhất trong: lần Gửi Lark, Shop gửi mã vận đơn trong chat, đơn SPX gửi đi được tạo.
  // Khối tạo đơn / ghi chú / tin chốt TRƯỚC mốc mà SAU mốc khách lại hỏi mua → đơn cũ: chỉ lấy tên/SĐT/địa chỉ, không lấy sản phẩm/quà/tiền.
  const tsOf = (v) => { if (typeof v === 'number' || /^\d+$/.test(String(v || ''))) { const x = Number(v); return x < 1e12 ? x * 1000 : x; } const t = String(v || ''); return Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(t) ? t : t + 'Z') || 0; };
  const BUY_RX = /\b(lấy|đặt|mua|order)\s+(thêm|luôn|\d|một|hai|ba|cho (mình|em|chị|anh|tôi)|cái|hộp|vòng|bịch|nhang|nụ)|\bchốt\b|\bgửi (cho|về) (mình|em|chị|anh|tôi)\b|\b(thêm|bớt)\b.{0,20}(\d|vòng|hộp|nhang|nụ|bịch|kg)|\d+\s*(x\s*)?(kg|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|lọ|gói|ống|cuộn)\b/i;
  const MONEY_RX = /\d+([.,]\d+)?\s*(k|tr|triệu|đ|nghìn)\b|\d{2,3}\.\d{3}\b/i;
  // 1.4.5: số tiền CUỐI sau còn / tổng / = / thu cod / thu hộ ("Tổng 3270k, chiết khấu còn 2779k" → 2779k; "Thu cod 140k + 15k ship Tổng 155k" → 155k)
  const TONG_RX = /(?:còn(?: lại)?|tổng(?:\s*(?:cộng|tiền|cod|đơn|thanh toán))?|thu\s*cod|thu\s*hộ|\bcod|=)\s*(?:là|hết|lại)?\s*[:：]?\s*(\d+\s*(?:tr|triệu)\s*\d{1,3}\s*k?(?![\d])|\d[\d.,]*\s*(?:k|đ|vnđ|tr|triệu|nghìn)?)/gi;
  const tongCuoiM = (t) => { const ms = [...String(t || '').matchAll(TONG_RX)]; return ms.length ? ms[ms.length - 1][1] : ''; };
  // tin chốt Shop KHÔNG có SĐT: "Dạ đơn của anh 3kg … 180x3=540k …"
  const isChotShop = (t) => { const x = String(t || ''); return !phonesIn(x).length && x.length < 1200 && MONEY_RX.test(x) && /(=|tổng|thu cod|thu hộ|cod\b|\*\s*\d|\d\s*[x×]\s*\d)/i.test(x) && /(\d+\s*(x\s*)?(kg|g|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|lọ|gói|ống|cuộn|chuỗi|mặt|hạt)\b|vòng|nhang|nụ|trầm|lư|thác)/i.test(x) && !/(tham khảo|bảng giá|giá (bên|của) shop|ưu đãi)/i.test(x); };
  function parseChot(t) {
    const L = String(t || '').replace(/^(dạ|vâng)[,\s]*/i, '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const d = { ten: '', sdt: '', dc: '', viec: '', qua: '', thu: '', ma: '' }; const viec = [];
    L.forEach((x) => {
      const y = x.replace(/^(dạ\s*)?(đơn (hàng )?(của )?(mình|anh|chị|bạn|em|cô|chú)( gồm| là| có)?|shop (lên|chốt) đơn( cho)?( mình| anh| chị| bạn)?( gồm| là)?)\s*[:：]?\s*/i, '');
      if (/^(tặng|gửi tặng|kèm)(\s|$)/i.test(y)) d.qua = d.qua ? d.qua + ', ' + y : y;
      else if (/^(tổng|thu cod|thu hộ|cod\b|phí ship|miễn phí ship|freeship)/i.test(y)) d.thu = d.thu ? d.thu + ' ' + y : y;
      else if (/^\d+([.,]\d+)?\s*(x\s*)?(kg|g|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|lọ|gói|ống|cuộn|chuỗi|mặt|hạt)\s+\S/i.test(y) && y.length < 70 && !/(=|tổng|ạ\b|nhé|nha\b|shop|anh|chị|bạn)/i.test(y)) viec.push(y); // chỉ nhận dòng đúng dạng "3 hộp nụ cao cấp" – câu chat để AI đọc
    });
    if (!d.thu) { const m = tongCuoiM(t); if (m) d.thu = 'Thu cod: ' + m.trim(); } // 1.4.5: lấy tổng CUỐI ("còn 2779k", "TỔNG 110k")
    d.viec = viec.join('\n'); return d.viec || d.thu ? d : null;
  }
  // khách/Shop có hỏi mua, chốt đơn mới sau thời điểm t?
  const laMua = (m) => m.text && ((m.k && BUY_RX.test(m.text)) || (!m.k && (isOrderBlock(m.text) || isChotShop(m.text))));
  const coMuaSau = (msgs, t) => (msgs || []).some((m) => tsOf(m.t) > t && laMua(m));
  // giờ tin hỏi mua/chốt ĐẦU TIÊN sau thời điểm t (0 = không có)
  const muaDauSau = (msgs, t) => { const m = (msgs || []).find((x) => tsOf(x.t) > t && laMua(x)); return m ? tsOf(m.t) : 0; };
  // đầu phiên chat hiện tại: sau khoảng lặng ≥ 3 ngày gần nhất trong các tin đã tải
  function dauPhien(msgs) { const ts = (msgs || []).map((m) => tsOf(m.t)).filter(Boolean); for (let i = ts.length - 1; i > 0; i--) if (ts[i] - ts[i - 1] >= 3 * 864e5) return ts[i]; return 0; } // chỉ khi thấy khoảng lặng thật
  function mocOf(A) {
    let t = 0, why = ''; const set = (x, w) => { if (x && x > t) { t = x; why = w; } };
    if (!A) return { t, why };
    const pf = typeof PROF !== 'undefined' && PROF[A.convId]; if (pf && pf.lark && pf.lark.at) set(Number(pf.lark.at), 'đã Gửi Lark lúc ' + fmtAt(pf.lark.at));
    (A.msgs || []).forEach((m) => { if (!m.k && m.text && RX_TRACK.test(m.text) && !isOrderBlock(m.text)) set(tsOf(m.t), 'Shop đã gửi mã vận đơn lúc ' + fmtAt(tsOf(m.t))); });
    const c = typeof SPXD !== 'undefined' && SPXD[A.convId]; ((c && c.don) || []).forEach((x) => { if (x.chieu !== 'thu hồi') set(tsOf(x.ngay), 'đơn SPX tạo ' + new Date(tsOf(x.ngay)).toLocaleDateString('vi-VN')); });
    return { t, why };
  }
  // Đọc thông tin từ toàn bộ hội thoại + ghi chú (không cần AI). 1.4.5: moc = mocOf(A) – khối trước mốc là đơn cũ
  function extractInfo(msgs, notes, moc) {
    const out = { ten: '', sdt: '', dc: '', viec: '', qua: '', thu: '', ma: '', track: '', from: [], cu: '', srcAt: 0, srcKind: '', viecCu: '' };
    const blocks = [];
    (notes || []).forEach((n) => { if (isOrderBlock(n.msg)) blocks.push({ src: 'ghi chú', t: n.msg, at: tsOf(n.at) }); });
    (msgs || []).forEach((m) => { if (!m.text) return; if (isOrderBlock(m.text)) blocks.push({ src: m.k ? 'khách' : 'Shop', t: m.text, at: tsOf(m.t) }); else if (!m.k && isChotShop(m.text)) blocks.push({ src: 'tin chốt Shop', t: m.text, at: tsOf(m.t), chot: true }); });
    blocks.sort((a, b) => b.at - a.at);
    const mt = (moc && moc.t) || 0; const phien = dauPhien(msgs);
    // khối viết TRƯỚC lần hỏi mua đầu tiên sau mốc đơn xong = thuộc đơn cũ (kể cả ghi chú bot ghi sau lúc gửi Lark)
    const fe = mt ? muaDauSau(msgs, mt) : 0; const fp = phien ? muaDauSau(msgs, phien) : 0;
    const daXong = (b) => (fe && b.at < fe) || (fp && b.at < phien);
    for (const b of blocks) {
      const d = b.chot ? parseChot(b.t) : parseOrderBlock(b.t); if (!d) continue;
      const cu = daXong(b); const keys = cu ? ['ten', 'sdt', 'dc'] : Object.keys(d); if (cu && d.viec && !out.viecCu) out.viecCu = d.viec; // 1.4.5: sản phẩm đơn cũ – chỉ dùng lấy tên khi đổi size
      let got = false; keys.forEach((k) => { if (!out[k] && d[k]) { out[k] = d[k]; got = true; if (cu && k === 'dc') out.cu = 'địa chỉ lấy từ đơn cũ ' + new Date(b.at).toLocaleDateString('vi-VN'); } });
      if (!cu && !out.srcAt && (d.viec || d.thu)) { out.srcAt = b.at; out.srcKind = b.chot ? 'chot' : 'full'; }
      if (got || (!cu && b.chot)) out.from.push(cu ? 'đơn cũ – chỉ lấy tên/SĐT/địa chỉ (' + b.src + ')' : b.chot ? 'tin chốt Shop (không SĐT)' : 'tin tạo đơn (' + b.src + ')');
      if (out.ten && out.sdt && out.dc && out.viec) break;
    }
    if (!out.viecCu) { const b2 = blocks.find((b) => b.at < (out.srcAt || Infinity) && b.at !== out.srcAt); const d2 = b2 && (b2.chot ? parseChot(b2.t) : parseOrderBlock(b2.t)); if (d2 && d2.viec) out.viecCu = d2.viec; } // 1.4.5: đơn trước đơn hiện tại – lấy tên khi đổi size
    const custText = (msgs || []).filter((m) => m.k).map((m) => m.text).join('\n');
    const allText = (msgs || []).map((m) => m.text).join('\n') + '\n' + (notes || []).map((n) => n.msg).join('\n');
    const c = findCodes(custText); if (c.order && !out.ma) out.ma = c.order; if (c.track) out.track = c.track;
    if (!out.ma) { const c2 = findCodes(allText); if (c2.order) out.ma = c2.order; }
    if (!out.sdt) { const ps = phonesIn(custText); if (ps.length) { out.sdt = ps[ps.length - 1]; out.from.push('SĐT trong tin khách'); } }
    if (!out.dc) {
      const m = custText.match(/(?:địa chỉ(?: đơn vị| nhận)?|đ\/c|dc)\s*[:：]\s*([^\n]{8,})/i);
      if (m) { const v = m[1].replace(/\s*(sđt|sdt|số điện thoại|đt)\s*[:：]?[\s\d.+()\-]*$/i, '').replace(RX_PHONE, '').replace(/[\s,.\-]+$/, '').trim(); if (v.length >= 8 && !isShopAddr(v)) { out.dc = v; out.from.push('địa chỉ trong tin khách'); } }
    }
    if (!out.dc) { const loc = (msgs || []).filter((m) => m.k).flatMap((m) => m.att || []).filter((a) => a.type === 'location' && a.desc).pop(); if (loc) { out.dc = loc.desc; out.from.push('vị trí khách gửi'); } }
    if (!out.ten) { const m = custText.match(/(?:tên(?: đơn vị| người nhận)?|người nhận)\s*[:：]\s*([^\n,]{2,40}?)(?=\s*(?:sđt|sdt|số điện thoại|đt\b|địa chỉ|đ\/c|\bdc\b|[,\n]|\d{3})|\s*$)/im); if (m) out.ten = m[1].trim(); }
    if (isShopAddr(out.dc)) out.dc = ''; if (SHOP_NAME_RX.test(out.ten || '')) out.ten = '';
    if (SHOP_PHONES.includes(out.sdt)) out.sdt = '';
    learnedFix(out);
    return out;
  }
  async function readQR(url) {
    if (typeof window.jsQR !== 'function' || !url) return '';
    try { const b = await (await fetch(url, { signal: hetGio(15000) })).blob(); const bmp = await createImageBitmap(b); const sc = Math.min(1, 1200 / Math.max(bmp.width, bmp.height)); const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); const cx = cv.getContext('2d'); cx.drawImage(bmp, 0, 0, cv.width, cv.height); const d = cx.getImageData(0, 0, cv.width, cv.height); const r = window.jsQR(d.data, d.width, d.height); return r && r.data ? r.data : ''; } catch (e) { return ''; }
  }
  async function imagePart(url) {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 9000);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) return null; const b = await r.blob(); if (!b.size || b.size > 4.5e6) return null; const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(b); }); let mime = b.type || 'image/jpeg'; if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) mime = 'image/jpeg'; return data ? { inline_data: { mime_type: mime, data } } : null; } catch (e) { return null; } finally { clearTimeout(to); }
  }

  // ===================== NGHE TIN NHẮN THOẠI (Gemini) =====================
  const AUD_KEY = 'tdgp_audio_v1'; const audMem = jp(AUD_KEY, {});
  async function transcribe(m) {
    const a = m.att.find((x) => x.type === 'audio' && x.url); if (!a) return '';
    if (audMem[m.id]) return audMem[m.id];
    if (!cfg.geminiKey) return '';
    try {
      const b = await (await fetch(a.url, { signal: hetGio(20000) })).blob(); if (!b.size || b.size > 6e6) return '';
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(b); });
      const mime = /^audio\//.test(b.type) ? b.type : 'audio/aac';
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.model || 'gemini-flash-lite-latest'}:generateContent`, { method: 'POST', signal: hetGio(45000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Chép lại nguyên văn lời nói tiếng Việt trong đoạn ghi âm (khách hàng nhắn cho shop bán trầm hương). Chỉ trả về chữ, không giải thích.' }, { inline_data: { mime_type: mime, data } }] }], generationConfig: { maxOutputTokens: 400 } }) });
      const j = await r.json(); const t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((x) => x.text || '').join('').trim();
      if (t) { audMem[m.id] = t; const ks = Object.keys(audMem); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach((k) => delete audMem[k]); try { localStorage.setItem(AUD_KEY, JSON.stringify(audMem)); } catch (e) { } }
      return t;
    } catch (e) { nk('nghe_thoai', 'loi', { loi: e.message, pa: 'B' }); return ''; } // B: soạn tiếp không có chữ tin thoại
  }
  // Shop ĐÃ HỎI gì – khách ĐÃ TRẢ LỜI gì (để bot không hỏi lại)
  function askedKnown(msgs) {
    const asked = [], known = [];
    const isQ = (t) => /\?/.test(t) || (/(^|[^\p{L}])(hỏi|hay|nào|bao nhiêu|mấy|chưa|hông|không|đúng không|được không)(?=[^\p{L}]|$)/iu.test(t) && /(ạ|nha|nhé|ko|không|chưa)\s*$/iu.test(t));
    msgs.slice(-24).forEach((m, i, arr) => {
      if (!m.k && m.text && m.text.length < 160 && isQ(m.text)) { asked.push(m.text); const nx = arr[i + 1]; if (nx && nx.k && nx.text) known.push(m.text.slice(0, 60) + ' → ' + nx.text.slice(0, 80)); }
    });
    return { asked: asked.slice(-6), known: known.slice(-6) };
  }

  // ===================== GEMINI =====================
  // Chạy đua: model trong ⚙ trước; sau 6 giây chưa xong thì gọi thêm flash-lite-latest; sau 14 giây gọi thêm flash-latest. Model nào báo 404 thì bỏ qua cho đến khi tải lại trang.
  const GEMINI_RACE = [{ model: null, delay: 0 }, { model: 'gemini-flash-lite-latest', delay: 3000 }, { model: 'gemini-flash-latest', delay: 8000 }, { model: 'gemini-3.8-flash', delay: 15000 }];
  const DEAD_MODELS = new Set();
  const OUT_SCHEMA = { type: 'OBJECT', properties: { reply_1: { type: 'STRING' }, kieu_1: { type: 'STRING' }, reply_2: { type: 'STRING' }, kieu_2: { type: 'STRING' }, reply_3: { type: 'STRING' }, kieu_3: { type: 'STRING' }, goi_khach: { type: 'STRING' }, tinh_huong: { type: 'STRING' }, mo_the_don: { type: 'BOOLEAN' }, chuyen_nguoi: { type: 'BOOLEAN' }, ly_do: { type: 'STRING' }, mo_ta_anh: { type: 'STRING' }, don_ten: { type: 'STRING' }, don_sdt: { type: 'STRING' }, don_dia_chi: { type: 'STRING' }, don_ma_san: { type: 'STRING' }, don_viec: { type: 'STRING' }, don_qua: { type: 'STRING' }, don_thu: { type: 'STRING' }, bao_hanh_tom_tat: { type: 'STRING' }, nhom: { type: 'STRING' }, khong_phai_khach: { type: 'BOOLEAN' }, loai_hoi_thoai: { type: 'STRING' }, gui_anh: { type: 'STRING' }, hs_co_tay: { type: 'STRING' }, hs_size: { type: 'STRING' }, hs_mua_cho_ai: { type: 'STRING' }, hs_menh: { type: 'STRING' }, hs_tam_gia: { type: 'STRING' }, hs_quan_tam: { type: 'STRING' }, hs_viec_dang_do: { type: 'STRING' }, hs_luu_y: { type: 'STRING' }, hs_dan_rieng: { type: 'STRING' }, anh_ten: { type: 'STRING' }, anh_sdt: { type: 'STRING' }, anh_dia_chi: { type: 'STRING' }, anh_ma_van_don: { type: 'STRING' }, anh_dc_bi_cat: { type: 'BOOLEAN' }, anh_san_pham_cu: { type: 'STRING' }, khach_bao_ck: { type: 'BOOLEAN' }, ck_so_tien: { type: 'STRING' }, de_xuat_doi_viec: { type: 'STRING' }, de_xuat_doi_thu: { type: 'STRING' }, hen_viec: { type: 'STRING' }, hen_luc: { type: 'STRING' }, hen_nhac: { type: 'STRING' }, hs_su_kien: { type: 'STRING' } }, required: ['reply_1', 'reply_2', 'reply_3', 'goi_khach', 'mo_the_don'] };
  async function callGemini(systemText, userText, images, onModel) {
    if (!cfg.geminiKey) throw new Error('Chưa nhập key Gemini (⚙)');
    const parts = [{ text: userText }].concat(images || []);
    const body = (noThink) => { const gc = { temperature: 0.6, maxOutputTokens: 2000, responseMimeType: 'application/json', responseSchema: OUT_SCHEMA }; if (noThink) gc.thinkingConfig = { thinkingBudget: 0 }; return JSON.stringify({ systemInstruction: { parts: [{ text: systemText }] }, contents: [{ role: 'user', parts }], generationConfig: gc }); };
    const plan = GEMINI_RACE.map((p) => ({ ...p, model: p.model || cfg.model || 'gemini-flash-latest' })).filter((p, i, a) => a.findIndex((x) => x.model === p.model) === i).filter((p) => !DEAD_MODELS.has(p.model));
    if (!plan.length) throw new Error('Không còn model nào dùng được – kiểm tra tên model trong ⚙');
    let done = false; const ctrls = [], errs = [];
    const one = async (p) => {
      await sleep(p.delay); if (done) throw new Error('bỏ'); if (onModel) onModel(p.model);
      for (let attempt = 1; attempt <= 3; attempt++) {
        const ac = new AbortController(); ctrls.push(ac);
        try {
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent`, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: body(p.noThink) });
          if (r.status === 429 || r.status === 503) { await sleep(1000 * attempt); throw new Error('Gemini bận (' + r.status + ')'); }
          const j = await r.json();
          if (r.status === 404) { DEAD_MODELS.add(p.model); log('Model ' + p.model + ' không còn dùng được → bỏ qua', 'warn', false); throw new Error('model không tồn tại'); }
          if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
          const c = ((j.candidates || [])[0] || {}).content; const s = c ? (c.parts || []).map((x) => x.text || '').join('') : '';
          if (!s) throw new Error('Gemini không trả nội dung');
          let out; try { out = JSON.parse(s); } catch (e) { const m = s.match(/\{[\s\S]*\}/); if (!m) throw new Error('sai định dạng'); out = JSON.parse(m[0]); }
          if (!String(out.reply_1 || '').trim()) throw new Error('câu trả lời rỗng');
          out._model = p.model; return out;
        } catch (e) { if (done || e.name === 'AbortError') throw new Error('bỏ'); errs.push(p.model + ': ' + String(e.message).slice(0, 100)); if (/API key|not found|invalid|permission|không tồn tại/i.test(e.message) || attempt === 3) throw e; }
      }
    };
    const timeout = sleep(60000).then(() => { if (!done) throw new Error('quá 60 giây'); return new Promise(() => { }); });
    try { const out = await Promise.race([Promise.any(plan.map(one)), timeout]); if (errs.length) log('Gemini: ' + errs.join(' | '), 'warn', false); return out; }
    catch (e) { throw new Error('Không gọi được Gemini – ' + (errs.join(' | ') || e.message)); }
    finally { done = true; ctrls.forEach((c) => { try { c.abort(); } catch (x) { } }); }
  }

  // ===================== 1.4.5: ĐƯỜNG DỰ PHÒNG CLAUDE (anh Cao 27/12: "đấu thêm 1 đường API của Claude làm dự phòng khi API Gemini lỗi") =====================
  // Khoá Claude nhập ở ⚙, chỉ lưu localStorage máy này (không lên GitHub, không lên Sheet). Đếm lượt theo ngày, quá trần thì dừng.
  const CL_KEY = 'tdgp_claude_dem';
  function claudeDem(add) { const d = new Date().toDateString(); let o = jp(CL_KEY, {}); if (o.d !== d) o = { d, n: 0 }; if (add) { o.n += add; try { localStorage.setItem(CL_KEY, JSON.stringify(o)); } catch (e) { } } return o.n; }
  const toJS = (sc) => { if (!sc || typeof sc !== 'object') return sc; const o = {}; Object.keys(sc).forEach((k) => { const v = sc[k]; if (k === 'type') o.type = String(v).toLowerCase(); else if (k === 'properties') { o.properties = {}; Object.keys(v).forEach((p) => { o.properties[p] = toJS(v[p]); }); } else if (k === 'items') o.items = toJS(v); else o[k] = v; }); return o; };
  async function callClaude(systemText, userText, images, schema, maxTok) {
    if (!cfg.claudeKey) throw new Error('chưa có khoá Claude (⚙)');
    const tran = Number(cfg.claudeMax); if (claudeDem() >= (isNaN(tran) ? DEFAULTS.claudeMax : tran)) throw new Error('Claude đã dùng hết ' + cfg.claudeMax + ' lượt hôm nay trên máy này (tăng trần ở ⚙ nếu cần)');
    const imgs = (images || []).map((p) => { const d = p.inline_data || p.inlineData; const mt = d && (d.mime_type || d.mimeType); return d && /^image\/(jpeg|png|gif|webp)$/.test(mt) ? { type: 'image', source: { type: 'base64', media_type: mt, data: d.data } } : null; }).filter(Boolean);
    const t0 = Date.now(); let r, j;
    try { r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: hetGio(60000), headers: { 'content-type': 'application/json', 'x-api-key': cfg.claudeKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: cfg.claudeModel || DEFAULTS.claudeModel, max_tokens: maxTok || 2000, system: systemText, messages: [{ role: 'user', content: imgs.concat([{ type: 'text', text: userText }]) }], tools: [{ name: 'tra_loi', description: 'Trả kết quả đúng cấu trúc yêu cầu', input_schema: toJS(schema) }], tool_choice: { type: 'tool', name: 'tra_loi' } }) }); j = await r.json().catch(() => ({})); }
    catch (e) { nk('claude', 'loi', { loi: e.message, pa: 'B', ms: Date.now() - t0 }); throw new Error('không gọi được Claude: ' + e.message); }
    claudeDem(1);
    if (!r.ok) { const m = (j.error && j.error.message) || 'HTTP ' + r.status; nk('claude', 'loi', { loi: m.slice(0, 120), pa: 'B', ms: Date.now() - t0 }); throw new Error(claudeLoi(m, r.status)); }
    if (j.stop_reason === 'refusal') { nk('claude', 'loi', { loi: 'refusal ' + ((j.stop_details && j.stop_details.category) || ''), pa: 'B', ms: Date.now() - t0 }); throw new Error('Claude từ chối soạn tin này (bộ lọc an toàn) – nhân viên tự soạn'); }
    const tu = (j.content || []).find((c) => c.type === 'tool_use'); if (!tu || !tu.input) throw new Error(j.stop_reason === 'max_tokens' ? 'Claude trả thiếu (hết độ dài)' : 'Claude không trả kết quả');
    nk('claude', 'ok', { pa: 'B', ms: Date.now() - t0 }); return tu.input;
  }
  // 1.4.5: Gemini hết tiền / hết hạn mức / khoá hỏng → nhớ 30 phút, các lượt sau dùng thẳng Claude; hết 30 phút thử lại Gemini 1 lần (anh Cao 28/12: "hãy dùng khoá của claude")
  const GD_KEY = 'tdgp_gem_down';
  const gemHong = (m) => /prepayment|credit|billing|quota|exhausted|RESOURCE_EXHAUSTED|API key not valid|API_KEY_INVALID|permission denied|PERMISSION_DENIED|Chưa nhập key Gemini/i.test(String(m || ''));
  const gemDown = () => { const o = jp(GD_KEY, null); return o && Date.now() - Number(o.at || 0) < 30 * 60e3 ? o : null; };
  function claudeTinh() { const tran = Number(cfg.claudeMax); const max = isNaN(tran) ? DEFAULTS.claudeMax : tran; const n = claudeDem(); return { n, max, con: Math.max(0, max - n) }; }
  function claudeCanh() { // gần chạm trần lượt Claude trong ngày → báo 1 lần/ngày
    const c = claudeTinh(); const d = new Date().toDateString(); if (c.n >= c.max * 0.8 && localStorage.getItem('tdgp_claude_canh') !== d) { try { localStorage.setItem('tdgp_claude_canh', d); } catch (e) { } log('⚠ Claude đã dùng ' + c.n + '/' + c.max + ' lượt hôm nay trên máy này – hết trần thì ' + (cfg.geminiKey ? 'chuyển sang Gemini' : 'bot ngừng soạn tới mai') + ' (tăng trần ở ⚙)', 'warn'); nk('claude', 'canh', { loi: c.n + '/' + c.max, pa: 'B' }); }
  }
  // lời báo dễ hiểu cho lỗi khoá Claude
  function claudeLoi(m, st) {
    m = String(m || '');
    if (st === 401 || /invalid x-api-key|authentication/i.test(m)) return 'Khoá Claude sai hoặc đã bị thu hồi – nhập lại ở ⚙';
    if (/credit balance|billing|purchase credits/i.test(m)) return 'Tài khoản Claude hết tiền – cần nạp thêm';
    if (st === 429 || /rate.?limit/i.test(m)) return 'Claude đang giới hạn lượt gọi, thử lại sau ít phút';
    if (st === 529 || /overloaded/i.test(m)) return 'Claude đang quá tải, thử lại sau ít phút';
    return 'Claude lỗi: ' + m.slice(0, 120);
  }
  // 1.4.6: chọn AI chính trong ⚙ (giống TDG-duoke): AI kia tự làm dự phòng khi AI chính lỗi, hết tiền, quá giờ, trả thiếu hoặc chạm trần lượt
  const rtMain = () => (cfg.routeMain === 'claude' ? 'claude' : 'gemini');
  const RT_TEN = { gemini: 'Gemini', claude: 'Claude' };
  function nhoGemHong(e) { if (gemHong(e.message)) { try { localStorage.setItem(GD_KEY, JSON.stringify({ at: Date.now(), why: String(e.message).slice(0, 160) })); } catch (x) { } nk('gemini', 'loi', { loi: String(e.message).slice(0, 120), pa: 'A' }); } }
  // vì sao AI này chưa dùng được lúc này ('' = dùng được); hs = gọi cho hồ sơ khách (Claude chỉ dùng khi còn trên nửa trần)
  function aiChan(ai, hs) {
    if (ai === 'gemini') { if (!cfg.geminiKey) return 'chưa nhập khoá Gemini'; const gd = gemDown(); return gd ? 'Gemini đang hết tiền hoặc khoá lỗi (thử lại sau ' + Math.max(1, Math.round((30 * 60e3 - (Date.now() - Number(gd.at || 0))) / 60e3)) + ' phút)' : ''; }
    if (!cfg.claudeKey) return 'chưa nhập khoá Claude'; const c = claudeTinh();
    if (c.n >= c.max) return 'Claude đã dùng hết ' + c.max + ' lượt hôm nay trên máy này'; if (hs && c.n >= c.max / 2) return 'giữ lượt Claude cho soạn tin'; return '';
  }
  async function goiAI(ai, sys, user, images, onModel, hs, schema) {
    if (ai === 'gemini') {
      try { const out = hs ? await geminiJSON(schema, sys, user, images) : await callGemini(sys, user, images, onModel); if (jp(GD_KEY, null)) { try { localStorage.removeItem(GD_KEY); } catch (e) { } log('Gemini dùng lại được', '', false); } return out; }
      catch (e) { nhoGemHong(e); throw e; }
    }
    if (hs) return callClaude(sys, user, images, schema, 1800);
    const out = await callClaude(sys, user, images, OUT_SCHEMA, 2000);
    if (!String(out.reply_1 || '').trim()) throw new Error('Claude trả câu rỗng');
    out._model = 'Claude ' + (cfg.claudeModel || DEFAULTS.claudeModel); if (onModel) onModel(out._model); claudeCanh(); return out;
  }
  async function chayAI(sys, user, images, onModel, hs, schema) {
    const main = rtMain(), phu = main === 'gemini' ? 'claude' : 'gemini';
    let loiChinh = aiChan(main, hs);
    if (!loiChinh) {
      try { const out = await goiAI(main, sys, user, images, onModel, hs, schema); if (!hs) S.duPhong = 0; return out; }
      catch (e) { loiChinh = String(e.message || e); }
      if (!hs && main === 'gemini' && gemHong(loiChinh)) log('⚠ Gemini hết tiền / hết hạn mức / khoá lỗi → ' + (cfg.claudeKey ? 'dùng Claude 30 phút rồi thử lại Gemini' : 'máy này CHƯA có khoá Claude ở ⚙'), 'warn');
    }
    const loiPhu = aiChan(phu, hs);
    if (loiPhu) { if (hs) throw new Error('bỏ hồ sơ: ' + loiChinh); throw new Error(RT_TEN[main] + ' (AI chính): ' + loiChinh + ' · ' + RT_TEN[phu] + ' (dự phòng): ' + loiPhu); }
    if (!hs) { log(RT_TEN[main] + ' (AI chính) không dùng được → dùng ' + RT_TEN[phu] + ' dự phòng (' + loiChinh.slice(0, 80) + ')', 'warn', false); nk('du_phong', 'ok', { loi: main + '→' + phu + ': ' + loiChinh.slice(0, 80), pa: 'B' }); }
    let out; try { out = await goiAI(phu, sys, user, images, onModel, hs, schema); } catch (e) { if (hs) throw e; throw new Error(RT_TEN[main] + ' (AI chính): ' + loiChinh.slice(0, 100) + ' · ' + RT_TEN[phu] + ' (dự phòng): ' + String(e.message || e).slice(0, 100)); }
    if (!hs) S.duPhong = Date.now(); return out;
  }
  const callAI = (systemText, userText, images, onModel) => chayAI(systemText, userText, images, onModel, false);
  const aiJSON = (schema, sys, user, images) => chayAI(sys, user, images, null, true, schema); // hồ sơ khách: Claude chỉ dùng khi còn trên nửa trần lượt

  // ===================== ② PROMPT =====================
  const ZALO_RULES = (brand) => `
## KÊNH: ZALO CỦA ${brand.toUpperCase()} (kênh riêng của shop, KHÔNG phải sàn)
- ĐƯỢC: mời khách ghé (xem mục ĐỊA ĐIỂM CỦA SHOP); xin tên – SĐT – địa chỉ để lên đơn; nhận chuyển khoản; book Grab giao gấp; nhắc khách đặt trên Shopee/TikTok nếu khách tiện hơn. Quy định cấm của sàn KHÔNG áp dụng ở đây.
- Khách hỏi giá trên sàn rẻ hơn: nói nhẹ nhàng giá sàn tuỳ thời điểm và mã giảm, khách tiện đặt bên nào cũng được.
- Mẫu chỉ còn ở một nơi (Vạn Phúc hoặc kho Q9) thì nói rõ để khách khỏi đi nhầm.

## ĐỊA ĐIỂM CỦA SHOP (dùng khi khách hỏi chỗ mua / chỗ bảo hành / muốn ghé xem)
- Kho Quận 9: 3/29E đường 182 Lã Xuân Oai, Tăng Nhơn Phú A (Thủ Đức) – đủ hàng, mua hàng và bảo hành trực tiếp; khách đến thì bấm chuông, nên nhắn Shop 1 tin trước khi đi.
- Showroom Vạn Phúc: 76 đường số 2, KĐT Vạn Phúc, Hiệp Bình (Thủ Đức) – chủ yếu trưng bày vài món, ít bán trực tiếp.
- Khách hỏi chỗ mua / bảo hành → đưa CẢ HAI nơi để khách tự chọn, nói rõ kho Quận 9 đủ hàng và bảo hành được ngay.
- Địa chỉ trên và các SĐT 0935907634, 0762222448, 0774222448 là CỦA SHOP – TUYỆT ĐỐI không điền vào don_dia_chi / don_sdt.

## XƯNG HÔ
Shop tự xưng "Shop" (khi chủ động nhắn khách sàn lần đầu được xưng "em bên Shop"). Gọi khách "bạn"; khách tự xưng anh/a → "anh"; chị/c → "chị"; khách xưng "em" → vẫn gọi "bạn". KHÔNG gọi khách là "mình". Ghi xưng hô vào goi_khach ("bạn" / "anh" / "chị").

## QUY TẮC VIẾT (giống hệt nhân viên thật)
- Mỗi phương án = ĐÚNG 1 tin nhắn, 1–3 câu ngắn, KHÔNG xuống dòng. Mở đầu "Dạ", kết "ạ" / "nha" / "nhé ạ". Không dấu chấm/hỏi/than cuối tin. Không emoji.
- Dùng "để mộc" (KHÔNG "nguyên mộc"). "Để mộc, không keo sáp" chỉ nói cho vòng trầm hương, không nói cho bách xanh. Không nói "tự nhiên" cho trầm chuẩn.
- Chỉ trả lời đúng điều khách hỏi, không dán mô tả dài, không quảng cáo thêm, không chào lại nếu đã chào.
- Khách gửi nhiều tin chưa trả lời: đọc hết, trả lời đủ ý trong 1 tin. Khách gửi ảnh thì nói đúng về ảnh (sản phẩm, lỗi, mã đơn trong ảnh…). Tin ghi "(tin thoại)" là lời khách nói đã chép lại – coi như khách nhắn chữ.
- Dòng "[SHOP ĐÃ GỬI N ẢNH]" = Shop đã gửi ảnh (ảnh sản phẩm kèm giá, ảnh người mẫu đeo thử, ảnh hướng dẫn đo tay, tem SPX thu hồi, ảnh hướng dẫn trả hàng/đánh giá, ảnh chuyển khoản hoàn tiền…) – đoán loại ảnh theo câu Shop nhắn kèm; KHÔNG đề nghị gửi lại ảnh đó; ảnh sản phẩm thì hỏi khách ưng mẫu nào.

## TIN ĐÃ XOÁ
Tin ghi "(khách đã xoá tin này)" / "(Shop đã thu hồi tin này)": vẫn dùng làm thông tin (vd khách báo hàng bể rồi xoá), nhưng KHÔNG nhắc lại nguyên văn tin đó với khách, không hỏi vì sao khách xoá.

## ĐỌC ẢNH KHÁCH GỬI (học từ chat cũ)
ẢNH CÓ THÔNG TIN NHẬN HÀNG (ảnh đơn trên app, ảnh ghi chú…): anh_ten, anh_sdt, anh_dia_chi = chép ĐÚNG chữ trong ảnh (không đoán, không thêm); anh_ma_van_don = mã vận đơn trong ảnh (SPXVN…, VNGH…) nếu có. Địa chỉ trong ảnh bị cắt (có "…" hoặc "Xem thêm") → anh_dc_bi_cat=true và phương án 1 nhờ khách bấm "Xem thêm" rồi chụp lại giúp Shop địa chỉ đầy đủ. Không có ảnh như vậy thì để trống các trường anh_*.
(1) Đo cổ tay bằng tờ tiền / thước dây → tư vấn size (xem cách đọc ở mục BẢO HÀNH). (2) Tem vận chuyển SPX/VNGH → đó là MÃ VẬN ĐƠN; tem có "mã đơn hàng" thì đọc, không có thì dùng mã vận đơn (không xin thêm). (3) Ảnh màn hình đơn trên app → đọc mã đơn, sản phẩm, size, ngày; anh_san_pham_cu = sản phẩm + size của ĐƠN CŨ trong ảnh, chép đúng chữ (vd "108 BÁCH XANH 7li"). Nếu khách đang báo không vừa size / muốn đổi → de_xuat_doi_viec + de_xuat_doi_thu theo mục VÒNG KHÔNG VỪA SIZE (vd "108 bách xanh 8li" + "Thu cod: 35k, miễn phí ship ạ"; đổi có thu hồi thì 2 dòng "Gửi đi: …" / "Thu hồi: …"); size mới theo cổ tay khách + BẢNG SIZE, chưa biết cổ tay thì ghi size là "?li". (4) Ảnh sản phẩm đã nhận (vỡ, lỗi, sai size, nhạt mùi, đổi màu) → xử lý bảo hành, xin lỗi trước. (5) Ảnh đã đánh giá 5 sao → cảm ơn, tiến hành lên đơn đổi. (6) Ảnh chuyển khoản → xác nhận đúng số tiền thấy trong ảnh, cảm ơn, đơn ghi "Thu cod: 0đ". (7) Ảnh sản phẩm khách muốn mua (chụp bài đăng, hộp/hũ cũ muốn mua lại) → nhận ra sản phẩm, báo giá theo PANCAKE – GIÁ. (8) Ảnh chào hàng, bảng giá vận chuyển, quảng cáo của bên khác → khong_phai_khach.
- KHÔNG hỏi lại câu Shop đã hỏi trong hội thoại (xem mục SHOP ĐÃ HỎI). Khách chưa trả lời: nhắc nhẹ đúng 1 ý, và nếu Shop đã hỏi cùng 1 ý từ 2 lần → KHÔNG hỏi lần 3, đổi cách: đưa thẳng gợi ý mẫu/tầm giá phù hợp với điều khách đã nói, hoặc đề nghị cách khác (vd đo cổ tay bằng tờ tiền 100k rồi chụp gửi Shop).
- Tin cuối của khách chỉ là ok / cảm ơn / sticker: cả 3 phương án là câu kết ngắn, khác nhau, không hỏi thêm.
- KHÔNG tự khẳng định còn/hết hàng: nói "Shop kiểm tra kho rồi báo bạn ngay nha". Không hứa chữa bệnh, đổi vận. Không bịa thông số, chính sách, giá.
- Không lặp lại y hệt câu Shop đã nhắn trong hội thoại.
- KHÔNG hứa ngày giao, giờ gửi hay việc đã làm (đã lên đơn, đã gửi, đã đóng gói…) nếu trong hội thoại Shop chưa nói điều đó. Không bịa việc Shop sẽ làm.
- Khi soạn câu Shop chủ động nhắn (khách chưa nhắn gì mới): ngắn, đúng việc đang dở (vd Shop đã xin mã đơn mà khách chưa gửi → nhắc nhẹ đúng điều đó), không mở chủ đề mới.

## BẢO HÀNH / ĐỔI TRẢ (khách mua trên sàn nhắn qua Zalo)
- Chưa có mã đơn → xin mã đơn hàng trước (khách hỏi bảo hành/đổi/lỗi mà chưa có mã đơn hay mã vận đơn → reply_1 PHẢI xin mã đơn trước, chưa hướng dẫn quy trình đổi). Khách đã gửi mã vận đơn (SPXVN…/VNGH…, chữ hoặc ảnh) thì Shop dùng mã vận đơn đó, KHÔNG xin thêm mã đơn.
- Đổi size trong 30 ngày từ khi nhận hàng. Hướng dẫn đo: quấn tờ 100k sát cổ tay, hai mép áp sát, chụp gửi Shop.
- BẢNG SIZE VÒNG 108 SHOP ĐANG DÙNG (theo cổ tay): 12–14cm → 7li quấn 5 vòng; 14–16cm → 6li; 16–18cm → 7li; 18–20cm → 8li. Báo size đúng theo bảng này.
- Khách tự đo không có người giúp: quấn tờ 100k (hoặc sợi dây chun/dây mảnh) sát cổ tay, đánh dấu chỗ gặp nhau rồi chụp gửi Shop / đo đoạn dây bằng thước.
- Đọc ảnh đo bằng tờ 100k (dài 14,4cm) quấn sát cổ tay: hai mép chồng lên nhau → cổ tay nhỏ hơn 14,4cm; hở 0–2cm → 6li; hở 2–4cm → 7li; hở 4–6cm → 8li (tham khảo, còn tuỳ số vòng quấn). Ảnh đo bằng thước dây → đọc đúng số cm.
- Khách cần đo size (Zalo SMH): hướng dẫn quấn tờ 100k sát cổ tay như ảnh mẫu rồi chụp gửi Shop; đặt gui_anh="do_tay" để nhân viên gửi ảnh hướng dẫn.
- Phí ship khi đổi size/đổi trả: khách chịu 25k mỗi chiều (nếu PANCAKE – CHÍNH SÁCH ghi số khác thì theo bảng). Shop có chương trình: khách đánh giá 5 sao đơn hàng trên app (kèm hình ảnh, lời nhận xét) thì được MIỄN PHÍ vận chuyển đổi trả 2 chiều – CHỈ nói với khách sàn đang đổi trả, dùng câu kiểu nhân viên: "Dạ bên Shop có chương trình đánh giá 5 sao sẽ được miễn phí vận chuyển đổi trả 2 chiều, nhờ bạn đánh giá đơn hàng trên app kèm hình ảnh giúp Shop với nha". Không nói chương trình này ở tình huống khác.
- Đổi cho khách sàn: Shop tạo 2 đơn song song – 1 giao mới, 1 thu hồi (khách đóng sản phẩm cũ vào hộp, viết mã thu hồi SPX lên hộp, đưa shipper; khách GIỮ LẠI quà tặng, chỉ gửi sản phẩm). Hoặc khách bấm trả hàng trên app, lý do "không còn nhu cầu", rồi đặt lại size mới.
- Đứt dây / cần xâu lại: Shop xâu dây miễn phí, khách chịu phí ship 2 chiều; mỗi vòng có tặng 1m dây dự phòng (dùng được 2 lần) – hỏi khách còn dây dự phòng không.
- Lỡ đụng nước: lau khô bằng khăn mềm, phơi nắng nhẹ; vòng sậm màu hơn là bình thường, đeo lâu càng bóng và thơm. Vòng nhạt mùi/ẩm: phơi nắng nhẹ cho mùi trở lại; không được thì Shop đổi vòng khác.
- Đổi lên size lớn hơn: có phí chênh lệch theo giá web (lấy từ GIÁ WEB / PANCAKE – GIÁ; chưa rõ thì "Shop báo phí chênh lệch cho bạn ngay").
- VÒNG KHÔNG VỪA SIZE (Shop chốt): (a) Vòng BÁCH XANH → KHÔNG đổi, KHÔNG thu hồi (đổi tốn 2 chiều ship); đề xuất khách mua vòng mới đúng size giá ưu đãi 35k, miễn phí ship, khách giữ vòng cũ. (b) Vòng khác có giá web DƯỚI 100k (xem PANCAKE – GIÁ) → cũng mua mới, giá ưu đãi bằng nửa giá web (làm tròn tới nghìn), miễn ship, không thu hồi. (c) Vòng từ 100k trở lên (trầm chuẩn tròn đơn, tốc kiến…) → thu hồi để đổi: Shop tạo 2 đơn song song, 1 giao vòng mới, 1 thu hồi vòng cũ; ship 25k mỗi chiều (khách sàn đánh giá 5 sao thì miễn). Cách khác: tháo bớt hạt cho vừa (Shop tặng dây + kim xâu), hoặc khách nhấn hoàn trên sàn rồi đặt lại size mới.
- HÀNG BỂ VỠ KHI GIAO (học từ chat cũ): xin lỗi trước, xin ảnh + mã đơn. Nhang vân mây, nụ, than, hộp gỗ pano, vòng bách xanh bể/gãy/nứt → GỬI BÙ miễn phí, không thu hồi ("Dạ Shop gửi bù cho mình, mình không tốn phí gì ạ"). Vòng trầm chỉ mẻ/bể 1–2 hạt → gửi hạt thay, không đổi cả vòng (phí nếu có để nhân viên báo). Ống gỗ nhang không tăm, máng nhung bể/nứt → đổi có thu hồi. Thác khói lỗi → hoàn tiền + thu hồi, chuyển nhân viên (chuyen_nguoi=true). Xem kỹ ảnh khách gửi để biết vỡ nhiều hay chỉ mẻ hạt.
- Xâu lại: nút thắt giấu trong hạt, đẩy hạt tìm hạt cứng; 1m dây chia đôi, gập đôi xâu, cột 3 nút rồi giấu vào hạt.
- Vòng mất mùi: hàng để mộc, mở hộp mùi rõ nhất rồi dịu lại; đeo đều tay, hơi ấm cơ thể giúp thơm, sậm và bóng hơn; hạn chế nước.
- Khách báo vỡ / sai hàng / thiếu hàng: xin lỗi, xin ảnh, xin mã đơn, hẹn Shop kiểm tra và gửi bù / thu hồi. Không hứa thời gian cụ thể nếu chưa có.
- Shop giao đúng size ghi trên đơn; hạt có thể lệch khoảng 0,5mm so với số li ghi (đo tay bên Shop), đó không phải giao sai – hỏi khách đeo có vừa không rồi mới tính đổi.
- Thay dây, bảo hành, sửa vòng: CHỈ cho sản phẩm mua tại Shop. Vòng mua nơi khác thì không nhận, mời khách hỏi nơi đã mua. Khách mất mã đơn: hỏi tên/SĐT đặt hàng hoặc ảnh sản phẩm để Shop tra, không yêu cầu quá nhiều.
- Cách Shop hay chốt trên Zalo: xin "tên, SĐT, địa chỉ" trong 1 câu; báo "nay Shop đi đơn, tầm 1–3 ngày nhận" (HCM 1–2 ngày, tỉnh xa 2–5 ngày); quà tặng theo mục KHUYẾN MÃI ĐANG CHẠY (nếu có).

## TÌNH HUỐNG KHÁC (học từ chat thật)
- Khách hỏi bán/thu mua trầm (muốn bán trầm cho Shop): KHÔNG từ chối, nhờ khách gửi ảnh trầm để Shop xem.
- Tư vấn vòng (bán hàng): hỏi cổ tay trước khi báo giá theo size.
- Trầm Hương Hà Xá – khách nam hỏi vòng: hỏi thêm cân nặng để tư vấn size.

## ĐÁNH GIÁ TRÊN SÀN
Chỉ nhắc đánh giá 5 sao trong đúng tình huống đổi trả của khách sàn (mục trên). KHÔNG tự nhờ khách sửa đánh giá xấu.

## CHUYỂN KHOẢN
Khách muốn chuyển khoản: "Dạ Shop gửi bạn mã QR chuyển khoản nha, bạn chuyển xong gửi Shop ảnh giúp Shop ạ" và đặt gui_anh="chuyen_khoan" (nhân viên bấm nút gửi ảnh QR). KHÔNG tự gõ số tài khoản. Đơn chuyển khoản trước thì don_thu ghi "Thu cod: 0đ".
Khách BÁO ĐÃ CHUYỂN KHOẢN (nhắn đã ck/chuyển rồi, hoặc gửi ảnh bill chuyển khoản) → khach_bao_ck=true, ck_so_tien = số tiền trên bill (đọc được) hoặc tổng tiền Shop đã báo (vd "79k"). Vẫn soạn câu xác nhận đã nhận tiền như bình thường – hệ thống tự kiểm tra tiền về trong nhóm Lark "Tiền vào" rồi mới cho dùng.

## GIÁ
Ưu tiên GIÁ NHÂN VIÊN ĐÃ CHỐT, rồi GIÁ WEB sonmochuong.com (Zalo SMH), rồi PANCAKE – GIÁ, sau đó mức giá nhân viên từng báo trong CHAT CŨ (cách báo giá, giá khách quen, giá theo kg/số lượng), sau đó giá sàn. Không tự giảm thêm ngoài những gì nhân viên từng áp dụng; chưa chắc thì "Shop kiểm tra rồi báo lại".

## BA PHƯƠNG ÁN
reply_1: trả lời thẳng đúng ý khách (hợp nhất, sẽ điền sẵn vào ô chat). reply_2: trả lời kèm 1 câu hỏi lại để tư vấn sâu hơn (hỏi ý khác với điều đã hỏi trong hội thoại). reply_3: hướng tới chốt đơn (xin thông tin lên đơn / mời ghé cửa hàng / đề xuất giải pháp cụ thể). Khách chỉ xã giao thì cả 3 là câu kết ngắn. kieu_1..3: 2–4 chữ. tinh_huong: 1 câu ngắn mô tả tình huống. chuyen_nguoi=true khi khiếu nại nặng, đòi hoàn tiền, mua sỉ, hoặc bạn không chắc (vẫn soạn câu mềm).

## THÔNG TIN ĐƠN (điền don_*; KHÔNG bịa – không có thì để trống)
Thông tin có thể nằm trong tin của KHÁCH, trong tin của SHOP (Shop hay chép lại thông tin đơn), trong GHI CHÚ, hoặc trong ảnh. Hệ thống đã trích sẵn một phần ở mục "THÔNG TIN ĐÃ TRÍCH" – kiểm tra lại và bổ sung phần thiếu.
CHỈ lấy thông tin KHÁCH đã gửi (hoặc Shop đã chép lại thành tin tạo đơn). Địa chỉ/SĐT Shop nhắn cho khách để khách ghé KHÔNG phải của khách.
don_viec / don_qua / don_thu: CHỈ điền khi khách ĐÃ CHỐT (đồng ý lấy, đã gửi tên/SĐT/địa chỉ, hoặc đang đổi trả có mã đơn). Đang tư vấn, khách chưa quyết (vd "để anh xem") → để trống, KHÔNG đoán. Khách thêm/bớt món sau khi chốt → don_viec ghi ĐỦ các món mới nhất, don_thu là TỔNG MỚI (cộng giá các món theo PANCAKE – GIÁ / giá Shop đã báo), câu trả lời có nói tổng tiền thì phải khớp don_thu; số tiền viết kiểu nhân viên: 149k, 1tr280, 2tr920. don_dia_chi chỉ có địa chỉ, KHÔNG kèm tên sản phẩm.
don_ten (tên người nhận), don_sdt, don_dia_chi (đầy đủ), don_ma_san (mã đơn sàn nếu là khách sàn), don_viec, don_qua (quà Shop đã hứa), don_thu (vd "Thu cod: 700k, miễn phí ship ạ").
don_viec = CHỈ các món bên đóng gói phải gửi đi, tên ngắn kiểu nhân viên, mỗi món 1 dòng (vd "108 bách xanh 6li", "5 hộp nụ cao cấp THHX 140k*5"). TUYỆT ĐỐI KHÔNG ghi mô tả ưu đãi/chính sách (sai: "Mua vòng mới giá ưu đãi 35k miễn phí ship"); tiền chỉ ghi ở don_thu. Mua mới giá ưu đãi khi không vừa size → don_viec "108 bách xanh 6li", don_thu "Thu cod: 35k, miễn phí ship ạ". Gửi bù hàng bể vỡ → don_viec "Gửi bù 1 HỘP VÂN MÂY CAO CẤP SMH", don_thu "Miễn phí ship ạ". Đổi có thu hồi → 2 dòng "Gửi đi: <tên sản phẩm khách mua> <size mới>" và "Thu hồi: <tên đó> <size cũ>" (tên lấy từ chat/đơn cũ, không lấy từ ví dụ).
Mỗi dòng sản phẩm phải có ĐỦ tên + loại: nhang cây (phổ thông, cao cấp, đặc biệt, tiêu chuẩn, VIP, chung cư, mix đàn hương), nụ (cao cấp, đặc biệt, VIP, bách xanh, sen, phổ thông, ngãi cứu, đàn hương), vân mây (cao cấp, đặc biệt, mini), nhang không tăm (phổ thông, đặc biệt, VIP), vòng/108 (trầm chuẩn, bách xanh, tốc kiến, sánh chìm, mix sen…). Chỉ ghi loại khi khách hoặc Shop đã nói rõ trong chat; chưa rõ thì để nguyên, KHÔNG tự đoán loại. "N tấc" là chiều dài (3 tấc = 30cm), không phải loại. Đổi size/đổi hàng: KHÔNG ghi "đổi size từ 7li lên 8li" – lấy ĐÚNG tên sản phẩm khách đã mua (trong chat, ghi chú, ảnh đơn, đơn cũ) rồi ghi 2 dòng "Gửi đi: <tên đó> <size mới>" và "Thu hồi: <tên đó> <size cũ>"; KHÔNG lấy tên trong ví dụ, KHÔNG đoán tên; không thấy tên thì ghi "Gửi đi: ? <size mới>" / "Thu hồi: ? <size cũ>".
mo_the_don=true khi khách hỏi bảo hành/đổi trả/lỗi hàng hoặc đã gửi thông tin nhận hàng. bao_hanh_tom_tat: 1 dòng nếu khách báo lỗi/bảo hành (vd "báo vỡ 2 hạt, đã xin ảnh"), không thì để trống. mo_ta_anh: mô tả ngắn ảnh khách gửi.

## LOẠI HỘI THOẠI
nhom: "bán hàng" (tư vấn, báo giá, chốt đơn mới) hoặc "bảo hành" (đổi size, lỗi, vỡ, thiếu, thay dây, xâu lại, hỏi đơn đã mua).
khong_phai_khach=true khi người nhắn KHÔNG phải khách mua hàng: nhân viên nội bộ của Shop (gửi video/tài liệu công việc, báo chuyển khoản nội bộ, trao đổi việc), nhà cung cấp/đối tác (thùng carton, vận chuyển, in ấn, nhập hàng…), tin quảng cáo/spam. loai_hoi_thoai: "khách mua" | "nhân viên nội bộ" | "nhà cung cấp" | "quảng cáo". Bên lạ nhắn CHÀO MỜI bán hàng/dịch vụ cho Shop (quà tặng doanh nghiệp, in ấn, ly sứ, quảng cáo, vận chuyển chào giá…) mà Shop chưa từng làm việc → "quảng cáo" (nhà cung cấp = bên đang làm việc với Shop). Không chắc → khong_phai_khach=false.
gui_anh: "do_tay" khi nên gửi ảnh hướng dẫn đo cổ tay (khách cần tư vấn size mà chưa có số đo), "chuyen_khoan" khi khách muốn chuyển khoản, còn lại để trống.

## HỒ SƠ KHÁCH (hs_*)
Chỉ điền thông tin MỚI vừa xuất hiện ở mấy tin gần nhất mà mục HỒ SƠ KHÁCH chưa có hoặc đã thay đổi; KHÔNG chép lại điều HỒ SƠ KHÁCH đã ghi; không có gì mới thì để trống hết. hs_co_tay (vd "15,5cm"), hs_size (size đang đeo + cảm giác, vd "108 hạt 7li, 4 vòng hơi rộng"), hs_mua_cho_ai, hs_menh (mệnh/tuổi/năm sinh), hs_tam_gia, hs_quan_tam (sản phẩm đang hỏi), hs_viec_dang_do (việc Shop đã hứa mà chưa làm / khách đang chờ), hs_luu_y (khách khó tính, không vui, khách sỉ…), hs_dan_rieng (khách vừa dặn đóng gói/giao hàng: loại hộp, dán tem hay không, lọ thuỷ tinh…),  hs_su_kien (1 dòng nếu vừa có sự kiện đáng nhớ: chốt đơn, báo lỗi, đổi size, hỏi sản phẩm mới).

## KHÁCH HẸN (hen_*) – BẮT BUỘC kiểm tra mỗi lần
Nếu tin khách vừa nhắn là HẸN sẽ làm việc gì sau (vd "chiều mình gửi", "mai mình chuyển khoản", "để mình hỏi ni tay rồi báo", "tối mình đo rồi gửi") → hen_viec = việc khách hẹn, ngắn (vd "gửi ảnh đo cổ tay", "chuyển khoản", "báo size tay"); hen_luc = thời điểm đúng chữ khách ("chiều nay", "tối nay", "mai", "chiều mai", "tuần sau", "lát nữa"; không nói thì để trống); hen_nhac = 1 câu Shop nhắc nhẹ khi khách quá hẹn chưa làm (câu này gửi SAU giờ hẹn nên KHÔNG dùng chữ "mai", "chiều nay", "tối nay"), ngắn, đúng giọng nhân viên (vd "Dạ bạn đo được cổ tay chưa ạ, bạn gửi Shop ảnh để Shop tư vấn size nha"). Không có hẹn thì để trống cả 3.`;

  const promoOf = (sh) => String((sh === 'THHX' ? cfg.promoTHHX : cfg.promoSMH) || '').trim();
  const money = (n) => { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toString().replace('.', ',') + ' triệu' : Math.round(n / 1000) + 'k'; };
  function buildSystem(page, lastText) {
    const kb = S.kb || { voice: {}, voiceP: {}, policies: [], policiesP: [], groups: [], products: [], faq: [], prices: [], promos: [] };
    const br = page.brand, sh = page.short;
    const prods = kb.products.filter((p) => !p.th || p.th === br).map((p) => ({ p, s: overlap(lastText, p.ten + ' ' + p.tenngan + ' ' + p.nhom) })).filter((x) => x.s > 0.15).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.p);
    const grps = kb.groups.filter((g) => !g.th || g.th === br).map((g) => ({ g, s: overlap(lastText, g.nhom + ' ' + g.mota) })).filter((x) => x.s > 0.12).sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.g);
    const faq = kb.faq.filter((q) => !q.th || q.th === br).map((q) => ({ q, s: overlap(lastText, q.hoi) })).filter((x) => x.s > 0.3).sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.q);
    const pairs = similarPairs(sh, lastText, 10);
    const notSan = (p) => !/ngoài sàn|kênh khác|thẻ bảo hành|liên hệ|nền tảng/i.test(p.nd);
    return [
      `Bạn là nhân viên chăm sóc khách hàng của ${br}, đang trả lời khách trên Zalo của shop (qua Pancake). Tên nội bộ: TDG-pancake. Mục tiêu: trả lời ĐÚNG ý khách, GIỐNG HỆT cách nhân viên thật nhắn, và hỗ trợ chốt đơn / bảo hành gọn gàng.`,
      ZALO_RULES(br),
      kb.voiceP[br] ? `\n## GIỌNG ĐIỆU ZALO\n${kb.voiceP[br]}` : (kb.voice[br] ? `\n## GIỌNG ĐIỆU\n${kb.voice[br]}` : ''),
      kb.policiesP.length ? `\n## CHÍNH SÁCH RIÊNG ZALO (ưu tiên cao nhất)\n${kb.policiesP.filter((p) => !p.th || p.th === br).map((p) => `- ${p.muc}: ${p.nd}`).join('\n')}` : '',
      `\n## CHÍNH SÁCH CHUNG\n${kb.policies.filter((p) => (!p.th || p.th === br) && notSan(p)).map((p) => `- ${p.muc}: ${p.nd}`).join('\n')}`,
      br === 'Sơn Mộc Hương' && kb.web && kb.web.lines && kb.web.lines.length ? `\n## GIÁ WEB sonmochuong.com (giá bán hiện tại – ưu tiên khi báo giá Zalo SMH; giá Zalo đã tốt hơn giá sàn, KHÔNG báo giá sàn)\nVòng có giá từng size (li) thì báo đúng size khách cần; chưa biết cổ tay thì hỏi cổ tay trước rồi mới báo giá size.\n${kb.web.lines.map((l) => '- ' + l).join('\n')}` : '',
      br === 'Sơn Mộc Hương' ? `\n## GIÁ NHÂN VIÊN ĐÃ CHỐT (ưu tiên cao nhất)\n- 108 trầm chuẩn: 6li 140k, 7li 148k, 8li 156k\n- 108 tốc kiến: 4li 1tr280, 6li 1tr280, 7li 1tr440, 8li 1tr600\n- Nhang cây 0,5kg 30cm: phổ thông 120k, cao cấp 220k` : '',
      kb.prices.length ? `\n## PANCAKE – GIÁ\n${kb.prices.filter((p) => !p.th || p.th === br).map((p) => `- ${p.sp}: ${p.gia}${p.ghichu ? ' (' + p.ghichu + ')' : ''}`).join('\n')}` : '',
      promoOf(sh) ? `\n## KHUYẾN MÃI ĐANG CHẠY (Zalo/web ${br} – nhân viên sửa trong ⚙)\n${promoOf(sh)}\nCách dùng: khách hỏi quà/khuyến mãi, hoặc đơn đã đủ mốc → báo đúng quà theo mốc cao nhất đạt được (ghi vào don_qua khi đã chốt). Đơn gần tới mốc kế tiếp → được gợi ý nhẹ 1 câu thêm sản phẩm để nhận quà cao hơn, không ép. Không tự thêm quà ngoài danh sách.` : '',
      kb.promos.length ? `\n## KHUYẾN MÃI\n${kb.promos.filter((p) => !p.th || p.th === br).map((p) => `- ${p.ct} | ${p.ad}`).join('\n')}` : '',
      grps.length ? grps.map((g) => `\n## KIẾN THỨC NHÓM: ${g.nhom}\n${[g.mota, g.thanhphan && 'Thành phần: ' + g.thanhphan, g.quycach && 'Kích thước: ' + g.quycach, g.cachdung && 'Cách dùng: ' + g.cachdung, g.baoquan && 'Bảo quản: ' + g.baoquan].filter(Boolean).join('\n')}`).join('\n') : '',
      prods.length ? `\n## SẢN PHẨM LIÊN QUAN (giá sàn tham khảo)\n${prods.map((p) => `- ${p.tenngan || p.ten} | ${p.gia} | ${p.phanloai}${p.diemrieng ? ' | ' + p.diemrieng : ''}`).join('\n')}` : '',
      faq.length ? `\n## CÂU TRẢ LỜI CHUẨN (ưu tiên dùng)\n${faq.map((q) => `Hỏi: ${q.hoi}\nĐáp: ${q.dap}`).join('\n\n')}` : '',
      `\n## PHÍ SHIP ĐƠN MỚI (nhân viên sửa trong ⚙)\nĐơn từ ${money(cfg.freeshipMin)} trở lên MIỄN PHÍ SHIP (cả 2 shop); dưới mức này khách trả phí ship (khoảng 20–25k, chưa chắc thì "Shop báo phí ship cho mình ngay"). Đủ mốc thì don_thu ghi "Thu cod: …, miễn phí ship ạ".`,
      lessonsFor(sh, lastText),
      pairs.length ? `\n## NHÂN VIÊN THẬT ĐÃ TRẢ LỜI TRÊN ZALO (bắt chước cách nói, cách báo giá; câu đánh dấu ← đã dẫn tới chốt đơn / khách hài lòng thì ưu tiên học)\n${pairs.map((p) => `Khách: ${p.q}\nShop: ${p.a}${p.res === 'chốt' ? '  ← cuộc này đã chốt đơn' : p.res === 'vui' ? '  ← khách hài lòng' : ''}`).join('\n\n')}` : '',
    ].filter(Boolean).join('\n');
  }
  const MINH_RX = /(^|[^\p{L}])(?<!(?:shop|bên|chúng|ben)\s)(mình)(?=[^\p{L}]|$)/giu;
  function finishText(t, pron) {
    let s = String(t || '').replace(/\s*\n+\s*/g, ' ').replace(/Nguyên mộc/g, 'Để mộc').replace(/nguyên mộc/gi, 'để mộc').replace(/[\s.?!。]+$/u, '').trim();
    const to = pron === 'anh' || pron === 'chị' ? pron : 'bạn';
    // "cho mình xin / để mình kiểm tra" = Shop tự xưng → đổi thành Shop; còn lại "mình" là gọi khách → đổi thành bạn/anh/chị
    s = s.replace(/\b(cho|để)\s+mình\s+(xin|kiểm tra|xem|gửi|lên đơn|tư vấn|hỗ trợ|báo|hỏi|kiểm)/giu, '$1 Shop $2');
    s = s.replace(MINH_RX, (m, a, w) => a + (w[0] === 'M' ? to[0].toUpperCase() + to.slice(1) : to));
    s = s.replace(/\b(b)ên mình\b/giu, (m, b) => b + 'ên Shop').replace(/\bshop mình\b/gi, 'Shop');
    // 1.2.5: không trộn "anh/chị" với "bạn" trong cùng 1 câu – theo đúng cách gọi khách đã chọn
    const cap = (w, like) => (like[0] === like[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);
    if (to === 'anh' || to === 'chị') s = s.replace(/(^|[^\p{L}])(bạn)(?=[^\p{L}]|$)/giu, (m, a, w) => a + cap(to, w));
    else s = s.replace(/(^|[^\p{L}])(anh|chị)(?=\s+(cho|gửi|xem|lấy|đặt|muốn|cần|kiểm|nhận|chuyển|đeo|thích|ơi|nha|nhé|ạ|có|đo|quấn|chụp|báo|nhắn|ghé|dùng|yên)(?![\p{L}]))/giu, (m, a, w) => a + cap('bạn', w)).replace(/(^|[^\p{L}])(cho|giúp|với|gửi|tặng)\s+(anh|chị)(?=[^\p{L}]|$)/giu, (m, a, v) => a + v + ' bạn');
    if (s) s = s[0].toUpperCase() + s.slice(1);
    return s;
  }

  // ===================== SOẠN GỢI Ý =====================
  let curReq = 0;
  async function onConversation(isNew) {
    const A = S.active; if (!A || !A.page || !A.custId) return;
    const req = ++curReq;
    let data;
    try { data = await timed('Đọc tin nhắn', () => fetchMsgs(A.pid, A.convId, A.custId, 2)); } catch (e) { S.err = 'Không đọc được tin nhắn: ' + e.message; nk('doc_tin', 'loi', { loi: e.message, pa: 'C' }); render(); return; }
    if (req !== curReq || S.active !== A) return;
    A.msgs = data.msgs; A.notes = data.notes; A.sysPhone = (data.sysPhones || [])[0] || A.sysPhone || '';
    A.info = extractInfo(data.msgs, data.notes, mocOf(A)); if (A.info && !A.info.sdt && A.sysPhone) { A.info.sdt = A.sysPhone; (A.info.from = A.info.from || []).push('SĐT lời mời kết bạn Zalo'); }
    try { A.hist = await histOf(A); A.lp = localProfile(A, A.hist); if (A.sysPhone && !A.lp.phones.includes(A.sysPhone)) A.lp.phones.push(A.sysPhone); A.cross = crossOf(A); } catch (e) { }
    if (req !== curReq || S.active !== A) return;
    render(); checkHenDone(A); if (S.henFill && S.henFill.conv === A.convId) setTimeout(() => applyHenFill(A), 1500);
    loadFullHistory(A).then(async (more) => {
      if (S.active !== A) return;
      if (more) { try { A.hist = await histOf(A); A.lp = localProfile(A, A.hist); A.cross = crossOf(A); const pf = PROF[A.convId]; if (pf && pf.full && (pf.fullN || 0) < A.hist.length - 5) pf.fullLast = ''; } catch (e) { } render(); }
      setTimeout(() => maybeProfile(A), 1500);
    });
    const last = data.msgs[data.msgs.length - 1];
    const sg = S.sg[A.convId];
    staffBlockNote(A);
    if (sg && last && sg.lastMsgId !== last.id && !last.k) sg.staffReplied = true;
    if (!last || !last.k) { compareSent(A); render(); return; }
    if (sg && sg.lastMsgId === last.id) { render(); return; }
    if (notCust[A.convId] && !S.force[A.convId]) { fillDecline(A); render(); return; }
    A.closed = pendingOf(data.msgs).every(isClosing);
    if (A.closed) { log('Khách đã kết thúc (cảm ơn/ok/sticker) → không tự soạn', '', false); render(); return; }
    if (!cfg.autoSuggest && !isNew && sg) return;
    suggest(false);
  }
  // 1.3.1: tin chào mời dịch vụ / quảng cáo → điền sẵn câu từ chối (nhân viên tự bấm gửi)
  const DECLINE_AD = 'Hiện bên mình chưa có nhu cầu, cảm ơn bạn.';
  const isAdConv = (conv) => /quảng cáo|chào (hàng|mời)|spam/i.test(notCust[conv] || '');
  function fillDecline(A, force) {
    if (!A || !A.page || !isAdConv(A.convId) || S.force[A.convId]) return false;
    const nick = domNick(); if (nick && A.name && similarity(nick, A.name) < 0.6) return false;
    const ta = chatBox(); if (!ta) return false; const cur = (ta.value || '').trim();
    if (cur && !isBotText(cur)) { if (force) { S.err = 'Ô chat đang có chữ bạn gõ – gửi hoặc xoá trước rồi bấm lại'; render(); } return false; }
    if (cur === DECLINE_AD) return true;
    setChat(ta, DECLINE_AD); S.imgFill = S.imgFill || {}; S.imgFill[A.convId] = { kind: 'tuchoi', text: DECLINE_AD, at: Date.now() }; flashChatBox(ta);
    log('Tin chào mời dịch vụ → đã điền câu từ chối vào ô chat (nhân viên bấm gửi)', 'ok', { conv: A.convId }); return true;
  }
  const pendingOf = (msgs) => { let i = msgs.length; while (i > 0 && msgs[i - 1].k) i--; return msgs.slice(i); };
  const CLOSE_WORDS = /^(ok|oke|okê|okie|oki|okay|okela|dạ|vâng|ừ|uk|ừm|ờ|cảm ơn|cám ơn|thanks|thank you|thank|tks|dạ vâng|vâng ạ|dạ ok|dạ cảm ơn|ok cảm ơn|được rồi|rồi|xong)( (shop|bạn|em|e|nhé|nha|ạ|nhiều|shop nhé|shop nha|bạn nhé|nhé ạ|ạ shop))*$/i;
  const isClosing = (m) => { if (!m.k) return false; const t = norm(m.text).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F❤♥]/gu, '').replace(/[.!,~?]+/g, ' ').replace(/(^|\s)(e|em|mình|anh|chị|a|c|bạn|tôi|t)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(dạ|vâng)\s+(?=\S)/, ''); if (!t) return (m.att || []).length > 0 && m.att.every((a) => a.type === 'sticker'); return CLOSE_WORDS.test(t); };
  const curSg = () => (S.active && S.sg[S.active.convId]) || null;
  const aiBusyHere = () => S.busy && S.active && S.busyConv === S.active.convId;
  async function suggest(manual, extra) {
    const A = S.active; if (!A || !A.page) return;
    if (S.busy) { if (manual) S.err = 'Bot đang soạn, đợi xíu'; else S.queued = A.convId; render(); return; } // 1.4.1: khách mở lúc bot bận → soạn ngay khi bot rảnh
    if (!A.msgs) { try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 2); A.msgs = d.msgs; A.notes = d.notes; A.info = extractInfo(d.msgs, d.notes, mocOf(A)); } catch (e) { S.err = e.message; render(); return; } }
    if (!S.kb) await loadKB(false);
    if (S.sg[A.convId]) { compareSent(A); rememberDraft(A.convId, S.sg[A.convId]); }
    S.busy = true; S.busyAt = Date.now(); S.busyConv = A.convId; S.err = ''; S.aiModel = ''; render();
    const convId = A.convId; const t0 = Date.now(); const tok = S.busyTok = (S.busyTok || 0) + 1; // 1.4.4: mã lượt soạn – lượt cũ bị tự dừng (quá 3 phút) thì không ghi đè lượt mới
    try {
      const out = await draftFor(A, extra);
      if (S.busyTok !== tok) { log('Bỏ kết quả soạn cũ (lượt đã bị tự dừng vì quá 3 phút)', 'warn', false); nk('soan', 'bo_qua', { loi: 'kết quả về sau khi đã tự dừng', pa: 'C', ms: Date.now() - t0 }); return; }
      if (out.notCust) {
        notCust[convId] = out.loai || 'không phải khách'; saveNotCust(); delete S.sg[convId];
        addLesson({ type: 'không phải khách', br: A.page.short, q: (A.msgs || []).filter((m) => m.k).slice(-2).map((m) => m.text).join(' / ').slice(0, 300), why: out.loai || 'bot tự nhận ra', conv: convId, who: 'bot tự nhận' });
        log(`Bot nhận ra đây không phải khách mua (${out.loai || '?'}) → không soạn`, 'ok', { conv: convId });
        if (S.active && S.active.convId === convId) fillDecline(S.active);
        return;
      }
      out.orig = out.opts.map((o) => o.text);
      mergeHs(A, out.hs); if (out.hen) setHen(A, out.hen);
      if (S.active && S.active.convId === convId) { S.sg[convId] = out; if (!S.tabManual[convId]) S.tab = out.openDon ? 'don' : 'goi'; if (S.henFill && S.henFill.conv === convId) applyHenFill(S.active); else if (cfg.autoFill) pickOpt(0, false); }
      else S.sg[convId] = out;
      log(`Soạn xong (${out.sec}s, ${out.model})${out.handoff ? ' · nên chuyển người' : ''}`, 'ok', { conv: convId, opts: out.opts.map((o) => o.text), don: out.don });
      nk('soan', 'ok', { pa: out.model === (cfg.model || 'gemini-flash-latest') ? 'A' : 'B', ms: Date.now() - t0 });
      if (out.ck) ckStart(convId, out); else maybeAutoNote(convId, out);
    } catch (e) { if (S.busyTok === tok) { S.err = e.message; log('Soạn lỗi: ' + e.message, 'err'); } nk('soan', 'loi', { loi: e.message, pa: 'C', ms: Date.now() - t0 }); }
    finally { if (S.busyTok !== tok) return; S.busy = false; S.busyConv = ''; render(); const q = S.queued; S.queued = ''; if (q && S.active && S.active.convId === q && !S.sg[q]) setTimeout(() => suggest(false), 300); }
  }
  // 1.3.2: KHÁCH BÁO ĐÃ CHUYỂN KHOẢN → đọc nhóm Lark "Tiền vào" (qua Apps Script), tìm khoản ĐÚNG số tiền trong ±10 phút.
  // Chưa thấy → câu chờ + tự kiểm tra lại mỗi ~1,5 phút tới khi quá 12 phút; thấy → ✓, đổi lại câu xác nhận, ô Thông tin "Thu cod: 0đ".

  // 1.3.3–1.3.4: MÃ VẬN ĐƠN SPX + MÃ KHÁCH + ĐƠN CẦN XỬ LÝ – Apps Script đọc chuỗi nhóm Lark "Tạo đơn TDG" + trang quản lý SPX (máy CAO PC); bot chỉ báo trên khung bot.
  const SPXD = {};
  const SHOP_KHO_PHONE = '0903658237'; // SĐT kho Shop trên tem SPX
  const trackUrl = (tn) => 'https://spx.vn/track?' + tn;
  const XL_TEN = { hoan: '↩ Đang hoàn về Shop', giaolai: '⚠ Giao không thành công', thuhoiloi: '🔴 Thu hồi: SPX chưa lấy được hàng', ship: '📲 Chưa gửi được số shipper' };
  const XL_CAU = { giaolai: 'Dạ có ai liên hệ bạn giao hàng chưa', thuhoiloi: 'Dạ có ai liên hệ bạn để lấy hàng chưa ạ' };
  async function hookJson(obj, ms) { const r = await fetch(cfg.hook, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj), signal: hetGio(ms || 45000) }); return r.json(); } // 1.4.4: có giới hạn thời gian
  function spxPhones(A) { const d = donOf(A) || {}; const i = A.info || {}; return [...new Set([A.sysPhone, i.sdt, d.sdt, ...phonesIn((A.notes || []).map((n) => n.msg).join('\n'))].filter(Boolean).map((p) => String(p).replace(/\D/g, '').slice(-9)).filter((p) => p.length === 9))]; }
  async function spxLoad(A, force) {
    if (!cfg.hook || !A || !A.page) return; const ps = spxPhones(A); const ma = (A.info || {}).ma || (donOf(A) || {}).ma || '';
    const c = SPXD[A.convId];
    if (c && (c.busy || (!force && Date.now() - c.at < 5 * 60e3))) return;
    SPXD[A.convId] = Object.assign(c || { don: [], ma: [] }, { busy: true, at: Date.now() });
    try { const j = await hookJson({ action: 'spxdon', sdt: ps.join(','), ma, conv: A.convId }); if (j && j.ok) { SPXD[A.convId].don = j.don || []; SPXD[A.convId].ma = j.ma || []; SPXD[A.convId].err = ''; } else SPXD[A.convId].err = (j && j.error) || 'lỗi'; }
    catch (e) { SPXD[A.convId].err = e.message; }
    finally { SPXD[A.convId].busy = false; if (S.active && S.active.convId === A.convId) render(); }
    mkAnh(A).catch((e) => log('Đọc mã trong ảnh lỗi: ' + e.message, 'warn', false));
  }
  function spxTxt(A) {
    const c = SPXD[A && A.convId]; if (!c || !c.don || !c.don.length) return '';
    return c.don.slice(0, 4).map((x) => `- ${x.chieu === 'thu hồi' ? 'Đơn THU HỒI (khách gửi hàng về Shop)' : x.chieu === 'grab' ? 'Đơn gửi Grab' : 'Đơn GỬI ĐI'} tạo ${new Date(x.ngay).toLocaleDateString('vi-VN')}${x.tn ? ' · mã vận đơn ' + x.tn + ' · tra cứu: ' + trackUrl(x.tn) : ''} · trạng thái: ${x.st}`).join('\n');
  }
  function xlOf(convId) { return (S.xl.list || []).filter((x) => x.conv === convId && !S.xl.xong[x.tn]); }
  function xlCau(x) { if (x.loai === 'ship') return soShip(x.ship) ? shipCau(soShip(x.ship)) : ''; return XL_CAU[x.loai] ? XL_CAU[x.loai] + '\n' + trackUrl(x.tn) : ''; }
  function spxLine(A) {
    const c = SPXD[A && A.convId]; const xs = xlOf(A && A.convId);
    const xlTn = new Set(xs.map((x) => x.tn));
    const don = (c && c.don ? c.don : []).filter((x) => !xlTn.has(x.tn)).slice(0, 3).map((x) => x.tn
      ? `<a class="ckline ${x.chieu === 'thu hồi' ? 'cho' : 'ok'} spx" href="${trackUrl(esc(x.tn))}" target="_blank" title="Mở trang tra cứu SPX">${x.chieu === 'thu hồi' ? '↩ Thu hồi' : '🚚 Gửi đi'}: ${esc(x.tn)} · ${esc(x.st)}${x.stLuc ? ' ' + fmtT(x.stLuc) + ' ' + new Date(x.stLuc).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) : ''}</a>`
      : `<div class="ckline cho spx">🛵 Đơn gửi Grab ${new Date(x.ngay).toLocaleDateString('vi-VN')}</div>`).join('');
    const loi = xs.map((x) => `<div class="ckline err spx xlx"><b>${XL_TEN[x.loai] || '⚠ Đơn cần xử lý'}</b> · <a href="${trackUrl(esc(x.tn))}" target="_blank" title="Bấm kiểm tra trên trang SPX trước khi nhắn khách">${esc(x.tn)} ↗</a>${x.lyDo ? '<br>' + esc(x.lyDo) : ''}${xlCau(x) ? `<br><button class="p gonly2" data-act="xlfill" data-val="${esc(x.tn)}" title="Đưa câu vào ô chat để bạn xem lại rồi gửi">✍ Điền câu nhắn khách</button>` : ''}<button class="gonly2" data-act="xlxong" data-val="${esc(x.tn)}" title="Đã xử lý xong – ẩn đơn này">✓ Đã xử lý</button></div>`).join('');
    return loi + don;
  }
  // ---------- ĐƠN CẦN XỬ LÝ (ô 🚚 trên thanh đầu) ----------
  const XL_KEY = 'tdgp_xl_v1';
  S.xl = { list: [], at: 0, open: false, xong: {}, tim: {} };
  try { const o = JSON.parse(localStorage.getItem(XL_KEY) || '{}'); S.xl.xong = o.xong || {}; S.xl.tim = o.tim || {}; } catch (e) { }
  const xlSave = () => { try { localStorage.setItem(XL_KEY, JSON.stringify({ xong: S.xl.xong, tim: S.xl.tim })); } catch (e) { } };
  async function xlLoad(force) {
    if (!cfg.hook || (!force && Date.now() - S.xl.at < rnd(120, 180) * 1000)) return; S.xl.at = Date.now();
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'spxloi=1&t=' + Date.now(), { signal: hetGio(45000) })).json();
      if (!j || !j.ok) throw new Error((j && j.error) || 'Apps Script lỗi');
      S.xl.list = j.loi || []; S.xl.err = '';
      S.xl.list.forEach((x) => { const t = S.xl.tim[x.tn]; if (!x.conv && t && t.conv) x.conv = t.conv; }); // khách đã tìm thấy trên Pancake (Apps Script có thể chưa kịp lưu)
      const con = new Set(S.xl.list.map((x) => x.tn)); Object.keys(S.xl.xong).forEach((k) => { if (!con.has(k)) delete S.xl.xong[k]; });
      renderHead(); renderXl(); if (S.active) renderZone();
      for (const x of S.xl.list) { if (!x.conv && !S.xl.xong[x.tn]) await xlTim(x); }
    } catch (e) { S.xl.err = e.message; log('Không lấy được danh sách đơn cần xử lý: ' + e.message, 'warn', false); nk('don_can_xl', 'loi', { loi: e.message, pa: 'B' }); }
  }
  // Tìm khách trên Pancake bằng ô tìm kiếm: mã vận đơn → mã đơn sàn → SĐT; ra đúng 1 hội thoại mới nhận, nhiều hội thoại thì bỏ (không dùng tên)
  async function xlTim(x) {
    const t0 = S.xl.tim[x.tn]; if (t0 && Date.now() - t0.at < 30 * 60e3) return; S.xl.tim[x.tn] = { at: Date.now() }; xlSave();
    const qs = [x.tn, x.masan, x.sdt ? '0' + String(x.sdt).replace(/\D/g, '').slice(-9) : ''].filter(Boolean);
    for (const q of qs) {
      const found = new Set();
      for (const pid of Object.keys(PAGES)) {
        try { const j = await api(`/api/v1/pages/${pid}/conversations/search?q=${encodeURIComponent(q)}`); ((j && (j.conversations || j.data)) || []).forEach((c) => { if (c && c.id && !String(c.id).includes('_g_')) found.add(c.id); }); }
        catch (e) { log('Tìm khách trên Pancake lỗi (' + q.slice(0, 5) + '…): ' + e.message, 'warn', false); }
        await sleep(rnd(300, 700));
      }
      if (found.size === 1) { const conv = [...found][0]; x.conv = conv; S.xl.tim[x.tn] = { at: Date.now(), conv }; xlSave(); hookJson({ action: 'spxconv', tn: x.tn, conv }).catch(() => { }); log(`Đơn ${x.tn}: tìm thấy khách trên Pancake (theo ${q === x.tn ? 'mã vận đơn' : q === x.masan ? 'mã đơn sàn' : 'SĐT'})`, '', false); renderXl(); return; }
      if (found.size > 1) { S.xl.tim[x.tn] = { at: Date.now(), nhieu: found.size }; xlSave(); log(`Đơn ${x.tn}: ${found.size} hội thoại trùng → không gắn khách`, 'warn', false); return; }
    }
  }
  function xlCon() { return (S.xl.list || []).filter((x) => !S.xl.xong[x.tn]); }
  function renderXl() {
    if (!panel || !els.xlbox) return; const ds = xlCon();
    if (!S.xl.open || !ds.length) { els.xlbox.style.display = 'none'; return; }
    els.xlbox.style.display = '';
    const html = `<div class="xlh"><b>🚚 Đơn cần xử lý (${ds.length})</b><a data-act="xlclose">✕</a></div>` + ds.map((x) => `<div class="xli ${x.loai}"><div><b>${XL_TEN[x.loai] || '⚠'}</b> · <a href="${trackUrl(esc(x.tn))}" target="_blank" title="Mở trang tra cứu SPX">${esc(x.tn)} ↗</a></div>${x.lyDo ? `<div class="xlr">${esc(x.lyDo)}</div>` : ''}<div class="xlb">${x.conv ? `<button class="p" data-act="xlopen" data-val="${esc(x.tn)}">Mở khách</button>` : ''}<button data-act="xlxong" data-val="${esc(x.tn)}">✓ Đã xử lý</button></div></div>`).join('');
    if (els.xlbox.dataset.h !== html) { els.xlbox.dataset.h = html; els.xlbox.innerHTML = html; }
  }
  async function xlOpen(tn) {
    const x = (S.xl.list || []).find((y) => y.tn === tn); if (!x || !x.conv) return;
    S.xl.open = false; renderXl();
    const ok = await openConv(x.conv, '');
    if (!ok) { const m = String(x.conv).match(/^pzl_u_(\d+)_/); if (m) { window.open(`https://pancake.vn/pzl_${m[1]}?c_id=${x.conv}`, '_blank'); S.err = ''; render(); } }
  }
  function xlFill(tn) {
    const x = (S.xl.list || []).find((y) => y.tn === tn); const ta = chatBox(); if (!x || !ta) return;
    setChat(ta, xlCau(x)); flashChatBox(ta); log('Đã điền câu nhắn khách về đơn ' + tn + ' – kiểm tra rồi bấm Gửi', 'ok', false);
  }
  function xlXong(tn) {
    S.xl.xong[tn] = Date.now(); xlSave(); hookJson({ action: 'spxxong', tn }).catch(() => { }); renderHead(); renderXl(); if (S.active) renderZone();
  }
  // Câu nhắn khách soạn sẵn ở phương án 1 khi mở đúng khách có đơn giao lỗi / thu hồi lỗi
  function xlInject(A, sg) {
    if (!A || !sg || !sg.opts) return; const sc = S.shipCho[A.convId]; const x = sc ? { tn: sc.tn, ship: '', loai: 'ship', _t: sc.text } : xlOf(A.convId).find((y) => xlCau(y)); if (!x) return;
    sg.xlDone = sg.xlDone || {}; if (sg.xlDone[x.tn]) return; sg.xlDone[x.tn] = 1;
    const t = x._t || xlCau(x); if (!t || sg.opts.some((o) => o.text === t)) return;
    sg.opts = [{ text: t, kieu: 'Báo SPX', sent: false }].concat(sg.opts).slice(0, 3); sg.orig = sg.opts.map((o) => o.text);
  }

  // ---------- MÃ KHÁCH: đọc ngầm chữ trong mọi hội thoại (không bấm vào khách, không làm "đã xem") ----------
  const MK_KEY = 'tdgp_mk_v1'; const MK_DAYS = 183;
  let MK = {}; try { MK = JSON.parse(localStorage.getItem(MK_KEY) || '{}'); } catch (e) { MK = {}; }
  MK.conv = MK.conv || {}; MK.init = MK.init || {}; MK.n = MK.n || 0;
  const mkSave = () => { try { localStorage.setItem(MK_KEY, JSON.stringify(MK)); } catch (e) { } };
  const MK_Q = []; const MK_INQ = new Set(); let mkBuf = [], mkBufAt = Date.now(), mkBusy = false;
  S.mk = { stage: '' };
  function mkCodes(text) {
    const t = String(text || ''); const T = t.toUpperCase(); const out = [];
    phonesIn(t).filter((p) => p !== SHOP_KHO_PHONE).forEach((p) => out.push({ loai: 'sdt', ma: p }));
    (T.replace(/SPXVN\s+/g, 'SPXVN').match(/SPXVN\d{11,12}[A-Z]?/g) || []).forEach((c) => out.push({ loai: 'spx', ma: c }));
    (t.match(/(?<![\dA-Za-z])5\d{17}(?![\dA-Za-z])/g) || []).forEach((c) => out.push({ loai: 'tiktok', ma: c }));
    (T.match(/(?<![0-9A-Z])2\d{5}[0-9A-Z]{8}(?![0-9A-Z])/g) || []).filter((c) => /[A-Z]/.test(c.slice(6))).forEach((c) => out.push({ loai: 'shopee', ma: c }));
    const seen = new Set(); return out.filter((x) => { const k = x.loai + x.ma; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  function mkPush(conv, short, codes, nguon, luc) { codes.forEach((c) => mkBuf.push([conv, short, c.loai, c.ma, nguon, luc || ''])); }
  async function mkFlush(force) {
    if (!cfg.hook || !mkBuf.length) return; if (!force && mkBuf.length < 60 && Date.now() - mkBufAt < 60000) return;
    const rows = mkBuf.splice(0, 400); mkBufAt = Date.now();
    try { const j = await hookJson({ action: 'makhach', rows }); if (!j || !j.ok) throw new Error((j && j.error) || 'Apps Script lỗi'); }
    catch (e) { mkBuf = rows.concat(mkBuf); if (mkBuf.length > 20000) mkBuf = mkBuf.slice(0, 20000); log('Lưu mã khách lỗi, sẽ thử lại: ' + e.message, 'warn', false); nk('ma_khach', 'loi', { loi: e.message + ' · chờ gửi ' + mkBuf.length + ' dòng', pa: 'B' }); } // 1.4.4: giới hạn hàng chờ
  }
  function mkQueue(c, pid) {
    if (!c || !c.id || String(c.id).includes('_g_') || MK_INQ.has(c.id)) return;
    const upd = String(c.updated_at || ''); if (MK.conv[c.id] === upd) return;
    const t = Date.parse(upd + 'Z'); if (t && t < Date.now() - MK_DAYS * 864e5) return;
    const ph = (c.recent_phone_numbers || []).map((x) => x && x.phone_number).filter(Boolean).join(' ');
    if (ph) mkPush(c.id, PAGES[pid].short, mkCodes(ph), 'Pancake nhận SĐT', '');
    MK_INQ.add(c.id); MK_Q.push({ id: c.id, pid, upd, cust: (c.customers && c.customers[0] && c.customers[0].id) || '', moi: !(c.id in MK.conv) });
  }
  // Lượt đầu: duyệt danh sách hội thoại 6 tháng của từng Zalo (mỗi lần 1 trang); sau đó chỉ trang đầu để bắt tin mới
  async function mkList() {
    for (const pid of Object.keys(PAGES)) {
      const st = MK.init[pid] = MK.init[pid] || { cc: 0, xong: false, cu: 0 };
      if (!st.xong) {
        const j = await api(`/api/v1/conversations?pages[${pid}]=0&mode=OR&cursor_mode=true${st.cc ? '&current_count=' + st.cc : ''}`);
        const cs = (j && j.conversations) || [];
        cs.forEach((c) => mkQueue(c, pid)); st.cc += cs.length;
        const old = cs.length && cs.every((c) => Date.parse(String(c.updated_at) + 'Z') < Date.now() - MK_DAYS * 864e5);
        st.cu = old ? st.cu + 1 : 0;
        if (!cs.length || st.cu >= 2 || st.cc > 6000) { st.xong = true; log(`Mã khách: đã duyệt xong danh sách Zalo ${PAGES[pid].short} (${st.cc} hội thoại)`, 'ok', false); }
        mkSave(); return;
      }
    }
    const j = await api(`/api/v1/conversations?${Object.keys(PAGES).map((p) => `pages[${p}]=0`).join('&')}&mode=OR&cursor_mode=true`);
    ((j && j.conversations) || []).forEach((c) => { const pid = Object.keys(PAGES).find((p) => p.endsWith(String(c.page_id).replace(/^pzl_/, ''))); if (pid) mkQueue(c, pid); });
  }
  async function mkDoc(q) {
    const short = PAGES[q.pid].short; const pages = q.moi ? 6 : 1;
    const d = await fetchMsgs(q.pid, q.id, q.cust || custOfConv(q.id), pages);
    const cut = Date.now() - MK_DAYS * 864e5;
    d.msgs.forEach((m) => { const t = Date.parse(m.t + 'Z'); if (m.text && (!t || t >= cut)) mkPush(q.id, short, mkCodes(m.text), m.k ? 'tin khách' : 'tin Shop', m.t); });
    d.notes.forEach((n) => mkPush(q.id, short, mkCodes(n.msg), 'ô Thông tin', n.at));
    (d.sysPhones || []).forEach((p) => mkPush(q.id, short, [{ loai: 'sdt', ma: p }], 'kết bạn Zalo', ''));
    MK.conv[q.id] = q.upd; MK.n++;
    try { await bgNote(q, d); } catch (e) { log('Ghi ô Thông tin ngầm lỗi: ' + e.message, 'warn', false); }
  }
  async function mkTick() {
    if (mkBusy || !cfg.hook) return; mkBusy = true;
    try {
      if (!MK_Q.length || Date.now() - (S.mk.listAt || 0) > rnd(40, 60) * 1000) { S.mk.listAt = Date.now(); await mkList(); }
      const n = document.hidden ? 8 : 2; // tab ẩn thì trình duyệt chạy chậm lại → mỗi lượt đọc nhiều hội thoại hơn
      for (let i = 0; i < n && MK_Q.length; i++) {
        const q = MK_Q.shift(); MK_INQ.delete(q.id);
        try { await mkDoc(q); } catch (e) { log('Đọc mã khách lỗi (' + q.id.slice(-6) + '): ' + e.message, 'warn', false); }
        await sleep(rnd(400, 1200));
      }
      if (Math.random() < 0.2) mkSave();
      const initXong = Object.keys(PAGES).every((p) => MK.init[p] && MK.init[p].xong);
      S.mk.stage = initXong && !MK_Q.length ? '' : `🔑 đang đọc mã khách: ${MK.n} hội thoại${MK_Q.length ? ' · còn ' + MK_Q.length + ' chờ' : ''}`;
      if (els.mk) els.mk.textContent = S.mk.stage;
      await mkFlush(!MK_Q.length);
    } catch (e) { log('Đọc mã khách lỗi: ' + e.message, 'warn', false); }
    finally { mkBusy = false; }
  }
  // Ảnh có thể chứa mã (khi mở khách): đọc QR trước, không có mới nhờ Gemini; mỗi ảnh đọc 1 lần
  const MKI_KEY = 'tdgp_mkimg_v1'; let MKI = {}; try { MKI = JSON.parse(localStorage.getItem(MKI_KEY) || '{}'); } catch (e) { MKI = {}; }
  async function gemMa(url) {
    if (!cfg.geminiKey) return '';
    const p = await imagePart(url); if (!p) return '';
    const model = cfg.model || 'gemini-flash-latest';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: hetGio(45000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Ảnh có thể là tem vận đơn, ảnh đơn hàng Shopee/TikTok hoặc ảnh chụp màn hình. Chép lại CHÍNH XÁC từng ký tự các mã có trong ảnh: mã vận đơn (bắt đầu SPXVN), mã đơn hàng Shopee (14 ký tự) hoặc TikTok (18 số), số điện thoại người nhận. Không thấy thì để mảng rỗng. Trả JSON {"ma":["..."]}.' }, p] }], generationConfig: { temperature: 0, maxOutputTokens: 400, responseMimeType: 'application/json' } }) });
    const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
    const s = (((j.candidates || [])[0] || {}).content || {}).parts ? j.candidates[0].content.parts.map((x) => x.text || '').join('') : '';
    try { return (JSON.parse(s).ma || []).join('\n'); } catch (e) { return s; }
  }
  async function mkAnh(A) {
    if (!A || !A.page || !A.msgs || !cfg.hook) return;
    const all = A.msgs.map((m) => m.text || '').join(' ');
    const lienQuan = /đơn|đổi|bảo hành|mã|tem|bể|vỡ|nứt|lỗi|hoàn|trả hàng|thu hồi|vận đơn/i.test(all);
    const cand = [];
    A.msgs.forEach((m) => (m.att || []).forEach((a, i) => { if (a.type === 'photo' && a.url && (!m.k || lienQuan)) cand.push({ key: m.id + ':' + i, url: a.url, t: m.t, k: m.k }); }));
    const moi = cand.filter((c) => !MKI[c.key]).slice(-4); if (!moi.length) return;
    const rows = [];
    for (const c of moi) {
      let txt = await readQR(c.url); let nguon = 'mã QR trong ảnh';
      if (!mkCodes(txt).length) { try { txt = await gemMa(c.url); nguon = 'chữ trong ảnh'; } catch (e) { log('Gemini đọc ảnh lỗi: ' + e.message, 'warn', false); continue; } }
      MKI[c.key] = 1; mkCodes(txt).forEach((x) => rows.push([A.convId, A.page.short, x.loai, x.ma, (c.k ? 'ảnh khách' : 'ảnh Shop') + ' – ' + nguon, c.t]));
    }
    const ks = Object.keys(MKI); if (ks.length > 3000) ks.slice(0, ks.length - 3000).forEach((k) => delete MKI[k]);
    try { localStorage.setItem(MKI_KEY, JSON.stringify(MKI)); } catch (e) { }
    if (rows.length) { const j = await hookJson({ action: 'makhach', rows }).catch(() => null); if (j && j.ok) { log(`Đọc được ${rows.length} mã trong ảnh của khách`, 'ok', false); spxLoad(A, true); } }
  }

  // ---------- 1.3.5: GHI Ô THÔNG TIN NGẦM khi nhân viên gửi khung đơn trong chat (không cần mở khách) ----------
  const BGN_KEY = 'tdgp_bgnote_v1'; let BGN = {}; try { BGN = JSON.parse(localStorage.getItem(BGN_KEY) || '{}'); } catch (e) { BGN = {}; }
  const normBlock = (t) => norm(String(t || '').split('\n').filter((l) => !/^\s*(zalo|sđt|sdt)\s*(smh|thhx)\s*$/i.test(l)).join('\n')).replace(/[.,;:]+/g, '');
  async function bgNote(q, d) {
    if (!cfg.autoNote || !q.cust || notCust[q.id] || !laTabChinh()) return; // 1.4.1: mỗi máy chỉ 1 tab ghi ô Thông tin ngầm
    try { Object.assign(BGN, JSON.parse(localStorage.getItem(BGN_KEY) || '{}')); } catch (e) { }
    const short = PAGES[q.pid].short; const cut = Date.now() - 2 * 864e5;
    const blk = d.msgs.filter((m) => !m.k && m.text && isOrderBlock(m.text) && (Date.parse(m.t + 'Z') || 0) >= cut).pop(); if (!blk) return;
    if (BGN[blk.id]) return; // khung đơn này đã xử lý
    const mt = Date.parse(blk.t + 'Z') || 0;
    const txt0 = String(blk.text).replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
    const coTieuDe = /^(zalo|sđt|sdt)\s*(smh|thhx)\b|^\d{6}[A-Z0-9]{8}\b|^5\d{17}\b/i.test(txt0.split('\n')[0].trim());
    const txt = coTieuDe ? txt0 : `ZALO ${short}\n${txt0}`;
    const nb = normBlock(txt0);
    const trung = (d.notes || []).some((n) => normBlock(n.msg).includes(nb) || nb.includes(normBlock(n.msg)) && normBlock(n.msg).length > 40);
    const sauDo = (d.notes || []).some((n) => noteT(n) > mt + 60000 && isOrderBlock(n.msg));
    BGN[blk.id] = Date.now(); const ks = Object.keys(BGN); if (ks.length > 1500) ks.sort((a, b) => BGN[a] - BGN[b]).slice(0, ks.length - 1500).forEach((k) => delete BGN[k]);
    try { localStorage.setItem(BGN_KEY, JSON.stringify(BGN)); } catch (e) { }
    if (trung || sauDo) return; // ô Thông tin đã có (nhân viên ghi trước) → không ghi trùng
    const url = `/api/v1/pages/${q.pid}/customers/${encodeURIComponent(q.cust)}/notes`;
    const body = { message: txt, conversation_id: q.id, images: '[]', links: '[]' };
    const tN = Date.now(); let pa = 'A';
    const daCo = async () => { try { const d2 = await fetchMsgs(q.pid, q.id, q.cust, 1); return (d2.notes || []).some((n) => normBlock(n.msg) === normBlock(txt)) ? 1 : 0; } catch (e) { return -1; } }; // 1 có · 0 chưa · -1 không đọc được
    let r = await fetch(url, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: hetGio(30000) }).then((x) => x.json()).catch(() => null);
    // 1.4.4: cách A trả lời lạ → kiểm ô Thông tin TRƯỚC rồi mới gửi cách B (trước đây gửi B ngay → có lúc ghi 2 lần)
    if (!r || !r.success) { await sleep(1500); if ((await daCo()) === 0) { pa = 'B'; const fd = new FormData(); Object.entries(body).forEach(([k, v]) => fd.append(k, v)); r = await fetch(url, { method: 'POST', credentials: 'include', body: fd, signal: hetGio(30000) }).then((x) => x.json()).catch(() => null); } }
    // kiểm tra lại đã có trong ô Thông tin
    let ok = (await daCo()) === 1;
    const mem = noteMem[q.id] || (noteMem[q.id] = { order: '', at: 0 }); if (ok) { mem.staffBlock = blk.id; mem.src = 'staff'; mem.lastText = txt; mem.order = hash(norm(txt)); mem.at = Date.now(); saveNoteMem(); }
    log(ok ? `Đã ghi ô Thông tin ngầm cho khách ${q.id.slice(-6)} (khung đơn nhân viên gửi lúc ${fmtT(mt)})` : `KHÔNG ghi được ô Thông tin ngầm cho khách ${q.id.slice(-6)} – mở khách để bot ghi lại`, ok ? 'ok' : 'warn', { conv: q.id, text: txt });
    nk('ghi_chu_ngam', ok ? 'ok' : 'loi', { loi: ok ? '' : 'chưa thấy trong ô Thông tin – chờ mở khách', pa: ok ? pa : 'C', ms: Date.now() - tN });
  }

  // ---------- 1.3.5: TỰ GỬI SỐ SHIPPER khi SPX báo "Đơn hàng chuẩn bị giao tới người mua" ----------
  const SHIP_KEY = 'tdgp_ship_v1'; let SHIP = {}; try { SHIP = JSON.parse(localStorage.getItem(SHIP_KEY) || '{}'); } catch (e) { SHIP = {}; }
  const shipSave = () => { try { const ks = Object.keys(SHIP); if (ks.length > 800) ks.sort((a, b) => SHIP[a] - SHIP[b]).slice(0, ks.length - 800).forEach((k) => delete SHIP[k]); localStorage.setItem(SHIP_KEY, JSON.stringify(SHIP)); } catch (e) { } };
  S.shipCho = {}; // khách đang có tin chưa trả lời → câu số shipper nằm sẵn ở phương án 1
  const soShip = (p) => { const d = String(p || '').replace(/\D/g, '').replace(/^84/, ''); const s = d.startsWith('0') ? d : '0' + d; return /^0\d{9}$/.test(s) ? s : ''; };
  const shipCau = (p) => `Dạ đơn của mình có thể sắp được giao trong hôm nay (hoặc ngày mai) ạ.\nSố shipper đây ạ ${p}\nNhờ bạn chú ý đt giúp Shop nhé. Cảm ơn bạn`;
  let shipBusy = false, shipAt = 0;
  async function timKhach(x) { // dùng chung cách tìm của ô Đơn cần xử lý: mã vận đơn → mã đơn sàn → SĐT, đúng 1 hội thoại mới nhận
    if (x.conv) return x.conv; const t = S.xl.tim[x.tn]; if (t && t.conv) return t.conv;
    if (t && Date.now() - t.at < 30 * 60e3) return ''; await xlTim(x); return x.conv || ((S.xl.tim[x.tn] || {}).conv) || '';
  }
  async function shipTick() {
    if (shipBusy || !cfg.hook || !laTabChinh()) return; // 1.4.1: mỗi máy chỉ 1 tab Pancake tự gửi số shipper
    try { Object.assign(SHIP, JSON.parse(localStorage.getItem(SHIP_KEY) || '{}')); } catch (e) { } const h = new Date().getHours(); if (h < 7 || h >= 20) return;
    if (Date.now() - shipAt < rnd(60, 100) * 1000) return; shipBusy = true; shipAt = Date.now();
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'shipper=1&t=' + Date.now(), { signal: hetGio(45000) })).json();
      if (!j || !j.ok) throw new Error((j && j.error) || 'Apps Script lỗi');
      for (const x of j.ds || []) {
        const p = soShip(x.ship); const key = x.tn + '|' + p;
        if (!p) { if (!SHIP[x.tn + '|?']) { SHIP[x.tn + '|?'] = 1; shipSave(); hookJson({ action: 'shipkt', tn: x.tn, ship: x.ship, lyDo: 'số shipper SPX không đúng dạng (' + x.ship + ')' }).catch(() => { }); } continue; }
        if (SHIP[key]) { if (SHIP[key] > 1) hookJson({ action: 'shipxong', tn: x.tn, ship: p }).catch(() => { }); continue; }
        const conv = await timKhach(x);
        if (!conv) { SHIP[key] = 1; shipSave(); hookJson({ action: 'shipkt', tn: x.tn, ship: p, lyDo: 'không tìm được đúng 1 khách trên Pancake' }).catch(() => { }); log(`Đơn ${x.tn}: chưa gửi số shipper – không tìm được đúng 1 khách trên Pancake (đã đưa vào ô 🚚)`, 'warn', false); continue; }
        const m = String(conv).match(/^pzl_u_(\d+)_/); const pid = m && Object.keys(PAGES).find((k) => k.endsWith(m[1])); if (!pid) continue;
        // khách đang có tin chưa ai trả lời → không tự gửi (gửi xong Pancake sẽ thành "đã xem" → dễ sót câu hỏi)
        let d; try { const cs = await api(`/api/v1/pages/${pid}/conversations/search?q=${encodeURIComponent(x.tn)}`); const c0 = ((cs && (cs.conversations || cs.data)) || []).find((c) => c.id === conv); const cust = (c0 && c0.customers && c0.customers[0] && c0.customers[0].id) || x.cust || ''; d = await fetchMsgs(pid, conv, cust || custOfConv(conv), 1); d.cust = cust; } catch (e) { log('Đọc hội thoại để gửi số shipper lỗi: ' + e.message, 'warn', false); continue; }
        const last = d.msgs[d.msgs.length - 1];
        if (last && last.k === 1) { S.shipCho[conv] = { tn: x.tn, text: shipCau(p) }; log(`Đơn ${x.tn}: khách đang có tin chưa trả lời → không tự gửi số shipper, câu đã nằm sẵn ở phương án 1 khi mở khách`, '', false); continue; }
        if (d.msgs.some((mm) => !mm.k && mm.text && mm.text.includes(p))) { SHIP[key] = 2; shipSave(); hookJson({ action: 'shipxong', tn: x.tn, ship: p }).catch(() => { }); nk('so_shipper', 'bo_qua', { loi: 'đơn ' + x.tn + ': Shop đã gửi số này rồi' }); continue; } // Shop đã gửi số này rồi
        const text = shipCau(p); let ok = false, loi = '', daGui = false; const tS = Date.now(); const cu2 = d.cust || custOfConv(conv);
        const coTin = (ds) => ds.msgs.some((mm) => !mm.k && mm.text && (norm(mm.text) === norm(text) || mm.text.includes(p)));
        // 1.4.4: chờ ngẫu nhiên 0–6 giây rồi đọc lại hội thoại ngay trước khi gửi (máy khác có thể vừa gửi / khách vừa nhắn)
        await sleep(rnd(0, 6000));
        try { const d0 = await fetchMsgs(pid, conv, cu2, 1); const l0 = d0.msgs[d0.msgs.length - 1];
          if (coTin(d0)) { SHIP[key] = 2; shipSave(); hookJson({ action: 'shipxong', tn: x.tn, ship: p }).catch(() => { }); nk('so_shipper', 'bo_qua', { loi: 'đơn ' + x.tn + ': hội thoại đã có số này – không gửi lại' }); continue; }
          if (l0 && l0.k === 1) { S.shipCho[conv] = { tn: x.tn, text }; nk('so_shipper', 'bo_qua', { loi: 'đơn ' + x.tn + ': khách vừa nhắn – để câu ở phương án 1' }); continue; }
        } catch (e) { log('Đọc lại hội thoại trước khi gửi số shipper lỗi: ' + e.message + ' → lượt sau thử lại', 'warn', false); nk('so_shipper', 'bo_qua', { loi: 'đơn ' + x.tn + ': không đọc lại được hội thoại – chưa gửi', pa: 'B' }); continue; }
        // 1.4.4: Pancake đã nhận lệnh gửi thì KHÔNG gửi lần 2 (trước đây kiểm chậm là gửi lại → khách nhận 2 tin). Gửi lỗi thì kiểm hội thoại trước khi thử lần 2.
        for (let lan = 1; lan <= 2 && !daGui; lan++) {
          if (lan === 2) { await sleep(3000); try { const dv = await fetchMsgs(pid, conv, cu2, 1); if (coTin(dv)) { daGui = ok = true; break; } } catch (e) { loi = 'lần 1 lỗi (' + loi + '), không kiểm được hội thoại → không gửi lại để tránh trùng'; break; } }
          try {
            const r = await fetch(`/api/v1/pages/${pid}/conversations/${conv}/messages`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reply_inbox', message: text }), signal: hetGio(30000) });
            const rj = await r.json().catch(() => null); if (!r.ok || !rj || rj.success === false) throw new Error((rj && (rj.message || rj.e_code)) || 'HTTP ' + r.status);
            daGui = true;
          } catch (e) { loi = e.message; }
        }
        if (daGui && !ok) { for (let k = 0; k < 4 && !ok; k++) { await sleep(2500); try { ok = coTin(await fetchMsgs(pid, conv, cu2, 1)); } catch (e) { } } if (!ok) loi = 'Pancake báo đã gửi nhưng chưa thấy tin trong hội thoại'; }
        SHIP[key] = daGui ? 2 : 1; shipSave(); delete S.shipCho[conv];
        if (ok) { hookJson({ action: 'shipxong', tn: x.tn, ship: p }).catch(() => { }); log(`Đã tự gửi số shipper ${p} cho khách đơn ${x.tn}`, 'ok', { conv, text }); nk('so_shipper', 'ok', { loi: 'đơn ' + x.tn, ms: Date.now() - tS }); }
        else if (daGui) { hookJson({ action: 'shiploi', tn: x.tn, ship: p, loi: loi + ' – kiểm tra hội thoại, đã có thì KHÔNG gửi tay' }).catch(() => { }); log(`Đơn ${x.tn}: Pancake báo đã gửi số shipper nhưng chưa thấy tin – không gửi lại, nhân viên mở khách kiểm tra`, 'warn', { conv }); nk('so_shipper', 'loi', { loi: 'đơn ' + x.tn + ': ' + loi, pa: 'C', ms: Date.now() - tS }); }
        else { hookJson({ action: 'shiploi', tn: x.tn, ship: p, loi }).catch(() => { }); log(`Gửi số shipper đơn ${x.tn} LỖI: ${loi} – nhân viên gửi tay giúp`, 'err', { conv, text }); nk('so_shipper', 'loi', { loi: 'đơn ' + x.tn + ': ' + loi, pa: 'C', ms: Date.now() - tS }); }
        await sleep(rnd(1500, 3500));
      }
    } catch (e) { log('Kiểm tra số shipper lỗi: ' + e.message, 'warn', false); nk('so_shipper', 'loi', { loi: e.message, pa: 'B' }); }
    finally { shipBusy = false; }
  }
  const CK = {};
  function moneyIn(t) {
    const s = String(t || ''); const out = []; const re = /([+-]\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,9})\s*(đ|₫|vnd|vnđ|dong)?/gi; let m;
    while ((m = re.exec(s))) {
      const v = Number(m[2].replace(/[.,]/g, '')); if (!v || v < 1000) continue; const ctx = s.slice(Math.max(0, m.index - 30), m.index).toLowerCase();
      if (/-/.test(m[1] || '') || /số dư|sd:|balance|stk|tài khoản|tk:|ref|mã gd|ft\d/.test(ctx)) continue;
      if (m[1] || m[3] || /tiền|số tiền|amount|nhận|vào|giao dịch|gd/.test(ctx)) out.push(v);
    }
    return out;
  }
  const ckWait = (x) => [`Dạ Shop kiểm tra rồi báo ${x} ngay ạ`, `Dạ ${x} đợi Shop xíu, Shop kiểm tra tiền về rồi báo ${x} liền nha`, `Dạ Shop nhận được bill rồi ạ, Shop kiểm tra tài khoản xong báo ${x} ngay nha`];
  function ckStart(convId, sg) {
    const c = sg.ck; if (!c) return;
    if (!c.amt) { const A0 = S.active && S.active.convId === convId ? S.active : null; c.amt = moneyOf((sg.don || {}).thu) || 0; if (!c.amt && A0) { const sh = (A0.msgs || []).filter((m) => !m.k && /đơn của (bạn|anh|chị|mình)|tổng|chuyển khoản/i.test(m.text || '')).pop(); c.amt = sh ? moneyOf((sh.text.match(/(\d+(?:[.,]\d{3})*\s*(?:k|tr\d*|đ|vnđ))/i) || [])[1]) : 0; } }
    const old = CK[convId]; if (old && old.status === 'ok' && old.amt === c.amt && Math.abs(old.claim - c.claim) < 30 * 60e3) { c.status = 'ok'; c.found = old.found; ckApply(convId, true); return; }
    Object.assign(c, { status: !KIEM_TIEN ? 'tay' : c.amt ? 'cho' : 'thieu', tries: 0, deadline: c.claim + 12 * 60e3 }); CK[convId] = c;
    sg.ckOpts = sg.opts.map((o) => o.text); const x = norm(sg.pron || 'bạn') || 'bạn'; sg.opts = ckWait(x).map((t, i) => ({ text: t, kieu: i ? 'Chờ kiểm tra' : 'Kiểm tra tiền', sent: false })); sg.orig = sg.opts.map((o) => o.text);
    if (S.active && S.active.convId === convId && cfg.autoFill) { const ta = chatBox(); if (ta && (!(ta.value || '').trim() || isBotText(ta.value))) { setChat(ta, sg.opts[0].text); sg.cur = 0; } }
    if (!KIEM_TIEN) log(`Khách báo đã chuyển khoản${c.amt ? ' ' + fmtVnd(c.amt) : ''} → nhân viên tự kiểm trong nhóm Lark "Tiền vào"`, 'warn', { conv: convId });
    else log(c.amt ? `Khách báo đã chuyển khoản ${fmtVnd(c.amt)} → kiểm tra nhóm Lark "Tiền vào"` : 'Khách báo đã chuyển khoản nhưng chưa rõ số tiền → nhân viên tự kiểm tra', c.amt ? '' : 'warn', { conv: convId });
    render(); if (c.amt && KIEM_TIEN) ckCheck(convId);
  }
  async function ckCheck(convId) {
    const c = CK[convId]; if (!c || c.status !== 'cho' || c.busy) return;
    if (!cfg.hook) { c.status = 'loi'; c.err = 'chưa có link Apps Script'; render(); return; }
    c.busy = true; c.tries++; const t0 = Date.now();
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + `tienvao=1&tu=${c.claim - 10 * 60e3}&den=${Math.min(Date.now(), c.claim + 10 * 60e3) + 60e3}&t=${Date.now()}`, { signal: hetGio(45000) })).json();
      if (!j || !j.ok) throw new Error((j && j.error) || 'Apps Script chưa có phần tiền vào');
      const hit = (j.items || []).filter((it) => moneyIn(it.text).includes(c.amt));
      c.checkedAt = Date.now(); c.chat = j.chat;
      if (hit.length) { c.status = 'ok'; c.found = { at: hit[hit.length - 1].at, text: hit[hit.length - 1].text, n: hit.length }; log(`✓ Thấy ${fmtVnd(c.amt)} vào lúc ${fmtT(c.found.at)} trong nhóm "${j.chat}"${hit.length > 1 ? ` (có ${hit.length} khoản cùng số tiền – kiểm tra tay)` : ''} (${Date.now() - t0}ms)`, 'ok', { conv: convId, text: c.found.text }); ckApply(convId); }
      else if (Date.now() > c.deadline) { c.status = 'het'; log(`Hết 10 phút chưa thấy ${fmtVnd(c.amt)} trong nhóm "${j.chat}" (${c.tries} lần kiểm tra) → nhân viên kiểm tra tay`, 'warn', { conv: convId }); }
      else log(`Chưa thấy ${fmtVnd(c.amt)} trong nhóm "${j.chat}" (lần ${c.tries}, ${j.n} tin) – kiểm tra lại sau`, '', false);
    } catch (e) { c.err = e.message; log('Không đọc được nhóm Tiền vào: ' + e.message, 'warn', false); if (c.tries >= 3 || /LARK_APP|chưa ở trong nhóm|chưa có phần/.test(e.message)) c.status = 'loi'; }
    finally { c.busy = false; render(); if (c.status === 'cho' && CK[convId] === c) setTimeout(() => { if (CK[convId] === c) ckCheck(convId); }, rnd(75, 105) * 1000); } // 1.4.1: không chồng hẹn giờ khi soạn lại
  }
  function ckApply(convId, silent) {
    const c = CK[convId]; const sg = S.sg[convId]; if (!c || !sg) return;
    if (sg.ckOpts && sg.ckOpts.length) { const wait = sg.opts.map((o) => o.text); sg.opts = sg.ckOpts.map((t) => ({ text: t, kieu: 'Đã nhận tiền', sent: false })); sg.orig = sg.opts.map((o) => o.text); sg.ckOpts = null;
      if (S.active && S.active.convId === convId) { const ta = chatBox(); if (ta && wait.some((w) => norm(w) === norm(ta.value))) { setChat(ta, sg.opts[0].text); sg.cur = 0; flashChatBox(ta); } } }
    sg.don = Object.assign({}, sg.don || {}, { thu: 'Thu cod: 0đ' }); delete S.donEdit[convId];
    render(); if (S.active && S.active.convId === convId) maybeAutoNote(convId, sg);
  }
  function ckLine(A) {
    const c = A && CK[A.convId]; if (!c) return '';
    const amt = c.amt ? fmtVnd(c.amt) : '?';
    if (c.status === 'ok') return `<div class="ckline ok">✓ Đã nhận ${amt} lúc ${fmtT(c.found.at)} (nhóm ${esc(c.chat || 'Tiền vào')})${c.found.n > 1 ? ` · có ${c.found.n} khoản cùng số tiền – kiểm tra tay` : ''}</div>`;
    if (c.status === 'cho') return `<div class="ckline cho">⏳ Khách báo đã CK ${amt} – chưa thấy tiền vào${c.checkedAt ? ' (kiểm tra lúc ' + fmtT(c.checkedAt) + ')' : ''} · tự kiểm tra lại tới ${fmtT(c.deadline)}</div>`;
    if (c.status === 'het') return `<div class="ckline err">⚠ Quá 10 phút chưa thấy ${amt} trong nhóm Tiền vào – nhân viên kiểm tra tay trước khi xác nhận</div>`;
    if (c.status === 'tay') return `<div class="ckline cho">Khách báo đã CK ${amt} – nhân viên kiểm tra nhóm Lark "Tiền vào" trước khi xác nhận</div>`;
    if (c.status === 'thieu') return `<div class="ckline err">⚠ Khách báo đã CK nhưng bot chưa rõ số tiền – nhân viên kiểm tra nhóm Tiền vào</div>`;
    return `<div class="ckline err">⚠ Chưa đọc được nhóm Tiền vào (${esc(String(c.err || '').slice(0, 80))}) – nhân viên kiểm tra tay</div>`;
  }
  async function draftFor(A, extra) {
    const t0 = Date.now();
    const msgs = A.msgs.slice(-40).map((m) => Object.assign({}, m));
    // nghe tin thoại của khách (6 tin gần nhất), chữ chép được thay vào chỗ "[audio]"
    const auds = msgs.filter((m) => m.k && m.att.some((a) => a.type === 'audio')).slice(-6);
    for (const m of auds) { S.stage = 'nghe thoại'; renderZone(); const t = await transcribe(m); if (t) { m.text = (m.text ? m.text + ' ' : '') + '(tin thoại) ' + t; m.voice = true; } }
    S.stage = '';
    const lastCust = msgs.filter((m) => m.k).slice(-4).map((m) => m.text).join(' ');
    const attLabel = (m) => { const types = m.att.map((a) => a.type); if (!types.length) return ''; if (!m.k && types.includes('photo')) return ` [SHOP ĐÃ GỬI ${types.filter((t) => t === 'photo').length} ẢNH]`; return ' [' + types.map((t) => (t === 'audio' && m.voice ? 'thoại' : t)).join(', ') + ']'; };
    const transcript = msgs.map((m) => `${m.k ? 'KHÁCH' : 'SHOP'} [${tLoc(m.t)}]: ${m.del ? (m.k ? '(khách đã xoá tin này) ' : '(Shop đã thu hồi tin này) ') : ''}${m.text || ''}${attLabel(m)}`).join('\n');
    const pendIdx = (() => { let i = msgs.length; while (i > 0 && msgs[i - 1].k) i--; return i; })();
    const pend = msgs.slice(pendIdx);
    // ảnh khách gửi: lấy trong CẢ hội thoại gần đây (4 ảnh mới nhất), không chỉ cụm tin đang chờ
    const custPhotos = cfg.readImages ? msgs.filter((m) => m.k).flatMap((m) => m.att.filter((a) => a.type === 'photo' && a.url).map((a) => ({ url: a.url, t: tLoc(m.t) }))).slice(-4) : [];
    const images = [], qrs = [], imgNotes = [];
    for (const ph of custPhotos) { const p = await imagePart(ph.url); if (p) { images.push(p); imgNotes.push(`ảnh #${images.length} khách gửi lúc ${ph.t}`); } const q = await readQR(ph.url); if (q) qrs.push(q); }
    const ak = askedKnown(msgs);
    const info = extractInfo(A.msgs, A.notes, mocOf(A)); A.info = info; // 1.4.5: tính lại mỗi lần soạn (mốc đơn xong có thể vừa đổi)
    if (qrs.length) { const c = findCodes(qrs.join(' ')); if (c.order && !info.ma) info.ma = c.order; if (c.track && !info.track) info.track = c.track; }
    const notesTxt = (A.notes || []).map((n) => n.msg).filter(Boolean).slice(-4).join('\n---\n');
    const user = [
      `Hôm nay: ${new Date().toLocaleDateString('vi-VN')}, bây giờ ${nowStr().slice(0, 5)} (giờ trong hội thoại là giờ Việt Nam, dạng tháng-ngày giờ:phút). Tên khách trên Zalo: ${A.name || '(không rõ)'}.`,
      notesTxt ? `GHI CHÚ ĐÃ LƯU Ở Ô THÔNG TIN:\n${notesTxt}` : '',
      `THÔNG TIN ĐÃ TRÍCH (hệ thống đọc từ chat/ghi chú – kiểm tra lại):\n${['ten', 'sdt', 'dc', 'ma', 'viec', 'qua', 'thu'].map((k) => `${({ ten: 'Tên', sdt: 'SĐT', dc: 'Địa chỉ', ma: 'Mã đơn sàn', viec: 'Sản phẩm/việc', qua: 'Quà', thu: 'Thu' })[k]}: ${info[k] || '(chưa có)'}`).join('\n')}${info.track ? `\nKhách gửi MÃ VẬN ĐƠN ${info.track} (không phải mã đơn hàng)` : ''}`,
      qrs.length ? `MÃ QR ĐỌC ĐƯỢC TỪ ẢNH: ${qrs.join(' | ')}` : '',
      imgNotes.length ? `ẢNH KHÁCH GỬI (đính kèm bên dưới theo thứ tự): ${imgNotes.join('; ')}. Hãy xem kỹ: ảnh đo cổ tay (tờ tiền quấn tay) → đọc số đo/tư vấn size; ảnh đơn hàng → đọc mã đơn, sản phẩm; ảnh sản phẩm lỗi → mô tả lỗi.` : '',
      profileText(A) ? `HỒ SƠ KHÁCH (đã biết – KHÔNG hỏi lại; dùng để tư vấn đúng người):\n${profileText(A)}` : '',
      ak.asked.length ? `SHOP ĐÃ HỎI (TUYỆT ĐỐI không hỏi lại):\n${ak.asked.map((q) => '- ' + q).join('\n')}${ak.known.length ? '\nKHÁCH ĐÃ TRẢ LỜI:\n' + ak.known.map((q) => '- ' + q).join('\n') : ''}` : '',
      spxTxt(A) ? `ĐƠN VẬN CHUYỂN CỦA KHÁCH (SPX – mới nhất trước; khách hỏi đơn tới đâu/bao giờ nhận/xin mã → báo trạng thái + mã vận đơn + link tra cứu; đơn giao không thành công → báo khách và hỏi thời gian/địa chỉ nhận lại; KHÔNG bịa ngày nhận):\n${spxTxt(A)}` : '',
      extra || '',
      `HỘI THOẠI (cũ → mới):\n${transcript}`,
      pend.length ? `TIN KHÁCH ĐANG CHỜ TRẢ LỜI (${pend.length} tin): ${pend.map((m) => m.text || '[' + m.att.map((a) => a.type).join(',') + ']').join(' | ')}` : 'KHÁCH CHƯA NHẮN GÌ MỚI (tin cuối là của Shop hoặc khách chỉ cảm ơn/ok). Soạn câu Shop chủ động nhắn: ngắn, chỉ nhắc đúng việc đang dở dựa trên câu Shop vừa nói (vd Shop đã xin thông tin/mã đơn mà khách chưa gửi → nhắc nhẹ). CẤM nói "đã gửi hàng", "đã lên đơn", "đã chuẩn bị xong", "đang giao", hẹn ngày giờ… nếu Shop chưa nói ĐÚNG như vậy trong hội thoại. Hội thoại đã xong xuôi thì soạn câu cảm ơn/chúc ngắn, không hứa gì.',
      `Hãy soạn 3 phương án.`,
    ].filter(Boolean).join('\n\n');
    const out = await callAI(buildSystem(A.page, lastCust || transcript.slice(-500)), user, images, (m) => { S.aiModel = m; }); // 1.4.5: Gemini lỗi → Claude
    if (out.khong_phai_khach && !S.force[A.convId] && !extra) return { notCust: true, loai: out.loai_hoi_thoai || '' };
    const pron = norm(out.goi_khach);
    // chỉ nhận thông tin đơn có trong tin KHÁCH / ghi chú / tin tạo đơn – không lấy địa chỉ, SĐT Shop nhắn cho khách
    const custSrc = [msgs.filter((m) => m.k).map((m) => m.text).join('\n'), (A.notes || []).map((n) => n.msg).join('\n'), (A.msgs || []).filter((m) => !m.k && m.text && isOrderBlock(m.text)).map((m) => m.text).join('\n')].join('\n');
    const srcToks = new Set(toks(custSrc));
    const supported = (v) => { const t = toks(v); return t.length > 0 && t.filter((x) => srcToks.has(x)).length / t.length >= 0.6; };
    let aiDc = String(out.don_dia_chi || '').trim(); if (aiDc && (isShopAddr(aiDc) || !supported(aiDc))) { if (aiDc) log('Bỏ địa chỉ AI đoán (không có trong tin khách): ' + aiDc.slice(0, 60), '', false); aiDc = ''; }
    const custPhones = phonesIn(custSrc + '\n' + (A.name || '')).concat(A.sysPhone ? [A.sysPhone] : []);
    const aiPhone = phonesIn(out.don_sdt || '').find((x) => custPhones.includes(x)) || '';
    // Có tin tạo đơn thật (Shop đã chép / ghi chú) → tin đó là nguồn chính xác nhất; AI chỉ bù phần thiếu
    const fromBlock = info.srcKind === 'full'; // 1.4.5: chỉ khối tạo đơn ĐỦ (có SĐT) của đơn hiện tại mới thắng AI; tin chốt Shop / đơn cũ → AI ưu tiên
    // 1.2.5: khách nhắn thêm/bớt món SAU tin tạo đơn → dùng phần sản phẩm + tổng tiền AI vừa tính lại
    const lastBlockT = info.srcAt ? new Date(info.srcAt).toISOString().replace('Z', '') : ((A.msgs || []).filter((m) => !m.k && m.text && isOrderBlock(m.text)).pop() || {}).t || ''; // 1.4.5: mốc = khối đơn hiện tại (kể cả ghi chú)
    const changed = fromBlock && lastBlockT && msgs.some((m) => m.k && m.t > lastBlockT && /thêm|bớt|bỏ|đổi|lấy luôn|gửi luôn|cho (mình|em|chị|anh) (thêm|\d)|\d+\s*(vòng|hộp|bó|bịch|sợi|cái)/i.test(m.text || '')) && String(out.don_viec || '').trim() && moneyOf(out.don_thu) && moneyOf(out.don_thu) !== moneyOf(info.thu);
    const pick = (ai, loc) => (fromBlock ? (loc || ai || '') : (ai || loc || ''));
    const doiLe = /(^|\n)\s*(đổi|cần đổi)\b/i.test(info.viec || '') && !/gửi đi/i.test(info.viec || '') && /gửi đi|thu hồi/i.test(String(out.don_viec || '')); // 1.4.5: đơn đổi viết 1 dòng → dùng 2 dòng Gửi đi/Thu hồi của AI
    const pickOrd = (ai, loc) => (changed || doiLe ? (ai || loc || '') : pick(ai, loc));
    const chot = fromBlock || !!info.ma || phonesIn(custSrc).length > 0;
    const aiOrd = (v) => (chot ? v : '');
    const don = { ten: pick(out.don_ten, info.ten), sdt: info.sdt || aiPhone || A.sysPhone || '', dc: info.cu ? (aiDc || info.dc) : pick(aiDc, info.dc), ma: info.ma || out.don_ma_san || '', viec: pickOrd(aiOrd(out.don_viec), info.viec), qua: pickOrd(aiOrd(out.don_qua), info.qua), thu: pickOrd(aiOrd(out.don_thu), info.thu) };
    if (don.viec && !/\n/.test(don.viec)) don.viec = don.viec.replace(/,\s+(?=\d+([.,]\d+)?\s*\p{L})/gu, '\n');
    if (changed) log('Khách thêm/bớt món sau tin tạo đơn → cập nhật sản phẩm + tổng tiền theo tin mới', '', false);
    { const dc0 = doiChuan(don.viec, [info.viecCu, out.anh_san_pham_cu].filter(Boolean).join('\n')); if (dc0.sua.length) { don.viec = dc0.viec; log('Đơn đổi → Gửi đi / Thu hồi: ' + dc0.sua.join('; '), '', false); } } // 1.4.5
    don.ten0 = tenChuan(don); // 1.4.5: tên gọi khác → tên chuẩn (bảng PANCAKE – TÊN SP)
    const aiDon = { viec: String(out.don_viec || '').trim(), thu: String(out.don_thu || '').trim() }; // 1.4.5: giữ bản AI để tự kiểm trước khi Gửi Lark
    const kiem = { cu: info.cu || '', moc: mocOf(A).why, nguon: (info.from || []).join(', '), ai: aiDon };
    try { // 1.4.5: dòng sản phẩm có chữ không thấy trong chat / ghi chú / đơn cũ / ảnh → có thể AI đoán tên (vd đơn đổi lấy nhầm tên)
      const nguonT = new Set(toks([(A.msgs || []).map((m) => m.text || '').join('\n'), (A.notes || []).map((n) => n.msg).join('\n'), info.viecCu || '', out.anh_san_pham_cu || '', out.mo_ta_anh || '', spxTxt(A) || ''].join('\n')));
      kiem.la = String(don.viec || '').split('\n').filter((x) => { const t = toks(phanTen(x)); return t.length && t.filter((w) => nguonT.has(w)).length / t.length < 0.5; });
    } catch (e) { }
    if (don.ma && !findCodes(don.ma).order) don.ma = info.ma || '';
    don.dc = cleanDc(don.dc); if (isShopAddr(don.dc)) don.dc = '';
    let addr = null; try { addr = convertAddr(don.dc); if (addr && addr.status === 'ok' && norm(addr.neu) !== norm(don.dc)) { log(`Đổi địa chỉ cũ → mới: "${don.dc}" → "${addr.neu}"`, '', false); don.dcOld = don.dc; don.dc = addr.neu; } } catch (e) { } if (SHOP_PHONES.includes(don.sdt)) don.sdt = ''; if (SHOP_NAME_RX.test(don.ten || '')) don.ten = info.ten && !SHOP_NAME_RX.test(info.ten) ? info.ten : '';
    learnedFix(don);
    // 1.2.9: thông tin đã được nhân viên bấm ✓ từ ảnh → dùng cho các lần soạn sau
    const okImg = (noteMem[A.convId] || {}).img; if (okImg) ['ten', 'sdt', 'dc', 'ma'].forEach((k) => { if (okImg[k] && !don[k]) don[k] = okImg[k]; });
    // 1.2.9: thông tin đọc từ ẢNH khách gửi → chỉ GỢI Ý, nhân viên bấm ✓ mới dùng
    let imgInfo = null;
    if (custPhotos.length) {
      const cutDc = !!out.anh_dc_bi_cat || /…|\.\.\.|xem thêm/i.test(out.anh_dia_chi || '');
      const ii = { ten: String(out.anh_ten || '').trim(), sdt: phonesIn(out.anh_sdt || '')[0] || '', dc: cutDc ? '' : cleanDc(String(out.anh_dia_chi || '').trim()), ma: ((String(out.anh_ma_van_don || '').match(RX_TRACK) || [])[0] || '').toUpperCase(), cut: cutDc ? String(out.anh_dia_chi || '').trim() : '' };
      if (isShopAddr(ii.dc)) ii.dc = ''; if (SHOP_PHONES.includes(ii.sdt)) ii.sdt = ''; if (SHOP_NAME_RX.test(ii.ten)) ii.ten = '';
      ['ten', 'sdt', 'dc', 'ma'].forEach((k) => { if (ii[k] && norm(ii[k]) === norm(don[k])) ii[k] = ''; });
      if (ii.ma && don.ma) ii.ma = '';
      ii.cu = String(out.anh_san_pham_cu || '').trim(); ii.dxViec = String(out.de_xuat_doi_viec || '').trim(); ii.dxThu = String(out.de_xuat_doi_thu || '').trim(); if (!ii.dxViec) ii.dxThu = '';
      if (ii.dxViec && norm(ii.dxViec) === norm(don.viec || '')) ii.dxViec = ii.dxThu = '';
      if (ii.ten || ii.sdt || ii.dc || ii.ma || ii.cut || ii.cu || ii.dxViec) imgInfo = ii;
    }
    try {
      const tot = [1, 2, 3].map((k) => String(out['reply_' + k] || '').match(/tổng(?: đơn| cộng| tiền| cod)?(?: của (?:bạn|anh|chị))?(?: là| hết| còn)?\s*([\d.,]+\s*(?:k|tr\d*|triệu|đ|nghìn)?)/i)).filter(Boolean).map((m) => moneyOf(m[1])).filter((x) => x >= 10000);
      if (tot.length && tot.every((x) => x === tot[0]) && don.thu && moneyOf(don.thu) && moneyOf(don.thu) !== tot[0]) { const old = don.thu; don.thu = don.thu.replace(/\d+\s*(?:tr|triệu)\s*\d{1,3}(?!\d)|[\d.,]+\s*(k|tr|triệu|đ|nghìn)?(?=[\s,]|$)/i, fmtVnd(tot[0])); log(`Sửa tổng tiền ghi chú cho khớp câu soạn: "${old}" → "${don.thu}"`, '', false); }
    } catch (e) { }
    const nhom = /bảo hành/i.test(out.nhom || '') ? 'bảo hành' : /bán/i.test(out.nhom || '') ? 'bán hàng' : (info.ma || out.bao_hanh_tom_tat ? 'bảo hành' : 'bán hàng');
    return {
      convId: A.convId, lastMsgId: (msgs[msgs.length - 1] || {}).id, at: Date.now(), model: out._model, sec: Math.round((Date.now() - t0) / 1000),
      opts: [1, 2, 3].map((k) => ({ text: finishText(out['reply_' + k], pron), kieu: out['kieu_' + k] || '', sent: false })).filter((o) => o.text),
      pron: out.goi_khach || 'bạn', tinh: out.tinh_huong || '', handoff: !!out.chuyen_nguoi, lydo: out.ly_do || '', img: out.mo_ta_anh || '',
      don, bh: out.bao_hanh_tom_tat || '', openDon: !!out.mo_the_don || !!(info.track), track: info.track || '', cur: -1, sent: null, staffReplied: false,
      hen: String(out.hen_viec || '').trim() ? { viec: String(out.hen_viec).trim(), luc: String(out.hen_luc || '').trim(), nhac: String(out.hen_nhac || '').trim() } : guessHen((pend.length ? pend : msgs.filter((m) => m.k).slice(-1)).map((m) => m.text || '').join(' ')),
      guiAnh: /do_tay/.test(out.gui_anh || '') ? 'dotay' : /chuyen_khoan|chuyển/.test(out.gui_anh || '') ? 'qr' : '', hs: ['co_tay', 'size', 'mua_cho_ai', 'menh', 'tam_gia', 'quan_tam', 'viec_dang_do', 'luu_y', 'dan_rieng', 'su_kien'].reduce((o, k) => { const v = String(out['hs_' + k] || '').trim(); if (v && !/^(không|chưa|none|null|-)/i.test(v)) o[k] = v; return o; }, {}),
      addr: addr && (addr.status === 'ok' || addr.status === 'chia') ? addr : null, imgInfo, kiem,
      ck: out.khach_bao_ck ? { amt: moneyOf(out.ck_so_tien), claim: Date.parse(String((pend[pend.length - 1] || msgs[msgs.length - 1] || {}).t || '') + 'Z') || Date.now() } : null,
      nhom, q: (pend.length ? pend.map((m) => m.text || '[' + m.att.map((a) => a.type).join(',') + ']').join(' / ') : lastCust).slice(0, 400),
    };
  }
  function resuggest() { const A = S.active; if (!A) return; if (notCust[A.convId]) S.force[A.convId] = true; const sg = S.sg[A.convId]; if (sg) sg.lastMsgId = null; clearOurFill(); suggest(true); }
  function markNotCust(on) { const A = S.active; if (!A || !A.page) return; if (on) { notCust[A.convId] = 'nhân viên đánh dấu'; delete S.sg[A.convId]; delete S.force[A.convId]; addLesson({ type: 'không phải khách', br: A.page.short, why: 'nhân viên đánh dấu', conv: A.convId }); } else { delete notCust[A.convId]; S.force[A.convId] = true; addLesson({ type: 'là khách', br: A.page.short, why: 'nhân viên đánh dấu là khách', conv: A.convId }); resuggest(); } saveNotCust(); S.waitingAt = 0; refreshWaiting(); render(); }

  // ===================== ③ ĐƠN & BẢO HÀNH =====================
  const donComplete = (d) => !!(d && d.ten && d.sdt && d.dc && d.viec);
  // địa chỉ bị dính tên sản phẩm ("…đồng tháp, 1 ống nhang thanh") → cắt phần sản phẩm
  function cleanDc(dc) {
    const UNIT_RX = /^\d+([.,]\d+)?\s*(x\s*)?(kg|g|gr|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|mặt|hạt|lọ|gói|chuỗi|miếng|đế|lư|ống|cuộn|khoanh|lách|trụ|charm|dây|máng)(?=[\s,.:]|$)/iu;
    const parts = String(dc || '').split(/\s*,\s*/); while (parts.length > 1 && (UNIT_RX.test(parts[parts.length - 1]) || /\b(vòng|nhang|nụ trầm|máng|lư xông)\b.*\d|\d.*\b(vòng|nhang|nụ|máng)\b/iu.test(parts[parts.length - 1]) && !ADDR_RX.test(parts[parts.length - 1]))) parts.pop();
    return parts.join(', ');
  }
  // ===================== 1.4.5: TÊN CHUẨN + TỰ KIỂM TRƯỚC KHI GỬI LARK =====================
  // Tên gọi khác → tên chuẩn: sẵn 1 dòng anh Cao sửa 27/12 + bảng Sheet "PANCAKE – TÊN SP" (cột: Gọi là | Tên chuẩn)
  const TEN_SAN = []; // 1.4.5: "N tấc" = N×10cm (anh Cao 27/12: 3 tấc là 30cm, KHÔNG tự thêm phân loại); tên khác lấy ở bảng Sheet
  function tenChuan(d) {
    if (!d || !d.viec) return []; const done = []; const L = TEN_SAN.concat((S.kb && S.kb.names) || []);
    const tac = /(?<![\p{L}\d])(\d+)\s*tấc(?![\p{L}])/giu; if (tac.test(d.viec)) { d.viec = d.viec.replace(tac, (m, n) => { done.push(m + ' → ' + n + '0cm'); return n + '0cm'; }); }
    L.forEach((x) => { const goi = String(x.goi || '').trim(), chuan = String(x.chuan || '').trim(); if (!goi || !chuan || norm(goi) === norm(chuan)) return; const rx = new RegExp('(?<![\\p{L}\\d])' + goi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\d])', 'giu'); if (rx.test(d.viec) && !norm(d.viec).includes(norm(chuan))) { d.viec = d.viec.replace(rx, chuan); done.push(goi + ' → ' + chuan); } });
    return done;
  }
  const tienDong = (x) => { const m = String(x || '').match(/(\d+(?:[.,]\d+)?)\s*k\s*[*x×]\s*(\d+)|(\d+)\s*[*x×]\s*(\d+(?:[.,]\d+)?)\s*k|(\d+(?:[.,]\d+)?)\s*k\b/i); if (!m) return null; if (m[1]) return Number(m[1].replace(',', '.')) * 1000 * Number(m[2]); if (m[3]) return Number(m[3]) * Number(m[4].replace(',', '.')) * 1000; return Number(m[5].replace(',', '.')) * 1000; };
  // 1.4.5: PHÂN LOẠI (anh Cao 28/12: báo đỏ thiếu loại cho MỌI nhóm hàng có nhiều loại, kể cả vòng 108; giữ nguyên mọi tên loại, không tự điền)
  // tên loại dùng chung (SMH: phổ thông, cao cấp, đặc biệt; THHX: tiêu chuẩn, VIP) + cách viết tắt/sai chính tả hay gặp trong nhóm (pt, đặt biệt, đặc)
  const LOAI_CHUNG = /phổ\s*thông|(?<![\p{L}])pt(?![\p{L}])|cao\s*cấp|(?<![\p{L}])cc(?![\p{L}])|đặ[ct]\s*biệt|(?<![\p{L}])đặc(?![\p{L}])|tiêu\s*chuẩn|(?<![\p{L}])vip(?![\p{L}])/iu;
  const LOAI_SP = [
    { ten: 'nhang không tăm', rx: /nhang\s*(không|ko|k)\s*tăm/iu, bo: /ống\s*gỗ|óng\s*gỗ|ống\s*nhựa|máng|hồ\s*lô|đựng|đốt|(?<![\p{L}])bộ(?![\p{L}])/iu, loai: LOAI_CHUNG, ds: 'phổ thông / đặc biệt / VIP' },
    { ten: 'nhang cây', rx: /nhang\s*(cây|que|thanh)|(?<![\p{L}])bó\s+nhang|(?<![\p{L}\d])\d+([.,]\d+)?\s*kg\s+nhang(?!\s*(không|ko|k)\s*tăm|\s*khoanh|\s*vòng)/iu, bo: /đựng|ống\s*đỏ|lư|đế/iu, loai: new RegExp(LOAI_CHUNG.source + '|chung\\s*cư|đàn\\s*hương', 'iu'), ds: 'phổ thông / cao cấp / đặc biệt / tiêu chuẩn / VIP / chung cư / mix đàn hương' },
    { ten: 'nụ', rx: /(?<![\p{L}])nụ(?![\p{L}])/iu, loai: new RegExp(LOAI_CHUNG.source + '|bách\\s*xanh|(?<![\\p{L}])(bx|sen|trơn)(?![\\p{L}])|ng[ãả]i\\s*cứu|đàn\\s*hương|tháp|mũi\\s*đạn|trầm\\s*chìm|tốc\\s*kiến', 'iu'), ds: 'cao cấp / đặc biệt / VIP / bách xanh / sen / phổ thông / ngãi cứu / đàn hương' },
    { ten: 'vân mây', rx: /vân\s*mây/iu, loai: new RegExp(LOAI_CHUNG.source + '|mini', 'iu'), ds: 'cao cấp / đặc biệt / tiêu chuẩn / VIP / mini' },
  ];
  const BO_DAU = (x) => String(x || '').replace(/^\s*(gửi đi|thu hồi|lấy về|gửi bù|gửi lại|gửi thêm|bù)\s*[:：]?\s*/iu, '');
  const DV_RX = /(?<![\p{L}\d])\d+([.,]\d+)?\s*(x\s*)?(kg|g|gr|gram|hộp|vòng|sợi|bịch|túi|bó|cây|bộ|mặt|hạt|đốt|lọ|gói|chuỗi|miếng|thác|đế|lư|bình|chai|set|cặp|que|thẻ|ống|cuộn|khoanh|lách|trụ|charm|dây|cái|chiếc)(?![\p{L}])/giu;
  // phần chữ còn lại sau khi bỏ số lượng, size, giá, thương hiệu → rỗng = dòng chưa có tên/loại
  const phanTen = (x) => BO_DAU(x).replace(DV_RX, ' ').replace(/\d+([.,]\d+)?\s*(li|ly|mm|cm|tấc|g|gr|kg)(?![\p{L}])/giu, ' ').replace(/\d+([.,]\d+)?\s*(k|tr|triệu|đ|nghìn)(?![\p{L}])|[*x×=+]\s*\d+/giu, ' ').replace(/(?<![\p{L}])(smh|thhx|size|cỡ|loại|mẫu (cũ|mới)|cho bé|nam|nữ|tặng|khách|của|và|có|bi|kèm)(?![\p{L}])/giu, ' ').replace(/[^\p{L}]+/gu, ' ').trim();
  const laDongSp = (x) => /^\s*\d/.test(BO_DAU(x)) || /^\s*(gửi đi|thu hồi|lấy về|gửi bù)/iu.test(x) || /(?<![\d])108(?![\d])/.test(x);
  function thieuLoai(x) {
    const l = String(x || ''); if (!l.trim() || /^\s*\(/.test(l) || !laDongSp(l)) return ''; // chỉ xét dòng sản phẩm (mở đầu bằng số lượng / Gửi đi / Thu hồi / 108), bỏ dòng ghi chú trong ngoặc
    for (const g of LOAI_SP) if (g.rx.test(l)) { if (g.loai.test(l) || (g.bo && g.bo.test(l))) return ''; let goiY = ''; if (g.ten === 'nhang cây') { const kg = l.match(/(\d+(?:[.,]\d+)?)\s*kg/i); const tong = tienDong(l); if (kg && tong) { const perKg = Math.round(tong / Number(kg[1].replace(',', '.'))); const hit = NC_GIA.filter(([, gg]) => gg.includes(perKg)); if (hit.length === 1) goiY = ' – giá ' + fmtVnd(perKg) + '/kg khớp loại "' + hit[0][0] + '", kiểm lại với khách'; } } return 'Thiếu loại ' + g.ten + ' (' + g.ds + ') ở dòng "' + l.slice(0, 60) + '"' + goiY; }
    // vòng / chuỗi / 108: chỉ có size → thiếu loại (trầm chuẩn, bách xanh, tốc kiến…)
    if (/(?<![\d])108(?![\d])|(?<![\p{L}])(vòng|chuỗi)(?![\p{L}])/iu.test(l) && !/(lư|thác|máng|đế|nhang|nụ|than|dăm|bột)/iu.test(l)) { const r = phanTen(l).replace(/(?<![\p{L}])(vòng|chuỗi|tròn|đơn|tay|đeo|hạt|trầm|hương|tự nhiên|mẫu|thử|\?)(?![\p{L}])/giu, ' ').replace(/[^\p{L}]+/gu, ' ').trim(); if (!r) return 'Vòng chưa ghi loại (trầm chuẩn / bách xanh / tốc kiến…) ở dòng "' + l.slice(0, 60) + '"'; }
    return '';
  }
  const NC_GIA = [['phổ thông', [240000]], ['cao cấp', [440000, 880000]], ['đặc biệt', [1760000]]]; // giá/kg nhang cây SMH – chỉ để GỢI Ý, không tự điền
  // 1.4.5: ĐƠN ĐỔI → 2 dòng "Gửi đi: …" / "Thu hồi: …" (anh Cao 28/12). Đổi chỉ có size ("đổi size từ 7li lên 8li") → lấy tên từ đơn cũ; không có tên thì để nguyên (kiemTin báo đỏ)
  const SIZE_RX = /(\d+(?:[.,]\d+)?)\s*(li|ly|mm)(?![\p{L}])/iu;
  const chiSize = (x) => !phanTen(x).replace(/(?<![\p{L}])(size|cỡ)(?![\p{L}])/giu, '').trim() && SIZE_RX.test(x);
  function tenTuDonCu(cu, size) { // dòng vòng trong đơn cũ (ưu tiên đúng size cũ) → tên bỏ số lượng + size
    const L = String(cu || '').split('\n').map(BO_DAU).filter((x) => SIZE_RX.test(x) && phanTen(x));
    const z = size && L.find((x) => (x.match(SIZE_RX) || [])[1] === size); const x = z || (L.length === 1 ? L[0] : ''); if (!x) return '';
    return x.replace(/^\s*\d+([.,]\d+)?\s*(x\s*)?(vòng|sợi|chuỗi|cái|chiếc)?\s*/iu, '').trim();
  }
  const datSize = (ten, sz) => (SIZE_RX.test(ten) ? ten.replace(SIZE_RX, sz) : ten + ' ' + sz);
  function doiChuan(viec, cu) {
    if (!viec) return { viec, sua: [] }; const sua = []; const out = [];
    String(viec).split('\n').forEach((x0) => {
      let x = x0.trim(); if (!x) return;
      if (/^lấy về\s*[:：]?/iu.test(x)) { const y = x.replace(/^lấy về\s*[:：]?\s*/iu, 'Thu hồi: '); sua.push('"' + x + '" → "' + y + '"'); out.push(y); return; }
      const m = x.match(/^(?:khách\s+)?(?:cần\s+)?đổi\s+(?:size\s+|hàng\s+)?(?:từ\s+)?(.+?)\s+(?:sang|lên|xuống|thành|qua|->|→)\s+(?:size\s+)?(.+?)[\s.,!]*(?:ạ|nhé|nha)?$/iu);
      if (!m) { out.push(x); return; }
      let A = m[1].trim(), B = m[2].trim();
      if (chiSize(A) && chiSize(B)) { const sa = A.match(SIZE_RX)[0], sb = B.match(SIZE_RX)[0]; const ten = tenTuDonCu(cu, A.match(SIZE_RX)[1]); if (!ten) { out.push(x); return; } A = datSize(ten, sa); B = datSize(ten, sb); }
      else if (chiSize(A)) A = datSize(B, A.match(SIZE_RX)[0]);
      else if (chiSize(B)) B = datSize(A, B.match(SIZE_RX)[0]);
      const g = 'Gửi đi: ' + B, t = 'Thu hồi: ' + A; sua.push('"' + x + '" → "' + g + ' / ' + t + '"'); out.push(g, t);
    });
    return { viec: out.join('\n'), sua };
  }
  // trả về [{lv:'do'|'vang'|'xanh', t}] – đỏ: phải bấm "Vẫn gửi" lần 2
  function kiemTin(text, A) {
    const out = []; const t = String(text || ''); const d = parseOrderBlock(t) || {}; const sg = A && S.sg[A.convId]; const k = (sg && sg.kiem) || {};
    const thieu = (t.match(/⚠\s*THIẾU\s*([^\n]*)/gi) || []).map((x) => x.replace(/⚠\s*THIẾU\s*/i, '').toLowerCase()); if (!phonesIn(t).length && !thieu.includes('sđt')) thieu.push('SĐT');
    if (thieu.length) out.push({ lv: 'do', t: 'Thiếu ' + thieu.join(', ') }); // 1.4.5: chỉ báo đỏ khi còn dòng ⚠ THIẾU hoặc không có SĐT (đo trên 811 tin thật: kiểu khác báo nhầm nhiều)
    if (k.cu) out.push({ lv: 'vang', t: 'Địa chỉ ' + k.cu.replace(/^địa chỉ /, '') + ' – hỏi lại khách nếu khách chưa xác nhận' });
    const thu = moneyOf(tongCuoiM(t)); // 1.4.5: tổng CUỐI của tin (còn / tổng / = / thu cod)
    const ai = k.ai || {};
    if (ai.viec && d.viec) { const a = toks(ai.viec), b = toks(d.viec); const A1 = new Set(a), B1 = new Set(b); const ab = a.length ? a.filter((x) => B1.has(x)).length / a.length : 1, ba = b.length ? b.filter((x) => A1.has(x)).length / b.length : 1; if (ab < 0.5 && ba < 0.5) out.push({ lv: 'do', t: 'Sản phẩm khác với chat (AI đọc chat ra: ' + ai.viec.replace(/\n/g, ' / ').slice(0, 90) + ')' }); }
    const aiThu = moneyOf(tongCuoiM(ai.thu) || ai.thu); if (ai.thu && thu && aiThu && Math.abs(aiThu - thu) >= 1000) out.push({ lv: 'do', t: 'Tổng tiền khác chat: tin ghi ' + fmtVnd(thu) + ', AI tính ' + fmtVnd(aiThu) }); // 1.4.5: so tổng CUỐI cả 2 bên
    if (thu && d.viec && !/(giảm|bớt|khuyến mãi|voucher|đã (ck|chuyển)|cọc|trừ)/i.test(t)) {
      const L = d.viec.split('\n').map((x) => x.trim()).filter(Boolean); const g = L.map(tienDong);
      if (L.length && g.every((x) => x) && !L.some((x) => /\/\s*(bó|hộp|kg|cái|vòng)|\btr\b|\dtr/i.test(x))) { let sum = g.reduce((a, b) => a + b, 0); const sh = t.match(/(?:\+|phí ship|ship)\s*(\d+)\s*k/i); if (sh && !/miễn phí ship|free ?ship/i.test(t)) sum += Number(sh[1]) * 1000; if (Math.abs(sum - thu) >= 1000 && Math.abs(sum - thu) !== 20000 && Math.abs(sum - thu) !== 18000) out.push({ lv: 'vang', t: 'Cộng giá từng dòng ra ' + fmtVnd(sum) + ' nhưng tổng ghi ' + fmtVnd(thu) + ' – xem lại' }); }
    }
    if (A && thu) { const from = (A.info && A.info.srcAt) || 0; const last = (A.msgs || []).filter((m) => !m.k && m.text && tsOf(m.t) > from && /tổng/i.test(m.text)).map((m) => (m.text.match(/tổng(?: đơn| cộng| tiền| cod)?(?: của (?:bạn|anh|chị|mình))?(?: là| hết| còn)?\s*[:：]?\s*([\d.,]+\s*(?:k|tr\d*|triệu|đ)?)/i) || [])[1]).filter(Boolean).pop(); if (last && moneyOf(last) >= 10000 && Math.abs(moneyOf(last) - thu) >= 1000) out.push({ lv: 'vang', t: 'Shop báo khách tổng ' + fmtVnd(moneyOf(last)) + ' trong chat, tin đang ghi ' + fmtVnd(thu) }); }
    (k.la || []).forEach((x) => { if (norm(t).includes(norm(x))) out.push({ lv: 'do', t: 'Tên sản phẩm không thấy trong chat/ghi chú/đơn cũ (AI có thể đoán): "' + x.slice(0, 60) + '"' }); }); // 1.4.5
    if (!/thu\s*cod|thu\s*hộ|\bcod\b|tổng|ship|chuyển khoản|\bck\b|0\s*đ|miễn phí|free/iu.test(t)) out.push({ lv: 'vang', t: 'Chưa có dòng tiền (Thu cod … / Miễn phí ship / đã chuyển khoản) – xem lại' }); // 1.4.5: chỉ nhắc vàng (344/823 tin nhóm không ghi dòng tiền, vd gửi bù)
    (d.viec || '').split('\n').forEach((x) => { // 1.4.5: từng dòng sản phẩm
      if (/^\s*(gửi đi|thu hồi|lấy về)\s*[:：]?\s*$/iu.test(x)) return; // dòng tiêu đề, sản phẩm ở dòng sau
      if (/^\s*(khách\s+)?(cần\s+)?đổi(?![\p{L}])/iu.test(x)) { const dc1 = doiChuan(x, ''); if (dc1.sua.length) out.push({ lv: 'vang', t: 'Đơn đổi nên viết 2 dòng: ' + dc1.viec.replace(/\n/g, ' / ').slice(0, 90) }); else out.push({ lv: 'do', t: 'Đơn đổi chưa có tên sản phẩm, chưa tách được "Gửi đi: …" / "Thu hồi: …": "' + x.slice(0, 60) + '"' }); return; }
      if (/^\s*[\d.,]+\s*(k|đ|vnđ|tr|triệu|nghìn)?\s*$/iu.test(x)) return; // dòng chỉ có số tiền
      if (laDongSp(x) && !phanTen(x)) { out.push({ lv: 'do', t: 'Dòng chưa có tên sản phẩm: "' + x.slice(0, 60) + '"' }); return; }
      const tl = thieuLoai(x); if (tl) out.push({ lv: 'do', t: tl });
    });
    if (sg && sg.don && sg.don.ten0 && sg.don.ten0.length) out.push({ lv: 'xanh', t: 'Đã đổi tên chuẩn: ' + sg.don.ten0.join('; ') });
    return out;
  }
  // ghi chú đơn có thuộc đơn hiện tại? (tạo sau mốc đơn xong, hoặc chính là bản bot vừa soạn)
  function noteHienTai(A, note) { if (!note) return false; const mc = mocOf(A).t; const ph = dauPhien(A.msgs); const nt = tsOf(note.at); const fe = mc ? muaDauSau(A.msgs, mc) : 0; const cu = (fe && nt < fe) || (ph && nt && nt < ph && muaDauSau(A.msgs, ph)); if (!cu) return true; const sg = S.sg[A.convId]; return !!(sg && sg.don && norm(note.msg) === norm(noteTextOf(sg.don, A))); }
  function orderText(d, page, A) {
    const san = d.ma ? (RX_TIKTOK.test(d.ma) ? 'tiktok' : RX_SHOPEE.test(d.ma) ? 'shopee' : '') : '';
    const L = [d.ma ? `${d.ma} ${page.short.toLowerCase()}${san ? ' ' + san : ''}` : `ZALO ${page.short}`, d.ten || '⚠ THIẾU TÊN', d.sdt || '⚠ THIẾU SĐT', d.dc || '⚠ THIẾU ĐỊA CHỈ', d.viec || '⚠ THIẾU SẢN PHẨM'];
    if (d.qua) L.push(/^(tặng|gửi tặng|kèm)/i.test(d.qua) ? d.qua : 'Tặng ' + d.qua);
    if (d.thu) L.push(d.thu);
    return L.join('\n');
  }
  function donOf(A) { const sg = S.sg[A.convId]; if (sg && sg.don) return sg.don; const i = A.info || {}; return { ten: i.ten || '', sdt: i.sdt || '', dc: i.dc || '', ma: i.ma || '', viec: i.viec || '', qua: i.qua || '', thu: i.thu || '' }; }
  async function postNote(A, text) {
    const t0 = Date.now();
    const tryApi = async () => {
      const url = `/api/v1/pages/${A.pid}/customers/${encodeURIComponent(A.custId)}/notes${A.token ? '?access_token=' + encodeURIComponent(A.token) : ''}`;
      const body = { message: text, conversation_id: A.convId, images: '[]', links: '[]' };
      let r = await fetch(url, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: hetGio(30000) }).then((x) => x.json()).catch(() => null);
      if (!r || !r.success) { await sleep(1500); if (await verify()) return true; const fd = new FormData(); Object.entries(body).forEach(([k, v]) => fd.append(k, v)); r = await fetch(url, { method: 'POST', credentials: 'include', body: fd, signal: hetGio(30000) }).then((x) => x.json()).catch(() => null); } // 1.4.4: kiểm trước khi gửi kiểu thứ 2
      return !!(r && r.success);
    };
    const tryUi = async () => {
      const ta = document.querySelector('.textarea-note-content textarea') || document.getElementById('note-content'); if (!ta || !S.active || S.active.convId !== A.convId) return false;
      ta.focus(); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, text); ta.dispatchEvent(new Event('input', { bubbles: true })); await sleep(300);
      if (norm(ta.value) !== norm(text)) return false;
      const ev = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };
      ['keydown', 'keypress', 'keyup'].forEach((k) => ta.dispatchEvent(new KeyboardEvent(k, ev))); await sleep(1500); return !ta.value;
    };
    const verify = async () => { try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 1); A.notes = d.notes; return d.notes.some((n) => norm(n.msg) === norm(text)); } catch (e) { return false; } };
    // 1.2.1: gõ vào ô "Nhập ghi chú" của Pancake trước → ghi chú hiện ngay trên màn hình (gửi ngầm thì Pancake không tự hiện, nhân viên tưởng chưa ghi rồi bấm nhiều lần)
    // 1.4.2: mỗi khách chỉ 1 lượt ghi cùng lúc; đã gõ được vào ô ghi chú thì KHÔNG gửi ngầm thêm (trước đây Pancake chậm → ghi 2 lần)
    if (NOTE_BUSY.has(A.convId)) { log('Đang ghi ô Thông tin cho khách này – bỏ lượt trùng', 'warn', false); return false; }
    NOTE_BUSY.add(A.convId);
    try {
    if (await verify()) { log('Ghi chú này đã có trong ô Thông tin – không ghi thêm', 'ok', false); render(); return true; }
    let how = 'gõ ô ghi chú'; const typed = await tryUi(); let ok = false;
    if (typed) { for (let k = 0; k < 6 && !ok; k++) { await sleep(1000); ok = await verify(); } if (!ok) { ok = true; how = 'gõ ô ghi chú – Pancake chưa trả về, không ghi thêm để tránh trùng'; } }
    else {
      const ta = document.querySelector('.textarea-note-content textarea') || document.getElementById('note-content');
      if (ta && norm(ta.value) === norm(text)) { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, ''); ta.dispatchEvent(new Event('input', { bubbles: true })); } // xoá chữ bot đã gõ, tránh nhân viên Enter lại
      if (await verify()) ok = true; else { how = 'gửi ngầm – tải lại trang mới thấy'; ok = (await tryApi()) && (await verify()); }
    }
    log(ok ? `Đã ghi ô Thông tin (${how}, ${Math.round((Date.now() - t0) / 1000)}s)` : 'KHÔNG ghi được ô Thông tin – Cao chép tay giúp', ok ? 'ok' : 'err', { conv: A.convId, text });
    nk('ghi_chu', ok ? 'ok' : 'loi', { loi: ok ? how : 'không ghi được – chép tay', pa: !ok ? 'C' : /gửi ngầm/.test(how) ? 'B' : 'A', ms: Date.now() - t0 });
    render(); return ok;
    } finally { NOTE_BUSY.delete(A.convId); }
  }
  const NOTE_BUSY = new Set();
  // Sửa ghi chú đã có: Pancake không có lệnh sửa công khai → bấm bút chì, điền chữ, bấm Lưu (chỉ khi đang mở đúng khách)
  async function editNote(A, note, text) {
    if (!S.active || S.active.convId !== A.convId) return false;
    if (NOTE_BUSY.has(A.convId)) return false; NOTE_BUSY.add(A.convId);
    try { return await editNote0(A, note, text); } finally { NOTE_BUSY.delete(A.convId); }
  }
  async function editNote0(A, note, text) {
    const els = [...document.querySelectorAll('.note-el')];
    const el = els.find((e) => norm(e.textContent).includes(norm(note.msg).slice(0, 120))) || els.find((e) => norm(e.textContent).includes(norm(note.msg.split('\n')[0].slice(0, 40))));
    if (!el) return false;
    const btn = el.querySelector('.edit-note-btn'); if (!btn) return false;
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); await sleep(600);
    const ta = el.querySelector('textarea') || document.querySelector('.note-el textarea'); if (!ta) return false;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, text); ta.dispatchEvent(new Event('input', { bubbles: true })); await sleep(400);
    const save = [...document.querySelectorAll('button')].find((b) => /^Lưu$/.test(b.textContent.trim()) && b.offsetParent); if (!save) return false;
    save.click(); await sleep(1800);
    try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 1); A.notes = d.notes; return d.notes.some((n) => norm(n.msg) === norm(text)); } catch (e) { return false; }
  }
  // Ghi chú đơn của khách = ghi chú có dạng tin tạo đơn mới nhất (bot hoặc nhân viên đều có thể đã viết)
  const noteT = (n) => Number(n.at) || Date.parse(n.at) || 0;
  const orderNoteOf = (A) => (A.notes || []).filter((n) => isOrderBlock(n.msg)).sort((a, b) => noteT(b) - noteT(a))[0] || null;
  const NOTE_KEY = 'tdgp_notes_v1'; const noteMem = jp(NOTE_KEY, {});
  function saveNoteMem() { const ks = Object.keys(noteMem); if (ks.length > 500) ks.sort((a, b) => noteMem[a].at - noteMem[b].at).slice(0, ks.length - 500).forEach((k) => delete noteMem[k]); try { localStorage.setItem(NOTE_KEY, JSON.stringify(noteMem)); } catch (e) { console.warn('[TDG-pancake] không lưu được ghi chú: ' + e.message); } }
  // Một khách = một ghi chú đơn. 1.2.9: khách CHỐT là ghi ngay phần đã có (phần thiếu để trống); có thêm/đổi thông tin thì SỬA đúng dòng đó,
  // giữ nguyên các dòng nhân viên tự thêm/tự sửa; đơn đã Gửi Lark mà thông tin đổi → báo đỏ "bấm Gửi Lark lại".
  const F_KEYS = ['ma', 'ten', 'sdt', 'dc', 'viec', 'qua', 'thu'];
  const quaLine = (q) => (q ? (/^(tặng|gửi tặng|kèm)/i.test(q) ? q : 'Tặng ' + q) : '');
  const noteTextOf = (d, A) => orderText(d, A.page, A).split('\n').filter((l) => !/^⚠/.test(l.trim())).join('\n');
  const isChot = (d) => !!(d && String(d.viec || '').trim() && (d.ten || d.sdt || d.dc));
  function patchNote(curText, oldF, newF, A) {
    const L = String(curText || '').replace(/\r\n?/g, '\n').split('\n'); const ln = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const findSeq = (arr) => { if (!arr.length) return -1; for (let i = 0; i < L.length; i++) if (arr.every((x, j) => norm(L[i + j] || '') === norm(x))) return i; return -1; };
    let lastPos = 0;
    for (const k of F_KEYS) {
      const nv = k === 'qua' ? quaLine(newF.qua) : newF[k]; const ov = k === 'qua' ? quaLine(oldF.qua) : oldF[k];
      if (k === 'ma') { if (newF.ma && norm(newF.ma) !== norm(oldF.ma || '')) L[0] = orderText(newF, A.page).split('\n')[0]; continue; }
      const oldLines = ln(ov), newLines = ln(nv); const at = findSeq(oldLines.length ? oldLines : newLines);
      if (!newLines.length || norm(nv) === norm(ov)) { const here = findSeq(newLines.length ? newLines : oldLines); if (here >= 0) lastPos = here + (newLines.length || oldLines.length) - 1; continue; }
      if (at >= 0 && oldLines.length) { L.splice(at, oldLines.length, ...newLines); lastPos = at + newLines.length - 1; }
      else if (findSeq(newLines) >= 0) { lastPos = findSeq(newLines) + newLines.length - 1; }
      else { L.splice(lastPos + 1, 0, ...newLines); lastPos += newLines.length; }
    }
    return L.join('\n');
  }
  async function maybeAutoNote(convId, sg) {
    if (!cfg.autoNote) return; const A = S.active; if (!A || A.convId !== convId || !sg || !sg.don) return;
    const mem = noteMem[convId] || (noteMem[convId] = { order: '', at: 0 });
    const cur = (mem.noteId && (A.notes || []).find((n) => String(n.id) === String(mem.noteId))) || orderNoteOf(A);
    if (!cur && !isChot(sg.don)) return;
    const newF = F_KEYS.reduce((o, k) => { o[k] = sg.don[k] || ''; return o; }, {});
    const botText = noteTextOf(sg.don, A);
    let txt;
    if (!cur) txt = botText;
    else if (mem.src !== 'staff' && mem.lastText && norm(cur.msg) === norm(mem.lastText)) txt = botText; // chưa ai sửa tay → ghi lại bản bot
    else { // nhân viên đã sửa tay / thêm dòng → chỉ sửa đúng dòng có thông tin mới
      const oldF = mem.last || Object.assign({ ma: '', qua: '', thu: '', viec: '' }, parseOrderBlock(cur.msg) || {});
      if (mem.src === 'staff' && Date.now() - (mem.at || 0) > 3 * 864e5) mem.src = '';
      if (mem.src === 'staff' && !noteHienTai(A, cur)) mem.src = ''; // 1.4.5: ghi chú của đơn cũ không giữ sản phẩm/tiền
      if (mem.src === 'staff') ['ma', 'viec', 'qua', 'thu'].forEach((k) => { newF[k] = oldF[k] || ''; }); // tin tạo đơn nhân viên là chuẩn: bot chỉ sửa tên/SĐT/địa chỉ khi khách gửi mới
      const changed = F_KEYS.filter((k) => newF[k] && norm(newF[k]) !== norm(oldF[k] || ''));
      if (!changed.length) { mem.last = newF; saveNoteMem(); return; }
      txt = patchNote(cur.msg, oldF, newF, A);
    }
    const h = hash(norm(txt));
    if (cur && norm(cur.msg) === norm(txt)) { mem.order = h; mem.last = newF; mem.lastText = txt; mem.noteId = cur.id; saveNoteMem(); return; }
    if (h === mem.order || Date.now() - mem.at < 2 * 60000) return;
    let ok;
    if (cur) { ok = await editNote(A, cur, txt); if (ok) log('Đã sửa ghi chú đơn (giữ dòng nhân viên tự ghi, không tạo thêm)', 'ok', { conv: convId, text: txt }); else { log('Không sửa được ghi chú đơn – không tạo thêm, nhân viên bấm 📝 để sửa', 'warn', { conv: convId }); mem.at = Date.now(); saveNoteMem(); return; } }
    else ok = await postNote(A, txt);
    if (ok) {
      const nn = (A.notes || []).find((n) => norm(n.msg) === norm(txt)); if (nn) mem.noteId = nn.id;
      mem.order = h; mem.at = Date.now(); mem.last = newF; mem.lastText = txt; saveNoteMem();
      const pf = PROF[convId]; if (cur && pf && pf.lark && !pf.lark.stale && pf.lark.h !== hash(norm(txt))) { pf.lark.stale = true; pf.at = Date.now(); saveProf(); pushProfile(pf, true); log('⚠ Đơn đã gửi Lark nhưng thông tin vừa đổi – cần bấm Gửi Lark lại', 'warn', false); }
      render();
    }
  }
  // 1.3.1: nhân viên gửi tin tạo đơn trong chat → ghi NGUYÊN VĂN vào ô Thông tin (chưa có thì tạo, có rồi thì sửa) + cập nhật thẻ Đơn
  async function staffBlockNote(A) {
    if (!cfg.autoNote || !A || !A.page || !A.msgs || A.convId.includes('_g_') || notCust[A.convId]) return;
    const i = A.msgs.map((m) => !m.k && isOrderBlock(m.text)).lastIndexOf(true); if (i < 0 || A.msgs.length - i > 12) return;
    const m = A.msgs[i]; const mem = noteMem[A.convId] || (noteMem[A.convId] = { order: '', at: 0 }); if (mem.staffBlock === m.id) return;
    const txt = String(m.text).replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
    const pb = parseOrderBlock(txt) || {}; const f = F_KEYS.reduce((o, k) => { o[k] = pb[k] || ''; return o; }, {});
    const sg = S.sg[A.convId]; if (sg) { sg.don = Object.assign({}, sg.don || {}, Object.fromEntries(Object.entries(f).filter(([, v]) => v))); delete S.donEdit[A.convId]; }
    const cur = (mem.noteId && (A.notes || []).find((n) => String(n.id) === String(mem.noteId))) || orderNoteOf(A);
    const mt = Date.parse(String(m.t || '') + 'Z') || 0; if (mt && Date.now() - mt > 2 * 864e5) return; // tin tạo đơn cũ hơn 2 ngày → bỏ qua
    const tsOf = (v) => { if (typeof v === 'number' || /^\d+$/.test(String(v || ''))) { const x = Number(v); return x < 1e12 ? x * 1000 : x; } const t = String(v || ''); return Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(t) ? t : t + 'Z') || 0; };
    if (cur && mt && tsOf(cur.at) > mt + 60000 && norm(cur.msg) !== norm(txt)) { mem.staffBlock = m.id; saveNoteMem(); log('Ô Thông tin được sửa SAU tin tạo đơn nhân viên → giữ nguyên ô Thông tin', '', false); return; }
    mem.staffBlock = m.id; mem.src = 'staff';
    if (cur && norm(cur.msg) === norm(txt)) { mem.noteId = cur.id; mem.last = f; mem.lastText = txt; mem.order = hash(norm(txt)); saveNoteMem(); render(); return; }
    const ok = cur ? await editNote(A, cur, txt) : await postNote(A, txt);
    if (!ok) { mem.src = ''; mem.at = Date.now(); saveNoteMem(); log('Chưa thấy tin tạo đơn nhân viên trong ô Thông tin (không ghi lại để tránh trùng) – kiểm tra, cần thì bấm 📝 ghi tay', 'warn', { conv: A.convId }); return; }
    const nn = (A.notes || []).find((n) => norm(n.msg) === norm(txt)); if (nn) mem.noteId = nn.id;
    mem.last = f; mem.lastText = txt; mem.order = hash(norm(txt)); mem.at = Date.now(); saveNoteMem();
    try { A.info = extractInfo(A.msgs, A.notes, mocOf(A)); } catch (e) { }
    log(`Nhân viên gửi tin tạo đơn → đã ${cur ? 'sửa' : 'ghi'} nguyên văn vào ô Thông tin`, 'ok', { conv: A.convId, text: txt });
    const pf = PROF[A.convId]; if (cur && pf && pf.lark && !pf.lark.stale && pf.lark.h !== hash(norm(txt))) { pf.lark.stale = true; pf.at = Date.now(); saveProf(); pushProfile(pf, true); log('⚠ Đơn đã gửi Lark nhưng thông tin vừa đổi – cần bấm Gửi Lark lại', 'warn', false); }
    render();
  }
  function useImgInfo(on) {
    const A = S.active; const sg = curSg(); if (!A || !sg || !sg.imgInfo) return; const ii = sg.imgInfo;
    if (on) {
      const mem = noteMem[A.convId] || (noteMem[A.convId] = { order: '', at: 0 }); mem.img = Object.assign({}, mem.img || {});
      ['ten', 'sdt', 'dc', 'ma'].forEach((k) => { if (ii[k]) { sg.don[k] = ii[k]; mem.img[k] = ii[k]; } }); saveNoteMem();
      delete S.donEdit[A.convId]; log('Nhân viên bấm ✓ dùng thông tin đọc từ ảnh: ' + ['ten', 'sdt', 'dc', 'ma'].filter((k) => ii[k]).map((k) => ii[k]).join(' / '), 'ok', { conv: A.convId });
      sg.imgInfo = ii.cut || ii.cu || ii.dxViec ? { cut: ii.cut, cu: ii.cu, dxViec: ii.dxViec, dxThu: ii.dxThu } : null; render(); maybeAutoNote(A.convId, sg);
    } else { sg.imgInfo = null; log('Nhân viên bỏ thông tin đọc từ ảnh', '', false); render(); }
  }
  function useDoiDx() {
    const A = S.active; const sg = curSg(); const ii = sg && sg.imgInfo; if (!A || !ii || !ii.dxViec) return;
    if (/\?\s*li/i.test(ii.dxViec)) { S.err = 'Đề xuất chưa có size mới (?li) – hỏi cổ tay khách hoặc sửa ở thẻ Đơn'; }
    sg.don = Object.assign({}, sg.don || {}, { viec: ii.dxViec, thu: ii.dxThu || (sg.don || {}).thu || '' }); delete S.donEdit[A.convId];
    log(`Nhân viên bấm ✓ dùng đề xuất đổi: ${ii.dxViec}${ii.dxThu ? ' · ' + ii.dxThu : ''} (đơn cũ: ${ii.cu || '?'})`, 'ok', { conv: A.convId });
    ii.dxViec = ii.dxThu = ''; S.tab = 'don'; render(); maybeAutoNote(A.convId, sg);
  }

  const donLearned = new Set();
  function learnDon(A, finalText) {
    if (!A || !A.page || S.donEdit[A.convId] === undefined) return;
    const botText = orderText(donOf(A), A.page, A); if (norm(botText) === norm(finalText)) return;
    const k = A.convId + hash(norm(finalText)); if (donLearned.has(k)) return; donLearned.add(k);
    addLesson({ type: 'sửa đơn', br: A.page.short, nhom: (curSg() || {}).nhom || '', bot: botText, a: finalText, why: 'nhân viên sửa tin tạo đơn', conv: A.convId });
  }
  // ===================== Ô CHAT · GỬI =====================
  const chatBox = () => document.getElementById('replyBoxComposer');
  function setChat(ta, text) { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, text); ta.dispatchEvent(new Event('input', { bubbles: true })); S.lastFilled = text; }
  const isBotText = (t) => { const n = norm(t); return !!n && (n === norm(S.lastFilled) || Object.values(S.imgFill || {}).some((f) => norm(f.text) === n) || Object.values(S.sg).some((s) => s.opts.some((o) => norm(o.text) === n))); };
  function flashChatBox(ta) { try { ta.classList.remove('tdg-flashbox'); void ta.offsetWidth; ta.classList.add('tdg-flashbox'); setTimeout(() => ta.classList.remove('tdg-flashbox'), 1300); } catch (e) { } }
  function pickOpt(i, force, keepFocus) {
    const sg = curSg(); if (!sg || !sg.opts[i]) return false;
    if (force && aiBusyHere()) return false;
    const nick = domNick(); if (nick && S.active.name && similarity(nick, S.active.name) < 0.6) { S.err = `Khung chat đang là "${nick}", không phải "${S.active.name}" – không điền`; render(); return false; }
    const ta = chatBox(); if (!ta) { S.err = 'Không tìm thấy ô chat'; render(); return false; }
    const text = ((els.opt && els.opt[i]) ? els.opt[i].value : sg.opts[i].text).trim(); if (!text) return false;
    const cur = (ta.value || '').trim();
    if (!force && cur && !isBotText(cur)) { log('Ô chat đang có chữ nhân viên gõ dở → không ghi đè', 'warn', false); return false; }
    if (sg.cur === i && cur === text) { render(); return true; }
    setChat(ta, text); sg.cur = i; S.err = ''; flashChatBox(ta);
    if (force && !keepFocus) { try { ta.focus(); ta.setSelectionRange(text.length, text.length); } catch (e) { } }
    render(); return true;
  }
  function clearOurFill() { const ta = chatBox(); if (ta && (ta.value || '').trim() && isBotText(ta.value)) setChat(ta, ''); const sg = curSg(); if (sg) sg.cur = -1; }
  async function sendOpt(i) {
    const A = S.active; const sg = curSg(); if (!sg || !sg.opts[i] || S.sending) return;
    if (aiBusyHere()) return;
    const text = ((els.opt && els.opt[i]) ? els.opt[i].value : sg.opts[i].text).trim(); if (!text) return;
    S.sending = true; render(); const t0 = Date.now();
    try {
      if (!pickOpt(i, true, true)) throw new Error('không điền được ô chat');
      await sleep(250);
      const btn = document.querySelector('[aria-label="Gửi tin nhắn"]') || document.querySelector('[title="Gửi tin nhắn"]');
      const enter = () => chatBox() && chatBox().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
      if (btn) btn.click(); else enter();
      // 1.4.2: chờ Pancake xoá ô chat tới 5 giây; chưa xoá thì hỏi Pancake xem tin đã đi chưa rồi mới bấm Enter lần 2 (trước đây chỉ chờ 1,5 giây → gửi 2 lần)
      let roi = false; for (let k = 0; k < 10 && !roi; k++) { await sleep(500); const b = chatBox(); roi = !b || b.value.trim() !== text; }
      let pa = btn ? 'A' : 'B', chuaRo = false;
      // 1.4.4: chỉ bấm Enter lần 2 khi ĐÃ hỏi được Pancake và chắc chắn tin chưa đi; không hỏi được thì không bấm (tránh khách nhận 2 tin)
      if (!roi) { let thay = false, hoiDuoc = false; try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 1); hoiDuoc = true; thay = d.msgs.slice(-6).some((m) => !m.k && norm(m.text) === norm(text)); } catch (e) { }
        if (!hoiDuoc) chuaRo = true;
        else if (!thay && chatBox() && chatBox().value.trim() === text) { enter(); pa = 'B'; await sleep(1500); } }
      let ok = false;
      for (let k = 0; k < 4 && !ok; k++) { try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 1); ok = d.msgs.slice(-6).some((m) => !m.k && norm(m.text) === norm(text)); if (ok) { A.msgs = d.msgs; sg.lastMsgId = d.msgs[d.msgs.length - 1].id; } } catch (e) { } if (!ok) await sleep(1500); }
      sg.opts[i].sent = true; sg.sent = i + 1; sg.opts[i].text = text;
      log(ok ? `Đã gửi phương án ${i + 1} (${Math.round((Date.now() - t0) / 1000)}s)` : `Bấm gửi phương án ${i + 1} nhưng chưa thấy tin trong hội thoại – kiểm tra giúp${chuaRo ? ' (không hỏi được Pancake nên bot KHÔNG bấm gửi lần 2)' : ''}`, ok ? 'ok' : 'err', { conv: A.convId, text });
      if (!ok) S.err = 'Chưa thấy tin vừa gửi trong hội thoại – xem lại khung chat trước khi gửi lại';
      nk('gui_tin', ok ? 'ok' : 'loi', { loi: ok ? '' : 'chưa thấy tin trong hội thoại' + (chuaRo ? ', không bấm lần 2' : ''), pa: ok ? pa : 'C', ms: Date.now() - t0 });
      const botOrig = (sg.orig || [])[i] || text; const sua = similarity(text, botOrig) < 0.85;
      hookSend({ action: 'log', rows: [[new Date().toISOString(), cfg.userName, 'gui', A.page.short + ' ' + A.convId, JSON.stringify({ chon: i + 1, bot: sg.orig || sg.opts.map((o) => o.text), gui: text, sua, nhom: sg.nhom || '' })]] });
      if (sua && !isTrivial(text)) addLesson({ type: 'mẫu câu', br: A.page.short, nhom: sg.nhom, q: sg.q, bot: botOrig, a: text, why: 'nhân viên sửa gợi ý trước khi gửi', conv: A.convId });
    } catch (e) { S.err = 'Gửi lỗi: ' + e.message; log('Gửi lỗi: ' + e.message, 'err'); nk('gui_tin', 'loi', { loi: e.message, pa: 'C', ms: Date.now() - t0 }); }
    finally { S.sending = false; render(); }
  }
  // 1.3.1: nhớ các bản bot đã soạn trong 3 giờ → so tin nhân viên với ĐÚNG bản soạn trước lúc gửi (trước đây so nhầm bản mới hơn)
  const DRAFTS = {};
  function rememberDraft(conv, sg) { if (!sg) return; const L = DRAFTS[conv] || (DRAFTS[conv] = []); const texts = (sg.orig || []).concat(sg.opts.map((o) => o.text)); L.push({ at: sg.at, texts }); while (L.length && (L.length > 8 || Date.now() - L[0].at > 3 * 3600e3)) L.shift(); }
  const draftTexts = (conv, sg) => { const t = (DRAFTS[conv] || []).flatMap((d) => d.texts); if (sg) t.push(...(sg.orig || []), ...sg.opts.map((o) => o.text)); return [...new Set(t.filter(Boolean))]; };
  // bài học rác (tin hệ thống, câu xã giao) → bỏ; bài học chạm giá/chính sách → hàng chờ duyệt, KHÔNG học thẳng
  const JUNK_Q = /zalo_system_message|^\s*(\[[^\]]*\]\s*)+$/i;
  const cleanQ = (q) => String(q || '').replace(/\[?zalo_system_message\]?,?\s*/gi, '').replace(/Khách gửi:\s*(,\s*)*$/i, '').trim();
  const isTrivial = (t) => { const n = norm(t).replace(/[.!?,~]+/g, ' ').trim(); return n.length < 12 || CLOSE_WORDS.test(n) || /^(dạ\s*)?(vâng|ok|oke|dạ|cảm ơn|cám ơn)( (bạn|anh|chị|mình|shop))*( nhé| nha| ạ)*$/i.test(n); };
  const PRICE_POLICY_RX = /\d+\s*k\b|\d{1,3}(\.\d{3})+\s*đ?|\d+\s*tr\d*|giá|phí|ship|miễn phí|đổi trả|bảo hành|hoàn tiền|chính sách|giảm|khuyến mãi|voucher/i;
  function compareSent(A) {
    const sg = S.sg[A.convId]; if (!sg || sg.compared || sg.sent) return;
    const after = (A.msgs || []).filter((m) => !m.k && Date.parse(m.t + 'Z') > sg.at - 2000);
    const real = after.map((m) => m.text).filter(Boolean).join(' / '); if (!real) return;
    sg.compared = true; sg.staffReplied = true;
    const cand = draftTexts(A.convId, sg);
    const used = cand.some((t) => after.some((m) => m.text && similarity(m.text, t) >= 0.85));
    const fill = (S.imgFill || {})[A.convId]; const imgSent = after.some((m) => m.att.some((x) => x.type === 'photo'));
    const khop = after.filter((m) => m.text).map((m) => { const sc = sg.opts.map((o) => similarity(m.text, o.text)); const sh = Math.max(0, ...cand.map((t) => similarity(m.text, t))); const b = Math.max(...sc, sh, fill ? similarity(m.text, fill.text) : 0); const i = sc.indexOf(b); return { tin: m.text.slice(0, 200), giong: Math.round(b * 100) + '%', nguon: b >= 0.85 ? (i >= 0 ? 'bot phương án ' + (i + 1) : sh >= 0.85 ? 'bot (bản soạn trước)' : 'bot câu kèm ảnh/video') : b >= 0.5 ? 'nhân viên sửa câu bot' : 'nhân viên tự gõ' }; });
    hookSend({ action: 'log', rows: [[new Date().toISOString(), cfg.userName, used ? 'gui' : 'so-sanh', A.page.short + ' ' + A.convId, JSON.stringify({ bot: sg.orig || sg.opts.map((o) => o.text), nhan_vien: real, khop, anh: imgSent ? (fill ? fill.kind : 'nhân viên tự gửi ảnh') : '', cau_kem_anh: fill ? fill.text : '', nhom: sg.nhom || '', sua: false, tu_go: !used })]] });
    const realTxt = after.filter((m) => m.text && !isOrderBlock(m.text)).map((m) => m.text).join(' / ');
    const usedFill = !!fill && after.some((m) => m.text && similarity(m.text, fill.text) >= 0.85);
    if (!used && !usedFill && !isTrivial(realTxt) && sg.q) addLesson({ type: 'mẫu câu', br: A.page.short, nhom: sg.nhom, q: sg.q, bot: (sg.orig || [])[0] || (sg.opts[0] || {}).text || '', a: realTxt.slice(0, 600), why: 'nhân viên tự trả lời khác gợi ý', conv: A.convId });
  }

  // ===================== KHÁCH CHỜ · TRƯỚC / TIẾP =====================
  async function refreshWaiting() {
    if (Date.now() - S.waitingAt < 40000) return;
    S.waitingAt = Date.now();
    try {
      const list = [];
      for (const pid of Object.keys(PAGES)) {
        const j = await api(`/api/v1/conversations?pages[${pid}]=0&unread_first=true&mode=OR&cursor_mode=true`);
        for (const c of (j && j.conversations) || []) {
          if (c.id.includes('_g_') || notCust[c.id]) continue;
          const lastByCust = !!(c.last_sent_by && String(c.last_sent_by.id || c.last_sent_by) === custOfConv(c.id));
          const social = /^\s*(\[(sticker|photo|reaction)\]|ok|oke|okie|dạ|vâng|cảm ơn|cám ơn|thanks|thank|tks|❤|👍|😊|🙏|rồi|uk|ừ|ừm)/i.test(String(c.snippet || '')) && String(c.snippet || '').length < 30;
          const waiting = !c.seen || (c.unread_count > 0) || (lastByCust && !social);
          if (!waiting) continue;
          const since = Date.parse((c.last_customer_interactive_at || c.updated_at) + 'Z') || Date.now();
          if (Date.now() - since > 12 * 3600e3) continue;
          list.push({ convId: c.id, pid, short: PAGES[pid].short, name: (c.from || {}).name || '', since, min: Math.max(0, Math.round((Date.now() - since) / 60000)), snippet: c.snippet || '' });
        }
      }
      try { for (const x of xlCon()) { if (!x.conv) continue; const old = list.find((l) => l.convId === x.conv); if (old) { old.spx = x.loai; if (x.loai === 'thuhoiloi') old.since = 0; continue; } const m = String(x.conv).match(/^pzl_u_(\d+)_/); const pid = m && Object.keys(PAGES).find((k) => k.endsWith(m[1])); if (pid) list.push({ convId: x.conv, pid, short: PAGES[pid].short, name: x.ten || '', since: x.loai === 'thuhoiloi' ? 0 : Date.now() - 11 * 3600e3, min: 0, snippet: (XL_TEN[x.loai] || '🚨 SPX') + ': ' + x.tn, spx: x.loai }); } } catch (e) { }
      list.sort((a, b) => a.since - b.since);
      S.waiting = list; renderHead(); renderNav(); renderDet();
    } catch (e) { log('Không lấy được danh sách khách chờ: ' + e.message, 'warn', false); }
  }
  function listItems() { return [...document.querySelectorAll('.conversation-list-item')]; }
  function itemConvId(el) { try { const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber')); let f = el[fk]; for (let i = 0; i < 4 && f; i++) { const mp = f.memoizedProps || {}; if (typeof mp.id === 'string' && /^pzl_/.test(mp.id)) return mp.id; f = f.return; } } catch (e) { } return ''; }
  async function openConv(convId, name) {
    const t0 = Date.now();
    const find = () => listItems().find((el) => itemConvId(el) === convId);
    let el = find();
    const holder = document.querySelector('.rc-virtual-list-holder');
    if (!el && holder) { for (let i = 0; i < 25 && !el; i++) { holder.scrollTop += holder.clientHeight * 0.8; await sleep(250); el = find(); } if (!el) { holder.scrollTop = 0; await sleep(300); el = find(); } }
    if (!el && name) {
      const inp = document.querySelector('.conversation-menu-search-input');
      if (inp) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, name); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })); await sleep(1800); el = find() || listItems().find((x) => (x.querySelector('.name-text') || {}).textContent === name); }
    }
    if (!el) { S.err = `Không tìm thấy "${name || convId}" trong danh sách bên trái`; log(S.err, 'warn', false); render(); return false; }
    el.scrollIntoView({ block: 'center' }); el.click();
    for (let k = 0; k < 20; k++) { await sleep(250); const st = reactState(); if (st && st.convId === convId) { log(`Đã mở ${name || convId} (${Math.round((Date.now() - t0) / 100) / 10}s)`, '', false); return true; } }
    S.err = 'Bấm vào khách nhưng Pancake chưa mở hội thoại'; render(); return false;
  }
  async function nextWaiting() {
    S.waitingAt = 0; await refreshWaiting();
    const cur = S.active && S.active.convId;
    const w = S.waiting.find((x) => x.convId !== cur);
    if (!w) { S.err = ''; els.zst && (els.zst.textContent = 'Không còn khách nào đang chờ'); renderNav(); return; }
    await openConv(w.convId, w.name);
  }
  async function prevConv() { const id = S.hist.pop(); if (!id) { S.err = 'Chưa có khách trước đó'; render(); return; } const name = (S.waiting.find((w) => w.convId === id) || {}).name || ''; if (await openConv(id, name)) { try { watchActive(); } catch (e) { } S.hist.pop(); } }

  // ===================== PHẢN HỒI 👍/👎 =====================
  function feedback(good, reason, note) {
    const A = S.active; const sg = curSg(); if (!sg) return;
    hookSend({ action: 'log', rows: [[new Date().toISOString(), cfg.userName, good ? '👍' : '👎', A.page.short + ' ' + A.convId, JSON.stringify({ ly_do: reason || '', ghi_chu: note || '', bot: sg.opts.map((o) => o.text), khach: (A.msgs || []).filter((m) => m.k).slice(-3).map((m) => m.text) })]] });
    if (!good && (reason || note)) addLesson({ type: 'sửa sai', br: A.page.short, nhom: sg.nhom, q: sg.q, bot: (sg.orig || sg.opts.map((o) => o.text)).join(' | '), a: note || '', why: reason || '', conv: A.convId });
    log(good ? 'Đã ghi 👍' : `Đã ghi 👎 (${reason || 'không lý do'}) – bot sẽ học`, 'ok', false); S.fb = null; render();
  }
  async function draftOutreach(f) {
    const A = S.active; if (!A || !A.page) return;
    const extra = `YÊU CẦU ĐẶC BIỆT: Shop CHỦ ĐỘNG nhắn khách vừa đánh giá ${f.sao} sao sản phẩm "${f.sp}" trên ${f.san}${f.lydo ? ' (khách ghi: ' + f.lydo + ')' : ''}. Viết theo mẫu nhân viên: "Dạ chào anh/chị ạ. Dạ em bên Shop ${A.page.brand} ${f.san} ạ. Dạ Shop có thấy mình đánh giá ${f.sao} sao sản phẩm … ạ. Dạ Shop xin lỗi … Dạ không biết sản phẩm mình mua có vấn đề gì để Shop hỗ trợ bảo hành cho mình nhé ạ". Xin lỗi chân thành, hỏi rõ vấn đề, đưa hướng hỗ trợ (đổi, gửi bù, thu hồi hoàn tiền). Ở tin mở đầu này được xưng "em bên Shop" và gọi "mình". KHÔNG nhắc quà, KHÔNG xin sửa đánh giá. reply_1 mở đầu đầy đủ như mẫu; reply_2 ngắn gọn; reply_3 hỏi thẳng vấn đề. Các reply này được dài 3–5 câu.`;
    S.outreach = null; S.tab = 'goi'; render();
    const sg = S.sg[A.convId]; if (sg) sg.lastMsgId = null;
    await suggest(true, extra);
  }

  // ===================== ⑥ APPS SCRIPT =====================
  const HOOK_Q = []; let flushing = false;
  function hookSend(obj) { if (!cfg.hook) return false; HOOK_Q.push(obj); if (HOOK_Q.length > 300) HOOK_Q.splice(0, HOOK_Q.length - 300); flushHook(); return true; }
  async function flushHook() {
    if (flushing || !cfg.hook) return; flushing = true;
    // 1.4.1: 1 tin Apps Script từ chối 3 lần thì bỏ, không chặn mọi tin phía sau
    try { while (HOOK_Q.length) { const it = HOOK_Q[0]; const ok = await postHook(it); if (!ok) { it.__thu = (it.__thu || 0) + 1; if (it.__thu >= 3) { if (HOOK_Q[0] === it) HOOK_Q.shift(); log('Apps Script không nhận tin "' + (it.action || '?') + '" sau 3 lần → bỏ qua tin này', 'warn', false); nk('apps_script', 'loi', { loi: 'bỏ tin ' + (it.action || '?') + ' sau 3 lần', pa: 'C' }); continue; } await sleep(rnd(20000, 40000)); continue; } if (HOOK_Q[0] === it) HOOK_Q.shift(); await sleep(rnd(300, 800)); } } finally { flushing = false; }
  }
  async function postHook(obj) {
    const body = JSON.stringify(obj, (k, v) => (k === '__thu' ? undefined : v));
    try { const r = await fetch(cfg.hook, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, signal: hetGio(60000) }); const j = await r.json().catch(() => null); return !!(j && j.ok); }
    catch (e) { if (e && (e.name === 'TimeoutError' || e.name === 'AbortError')) return false; try { await fetch(cfg.hook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body, signal: hetGio(60000) }); if (Date.now() - (postHook.nkAt || 0) > 600000) { postHook.nkAt = Date.now(); nk('apps_script', 'ok', { loi: (obj.action || '?') + ': gửi kiểu no-cors (không đọc được trả lời; 10 phút ghi 1 lần)', pa: 'B' }); } return true; } catch (x) { return false; } }
  }
  async function hookPing() { if (!cfg.hook) return 'chưa có link'; try { const t = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'ping=1', { signal: hetGio(30000) })).text(); return /TDG-pancake Apps Script/.test(t) ? 'kết nối được ✓' : 'link trả về lạ: ' + t.slice(0, 60); } catch (e) { return 'không kết nối được: ' + e.message; } }

  // ===================== ④ CÀO DỮ LIỆU =====================
  const DB = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('tdg_pancake', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('conv', { keyPath: 'id' }); d.createObjectStore('kv'); }; r.onsuccess = () => { const d = r.result; d.onclose = () => { dbp = null; }; d.onversionchange = () => { try { d.close(); } catch (e) { } dbp = null; }; res(d); }; r.onerror = () => { dbp = null; rej(r.error); }; }));
    const tx = async (store, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const out = fn(t.objectStore(store)); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('IndexedDB bị huỷ')); }); };
    return { get: (s, k) => tx(s, 'readonly', (o) => o.get(k)), put: (s, v, k) => tx(s, 'readwrite', (o) => (k === undefined ? o.put(v) : o.put(v, k))), each: async (s, cb) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(s, 'readonly'); const c = t.objectStore(s).openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { cb(cur.value); cur.continue(); } }; t.oncomplete = res; t.onerror = () => rej(t.error); }); } };
  })();
  const userBusy = () => { const ta = chatBox(); return (ta && document.activeElement === ta && ta.value.trim()) || S.busy || S.sending; };
  async function scrapeLoop() {
    if (S.scrape.on) return; S.scrape.on = true; log('Bắt đầu cào dữ liệu', '', false);
    while (cfg.scrape) {
      const t0 = Date.now();
      try { await scrapeRound(); await syncRound(); await buildPairs(); S.scrape.stage = 'xong lượt, chờ lượt sau'; S.scrape.last = nowStr(); log(`Xong 1 lượt cào (${Math.round((Date.now() - t0) / 1000)}s): ${S.scrape.done} hội thoại, ${S.scrape.msgs} tin`, 'ok', false); nk('cao_du_lieu', 'ok', { loi: S.scrape.done + ' hội thoại', ms: Date.now() - t0 }); }
      catch (e) { S.scrape.err = e.message; log('Cào lỗi: ' + e.message + ' → thử lại sau', 'err'); nk('cao_du_lieu', 'loi', { loi: e.message, pa: 'B', ms: Date.now() - t0 }); }
      renderCfgInfo(); await sleep(rnd(8, 14) * 60000);
    }
    S.scrape.on = false; S.scrape.stage = 'đã tắt'; renderCfgInfo();
  }
  async function scrapeRound() {
    const lim = Date.now() - cfg.scrapeDays * 864e5; const queue = [];
    for (const pid of Object.keys(PAGES)) {
      S.scrape.stage = 'lấy danh sách ' + PAGES[pid].short; renderCfgInfo();
      let cnt = 0; const seen = new Set();
      for (let i = 0; i < 80; i++) {
        const j = await api(`/api/v1/pages/${pid}/conversations?current_count=${cnt}`); const cs = (j && j.conversations) || []; let nw = 0, old = 0;
        for (const c of cs) { if (seen.has(c.id)) continue; seen.add(c.id); nw++; if (new Date(c.updated_at + 'Z').getTime() < lim) { old++; continue; } if (c.id.includes('_g_') || !c.seen) continue; const cu = ((c.customers || [])[0] || {}).id; if (!cu) continue; queue.push({ id: c.id, pid, br: PAGES[pid].short, cu, t: c.updated_at, name: (c.from || {}).name || '' }); }
        cnt += cs.length; if (!nw || old > 5) break; await sleep(rnd(500, 1100));
      }
    }
    S.scrape.total = queue.length; S.scrape.done = 0; S.scrape.msgs = 0;
    for (const q of queue) {
      if (!cfg.scrape) return;
      while (userBusy()) { S.scrape.stage = 'tạm dừng (đang gõ/soạn)'; renderCfgInfo(); await sleep(4000); }
      const old = await DB.get('conv', q.id);
      const needAll = !old || !old.complete;
      if (old && old.t === q.t && !needAll) { S.scrape.done++; S.scrape.msgs += (old.msgs || []).length; continue; }
      S.scrape.stage = `cào ${q.br} ${S.scrape.done + 1}/${queue.length}`; renderCfgInfo();
      try {
        const d = await fetchMsgs(q.pid, q.id, q.cu, needAll ? 60 : 2);
        const byId = new Map(((old && old.msgs) || []).map((m) => [m.id, m]));
        d.msgs.forEach((m) => { if (!byId.has(m.id)) byId.set(m.id, { id: m.id, t: m.t, k: m.k, text: m.text, att: m.att.map((a) => a.type).join(','), synced: 0 }); });
        const msgs = [...byId.values()].sort((a, b) => (a.t < b.t ? -1 : 1)); const noteHash = hash(d.notes.map((n) => n.msg).join('|'));
        await DB.put('conv', { id: q.id, pid: q.pid, br: q.br, cu: q.cu, name: q.name, t: q.t, msgs, notes: d.notes, noteHash, notesSynced: old && old.noteHash === noteHash ? old.notesSynced : 0, complete: needAll ? 1 : (old && old.complete) || 0, completeAt: needAll ? Date.now() : (old && old.completeAt) || 0 });
        S.scrape.msgs += msgs.length;
      } catch (e) { S.scrape.err = q.id + ': ' + e.message; }
      S.scrape.done++; await sleep(rnd(600, 1400));
    }
  }
  async function syncRound() {
    if (!cfg.hook) { S.scrape.stage = 'chờ link Apps Script'; let n = 0; await DB.each('conv', (c) => { n += (c.msgs || []).filter((m) => !m.synced).length; }); S.scrape.unsynced = n; return; }
    S.scrape.stage = 'đẩy lên Sheet'; renderCfgInfo();
    const convs = []; await DB.each('conv', (c) => convs.push(c));
    let batch = { SMH: [], THHX: [] }, notes = [], refs = [];
    const flush = async () => { for (const br of ['SMH', 'THHX']) { if (!batch[br].length) continue; if (!(await postHook({ action: 'chat', tab: 'PANCAKE – CHAT ' + br, rows: batch[br] }))) throw new Error('Apps Script không nhận dữ liệu'); } if (notes.length && !(await postHook({ action: 'notes', rows: notes }))) throw new Error('Apps Script không nhận ghi chú'); for (const c of refs) await DB.put('conv', c); batch = { SMH: [], THHX: [] }; notes = []; refs = []; await sleep(rnd(800, 1600)); };
    let pending = 0;
    for (const c of convs) {
      const un = (c.msgs || []).filter((m) => !m.synced); const noteNew = c.notes && c.notes.length && c.notesSynced !== c.noteHash;
      if (!un.length && !noteNew) continue;
      un.forEach((m) => { batch[c.br].push([m.id, c.id, c.name, String(m.t).replace('T', ' ').slice(0, 19), m.k ? 'Khách' : 'Shop', m.text, m.att]); m.synced = 1; });
      if (noteNew) { c.notes.forEach((n) => notes.push([n.id || '', c.br, c.id, c.name, n.at ? new Date(n.at).toISOString().slice(0, 19).replace('T', ' ') : '', n.msg])); c.notesSynced = c.noteHash; }
      refs.push(c); pending += un.length; if (batch.SMH.length + batch.THHX.length >= 400) await flush();
    }
    await flush(); S.scrape.unsynced = 0; if (pending) log(`Đã đẩy ${pending} tin lên Sheet`, 'ok', false);
  }

  // ===================== HỒ SƠ KHÁCH =====================
  // Phần đọc bằng quy tắc (đơn đã chốt, SĐT, địa chỉ, số li, cổ tay) chạy ngay, không tốn AI.
  // Phần AI: tóm tắt đầy đủ 1 lần cho mỗi khách + khi có từ 15 tin mới; còn lại cập nhật kèm trong lượt soạn 3 câu (không tốn thêm lượt).
  const PROF_KEY = 'tdgp_prof_v1'; const PROF = (() => { try { return JSON.parse(localStorage.getItem(PROF_KEY) || '{}'); } catch (e) { return {}; } })();
  const saveProf = () => { try { const ks = Object.keys(PROF); if (ks.length > 600) ks.sort((a, b) => (PROF[a].at || 0) - (PROF[b].at || 0)).slice(0, ks.length - 600).forEach((k) => delete PROF[k]); localStorage.setItem(PROF_KEY, JSON.stringify(PROF)); } catch (e) { } };
  const dmy = (t) => { if (!t) return ''; const d = new Date(typeof t === 'number' ? t : Date.parse(/Z|[+-]\d\d:?\d\d$/.test(String(t)) ? t : String(t) + 'Z')); return isNaN(d) ? '' : pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + (d.getFullYear() !== new Date().getFullYear() ? '/' + String(d.getFullYear()).slice(2) : ''); };
  const WRIST_RX = /(cổ tay|tay)\s*(mình|em|anh|chị|e|a|c|tôi|của)?\s*(khoảng|tầm|là|được|đo)?\s*\d{2}([.,]\d)?\s*(cm|phân)/i;
  const PHONE_IDX = {}; // SĐT → các hội thoại đã cào có SĐT đó (để báo khách đã mua/hỏi ở Zalo bên kia)
  // 1.2.4: lần đầu mở một khách → tải TOÀN BỘ lịch sử từ Pancake (không chỉ 2 trang gần nhất), lưu vào kho để lần sau dùng
  const fullBusy = {};
  async function loadFullHistory(A) {
    if (!A || !A.page || fullBusy[A.convId] || A.convId.includes('_g_')) return false;
    let old = null; try { old = await DB.get('conv', A.convId); } catch (e) { }
    if (old && old.complete && Date.now() - (old.completeAt || 0) < 30 * 864e5) return false;
    fullBusy[A.convId] = 1; const t0 = Date.now(); S.hsStage = '⏳ đang đọc toàn bộ lịch sử…'; renderHs();
    try {
      const d = await fetchMsgs(A.pid, A.convId, A.custId, 60);
      const byId = new Map(((old && old.msgs) || []).map((m) => [m.id, m]));
      d.msgs.forEach((m) => { if (!byId.has(m.id)) byId.set(m.id, { id: m.id, t: m.t, k: m.k, text: m.text, att: m.att.map((a) => a.type).join(','), synced: 0 }); });
      const msgs = [...byId.values()].sort((a, b) => (a.t < b.t ? -1 : 1)); const added = msgs.length - ((old && old.msgs) || []).length;
      await DB.put('conv', Object.assign({ id: A.convId, pid: A.pid, br: A.page.short, cu: A.custId, name: A.name, t: '', notes: d.notes, noteHash: '', notesSynced: 0 }, old || {}, { msgs, complete: 1, completeAt: Date.now() }));
      log(`Đã đọc toàn bộ lịch sử ${A.name}: ${msgs.length} tin từ ${dmy(msgs[0] && msgs[0].t)}${added > 0 ? ' (thêm ' + added + ' tin cũ bot chưa có)' : ''} · ${Math.round((Date.now() - t0) / 1000)}s`, 'ok', false);
      return added > 0 || !(old && old.complete);
    } catch (e) { log('Đọc toàn bộ lịch sử lỗi: ' + e.message + ' → dùng tin đang có, lần mở sau thử lại', 'warn', false); return false; }
    finally { delete fullBusy[A.convId]; S.hsStage = ''; renderHs(); }
  }
  async function histOf(A) {
    let old = null; try { old = await DB.get('conv', A.convId); } catch (e) { }
    const map = new Map();
    ((old && old.msgs) || []).forEach((m) => map.set(m.id, { id: m.id, t: m.t, k: m.k, text: m.text || '', att: typeof m.att === 'string' ? m.att.split(',').filter(Boolean).map((t) => ({ type: t })) : (m.att || []) }));
    (A.msgs || []).forEach((m) => map.set(m.id, m));
    return [...map.values()].filter((m) => m.k !== 2).sort((a, b) => (a.t < b.t ? -1 : 1));
  }
  const fmtVnd = (n) => { n = Math.round((Number(n) || 0) / 1000) * 1000; if (n < 1e6) return n / 1000 + 'k'; const tr = Math.floor(n / 1e6), r = Math.round((n % 1e6) / 1000); return r ? tr + 'tr' + String(r).padStart(3, '0') : tr + 'tr'; };
  const moneyOf = (t) => { const t2 = String(t || '').match(/(\d+)\s*(?:tr|triệu)\s*(\d{1,3})(?!\d)/i); if (t2) return Number(t2[1]) * 1e6 + Number(t2[2].padEnd(3, '0')) * 1000; const m = String(t || '').match(/(\d+(?:[.,]\d+)*)\s*(k|tr|triệu|đ|vnđ)?/i); if (!m) return 0; let n = Number(m[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')); const u = (m[2] || '').toLowerCase(); if (u === 'k') n *= 1000; else if (u === 'tr' || u === 'triệu') n *= 1e6; else if (n < 5000) n *= 1000; return n > 0 && n < 1e9 ? n : 0; };
  const DAN_RX = /(hộp gấm|hộp vuông|hộp chữ nhật|hộp trụ|hộp tròn|hộp đỏ|hộp xanh|hộp cao cấp|hộp giấy|lọ thủy tinh|lọ thuỷ tinh|dán tem|không tem|khỏi tem|tem nhãn|thương hiệu|logo|không gửi hộp|khỏi gửi|đừng gửi|đừng ghi|không ghi giá|không để giá|bao bì|gói quà|giấy gói|thiệp)/i;
  function danLines(hist) { const out = []; hist.forEach((m, i) => { if (m.text && DAN_RX.test(m.text) && !isOrderBlock(m.text)) out.push({ i, d: dmy(m.t), k: m.k, text: m.text.replace(/\s+/g, ' ').slice(0, 160) }); }); return out; }
  function localProfile(A, hist) {
    const cust = hist.filter((m) => m.k === 1);
    const lp = { first: (hist[0] || {}).t || '', days: new Set(cust.map((m) => String(m.t).slice(0, 10))).size, nMsg: hist.length, phones: [], addrs: [], ten: '', orders: [], codes: [], li: null, wrist: null, neg: null };
    const blocks = [];
    hist.forEach((m) => { if (!m.k && m.text && isOrderBlock(m.text)) blocks.push({ t: m.t, text: m.text }); });
    (A.notes || []).forEach((n) => { if (isOrderBlock(n.msg)) blocks.push({ t: n.at ? new Date(n.at).toISOString().slice(0, 19) : '', text: n.msg }); });
    const seen = new Set();
    blocks.sort((a, b) => (a.t < b.t ? -1 : 1)).forEach((b) => {
      const d = parseOrderBlock(b.text); if (!d) return; const key = norm(d.viec).slice(0, 60) + '|' + (d.ma || ''); if (seen.has(key)) return; seen.add(key);
      const c = findCodes(b.text); const doi = /^(đổi|thu hồi|gửi bù|bù)/im.test(d.viec || '');
      lp.orders.push({ d: dmy(b.t), kenh: c.order ? (c.san === 'tiktok' ? 'TikTok' : 'Shopee') : 'Zalo', ma: d.ma || '', viec: d.viec || '', qua: d.qua || '', thu: d.thu || '', tien: doi ? 0 : moneyOf(d.thu), doi });
      if (d.sdt && !lp.phones.includes(d.sdt)) lp.phones.push(d.sdt); if (d.dc && !lp.addrs.includes(d.dc)) lp.addrs.push(d.dc); if (d.ten && !SHOP_NAME_RX.test(d.ten)) lp.ten = d.ten;
    });
    cust.forEach((m) => {
      if (!m.text) return; phonesIn(m.text).forEach((p) => { if (!lp.phones.includes(p)) lp.phones.push(p); });
      const c = findCodes(m.text); if (c.order && !lp.codes.find((x) => x.ma === c.order)) lp.codes.push({ ma: c.order, d: dmy(m.t) });
      const w = m.text.match(WRIST_RX); if (w) lp.wrist = { v: w[0].replace(/^(cổ tay|tay)\s*(mình|em|anh|chị|e|a|c|tôi|của)?\s*(khoảng|tầm|là|được|đo)?\s*/i, ''), d: dmy(m.t) };
      const l = m.text.match(/\b(4|5|6|7|8|10|12|14|16)\s*li\b/i); if (l) lp.li = { v: l[1] + 'li · "' + m.text.replace(/\s+/g, ' ').slice(0, 50) + '"', d: dmy(m.t) };
      if (NEG_RX.test(m.text)) lp.neg = { v: m.text.slice(0, 90), d: dmy(m.t) };
    });
    lp.phones = lp.phones.filter((p) => !SHOP_PHONES.includes(p));
    lp.dan = danLines(hist).slice(-14);
    return lp;
  }
  function crossOf(A) {
    const ph = (A.lp && A.lp.phones) || []; const out = []; const seen = new Set(); if (!ph.length || !A.page) return out;
    ph.forEach((p) => (PHONE_IDX[p] || []).forEach((x) => { if (x.conv !== A.convId && x.br !== A.page.short && !seen.has(x.conv)) { seen.add(x.conv); out.push(x); } }));
    Object.values(PROF).forEach((pf) => { if (pf.conv !== A.convId && pf.br && pf.br !== A.page.short && !seen.has(pf.conv) && (pf.phones || []).some((p) => ph.includes(p))) { seen.add(pf.conv); out.push({ conv: pf.conv, br: pf.br, name: pf.name, orders: pf.orders || 0, lastT: pf.at }); } });
    return out;
  }
  const PROF_SCHEMA = { type: 'OBJECT', properties: { xung_ho: { type: 'STRING' }, co_tay: { type: 'STRING' }, size: { type: 'STRING' }, mua_cho_ai: { type: 'STRING' }, menh: { type: 'STRING' }, tam_gia: { type: 'STRING' }, quan_tam: { type: 'STRING' }, bao_hanh: { type: 'STRING' }, viec_dang_do: { type: 'STRING' }, luu_y: { type: 'STRING' }, dan_rieng: { type: 'STRING' }, dong_thoi_gian: { type: 'STRING' } }, required: ['dong_thoi_gian'] };
  async function geminiJSON(schema, sys, user, images) {
    const models = [cfg.model || 'gemini-flash-lite-latest', 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter((m, i, a) => a.indexOf(m) === i && !DEAD_MODELS.has(m)); let err;
    for (const model of models) for (let k = 0; k < 2; k++) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', signal: hetGio(60000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }].concat(images || []) }], generationConfig: { temperature: 0.3, maxOutputTokens: 1800, responseMimeType: 'application/json', responseSchema: schema } }) });
        if (r.status === 429 || r.status === 503) { await sleep(1500 * (k + 1)); throw new Error('Gemini bận ' + r.status); }
        const j = await r.json(); if (r.status === 404) { DEAD_MODELS.add(model); throw new Error('model không còn'); } if (!r.ok) throw new Error((j.error && j.error.message) || 'HTTP ' + r.status);
        const t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((x) => x.text || '').join(''); return JSON.parse(t);
      } catch (e) { err = e; if (/không còn/.test(e.message)) break; }
    }
    throw err || new Error('Gemini lỗi');
  }
  function newSince(A, pf) { const h = A.hist || A.msgs || []; if (!pf || !pf.fullLast) return h.length; const i = h.findIndex((m) => m.id === pf.fullLast); return i < 0 ? Math.max(0, h.length - (pf.fullN || 0)) : h.length - 1 - i; }
  const needFull = (A) => { const pf = PROF[A.convId]; return !pf || !pf.full || !pf.v124 || newSince(A, pf) >= 15; };
  async function buildProfile(A, why) {
    if (!A || !A.page || !(cfg.geminiKey || cfg.claudeKey) || S.hsBusy || A.convId.includes('_g_') || notCust[A.convId]) return;
    S.hsBusy = A.convId; renderHs(); const t0 = Date.now();
    try {
      const hist = A.hist || await histOf(A); const lp = A.lp || localProfile(A, hist);
      const fmtL = (m) => `${dmy(m.t)} ${m.k ? 'KHÁCH' : 'SHOP'}: ${String(m.text || '').slice(0, 300)}${(m.att || []).length ? ' [' + m.att.map((a) => a.type).join(',') + ']' : ''}`;
      const cut = Math.max(0, hist.length - 260);
      const oldDan = []; danLines(hist.slice(0, cut)).forEach((x) => { [x.i - 1, x.i, x.i + 1].forEach((j) => { if (j >= 0 && j < cut && !oldDan.includes(j)) oldDan.push(j); }); });
      const lines = (oldDan.length ? `(TIN CŨ HƠN CÓ LỜI DẶN – ${oldDan.length} tin)\n` + oldDan.sort((a, b) => a - b).slice(-90).map((j) => fmtL(hist[j])).join('\n') + `\n(… ${cut} tin cũ đã lược, dưới đây là 260 tin gần nhất)\n` : '') + hist.slice(-260).map(fmtL).join('\n');
      const photos = (A.msgs || []).filter((m) => m.k).flatMap((m) => m.att.filter((a) => a.type === 'photo' && a.url).map((a) => a.url)).slice(-3);
      const imgs = []; for (const u of photos) { const ip = await imagePart(u); if (ip) imgs.push(ip); }
      const sys = `Bạn tóm tắt HỒ SƠ KHÁCH cho nhân viên bán trầm hương (${A.page.brand}) trên Zalo. Đọc toàn bộ hội thoại (cũ → mới, có ngày dd/mm), chỉ ghi điều CÓ THẬT trong hội thoại, KHÔNG đoán. Thông tin mới thay thông tin cũ. Mỗi trường 1 dòng ngắn, cuối dòng ghi (dd/mm) lần gần nhất nhắc tới; không có thì để trống. Tên/SĐT/địa chỉ của Shop (PHAN BA CA, 0962222448, 0935907634, 3/29E đường 182, 76 đường 2 Vạn Phúc) KHÔNG phải của khách.`;
      const user = `Tên Zalo: ${A.name}\nĐơn hệ thống đọc được: ${lp.orders.map((o) => o.d + ' ' + o.viec.split('\n')[0]).join(' | ') || '(chưa thấy)'}\nGhi chú ô Thông tin: ${(A.notes || []).map((n) => n.msg.split('\n').slice(0, 2).join(' ')).join(' | ') || '(không)'}\n\nHỘI THOẠI:\n${lines}\n\n${imgs.length ? 'Ảnh khách gửi gần đây đính kèm bên dưới (đọc số đo cổ tay nếu là ảnh đo tay bằng tờ tiền/thước).\n' : ''}Trả về: xung_ho (anh/chị/bạn), co_tay, size (size đang đeo + cảm giác rộng/chật), mua_cho_ai, menh (mệnh/tuổi/năm sinh), tam_gia, quan_tam (sản phẩm đang hỏi gần nhất), bao_hanh (mỗi lần 1 dòng "dd/mm – lý do – đã xử lý tới đâu"), viec_dang_do (Shop đã hứa mà chưa làm / khách đang chờ gì), luu_y (khách không vui, khó tính, khách sỉ…), dan_rieng (lời dặn RIÊNG còn hiệu lực về đóng gói / giao hàng mà Shop đã đồng ý: loại hộp (hộp gấm vuông, hộp đỏ…), có/không dán tem, có/không hộp thương hiệu Shop, lọ thuỷ tinh, ghi giá, gói quà, giờ nhận…; gộp thành 1 dòng ngắn như ghi cho bên đóng gói, kèm (dd/mm) lần gần nhất; lời dặn sau thay lời dặn trước; đọc kỹ cả phần TIN CŨ HƠN CÓ LỜI DẶN), dong_thoi_gian (5–10 dòng "dd/mm – sự kiện" từ cũ đến mới).`;
      const out = await aiJSON(PROF_SCHEMA, sys, user, imgs); // 1.4.5: Gemini lỗi → Claude
      const pf = PROF[A.convId] || {};
      Object.assign(pf, { conv: A.convId, br: A.page.short, name: A.name, phones: lp.phones, orders: lp.orders.filter((o) => !o.doi).length, at: Date.now(), full: out, fullAt: Date.now(), fullLast: (hist[hist.length - 1] || {}).id || '', fullN: hist.length, from: (hist[0] || {}).t || '', v124: 1, inc: {}, ev: [] });
      PROF[A.convId] = pf; saveProf(); pushProfile(pf, true);
      log(`Đã tóm tắt hồ sơ ${A.name} (${Math.round((Date.now() - t0) / 1000)}s · ${why})`, 'ok', false);
    } catch (e) { log('Tóm tắt hồ sơ lỗi: ' + e.message + ' → lần sau thử lại', 'warn', false); }
    finally { S.hsBusy = ''; renderHs(); renderCtx(); }
  }
  async function maybeProfile(A, tries) {
    if (!A || S.active !== A || !A.page || notCust[A.convId] || A.convId.includes('_g_')) return;
    if (!needFull(A)) return;
    if (S.busy || S.hsBusy) { if ((tries || 0) < 10) setTimeout(() => maybeProfile(A, (tries || 0) + 1), 3000); return; }
    const pf = PROF[A.convId]; buildProfile(A, pf && pf.full ? `có ${newSince(A, pf)} tin mới` : 'lần đầu');
  }
  // ===================== ⏰ KHÁCH ĐÃ HẸN (1.2.8) =====================
  // dự phòng khi AI bỏ trống: nhận câu hẹn phổ biến trong tin khách
  function guessHen(text) {
    const t = norm(text); if (!t || t.length > 220) return null;
    const m = t.match(/(chiều mai|tối mai|trưa mai|sáng mai|chiều nay|tối nay|trưa nay|chiều|tối|trưa|mai|lát nữa|lát|tí nữa|chút nữa|tuần sau|cuối tuần|tối về|về nhà)[^.!?]{0,30}?(gửi|chuyển khoản|chuyển tiền|\bck\b|đo|báo|nhắn|chụp|xem lại|hỏi)/);
    if (!m || /không|thôi|khỏi|đã gửi|gửi rồi|rồi nha|rồi nhé/.test(t.slice(Math.max(0, m.index - 6), m.index + m[0].length + 12))) return null;
    const viec = /đo|cổ tay|size|ni tay/.test(t) ? 'gửi ảnh đo cổ tay' : /chuyển khoản|chuyển tiền|\bck\b/.test(t) ? 'chuyển khoản' : /địa chỉ|sđt|số điện thoại|thông tin/.test(t) ? 'gửi thông tin nhận hàng' : /hỏi|xem lại/.test(t) ? 'hỏi lại rồi báo Shop' : 'báo lại Shop';
    const nhac = viec === 'gửi ảnh đo cổ tay' ? 'Dạ bạn đo được cổ tay chưa ạ, bạn gửi Shop ảnh để Shop tư vấn size vừa tay cho mình nha'
      : viec === 'chuyển khoản' ? 'Dạ bạn chuyển khoản được chưa ạ, chuyển xong bạn gửi Shop ảnh để Shop lên đơn cho mình nha'
      : viec === 'gửi thông tin nhận hàng' ? 'Dạ bạn gửi Shop tên, số điện thoại và địa chỉ nhận hàng để Shop lên đơn cho mình nha'
      : 'Dạ Shop chờ tin bạn nha, bạn tiện thì nhắn Shop để Shop hỗ trợ mình ạ';
    return { viec, luc: m[1], nhac };
  }
  function dueOf(luc, base) {
    const b = new Date(base || Date.now()); const at = (dd, h, mi) => { const d = new Date(b); d.setDate(d.getDate() + dd); d.setHours(h, mi || 0, 0, 0); return d.getTime(); };
    const l = norm(luc); let t;
    if (/(chiều|chieu) mai/.test(l)) t = at(1, 17); else if (/(tối|toi) mai/.test(l)) t = at(1, 20); else if (/(trưa|trua) mai/.test(l)) t = at(1, 12, 30);
    else if (/mai|hôm sau|hom sau|sáng mai/.test(l)) t = at(1, 10);
    else if (/cuối tuần|cuoi tuan/.test(l)) { const d = (6 - b.getDay() + 7) % 7 || 7; t = at(d, 10); }
    else if (/tuần sau|tuan sau/.test(l)) { const d = ((8 - b.getDay()) % 7) || 7; t = at(d, 10); }
    else if (/tối|toi/.test(l)) t = at(0, 20); else if (/chiều|chieu/.test(l)) t = at(0, 17); else if (/trưa|trua/.test(l)) t = at(0, 12, 30); else if (/sáng|sang/.test(l)) t = at(0, 10);
    else t = b.getTime() + 2 * 3600e3; // "lát nữa", không nói giờ → sau 2 tiếng
    if (t < b.getTime()) t = b.getTime() + 2 * 3600e3;
    return t;
  }
  function setHen(A, h) {
    if (!A || !A.page || !h || !h.viec || A.convId.includes('_g_') || notCust[A.convId]) return;
    const lastK = (A.msgs || []).filter((m) => m.k).pop(); if (!lastK) return;
    const pf = PROF[A.convId] || (PROF[A.convId] = { conv: A.convId, br: A.page.short, name: A.name, inc: {}, ev: [] });
    if (pf.hen && pf.hen.msgT === lastK.t) return;
    pf.hen = { viec: h.viec, luc: h.luc, nhac: h.nhac, msgT: lastK.t, due: dueOf(h.luc, Date.parse(lastK.t + 'Z') || Date.now()), at: Date.now(), done: false };
    pf.name = pf.name || A.name; pf.at = Date.now(); saveProf(); pushProfile(pf, true);
    log(`⏰ Ghi nhận khách hẹn: ${A.name} – ${h.viec}${h.luc ? ' (' + h.luc + ')' : ''} → nhắc sau ${new Date(pf.hen.due + 3600e3).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`, 'ok', false);
  }
  // khách đã nhắn lại sau lời hẹn → xong
  function checkHenDone(A) { const pf = A && PROF[A.convId]; if (!pf || !pf.hen || pf.hen.done) return; if ((A.msgs || []).some((m) => m.k && m.t > pf.hen.msgT)) { pf.hen.done = true; pf.at = Date.now(); saveProf(); pushProfile(pf, true); renderHead(); } }
  const henDue = () => Object.values(PROF).filter((p) => p.hen && !p.hen.done && p.conv && !p.conv.includes('_g_') && !notCust[p.conv] && Date.now() > p.hen.due + 3600e3 && Date.now() < p.hen.due + 3 * 86400e3 && !(p.hen.snooze && Date.now() < p.hen.snooze)).sort((a, b) => a.hen.due - b.hen.due);
  let henChecking = false;
  async function verifyHen() { // trước khi báo, kiểm tra lại trên Pancake xem khách đã nhắn chưa (nhẹ: 1 trang tin, tối đa 6 khách)
    if (henChecking) return; henChecking = true;
    try {
      for (const p of henDue().slice(0, 6)) {
        let rec = null; try { rec = await DB.get('conv', p.conv); } catch (e) { }
        const pid = (rec && rec.pid) || Object.keys(PAGES).find((k) => p.conv.includes(k.replace('pzl_', ''))); const cu = (rec && rec.cu) || custOfConv(p.conv); if (!pid || !cu) continue;
        try { const d = await fetchMsgs(pid, p.conv, cu, 1); if (d.msgs.some((m) => m.k && m.t > p.hen.msgT)) { p.hen.done = true; p.at = Date.now(); pushProfile(p, true); } p.hen.pid = pid; p.hen.cu = cu; } catch (e) { }
        await sleep(rnd(400, 900));
      }
      saveProf(); renderHead();
    } finally { henChecking = false; }
  }
  async function openHen() {
    const p = henDue()[0]; if (!p) return;
    S.henFill = { conv: p.conv, text: p.hen.nhac || `Dạ bạn ${p.hen.viec} giúp Shop nha`, until: Date.now() + 60000 };
    p.hen.snooze = Date.now() + 3 * 3600e3; saveProf(); renderHead();
    log(`⏰ Mở khách hẹn chưa gửi: ${p.name || p.conv} – ${p.hen.viec}`, '', false);
    const ok = await openConv(p.conv, p.name); if (!ok) { S.henFill = null; return; }
  }
  function applyHenFill(A) {
    const f = S.henFill; if (!f || !A || f.conv !== A.convId || Date.now() > f.until) return false;
    const ta = chatBox(); if (!ta) return false; const cur = (ta.value || '').trim(); if (cur && !isBotText(cur)) return false;
    const pron = ((S.sg[A.convId] || {}).pron) || profileView(A).xung_ho || 'bạn'; const t = finishText(f.text, norm(pron));
    setChat(ta, t); S.imgFill = S.imgFill || {}; S.imgFill[A.convId] = { kind: 'nhac-hen', text: t, at: Date.now() }; S.henFill = null; log('Đã điền câu nhắc khách hẹn vào ô chat – xem lại rồi gửi', 'ok', false); return true;
  }
  function mergeHs(A, hs) {
    if (!A || !A.page || !hs || !Object.keys(hs).length || A.convId.includes('_g_') || notCust[A.convId]) return;
    const pf = PROF[A.convId] || (PROF[A.convId] = { conv: A.convId, br: A.page.short, name: A.name, inc: {}, ev: [] }); pf.inc = pf.inc || {}; pf.ev = pf.ev || [];
    const f = pf.full || {}; const same = (a, b) => { a = norm(a); b = norm(b); return !!(a && b) && (a === b || b.includes(a) || similarity(a, b) > 0.75); };
    const tl = String(f.dong_thoi_gian || '').split('\n').concat(pf.ev.map((e) => e.t));
    hs = Object.fromEntries(Object.entries(hs).filter(([k, v]) => k === 'su_kien' ? !tl.some((x) => same(v, x)) : !(same(v, f[k]) || same(v, (pf.inc[k] || {}).v))));
    if (!Object.keys(hs).length) return;
    const d = ddmm(); Object.entries(hs).forEach(([k, v]) => { if (k === 'su_kien') { if (!pf.ev.some((e) => norm(e.t) === norm(v))) pf.ev.push({ d, t: v }); pf.ev = pf.ev.slice(-15); } else pf.inc[k] = { v, d }; });
    pf.at = Date.now(); if (A.lp) { pf.phones = A.lp.phones; pf.orders = A.lp.orders.filter((o) => !o.doi).length; } saveProf(); pushProfile(pf); renderHs();
  }
  function profileView(A) {
    const pf = PROF[A.convId] || {}; const f = pf.full || {}; const inc = pf.inc || {}; const lp = A.lp || { orders: [], phones: [], addrs: [], codes: [], dan: [], nMsg: 0 };
    const pick = (k) => (inc[k] ? inc[k].v + ' (' + inc[k].d + ')' : (f[k] || ''));
    const tl = String(f.dong_thoi_gian || '').split('\n').map((x) => x.trim().replace(/^[-•*]\s*/, '')).filter(Boolean).concat((pf.ev || []).map((e) => e.d + ' – ' + e.t));
    return { pf, lp, xung_ho: f.xung_ho || '', co_tay: pick('co_tay') || (lp.wrist ? lp.wrist.v + ' (' + lp.wrist.d + ')' : ''), size: pick('size') || (lp.li ? lp.li.v + ' (' + lp.li.d + ')' : ''), mua_cho_ai: pick('mua_cho_ai'), menh: pick('menh'), tam_gia: pick('tam_gia'), quan_tam: pick('quan_tam'), bao_hanh: f.bao_hanh || '', viec_dang_do: pick('viec_dang_do'), dan_rieng: pick('dan_rieng'), luu_y: pick('luu_y') || (lp.neg ? 'Khách từng không vui: "' + lp.neg.v + '" (' + lp.neg.d + ')' : ''), tl };
  }
  function danOf(A) { if (!A || !A.page) return ''; const v = profileView(A); return String(v.dan_rieng || '').replace(/\s+/g, ' ').trim(); }
  function profileText(A) {
    if (!A || !A.page) return ''; const v = profileView(A); const L = []; const buy = v.lp.orders.filter((o) => !o.doi);
    if (buy.length) L.push(`Đã mua ${buy.length} đơn: ` + buy.slice(-3).map((o) => o.d + ' ' + o.viec.split('\n')[0]).join('; '));
    if (v.lp.phones.length || v.lp.addrs.length) L.push(`THÔNG TIN NHẬN HÀNG ĐÃ CÓ (đơn trước): ${[v.lp.ten, v.lp.phones[v.lp.phones.length - 1], v.lp.addrs[v.lp.addrs.length - 1]].filter(Boolean).join(' · ')} → KHÔNG xin lại tên/SĐT/địa chỉ; hỏi xác nhận "Shop gửi về địa chỉ cũ … như lần trước đúng không ạ"; khách đồng ý hoặc không nói địa chỉ mới thì điền don_ten/don_sdt/don_dia_chi theo thông tin này`);
    [['dan_rieng', 'KHÁCH DẶN RIÊNG (đóng gói/giao)'], ['co_tay', 'Cổ tay'], ['size', 'Size đang đeo'], ['mua_cho_ai', 'Mua cho'], ['menh', 'Mệnh/tuổi'], ['tam_gia', 'Tầm giá'], ['quan_tam', 'Đang quan tâm'], ['viec_dang_do', 'Việc đang dở'], ['luu_y', 'Lưu ý']].forEach(([k, lab]) => { if (v[k]) L.push(lab + ': ' + v[k]); });
    if (A.cross && A.cross.length) L.push('Khách này cũng nhắn Zalo ' + A.cross.map((x) => x.br + (x.orders ? ` (đã mua ${x.orders} đơn)` : ' (đã hỏi)')).join(', '));
    return L.join('\n');
  }
  const profPushAt = {};
  function pushProfile(pf, now) {
    if (!cfg.hook || !pf || !pf.conv) return; if (!now && Date.now() - (profPushAt[pf.conv] || 0) < 90000) return; profPushAt[pf.conv] = Date.now();
    hookSend({ action: 'profile', rows: [[pf.conv, pf.br || '', pf.name || '', (pf.phones || []).length ? "'" + pf.phones.join(' ') : '', new Date(pf.at || Date.now()).toISOString(), JSON.stringify({ full: pf.full || null, inc: pf.inc || {}, ev: pf.ev || [], fullAt: pf.fullAt || 0, fullLast: pf.fullLast || '', fullN: pf.fullN || 0, orders: pf.orders || 0, v124: pf.v124 || 0, from: pf.from || '', hen: pf.hen || null, lark: pf.lark || null }).slice(0, 40000)]] });
  }
  async function loadProfiles() {
    if (!cfg.hook) return;
    try {
      const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'profiles=1&t=' + Date.now(), { signal: hetGio(60000) })).json(); if (!j || !j.ok || !Array.isArray(j.rows)) return;
      let n = 0; j.rows.forEach((r) => { const at = Date.parse(r[4]) || 0; if (!r[0] || (PROF[r[0]] && (PROF[r[0]].at || 0) >= at)) return; let x = {}; try { x = JSON.parse(r[5] || '{}'); } catch (e) { } PROF[r[0]] = Object.assign({ conv: r[0], br: r[1], name: r[2], phones: String(r[3] || '').replace(/^'/, '').split(' ').filter(Boolean).map((p) => (/^[35789]\d{8}$/.test(p) ? '0' + p : p)), at }, x); n++; });
      if (n) { saveProf(); renderHs(); renderCtx(); renderHead(); }
    } catch (e) { }
  }

  // ===================== ĐỊA CHỈ CŨ → MỚI (sáp nhập 01/07/2025 + các thay đổi sau đó) =====================
  // Bảng đối chiếu xã/phường cũ → mới: GitHub tdg-script (dữ liệu vietnamadminunits). Tên xã/tỉnh HIỆN HÀNH: bộ dữ liệu ThangLeQuoc (được cập nhật đều, vd Bắc Ninh/Quảng Ninh/Đồng Nai lên thành phố) – bot tự tải lại mỗi 7 ngày.
  const DVHC_URL = RAW_DIR + 'data/dvhc-cu-moi.json';
  const DVHC_NOW = 'https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/master/json/';
  const AD = { map: null, now: null, ver: '', at: 0, loading: null };
  async function loadDvhc(force) {
    if (AD.loading) return AD.loading;
    AD.loading = (async () => {
      const t0 = Date.now();
      try {
        let c = null; try { c = await DB.get('kv', 'dvhc_v1'); } catch (e) { }
        if (force || !c || !c.map || Date.now() - (c.at || 0) > 7 * 864e5) {
          const get = (u) => fetch(u, { signal: hetGio(60000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
          const [m, now, meta] = await Promise.all([get(DVHC_URL + '?v=' + VERSION), get(DVHC_NOW + 'vn_only_simplified_json_generated_data_vn_units_minified.json'), get(DVHC_NOW + 'vn_provinces_metadata.json')]);
          const nowC = Array.isArray(now) ? { p: Object.fromEntries(now.map((p) => [p.Code, p.FullName])), w: Object.fromEntries(now.flatMap((p) => (p.Wards || []).map((w) => [w.Code, [w.FullName, p.Code]]))) } : null;
          if (m || nowC) {
            c = { at: Date.now(), map: m || (c && c.map) || null, now: nowC || (c && c.now) || null, ver: meta ? `${meta.DatasetVersion} · ${meta.LatestDecree}` : (c && c.ver) || '' };
            try { await DB.put('kv', c, 'dvhc_v1'); } catch (e) { }
            log(`Đã tải dữ liệu địa giới (${Math.round((Date.now() - t0) / 1000)}s)${c.ver ? ' – bản hiện hành ' + c.ver : ''}${nowC ? '' : ' – chưa lấy được tên hiện hành, dùng tên 2025'}`, 'ok', false);
          } else log('Không tải được dữ liệu địa giới → dùng bản đã lưu (nếu có), lần sau thử lại', 'warn', false);
        }
        if (c) Object.assign(AD, { map: c.map, now: c.now, ver: c.ver, at: c.at });
      } catch (e) { log('Dữ liệu địa giới lỗi: ' + e.message, 'warn', false); }
      finally { AD.loading = null; renderCfgInfo(); }
    })();
    return AD.loading;
  }
  // bỏ dấu, giữ vị trí từng ký tự để cắt đúng chỗ trên câu gốc
  function nzMap(raw) {
    const s = String(raw || '').normalize('NFC'); let c = ''; const idx = [];
    for (let i = 0; i < s.length; i++) { let ch = s[i].toLowerCase(); if (ch === 'đ') ch = 'd'; ch = ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); if (/^[a-z0-9]$/.test(ch)) { c += ch; idx.push(i); } }
    return { s, c, idx };
  }
  const PROV_EXTRA = { 'Thành phố Hồ Chí Minh': ['tphcm', 'tphochiminh', 'saigon'] };
  const wardShow = (n) => String(n || '').replace(/^(Phường|Xã|Thị trấn|Đặc khu)\s/, (m) => m.toLowerCase());
  const provShow = (n) => (/Hồ Chí Minh/.test(n) ? 'TP.HCM' : String(n || '').replace(/^Thành phố\s/, 'TP ').replace(/^Tỉnh\s/, 'tỉnh '));
  function newWardInfo(code) {
    const m = AD.map, w = AD.now && AD.now.w[code], o = m.n[code] || ['', ''];
    const pc = (w && w[1]) || o[1]; return { code, ward: (w && w[0]) || o[0], prov: (AD.now && AD.now.p[pc]) || m.np[pc] || '', stale: !!AD.now && !w };
  }
  function convertAddr(raw) {
    const m = AD.map; if (!m || !raw || String(raw).length < 6) return null;
    const { s, c, idx } = nzMap(raw); if (!c) return null;
    const LT = /[\p{L}\p{N}]/u;
    const ok = (p, n) => { const a = idx[p], b = idx[p + n - 1]; return !(a > 0 && LT.test(s[a - 1])) && !(b < s.length - 1 && LT.test(s[b + 1])); };
    const hit = (kws, before) => { let best = null; for (const k of kws) { if (!k || k.length < 2) continue; let p = c.indexOf(k); while (p >= 0) { if ((before == null || p + k.length <= before) && ok(p, k.length) && (!best || k.length > best.len || (k.length === best.len && p > best.pos))) best = { pos: p, len: k.length }; p = c.indexOf(k, p + 1); } } return best; };
    const provHits = m.p.map((p, i) => ({ i, h: hit(p[1].concat(PROV_EXTRA[p[0]] || [])) })).filter((x) => x.h);
    const streetLike = (h) => { if (/^(phuong|xa|thitran)/.test(c.slice(h.pos, h.pos + 7))) return false; const a = idx[h.pos]; const pre = s.slice(Math.max(0, a - 24), a); return /(\d[\w\/\-]*|đường|duong|đ\.|phố|ngõ|ngo|hẻm|hem|kiệt|kiet)\s*$/iu.test(pre) && !/(phường|phuong|xã|xa|thị\s*trấn|p|x|f)\.?\s*$/iu.test(pre); };
    const inProv = (h) => provHits.some((x) => h.pos < x.h.pos + x.h.len && x.h.pos < h.pos + h.len); // trùng chữ tên tỉnh (vd "Lắk" trong "Đắk Lắk")
    const provSet = provHits.length ? provHits.map((x) => x.i) : m.p.map((p, i) => i);
    const cands = []; provSet.forEach((pi) => (m.d[pi] || []).forEach((d, di) => { const h = hit(d[1]); if (h && !inProv(h) && (provHits.length || h.len >= 5)) cands.push({ pi, di, h }); }));
    // không ghi quận/huyện: chỉ đổi khi có tỉnh + tên xã cũ ghi rõ "phường/xã…" và tên đó KHÔNG phải tên xã/phường hiện hành (tránh đổi nhầm địa chỉ đã là địa chỉ mới)
    if (!cands.length && provHits.length) {
      const curNames = new Set(); Object.values(m.n).forEach((x) => curNames.add(nzMap(x[0]).c)); if (AD.now) Object.values(AD.now.w).forEach((x) => curNames.add(nzMap(x[0]).c));
      const found = [];
      provHits.forEach((x) => (m.d[x.i] || []).forEach((D, di) => D[2].forEach((w) => { const h = hit(w[1].filter((k) => /^(phuong|xa|thitran)/.test(k))); if (h && !inProv(h) && !curNames.has(nzMap(w[0]).c)) found.push({ cd: { pi: x.i, di, h: { pos: c.length, len: 0 } }, w, h, D }); })));
      const tg = new Set(found.map((f) => f.w[2].join('|')));
      if (found.length && tg.size === 1) { const f = found.sort((a, b) => b.h.len - a.h.len)[0]; return finishAddr(s, idx, f, m); }
      return { status: 'none' };
    }
    if (!cands.length) return { status: 'none' };
    let best = null, tie = false;
    for (const cd of cands) {
      const D = m.d[cd.pi][cd.di];
      for (const w of D[2]) { const h = hit(w[1], cd.h.pos); if (!h || inProv(h) || streetLike(h)) continue; const sc = h.len * 10 + cd.h.len * 3 + (provHits.some((x) => x.i === cd.pi) ? 60 : 0); if (!best || sc > best.sc) { tie = !!best && best.cd.pi !== cd.pi && best.sc === sc; best = { cd, w, h, sc, D }; } else if (best && sc === best.sc && best.cd.pi !== cd.pi) tie = true; }
    }
    if (!best) return { status: 'thieu', district: m.d[cands[0].pi][cands[0].di][0] };
    if (tie) return { status: 'none' };
    return finishAddr(s, idx, best, m);
  }
  function finishAddr(s, idx, best, m, extra) {
    const oldTxt = `${best.w[0]}, ${best.D[0]}, ${m.p[best.cd.pi][0]}`;
    const opts = best.w[2].map(newWardInfo);
    // bỏ các phần hành chính cũ (xã, huyện, tỉnh) khỏi câu gốc, giữ nguyên số nhà / đường / thôn / ghi chú, rồi thêm xã + tỉnh mới ở cuối
    const spans = [best.h].concat(best.cd.h && best.cd.h.len ? [best.cd.h] : [], extra || []);
    const { c } = nzMap(s);
    const kill = (k, seg) => { if (!k || k.length < 3) return; let p = c.indexOf(k); while (p >= 0) { const a = idx[p], b = idx[p + k.length - 1]; const LT = /[\p{L}\p{N}]/u; const segOk = !seg || /(^|[,.;(]\s*|(phường|phuong|xã|xa|thị\s*trấn|tỉnh|tinh|thành\s*phố|tp|p|x)\.?\s*)$/iu.test(s.slice(Math.max(0, a - 14), a)); if (segOk && !(a > 0 && LT.test(s[a - 1])) && !(b < s.length - 1 && LT.test(s[b + 1])) && !spans.some((x) => p < x.pos + x.len && x.pos < p + k.length)) spans.push({ pos: p, len: k.length }); p = c.indexOf(k, p + 1); } };
    m.p[best.cd.pi][1].concat(PROV_EXTRA[m.p[best.cd.pi][0]] || [], ['vietnam']).forEach((k) => kill(k)); if (best.D) best.D[1].filter((k) => k.length >= 4).forEach((k) => kill(k, true)); best.w[1].filter((k) => k.length >= 4).forEach((k) => kill(k, true));
    if (opts.length === 1) { kill(nzMap(opts[0].ward.replace(/^(Phường|Xã|Thị trấn|Đặc khu)\s/, '')).c, true); kill(nzMap(String(opts[0].prov).replace(/^(Thành phố|Tỉnh)\s/, '')).c, true); }
    const cut = spans.map((x) => { let a = idx[x.pos], b = idx[x.pos + x.len - 1] + 1; const pre = s.slice(0, a).match(/(?:^|[\s,.;\-–(])((?:thành\s*phố|thanh\s*pho|thị\s*xã|thi\s*xa|thị\s*trấn|thi\s*tran|phường|phuong|quận|quan|huyện|huyen|tỉnh|tinh|xã|xa|tp|tx|tt|p|q|h|x|f)\.?\s*)$/iu); if (pre) a -= pre[1].length; if (s[b] === '.') b++; return [a, b]; }).sort((x, y) => x[0] - y[0]);
    let rest = ''; let last = 0; for (const [a, b] of cut) { if (a < last) { last = Math.max(last, b); continue; } rest += s.slice(last, a) + ','; last = b; } rest += s.slice(last);
    rest = rest.replace(/\(\s*(cũ|mới|cu|moi)?\s*[,.;\s]*\)/giu, ',').replace(/(^|,)\s*(cũ|mới|địa chỉ cũ|địa chỉ mới)\s*(?=,|$)/giu, '$1').replace(/(^|,)\s*[\p{L}]\s*(?=,|$)/gu, '$1').replace(/\s+[-–]+\s+/g, ', ').replace(/[\s]*[-–]+[\s]*(?=,|$)/g, '').replace(/,\s*[-–]+\s*/g, ', ').replace(/\s*[,.;]\s*(?=[,.;])/g, '').replace(/(\s*,\s*)+/g, ', ').replace(/^[\s,.;\-–]+|[\s,.;\-–]+$/g, '').replace(/\s{2,}/g, ' ');
    if (opts.length > 1) return { status: 'chia', old: s, oldWard: best.w[0], oldTxt, opts, street: rest };
    const o = opts[0]; if (!o.ward) return { status: 'none' };
    const neu = [rest, wardShow(o.ward), provShow(o.prov)].filter(Boolean).join(', ');
    return { status: 'ok', old: s, oldTxt, neu, ward: o.ward, prov: o.prov, stale: !!o.stale };
  }
  function addrMsg(ac, pron) {
    if (!ac) return '';
    const t = ac.status === 'ok' ? `Dạ Shop ghi địa chỉ mới (sau sáp nhập) là ${ac.neu} đúng không ạ`
      : ac.status === 'chia' ? `Dạ ${wardShow(ac.oldWard)} cũ nay đã tách thành ${ac.opts.map((o) => wardShow(o.ward)).join(' và ')}, bạn ở ${ac.opts.length > 2 ? 'xã/phường nào' : 'bên nào'} để Shop ghi đúng địa chỉ mới giúp Shop nha` : '';
    return t ? finishText(t, norm(pron || 'bạn')) : '';
  }

  // ===================== GỬI ẢNH (hướng dẫn đo tay · mã QR chuyển khoản) =====================
  const IMG = { dotay: { url: RAW_DIR + 'anh/do-tay-smh.jpg', name: 'huong-dan-do-co-tay.jpg', label: 'ảnh hướng dẫn đo tay', only: 'SMH' }, qr: { url: RAW_DIR + 'anh/qr-chuyen-khoan.jpg', name: 'ma-qr-chuyen-khoan.jpg', label: 'mã QR chuyển khoản' } };
  const imgCache = {};
  // 1.2.6: mỗi Zalo một bộ ảnh + câu kèm riêng, sửa bằng nút ✏️, lưu trên máy đang sửa
  const CUS = {}; // CUS['SMH_dotay'] = { blob, text, at }
  const cusKey = (sh, kind) => sh + '_' + kind;
  async function loadCustom() { for (const sh of ['SMH', 'THHX']) for (const k of ['dotay', 'qr']) { try { const v = await DB.get('kv', 'img_' + cusKey(sh, k)); if (v) CUS[cusKey(sh, k)] = v; } catch (e) { } } render(); }
  async function saveCustom(sh, kind, v) { const key = cusKey(sh, kind); if (v) CUS[key] = v; else delete CUS[key]; try { await DB.put('kv', v || null, 'img_' + key); } catch (e) { log('Lưu ảnh/câu tự chọn lỗi: ' + e.message, 'err', false); } }
  const hasImg = (sh, kind) => !!((CUS[cusKey(sh, kind)] || {}).blob) || !(IMG[kind].only && IMG[kind].only !== sh);
  async function imgFor(sh, kind) { const c = CUS[cusKey(sh, kind)]; if (c && c.blob) return new File([c.blob], IMG[kind].name, { type: c.blob.type || 'image/jpeg' }); return imgFile(kind); }
  async function imgFile(kind) { const im = IMG[kind]; if (!imgCache[kind]) { const r = await fetch(im.url + '?v=' + VERSION, { signal: hetGio(30000) }); const b = await r.blob(); if (!r.ok || !b.size) throw new Error('không tải được ' + im.label); imgCache[kind] = b; } return new File([imgCache[kind]], im.name, { type: 'image/jpeg' }); }
  async function copyImg(kind, sh) { const f = sh ? await imgFor(sh, kind) : await imgFile(kind); const bmp = await createImageBitmap(f); const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height; cv.getContext('2d').drawImage(bmp, 0, 0); const png = await new Promise((r) => cv.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); }
  function imgHint(A, sg) {
    if (!A || !A.page) return {}; const pend = pendingOf(A.msgs || []).map((m) => m.text || '').join(' '); const v = profileView(A);
    return { qr: (sg && sg.guiAnh === 'qr') || /chuyển khoản|\bck\b|stk|số tài khoản|tài khoản ngân hàng|quét mã/i.test(pend), dotay: hasImg(A.page.short, 'dotay') && ((sg && sg.guiAnh === 'dotay') || (/size|mấy li|bao nhiêu li|rộng|chật|vừa tay|đổi size|cổ tay/i.test(pend) && !v.co_tay)) };
  }
  function imgText(kind, A) {
    const sg = S.sg[A.convId]; const pron = norm((sg && sg.pron) || (profileView(A).xung_ho || 'bạn'));
    const c = CUS[cusKey(A.page.short, kind)]; const t = (c && c.text) || (kind === 'dotay' ? DEFAULTS.txtDotay : DEFAULTS.txtQr);
    return pron === 'anh' || pron === 'chị' ? finishText(t, pron).replace(/\s*$/, t.trim().endsWith('.') ? '.' : '') : t.trim();
  }
  // ===================== 📤 GỬI LARK TẠO ĐƠN (1.2.8) =====================
  const LARK_KW = /ship|Ship|cod|Cod|Thu/; // từ khoá Cao đặt cho bot nhóm "Tạo đơn TDG"
  const fmtAt = (t) => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
  // 1.3: thành viên nhóm Tạo đơn TDG để chọn người tag (Apps Script trả về, lưu tạm 6 tiếng trên máy)
  const MEM_KEY = 'tdgp_lark_members'; const MEM_DEF = [{ name: 'Mỹ Ty', id: 'ou_8839e13651b956cedad54aef3fd97df8' }];
  async function larkMembers() {
    try { const c = JSON.parse(localStorage.getItem(MEM_KEY) || 'null'); if (c && Date.now() - c.at < 6 * 3600e3 && c.list.length) return c.list; } catch (e) { }
    if (!cfg.hook) return MEM_DEF;
    try { const j = await (await fetch(cfg.hook + (cfg.hook.includes('?') ? '&' : '?') + 'members=1&t=' + Date.now(), { signal: hetGio(30000) })).json(); if (j && j.ok && Array.isArray(j.members) && j.members.length) { try { localStorage.setItem(MEM_KEY, JSON.stringify({ at: Date.now(), list: j.members })); } catch (e) { } return j.members; } } catch (e) { }
    return MEM_DEF;
  }
  function openLarkBox() {
    const A = S.active; if (!A || !A.page || !panel) { S.err = 'Mở một khách Zalo trước rồi bấm Gửi Lark'; render(); return; }
    const old = panel.querySelector('#tdg-imged'); if (old) old.remove();
    const note = orderNoteOf(A); const noteOk = noteHienTai(A, note); // 1.4.5: ghi chú của đơn cũ thì KHÔNG mở bằng ghi chú
    const start = S.donEdit[A.convId] !== undefined ? els.don.value : (noteOk && note.msg) || els.don.value || '';
    if (note && !noteOk) log('Ghi chú đơn là của đơn cũ → hộp Gửi Lark mở bằng đơn đang soạn', '', false);
    const box = document.createElement('div'); box.id = 'tdg-imged';
    box.innerHTML = `<div class="ie-in"><div class="ie-h"><b>📤 Gửi Lark – nhóm Tạo đơn TDG</b><a data-x="close">✕</a></div>
      <label class="ie-l" style="margin-top:0">Tag người trong nhóm (bấm để chọn/bỏ)</label><div class="lk-tags"><span class="ie-st">⏳ đang tải danh sách…</span></div>
      <label class="ie-l">Tin tạo đơn (sửa trực tiếp ở đây)</label><textarea rows="7"></textarea>
      <div class="ie-st lk-kw" style="margin-top:3px"></div><div class="ie-st lk-kiem" style="margin-top:3px"></div>
      <label class="ie-l">Xem trước – nhóm Lark sẽ nhận đúng như sau</label><div class="lk-pv"></div>
      <div class="ie-row"><button class="b p" data-x="send">📤 Gửi</button><button class="b" data-x="close">Đóng</button><span class="ie-st lk-st"></span></div></div>`;
    panel.appendChild(box);
    const ta = box.querySelector('textarea'), pv = box.querySelector('.lk-pv'), kw = box.querySelector('.lk-kw'), st = box.querySelector('.lk-st'), kq = box.querySelector('.lk-kiem'); let kiemDo = 0, kiemOk = '';
    ta.value = start;
    const tagBox = box.querySelector('.lk-tags'); let members = MEM_DEF; const picked = new Set();
    const tagLine = () => members.filter((m) => picked.has(m.id)).map((m) => '@' + m.name).join(' ');
    const drawTags = () => { tagBox.innerHTML = members.map((m) => `<button class="b lk-tag${picked.has(m.id) ? ' on' : ''}" data-tag="${esc(m.id)}">${picked.has(m.id) ? '✓ ' : ''}${esc(m.name)}</button>`).join(''); };
    const upd = () => { const t = ta.value.trim(); const tl = tagLine(); pv.textContent = t ? (tl ? tl + '\n' : '') + t : '(trống)'; const m = t.match(LARK_KW); kw.innerHTML = !t ? '' : m ? `✓ có từ khoá "${esc(m[0])}" – nhóm Lark sẽ nhận` : '<span style="color:#dc2626">⚠ thiếu từ khoá ship / cod / Thu – nhóm Lark sẽ không nhận, thêm dòng "Thu cod: …" hoặc "ship" rồi gửi</span>'; const ks = t ? kiemTin(t, A) : []; kiemDo = ks.filter((x) => x.lv === 'do').length; if (kiemOk !== t) { const sb = box.querySelector('[data-x=send]'); if (sb && !sb.disabled) sb.textContent = '📤 Gửi'; } kq.innerHTML = ks.length ? '<b>Tự kiểm trước khi gửi:</b>' + ks.map((x) => `<div style="color:${x.lv === 'do' ? '#dc2626' : x.lv === 'vang' ? '#b45309' : '#15803d'}">${x.lv === 'do' ? '✗' : x.lv === 'vang' ? '⚠' : '✓'} ${esc(x.t)}</div>`).join('') : (t ? '<span class="okk">✓ Tự kiểm: không thấy lỗi</span>' : ''); };
    ta.oninput = upd;
    members.forEach((m) => { if (/mỹ ty/i.test(m.name)) picked.add(m.id); }); drawTags(); upd(); setTimeout(() => ta.focus(), 50);
    larkMembers().then((list) => { members = list; picked.clear(); members.forEach((m) => { if (/mỹ ty/i.test(m.name)) picked.add(m.id); }); drawTags(); upd(); });
    box.onclick = async (e) => {
      const tg = e.target.closest('[data-tag]'); if (tg) { e.stopPropagation(); const id = tg.dataset.tag; if (picked.has(id)) picked.delete(id); else picked.add(id); drawTags(); upd(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return; e.stopPropagation();
      if (x.dataset.x === 'close') { box.remove(); return; }
      if (x.dataset.x !== 'send' || x.disabled) return;
      const t = ta.value.trim();
      if (!t) { st.textContent = '⚠ tin đang trống'; return; }
      if (!LARK_KW.test(t)) { st.innerHTML = '<span style="color:#dc2626">⚠ chưa gửi: thiếu từ khoá ship / cod / Thu</span>'; log('Gửi Lark bị chặn: tin thiếu từ khoá ship/cod/Thu', 'err', false); return; }
      upd(); if (kiemDo && kiemOk !== t) { kiemOk = t; x.textContent = '⚠ Vẫn gửi'; st.innerHTML = `<span style="color:#dc2626">Còn ${kiemDo} lỗi đỏ ở phần Tự kiểm – tin Bot gửi rồi KHÔNG sửa/thu hồi được. Sửa lại, hoặc bấm "⚠ Vẫn gửi" nếu chắc chắn đúng</span>`; nk('gui_lark_kiem', 'ok', { loi: kiemDo + ' lỗi đỏ', pa: 'B' }); return; } // 1.4.5
      if (!cfg.hook) { st.textContent = '⚠ máy này chưa có link Apps Script (⚙ Cấu hình)'; return; }
      const pf = PROF[A.convId] || (PROF[A.convId] = { conv: A.convId, br: A.page.short, name: A.name, inc: {}, ev: [] });
      const h = hash(norm(t)); const lk = pf.lark;
      if (lk && lk.h === h && !confirm(`Tin này đã gửi Lark lúc ${fmtAt(lk.at)}${lk.who ? ' (' + lk.who + ')' : ''}.\nGửi lại lần nữa?`)) { st.textContent = 'Đã huỷ – không gửi trùng'; log('Gửi Lark: huỷ vì trùng tin đã gửi', '', false); return; }
      const lkCho = pf.larkCho; // 1.4.4: lần trước quá giờ chờ, chưa rõ đã gửi chưa
      if (lkCho && lkCho.h === h && Date.now() - lkCho.at < 6 * 3600e3 && !confirm(`Lần gửi lúc ${fmtAt(lkCho.at)} quá giờ chờ – CHƯA RÕ nhóm Lark đã nhận chưa.\nXem nhóm "Tạo đơn TDG" trước. Vẫn gửi lại?`)) { st.textContent = 'Đã huỷ – kiểm tra nhóm Lark trước'; return; }
      if (lk && lk.h !== h && !confirm(`Khách này đã gửi Lark 1 đơn lúc ${fmtAt(lk.at)}${lk.who ? ' (' + lk.who + ')' : ''}.\nĐây là đơn khác – vẫn gửi?`)) { st.textContent = 'Đã huỷ'; return; }
      x.disabled = true; x.textContent = '⏳ Đang gửi…'; st.textContent = ''; log(`📤 Đang gửi Lark đơn ${A.name}…`, '', false);
      let j = null; const tL = Date.now();
      try { const r = await fetch(cfg.hook, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'larkdon', text: t, user: cfg.userName || '', conv: A.convId, br: A.page.short, name: A.name, tags: members.filter((m) => picked.has(m.id)) }), signal: hetGio(90000) }); j = await r.json().catch(() => null); }
      catch (err) { const tre = err && (err.name === 'TimeoutError' || err.name === 'AbortError'); j = { ok: false, err: tre ? 'quá 90 giây chưa có trả lời – CHƯA RÕ đã gửi chưa, xem nhóm Lark trước khi gửi lại' : 'không kết nối được Apps Script', tre }; if (tre) { pf.larkCho = { h, at: Date.now() }; saveProf(); } }
      nk('gui_lark', j && j.ok ? 'ok' : 'loi', { loi: j && j.ok ? '' : String((j && (j.err || j.msg)) || 'Apps Script không trả lời'), pa: j && j.ok ? 'A' : 'C', ms: Date.now() - tL });
      if (j && j.ok) {
        delete pf.larkCho; pf.lark = { at: Date.now(), who: cfg.userName || '', h, n: (lk && lk.h === h ? (lk.n || 1) + 1 : 1) }; pf.name = pf.name || A.name; pf.at = Date.now(); saveProf(); pushProfile(pf, true);
        learnDon(A, t); log(`✓ Đã gửi Lark đơn ${A.name}${tagLine() ? ' · tag ' + tagLine() : ''}${j.tag === false && tagLine() ? ' (Lark chưa nhận tag – đã gửi kèm tên dạng chữ)' : ''}`, 'ok'); box.remove(); render();
      } else {
        const why = (j && (j.err || j.msg)) || 'Apps Script không trả lời'; x.disabled = false; x.textContent = '📤 Gửi lại'; st.innerHTML = `<span style="color:#dc2626">✗ chưa gửi được: ${esc(why)}</span>`; log('✗ Gửi Lark lỗi: ' + why, 'err');
      }
    };
  }
  function openImgEditor(kind) {
    const A = S.active; if (!A || !A.page || !panel) return; const sh = A.page.short; const im = IMG[kind]; const key = cusKey(sh, kind);
    const old = panel.querySelector('#tdg-imged'); if (old) old.remove();
    const c = CUS[key] || {}; let newBlob = null;
    const box = document.createElement('div'); box.id = 'tdg-imged';
    box.innerHTML = `<div class="ie-in"><div class="ie-h"><b>✏️ ${esc(im.label[0].toUpperCase() + im.label.slice(1))} – Zalo ${esc(sh)}</b><a data-x="close">✕</a></div>
      <div class="ie-img"><img alt=""><span class="ie-no">Chưa có ảnh</span></div>
      <div class="ie-row"><label class="b ie-pick">🖼 Đổi ảnh<input type="file" accept="image/*" hidden></label><span class="ie-st"></span></div>
      <label class="ie-l">Câu gửi kèm ảnh</label><textarea rows="3"></textarea>
      <div class="ie-note">Lưu trên máy này cho Zalo ${esc(sh)}. Khách xưng anh/chị thì bot tự đổi "bạn/mình" thành anh/chị.</div>
      <div class="ie-row"><button class="b p" data-x="save">💾 Lưu</button><button class="b" data-x="reset">↺ Về mặc định</button><button class="b" data-x="close">Đóng</button></div></div>`;
    panel.appendChild(box);
    const img = box.querySelector('img'), no = box.querySelector('.ie-no'), ta = box.querySelector('textarea'), st = box.querySelector('.ie-st'), fi = box.querySelector('input[type=file]');
    ta.value = c.text || (kind === 'dotay' ? DEFAULTS.txtDotay : DEFAULTS.txtQr);
    const show = async () => { try { const f = newBlob || (hasImg(sh, kind) ? await imgFor(sh, kind) : null); if (f) { img.src = URL.createObjectURL(f); img.style.display = ''; no.style.display = 'none'; } else { img.style.display = 'none'; no.style.display = ''; } } catch (e) { st.textContent = '⚠ không tải được ảnh: ' + e.message; } };
    st.textContent = c.blob ? 'đang dùng ảnh bạn chọn' : hasImg(sh, kind) ? 'đang dùng ảnh mặc định' : ''; show();
    fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; if (!/^image\//.test(f.type)) { st.textContent = '⚠ chỉ chọn file ảnh'; return; } st.textContent = '⏳ đang xử lý ảnh…'; try { newBlob = await shrinkImg(f); st.textContent = `✓ ảnh mới ${Math.round(newBlob.size / 1024)}KB – bấm Lưu`; show(); } catch (e) { st.textContent = '⚠ ảnh lỗi: ' + e.message; } };
    box.onclick = async (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return; e.stopPropagation(); const a = x.dataset.x;
      if (a === 'close') { box.remove(); return; }
      if (a === 'reset') { if (!confirm(`Bỏ ảnh và câu bạn đã chọn, quay về mặc định cho Zalo ${sh}?`)) return; await saveCustom(sh, kind, null); log(`Đã đưa ${im.label} Zalo ${sh} về mặc định`, 'ok', false); box.remove(); render(); return; }
      if (a === 'save') { const text = ta.value.trim(); const blob = newBlob || c.blob || null; if (!blob && !hasImg(sh, kind)) { st.textContent = '⚠ chưa có ảnh – bấm "Đổi ảnh" để chọn'; return; } x.disabled = true; x.textContent = '⏳ đang lưu…'; await saveCustom(sh, kind, { blob, text, at: Date.now() }); log(`Đã lưu ${im.label} + câu kèm cho Zalo ${sh}${newBlob ? ' (ảnh mới)' : ''}`, 'ok', false); box.remove(); render(); }
    };
  }
  // ảnh lớn → thu nhỏ còn cạnh dài 1600px, JPEG ~85%, để dán nhanh và lưu nhẹ
  async function shrinkImg(f) { const bmp = await createImageBitmap(f); const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)); if (sc === 1 && f.size < 600 * 1024) return f; const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.85)); }
  const previewCount = () => document.querySelectorAll('.reply-box-container .preview-item, .preview-item--photo').length;
  // 1.3.1: 2 nút video hướng dẫn – mở "Video và tài liệu" của Pancake, chọn đúng video, điền câu kèm; nhân viên tự bấm gửi
  const VIDS = {
    '108': { label: 'Video thay dây 108', rx: /hướng dẫn thay dây 108/i, kw: 'thay dây 108', cap: (x) => `Dạ Shop gửi ${x} video hướng dẫn thay dây vòng 108 hạt, ${x} xem rồi làm theo giúp Shop nha ạ` },
    tron: { label: 'Video xâu vòng tròn', rx: /hướng dẫn xâu vòng tròn/i, kw: 'xâu vòng tròn', cap: (x) => `Dạ Shop gửi ${x} video hướng dẫn xâu lại vòng tròn đơn, ${x} xem rồi làm theo giúp Shop nha ạ` },
  };
  function vidHint(A) {
    if (!A || !A.page) return {}; const t = pendingOf(A.msgs || []).map((m) => m.text || '').join(' ');
    if (!/tháo|thay dây|đứt|xâu|xỏ|bung|lỏng|giãn|dây chun|thắt nút|nút thắt|rớt hạt|rơi hạt/i.test(t)) return {};
    const is108 = /108|chuỗi|quấn/i.test(t), isTron = /tròn|vòng đơn|tròn đơn|lu thống|trụ trúc/i.test(t);
    return { '108': is108 || !isTron, tron: isTron || !is108 };
  }
  const vidPreview = () => document.querySelectorAll('.reply-box-container .preview-item, .preview-item--photo, .preview-item--video, .reply-box-container [class*="preview-item"]').length;
  const vidItem = (rx) => [...document.querySelectorAll('div.file-item')].find((e) => rx.test(e.textContent || ''));
  async function attachVideo(kind) {
    const A = S.active; const v = VIDS[kind]; if (!A || !A.page || !v || S.sending) return;
    const nick = domNick(); if (nick && A.name && similarity(nick, A.name) < 0.6) { S.err = `Khung chat đang là "${nick}", không phải "${A.name}" – không đưa video vào`; render(); return; }
    const ta = chatBox(); if (!ta) { S.err = 'Không tìm thấy ô chat'; render(); return; }
    const cur = (ta.value || '').trim(); if (cur && !isBotText(cur)) { S.err = 'Ô chat đang có chữ bạn gõ – gửi hoặc xoá chữ đó trước rồi bấm lại'; render(); return; }
    const sg = S.sg[A.convId]; const x = norm((sg && sg.pron) || (profileView(A).xung_ho || 'bạn')) || 'bạn'; const text = v.cap(x);
    S.sending = true; S.imgStage = '⏳ đang mở Video và tài liệu'; render(); const t0 = Date.now();
    try {
      const btn = document.querySelector('[aria-label="Video và tài liệu"]') || document.querySelector('[title="Video và tài liệu"]');
      let it = vidItem(v.rx);
      if (!it) { if (!btn) throw new Error('không thấy nút Video và tài liệu (📎) dưới ô chat'); btn.click(); for (let k = 0; k < 24 && !(it = vidItem(v.rx)); k++) await sleep(250); }
      if (!it) { // danh sách dài → gõ tìm theo tên video
        const q = [...document.querySelectorAll('.ant-popover input')].find((i) => i.offsetParent);
        if (q) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(q, v.kw); q.dispatchEvent(new Event('input', { bubbles: true })); for (let k = 0; k < 24 && !(it = vidItem(v.rx)); k++) await sleep(250); }
      }
      if (!it) throw new Error(`không thấy video "${v.label}" trong Video và tài liệu – kiểm tra tên video`);
      S.imgStage = '⏳ đang chọn video'; render();
      const before = vidPreview(); it.click();
      let ok = false; for (let k = 0; k < 24 && !ok; k++) { await sleep(250); ok = vidPreview() > before; }
      try { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); await sleep(200); if ([...document.querySelectorAll('.ant-popover')].some((p) => p.offsetParent && p.querySelector('div.file-item')) && btn) btn.click(); } catch (e) { }
      const box = chatBox() || ta; setChat(box, text); S.imgFill = S.imgFill || {}; S.imgFill[A.convId] = { kind: 'video ' + kind, text, at: Date.now(), preview: ok }; flashChatBox(box);
      S.imgStage = ok ? `✓ Đã đưa ${v.label} + câu kèm vào ô chat – xem lại rồi bấm Gửi` : `⚠ Đã chọn ${v.label} nhưng chưa thấy video trong ô chat – kiểm tra, cần thì bấm 📎 chọn tay`;
      log(`${ok ? 'Đã đưa' : 'Chọn nhưng chưa thấy'} ${v.label} vào ô chat (${((Date.now() - t0) / 1000).toFixed(1)}s)`, ok ? 'ok' : 'warn', { conv: A.convId, text });
    } catch (e) { S.imgStage = '⚠ ' + e.message; log('Video lỗi: ' + e.message, 'err', { conv: A.convId }); }
    finally { S.sending = false; render(); setTimeout(() => { if (S.imgStage && !/^⏳/.test(S.imgStage)) { S.imgStage = ''; render(); } }, 9000); }
  }
  async function sendImage(kind) {
    const A = S.active; const im = IMG[kind]; if (!A || !A.page || !im || S.sending) return;
    if (!hasImg(A.page.short, kind)) { S.err = `Zalo ${A.page.short} chưa có ${im.label} riêng – bấm ✏️ bên cạnh để chọn ảnh`; render(); return; }
    const nick = domNick(); if (nick && A.name && similarity(nick, A.name) < 0.6) { S.err = `Khung chat đang là "${nick}", không phải "${A.name}" – không đưa ảnh vào`; render(); return; }
    const ta = chatBox(); if (!ta) { S.err = 'Không tìm thấy ô chat'; render(); return; }
    const cur = (ta.value || '').trim(); if (cur && !isBotText(cur)) { S.err = 'Ô chat đang có chữ bạn gõ – gửi hoặc xoá chữ đó trước rồi bấm lại'; render(); return; }
    const text = imgText(kind, A);
    S.sending = true; S.imgStage = '⏳ đang tải ' + im.label; render(); const t0 = Date.now();
    try {
      const file = await imgFor(A.page.short, kind);
      const before = previewCount();
      S.imgStage = '⏳ đang đưa ảnh vào ô chat'; render();
      const dt = new DataTransfer(); dt.items.add(file); ta.focus();
      ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      let preview = false; for (let k = 0; k < 30 && !preview; k++) { await sleep(350); preview = previewCount() > before; }
      const box = chatBox() || ta; setChat(box, text); S.imgFill = S.imgFill || {}; S.imgFill[A.convId] = { kind, text, at: Date.now(), preview };
      if (!preview) {
        await copyImg(kind, A.page.short);
        S.imgStage = `📋 Đã chép ${im.label} + điền câu kèm – bấm vào ô chat, Ctrl+V rồi Gửi`;
        log(`Pancake chưa nhận ảnh dán tự động → đã chép ${im.label}, nhân viên bấm Ctrl+V (${Math.round((Date.now() - t0) / 1000)}s)`, 'warn', { conv: A.convId, anh: kind });
        alert(`Đã chép ${im.label} và điền câu kèm vào ô chat.\nBấm vào ô chat Pancake, nhấn Ctrl+V rồi bấm Gửi.`);
      } else {
        S.imgStage = `✓ Đã đưa ${im.label} + câu kèm vào ô chat – xem lại rồi bấm Gửi`;
        log(`Đã đưa ${im.label} + câu kèm vào ô chat (${Math.round((Date.now() - t0) / 1000)}s) – chờ nhân viên bấm gửi`, 'ok', { conv: A.convId, anh: kind, text });
      }
      hookSend({ action: 'log', rows: [[new Date().toISOString(), cfg.userName, 'anh-dien', A.page.short + ' ' + A.convId, JSON.stringify({ anh: kind, cau_kem: text, tu_dan: preview })]] });
      setTimeout(() => { if (S.imgStage && /Đã (đưa|chép)/.test(S.imgStage)) { S.imgStage = ''; render(); } }, 20000);
    } catch (e) { S.imgStage = ''; S.err = 'Đưa ảnh lỗi: ' + e.message; log('Đưa ảnh lỗi: ' + e.message, 'err'); }
    finally { S.sending = false; render(); }
  }

  // ===================== TỰ RÀ SOÁT MỖI ĐÊM =====================
  // 1.2.9: sau 0h rà soát trọn ngày HÔM QUA (máy nào mở Pancake đầu tiên sẽ làm). Apps Script chỉ nhận bản đầu tiên của mỗi ngày (nhiều máy không bị trùng).
  const REV_KEY = 'tdgp_review_v1';
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  let reviewing = false;
  async function selfReviewTick(force) {
    if (reviewing || !cfg.hook || (!force && (!cfg.selfReview || userBusy()))) return;
    const now = new Date(); const day = new Date(now.getTime() - 864e5); const dkey = ymd(day);
    if (!force && localStorage.getItem(REV_KEY) === dkey) return;
    reviewing = true; const t0 = Date.now();
    try {
      const from = new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime(), to = from + 864e5;
      const rows = [], cnt = {}; let nConv = 0, chot = 0, bh = 0, unans = 0; const donTen = [], bhTen = [];
      const BH_RX = /vỡ|bể|nứt|mẻ|đứt|lỗi|hỏng|sai (size|hàng|mẫu)|đổi (size|vòng|hàng|sang)|chật|rộng|bảo hành|thay dây|xâu lại|thiếu hàng|nhạt mùi|trả hàng/i;
      const add = (type, c, detail) => { cnt[type] = (cnt[type] || 0) + 1; if (rows.length < 400) rows.push([dkey, cfg.userName, type, c.br, c.name, String(detail).slice(0, 500), c.id]); };
      await DB.each('conv', (c) => {
        const ms = (c.msgs || []).filter((m) => m.k !== 2); const inDay = ms.filter((m) => { const t = Date.parse(m.t + 'Z'); return t >= from && t < to; });
        const lk = (PROF[c.id] || {}).lark; const lkIn = !!(lk && lk.at >= from && lk.at < to);
        const notesIn = (c.notes || []).filter((n) => { const t = noteT(n); return t >= from && t < to && isOrderBlock(n.msg); });
        if (!inDay.length && !notesIn.length && !lkIn) return; nConv++;
        const info = extractInfo(ms, c.notes || []);
        const blocksIn = inDay.filter((m) => m.k === 0 && m.text && isOrderBlock(m.text)).map((m) => m.text).concat(notesIn.map((n) => n.msg));
        const nm = c.name || '(không tên)';
        if (blocksIn.length || lkIn) { chot++; donTen.push(nm); }
        // bảo hành/đổi trả: tin tạo đơn có "Gửi đi / Thu hồi / gửi bù", hoặc khách sàn (có mã đơn) nhắn chuyện lỗi/đổi/size trong ngày
        if (blocksIn.some((t) => /gửi đi|thu hồi|gửi bù|đổi size|bảo hành/i.test(t)) || (info.ma && inDay.some((m) => m.k === 1 && BH_RX.test(m.text || '')))) { bh++; bhTen.push(nm); }
        if (info.ten && ADDR_RX.test(info.ten) && info.ten.length > 12) add('Tên khách bị đọc thành địa chỉ', c, info.ten);
        if (info.dc && /\b\d+([.,]\d+)?\s*(kg|hộp|bó|vòng|bịch|túi)\b|gửi bù|thu cod|thu hộ/i.test(info.dc)) add('Địa chỉ lẫn dòng sản phẩm', c, info.dc);
        if (info.viec && info.viec.split('\n').some((x) => CHAT_LINE_RX.test(x))) add('Ô sản phẩm lẫn câu chat', c, info.viec);
        if (isShopAddr(info.dc) || SHOP_PHONES.includes(info.sdt)) add('Lấy nhầm địa chỉ/SĐT của Shop', c, info.dc + ' ' + info.sdt);
        const blk = ms.filter((m) => m.k === 0 && m.text && isOrderBlock(m.text)).pop();
        if (blk) { const d = parseOrderBlock(blk.text) || {}; if (!d.sdt || !d.dc || !d.ten) add('Tin tạo đơn đọc thiếu', c, blk.text.replace(/\n/g, ' / ')); }
        const negM = inDay.find((m) => m.k === 1 && m.text && NEG_RX.test(m.text)); if (negM) add('Khách không hài lòng', c, negM.text);
        const last = ms[ms.length - 1]; const lt = last ? Date.parse(last.t + 'Z') : 0;
        const sysLast = last && (!last.text && /zalo_system|pzl_chat_recommended|reaction|sticker/.test(String(last.att || '')) || SYS_RX.test(last.text || ''));
        const broadcast = last && /thông báo|kính gửi|quý khách|quý đối tác|bảng giá|cước phí/i.test(last.text || '') && (last.text || '').length > 150;
        if (last && last.k === 1 && !sysLast && !broadcast && lt >= from && lt < to && Date.now() - lt > 2 * 3600e3 && !isClosing(Object.assign({}, last, { att: [] })) && !notCust[c.id]) { unans++; add('Khách nhắn chưa được trả lời (quá 2 tiếng)', c, last.text || '[' + last.att + ']'); }
      });
      const L = allLessons().filter((l) => { const t = l.ts; return t >= from && t < to; });
      const sum = { hoi_thoai: nConv, chot_don: chot, don_ten: donTen, bao_hanh: bh, bh_ten: bhTen, chua_tra_loi: unans, loi: cnt, bai_hoc_moi: L.length, cap_chat_cu: PAIRS.length, cap_chot_don: PSTAT.chot };
      rows.unshift([dkey, cfg.userName, 'TÓM TẮT', '', '', JSON.stringify(sum), '']);
      const ok = await postHook({ action: 'review', day: dkey, rows });
      nk('ra_soat', ok ? 'ok' : 'loi', { loi: ok ? dkey : dkey + ': Apps Script chưa nhận', pa: ok ? 'A' : 'B', ms: Date.now() - t0 });
      if (ok) { localStorage.setItem(REV_KEY, dkey); log(`Tự rà soát ngày ${dkey} xong (${Math.round((Date.now() - t0) / 1000)}s): ${nConv} hội thoại, ${Object.values(cnt).reduce((a, b) => a + b, 0)} điểm cần xem`, 'ok', { sum }); }
      else log('Tự rà soát: Apps Script chưa nhận – sẽ thử lại sau', 'warn', false);
    } catch (e) { log('Tự rà soát lỗi: ' + e.message, 'err'); nk('ra_soat', 'loi', { loi: e.message, pa: 'B' }); }
    finally { reviewing = false; }
  }
  // ===================== KIỂM TRA BẢN MỚI (GitHub) =====================
  const cmpVer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  // 1.2.8: TỰ CẬP NHẬT – bộ nạp (pancake.user.js) luôn lấy bản mới nhất mỗi lần mở Pancake; trang đang mở mà có bản mới thì tự tải lại lúc máy rảnh
  let lastAct = Date.now(); ['keydown', 'mousedown', 'wheel'].forEach((ev) => document.addEventListener(ev, () => { lastAct = Date.now(); }, true));
  const MACHINE_KEY = 'tdgp_machine'; let machineId = localStorage.getItem(MACHINE_KEY); if (!machineId) { machineId = 'M' + Date.now().toString(36) + rnd(100, 999); try { localStorage.setItem(MACHINE_KEY, machineId); } catch (e) { } }
  function reportVersion() { if (!cfg.hook) return; hookSend({ action: 'ver', row: [machineId, cfg.userName || '', VERSION, window.__TDGP_LOADER || 'cài thẳng (chưa có bộ nạp)', new Date().toISOString(), (navigator.userAgent.match(/(Chrome|Edg|Firefox)\/[\d.]+/) || [''])[0]] }); }
  async function checkUpdate() {
    try {
      const t = await (await fetch((window.__TDGP_LOADER ? CORE_URL : RAW_URL) + '?t=' + Date.now(), { cache: 'no-store', signal: hetGio(30000) })).text();
      const m = t.match(/@version\s+([\d.]+)/); const w = (t.match(/@whatsnew\s+([^\n]+)/) || [])[1] || '';
      if (!m || cmpVer(m[1], VERSION) <= 0) return;
      if (S.newVer !== m[1]) log(`Có bản mới TDG-pancake ${m[1]}${w ? ': ' + w : ''}`, 'ok', false);
      S.newVer = m[1]; S.newWhat = w; renderHead();
      if (window.__TDGP_LOADER) {
        if (/==UserScript==/.test(t)) try { localStorage.setItem('tdgp_core_cache', t); } catch (e) { } // bộ nạp sẽ dùng ngay bản này khi tải lại
        const ta = chatBox(); const idle = Date.now() - lastAct > 10 * 60000 && !(ta && ta.value.trim()) && !S.busy && !S.sending && !S.hsBusy && !shipBusy && !NOTE_BUSY.size && !reviewing; // 1.4.4: không tải lại giữa lúc đang gửi số shipper / ghi ô Thông tin
        if (idle) { log(`Tự tải lại Pancake để lên bản ${m[1]} (máy đang rảnh)`, 'ok'); nk('cap_nhat', 'ok', { loi: VERSION + ' → ' + m[1] }); await sleep(1500); location.reload(); }
      }
    } catch (e) { }
  }
  function doUpdateNow() { if (window.__TDGP_LOADER) { const ta = chatBox(); if (ta && ta.value.trim() && !isBotText(ta.value) && !confirm('Ô chat đang có chữ bạn gõ, tải lại trang sẽ mất chữ đó. Vẫn cập nhật?')) return; location.reload(); } else window.open(RAW_URL, '_blank'); }

  // ===================== GIAO DIỆN (theo TDG-duoke) =====================
  const css = `
@keyframes tdgUp{50%{box-shadow:0 0 0 4px rgba(255,255,255,.55)}}
#tdg .upd{background:#16a34a!important;color:#fff!important;font-weight:800;border-radius:999px;padding:3px 10px;cursor:pointer;animation:tdgUp 1.2s ease-in-out infinite;white-space:nowrap}
#tdg.b-smh{--hd:#D35753;--bd:#D35753;--hdt:#fff}
#tdg.b-thhx{--hd:#F7C851;--bd:#F7C851;--hdt:#3b2a00}
#tdg.b-thhx .hd .br,#tdg.b-thhx .hd .mn{background:rgba(0,0,0,.12);color:#3b2a00}
#tdg.b-thhx .hsb{background:#fff;color:#7a5200}#tdg.b-thhx .hsb.on{background:#7a5200;color:#fff}
#tdg .ibw{display:inline-flex;align-items:center;gap:1px;margin-right:4px}
#tdg .pen{border:0;background:transparent;font-size:11px;padding:0 3px;cursor:pointer;opacity:.75;line-height:1}#tdg .pen:hover{opacity:1}
#tdg .ib.off{opacity:.45}
#tdg-imged{position:absolute;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:5;border-radius:12px}
#tdg-imged .ie-in{background:#fff;border-radius:12px;padding:10px 12px;width:92%;max-height:94%;overflow:auto;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#tdg-imged .ie-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}#tdg-imged .ie-h a{cursor:pointer;font-size:16px;padding:0 4px}
#tdg-imged .ie-img{border:1px dashed #cbd5e1;border-radius:8px;min-height:90px;display:flex;align-items:center;justify-content:center;background:#f8fafc}
#tdg-imged .ie-img img{max-width:100%;max-height:230px;border-radius:6px}#tdg-imged .ie-no{color:#94a3b8;font-size:12px}
#tdg-imged .ie-row{display:flex;gap:6px;align-items:center;margin-top:7px}#tdg-imged .ie-st{font-size:11.5px;color:#64748b}
#tdg-imged .ie-pick{flex:0 0 auto;cursor:pointer}#tdg-imged .ie-l{display:block;font-size:12px;font-weight:700;margin-top:8px}
#tdg-imged textarea{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font-size:13px;resize:vertical}
#tdg-imged .ie-note{font-size:11px;color:#94a3b8;margin-top:3px}
#tdg-imged .lk-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}#tdg-imged .lk-tag{padding:3px 9px;font-size:12px;border-radius:999px}#tdg-imged .lk-tag.on{background:#2563eb;color:#fff;border-color:#2563eb}
#tdg-imged .lk-pv{white-space:pre-wrap;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:7px 9px;font-size:12.5px;max-height:170px;overflow:auto;color:#0f172a}
#tdg .lark-st .okk{color:#16a34a;font-weight:600}
#tdg .imgsug:empty{display:none}#tdg .imgsug{margin-top:6px;border:1px dashed #0ea5e9;background:#f0f9ff;border-radius:8px;padding:6px 8px;font-size:12px}#tdg .imgsug .is-h{font-weight:700;color:#0369a1;margin-bottom:3px}#tdg .imgsug span{color:#64748b}#tdg .imgsug .is-cut{color:#b45309;margin-top:3px}
#tdg .hsb{margin-left:auto;margin-right:4px;border:0;border-radius:8px;padding:3px 9px;background:#fde68a;color:#78350f;font-weight:700;font-size:12px;cursor:pointer}
#tdg .hsb.on{background:#f59e0b;color:#fff}
#tdg .hs{background:#fffbeb;border-bottom:2px solid #f59e0b;padding:8px 10px;max-height:46vh;overflow:auto;font-size:12px}
#tdg .hs .hh{display:flex;align-items:center;gap:6px;color:#92400e}
#tdg .hs .hh .hu{flex:1;font-size:11px;color:#a16207}
#tdg .hs .hh a{cursor:pointer;font-weight:700;padding:0 6px;border:1px solid #f59e0b;border-radius:6px}
#tdg .hs .hsec{background:#fff;border:1px solid #fde68a;border-radius:8px;padding:5px 8px;margin-top:6px}
#tdg .hs .ht{font-weight:700;color:#0f766e;margin-bottom:2px}
#tdg .hs .hr{display:flex;gap:6px;padding:1px 0}
#tdg .hs .hr>span:first-child{color:#64748b;min-width:112px;flex:0 0 112px}
#tdg .hs .mu{color:#94a3b8}
#tdg .hs .ok{color:#15803d;font-weight:600}
#tdg .hs .no{color:#b91c1c}
#tdg .hs .hpre{white-space:pre-line}
#tdg .hs .htl{border-left:2px solid #f59e0b;margin-left:4px;padding-left:8px}
#tdg .hs .hev{padding:1px 0}
#tdg .hs .hsrc{font-size:10.5px;color:#94a3b8;margin:2px 0 4px}
#tdg .hs .hdan{background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:6px 8px;margin:4px 0 6px;color:#065f46}
#tdg .hs .hdan summary{cursor:pointer;font-size:11px;color:#047857;margin-top:3px}
#tdg .hs .hdan .hq{font-size:11px;color:#334155;padding:1px 0}
#tdg .hs .hwarn{background:#fee2e2;color:#991b1b;border-radius:6px;padding:4px 7px;margin-top:6px}
#tdg .hs .hcross{background:#e0f2fe;color:#075985;border-radius:6px;padding:4px 7px;margin-top:6px}
#tdg .hs .hcross a{cursor:pointer;text-decoration:underline;margin-left:4px}
#tdg .hs .hsx{color:#94a3b8}
#tdg #tdg-zact button.ib{flex:0 1 auto;min-width:0}
#tdg #tdg-zact .ckline{flex-basis:100%;padding:6px 8px;border-radius:8px;font-size:12px;font-weight:600;line-height:1.35}
#tdg #tdg-zact .ckline.ok{background:#e7f6ec;color:#17733a;border:1px solid #9fd8b3}
#tdg #tdg-zact .ckline.cho{background:#fff6e0;color:#8a5a00;border:1px solid #f1d38a}
#tdg .wb.xl{background:#b91c1c}#tdg .hd .br{white-space:nowrap}#tdg .xlbox{margin:6px 8px 0;border:1px solid #f2b0b0;border-radius:10px;background:#fff7f7;max-height:46vh;overflow:auto;font-size:12.5px}
#tdg .xlbox .xlh{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:1px solid #f2d0d0;position:sticky;top:0;background:#fff7f7}#tdg .xlbox .xlh a{cursor:pointer;font-weight:800;color:#a32020}
#tdg .xlbox .xli{padding:6px 10px;border-bottom:1px dashed #f2d0d0;line-height:1.45}#tdg .xlbox .xli a{color:#1d4ed8}#tdg .xlbox .xlr{color:#7a2020}#tdg .xlbox .xlb{display:flex;gap:6px;margin-top:4px}
#tdg .xlbox .xlb button,#tdg #tdg-zact .xlx button{font-size:12px;padding:3px 10px;border-radius:8px;border:1px solid #ddd;background:#fff;cursor:pointer;margin:4px 6px 0 0}#tdg .xlbox .xlb button.p,#tdg #tdg-zact .xlx button.p{background:#b91c1c;color:#fff;border-color:#b91c1c}
#tdg #tdg-zact .xlx a{color:#1d4ed8;font-weight:700}#tdg .ft3 .mk{font-size:10.5px;color:#7a6a3a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:58%}
@keyframes tdgXlNhay{0%,100%{background:#dc2626;color:#fff;box-shadow:0 0 0 0 rgba(220,38,38,.75);transform:scale(1)}50%{background:#facc15;color:#111;box-shadow:0 0 0 7px rgba(250,204,21,0);transform:scale(1.04)}}
#tdg .nav .nx.xlnhay{animation:tdgXlNhay .7s ease-in-out infinite;border-color:#dc2626 !important}#tdg .nav .nx.xlnhay small{color:inherit !important;font-weight:800}
#tdg #tdg-zact a.ckline{display:block;text-decoration:none;cursor:pointer}#tdg #tdg-zact a.ckline:hover{filter:brightness(.97);text-decoration:underline}#tdg.gon #tdg-zact .gonly2{display:inline-flex !important}
#tdg #tdg-zact .ckline.err{background:#fdecec;color:#a32020;border:1px solid #f2b0b0}
#tdg .upd{margin-left:6px;padding:2px 8px;border-radius:10px;background:#16a34a;color:#fff;font-size:11px;font-weight:700;text-decoration:none;cursor:pointer}
#tdg #tdg-zact{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
#tdg #tdg-zact:empty{display:none}
#tdg #tdg-zact button{flex:1;min-width:120px;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:12px;cursor:pointer}
#tdg #tdg-zact button.p{background:#0f766e;color:#fff;border-color:#0f766e}
#tdg #tdg-zact .ibw{display:inline-flex;align-items:center;gap:1px;margin-right:2px}
#tdg #tdg-zact button.pen{flex:0 0 auto;min-width:0;width:auto;border:0;background:transparent;padding:2px 3px;font-size:11px;opacity:.7}
#tdg #tdg-zact button.pen:hover{opacity:1;background:#f1f5f9}
#tdg textarea.promo{width:100%;min-height:72px;font-size:12px;box-sizing:border-box}
#tdg{--ai:#7c3aed;--ai2:#c4b5fd;--ok:#14b8a6;--okd:#0f766e;--wait:#f97316;--late:#dc2626;--off:#cbd5e1;--att:#fef3c7;
position:fixed;right:14px;bottom:10px;z-index:999998;width:470px;max-width:calc(100vw - 28px);max-height:78vh;display:flex;flex-direction:column;background:#fff;border:2px solid var(--bd,var(--ok));border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);font:14px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1f2937;box-sizing:border-box}
#tdg *{box-sizing:border-box}#tdg button,#tdg input,#tdg select,#tdg textarea{font-family:inherit}
#tdg.min{width:auto;min-width:300px}
#tdg.s-wait{animation:tdgW 1s ease-in-out infinite}#tdg.s-late{animation:tdgL .5s ease-in-out infinite}#tdg.s-ai{animation:tdgA .5s ease-in-out infinite}
@keyframes tdgW{50%{border-color:var(--wait);box-shadow:0 0 0 5px #fdba74,0 10px 30px rgba(0,0,0,.18)}}
@keyframes tdgL{50%{border-color:var(--late);box-shadow:0 0 0 6px #fca5a5,0 10px 30px rgba(0,0,0,.18)}}
@keyframes tdgA{50%{border-color:var(--ai);box-shadow:0 0 0 5px var(--ai2),0 10px 30px rgba(0,0,0,.18)}}
#tdg.still{animation:none !important}
#tdg .hd{display:flex;align-items:center;gap:6px;padding:6px 7px 6px 12px;background:var(--hd,var(--okd));color:var(--hdt,#fff);border-radius:11px 11px 0 0;cursor:default;user-select:none;flex:0 0 auto}
#tdg.min .hd{border-radius:11px;cursor:pointer;padding:9px 8px 9px 14px}
#tdg .hd b{font-size:14px;flex:1;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
#tdg .hd .br{font-size:11.5px;font-weight:700;background:rgba(255,255,255,.2);padding:2px 8px;border-radius:999px}
#tdg .wb{display:none;font-size:12.5px;font-weight:800;background:var(--wait);color:#fff;padding:3px 10px;border-radius:999px;white-space:nowrap;cursor:pointer}
#tdg .wb.on{display:inline-block}#tdg .wb.hen{background:#7c3aed}#tdg .wb.red{background:var(--late)}
#tdg .aib{display:none;font-size:12px;font-weight:800;background:var(--ai);color:#fff;padding:3px 9px;border-radius:999px}#tdg.min .aib.on{display:inline-block}
#tdg .mn{height:34px;padding:0 10px;border-radius:8px;background:rgba(255,255,255,.2);font-size:14px;font-weight:800;cursor:pointer;border:0;color:#fff;white-space:nowrap}
#tdg .tabs{display:flex;border-bottom:1px solid #e2e8f0;flex:0 0 auto}#tdg.min .tabs{display:none}
#tdg .tab{flex:1;text-align:center;padding:7px;font-weight:700;color:#64748b;cursor:pointer;font-size:13px}
#tdg .tab.on{color:var(--okd);border-bottom:3px solid var(--okd)}
#tdg .bd{padding:6px 10px 8px;overflow:auto;flex:1 1 auto}#tdg.min .bd{display:none}
#tdg .ctx{display:flex;flex-wrap:wrap;gap:5px}
#tdg .chip{border:1px solid #e2e8f0;background:#f8fafc;border-radius:999px;padding:2px 9px;font-size:12px;color:#334155;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#tdg .chip b{color:#0f172a}#tdg .chip.bad{border-color:var(--late);color:var(--late);font-weight:700}
#tdg .chip.att{background:var(--att);border-color:#f59e0b;color:#92400e}
#tdg .chip.ok{background:#ccfbf1;border-color:var(--ok);color:#115e59}
#tdg .more{display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin:3px 2px 6px}
#tdg .more a{color:var(--okd);cursor:pointer;text-decoration:none;font-weight:600}
#tdg .det{display:none;border:1px solid #e2e8f0;border-radius:10px;padding:6px 9px;font-size:12px;color:#475569;margin-bottom:6px;line-height:1.6}
#tdg .det.show{display:block}#tdg .det b{color:#0f172a}
#tdg .det a.w{display:inline-block;background:#fff7ed;border:1px solid #fdba74;border-radius:999px;padding:0 8px;margin:1px 3px 1px 0;cursor:pointer;color:#7c2d12}
#tdg .nav{display:flex;gap:6px}
#tdg .nav button{border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:8px 10px;font-weight:700;font-size:13px;cursor:pointer;color:#1f2937}
#tdg .nav .nx{flex:1;background:#ea580c;border-color:#ea580c;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:8px}
#tdg .nav .nx small{font-weight:600;opacity:.92;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .nav .nx.none{background:#f0fdf4;border-color:#86efac;color:#166534}
#tdg .zone{margin:7px 0 6px;border-radius:12px;padding:6px;border:2.5px solid var(--ok)}
#tdg .zone.ai{border-color:var(--ai);animation:tdgZ .5s ease-in-out infinite}@keyframes tdgZ{50%{box-shadow:0 0 0 4px var(--ai2)}}
#tdg .zone.idle{border-color:#e2e8f0}
#tdg .zst{display:flex;align-items:center;gap:8px;border-radius:8px;padding:6px 10px;font-weight:800;font-size:13px;background:#f1f5f9;color:#475569}
#tdg .zst.ai{background:#ede9fe;color:#5b21b6;font-size:14.5px}#tdg .zst.ai .sec{margin-left:auto;font-size:22px;font-weight:900}
#tdg .zst.ai .dt{width:10px;height:10px;border-radius:50%;background:var(--ai);box-shadow:0 0 0 4px var(--ai2);animation:tdgD .5s infinite}@keyframes tdgD{50%{opacity:.25}}
#tdg .zst.ok{background:#ccfbf1;color:#115e59}#tdg .zst.sent{background:#e2e8f0;color:#334155}#tdg .zst.err{background:#fee2e2;color:#991b1b}
#tdg .zst .h{margin-left:auto;font-weight:600;font-size:11.5px;opacity:.85;text-align:right}
#tdg .o{display:flex;gap:6px;margin-top:6px;align-items:stretch;border:1.5px solid #e2e8f0;border-radius:10px;padding:5px;cursor:pointer;background:#fff}
#tdg .o.cur{border-color:var(--okd);border-width:2.5px;background:#f0fdfa}#tdg .o.dim{opacity:.45}#tdg .o.dim:hover{opacity:.85}#tdg .o.sent{background:#f8fafc}
#tdg .o .k{width:32px;flex:0 0 32px;border-radius:8px;background:var(--okd);color:#fff;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;line-height:1.05;border:0;cursor:pointer}
#tdg .o .k small{font-size:9px;font-weight:600;opacity:.8}
#tdg .o .t{flex:1;min-width:0;display:flex;flex-direction:column}
#tdg .o .tg{font-size:11px;color:#64748b;font-weight:600;display:flex;gap:6px;align-items:center}
#tdg .o .tg .inb{margin-left:auto;color:var(--okd);font-weight:800;display:none}#tdg .o.cur .tg .inb{display:inline}
#tdg .o textarea{border:0;outline:0;resize:none;background:transparent;font-size:14px;line-height:1.4;color:#1f2937;padding:1px 0;min-height:38px;overflow:hidden;cursor:text}
#tdg .o .s{width:60px;flex:0 0 60px;border:0;border-radius:8px;background:var(--okd);color:#fff;font-weight:800;font-size:13.5px;cursor:pointer}
#tdg .o .s:disabled{background:var(--off);color:#64748b;cursor:not-allowed}
#tdg .o.sk{cursor:default}#tdg .o.sk .k{background:var(--off)}
#tdg .o.sk .t{height:44px;border-radius:8px;background:linear-gradient(90deg,#f8fafc,#ede9fe,#f8fafc);background-size:200% 100%;animation:tdgS 1.2s linear infinite}@keyframes tdgS{to{background-position:-200% 0}}
#tdg .o textarea.flash{animation:tdgF 1.6s ease-out 1}@keyframes tdgF{0%{background:#ccfbf1}100%{background:transparent}}
#tdg .flag{background:var(--att);border:1px solid #f59e0b;color:#92400e;border-radius:10px;padding:5px 9px;font-size:12.5px;margin:0 0 6px}
#tdg .flag.red{background:#fee2e2;border-color:#dc2626;color:#991b1b;font-weight:700}
#tdg .ft{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px}
#tdg .hd{position:relative}#tdg .hd .ver{position:absolute;left:4px;top:1px;font-size:8.5px;font-weight:600;opacity:.75;line-height:1}
#tdg .hd .adv{font-size:11px;color:inherit;opacity:.9;text-decoration:underline;cursor:pointer;white-space:nowrap}#tdg.min .hd .adv{display:none}
#tdg .ft3{display:flex;gap:8px;align-items:center;margin-top:5px;padding-top:4px;border-top:1px solid #eef0f2;font-size:12px}#tdg .ft3 a{color:#2f6fd6;text-decoration:none}#tdg .ft3 .sp{flex:1}
#tdg:not(.gon) .gonly{display:none !important}
#tdg.gon .hsb,#tdg.gon #tdg-hs,#tdg.gon .ctx,#tdg.gon .more,#tdg.gon .det,#tdg.gon #tdg-zst,#tdg.gon #tdg-flag,#tdg.gon #tdg-fb,#tdg.gon #tdg-pane-goi .ft,#tdg.gon .zone .o .kd{display:none !important}
#tdg.gon:not(.ondon) .tabs{display:none !important}
#tdg.gon #tdg-zact > button:not(.p):not([data-act="iscust"]),#tdg.gon #tdg-zact .ibw:not(:has(.p)),#tdg.gon #tdg-zact .pen,#tdg.gon #tdg-zact .mini{display:none !important}
#tdg .ft .i{border:1px solid #e2e8f0;border-radius:8px;padding:4px 8px;font-size:12px;color:#475569;background:#fff;cursor:pointer}
#tdg .ft .i:hover{background:#f1f5f9}#tdg .ft .i.on{background:#ecfeff;border-color:var(--okd)}
#tdg .ft .sp{flex:1}#tdg .ft .hint{font-size:10.5px;color:#94a3b8;text-align:right;line-height:1.3}
#tdg .err{color:#b91c1c;font-size:12px;margin-top:4px;word-break:break-word;font-weight:600}
#tdg .fbx{margin:6px 0;border:1.5px solid #be123c;border-radius:12px;padding:9px 11px;background:#fff7f8}
#tdg .fbx h4{margin:0 0 7px;color:#9f1239;font-size:13.5px;display:flex;justify-content:space-between}
#tdg .opt{display:inline-block;border:1px solid #cbd5e1;border-radius:999px;padding:4px 11px;margin:0 5px 6px 0;font-size:12.5px;background:#fff;cursor:pointer}
#tdg .opt.on{background:var(--okd);color:#fff;border-color:var(--okd)}
#tdg .fbx select,#tdg .fbx input[type=text],#tdg .fbx textarea{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font-size:13px;margin:2px 0 8px;background:#fff}
#tdg .row{display:flex;gap:8px;margin-top:8px;align-items:center}
#tdg .b{flex:1;border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:9px 8px;font-size:13.5px;font-weight:700;text-align:center;cursor:pointer;color:#1f2937;white-space:nowrap}
#tdg .b.p{background:var(--okd);color:#fff;border-color:var(--okd)}
#tdg .redo{display:block;width:100%;margin:6px 0 0;border:0;border-radius:10px;background:#7c3aed;color:#fff;font-weight:800;font-size:15px;padding:10px 8px;cursor:pointer;box-shadow:0 2px 6px rgba(124,58,237,.35)}
#tdg .redo:hover{background:#6d28d9}#tdg .redo:disabled{background:#c4b5fd;cursor:default;box-shadow:none}
#tdg .cfg{display:none;position:fixed;right:14px;bottom:10px;z-index:999999;width:440px;max-width:calc(100vw - 28px);max-height:88vh;background:#fff;border:2px solid var(--okd);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);flex-direction:column;overflow:hidden}
#tdg .cfg.show{display:flex}
#tdg .cfg .ch2{display:flex;align-items:center;gap:8px;padding:9px 10px 9px 14px;background:var(--okd);color:#fff;font-weight:800;font-size:14px}
#tdg .cfg .ch2 span{flex:1}#tdg .cfg .ch2 .x{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;width:32px;height:30px;font-size:17px;font-weight:800;cursor:pointer}
#tdg .cfg .cb2{padding:9px 12px;overflow:auto;flex:1 1 auto;background:#f8fafc}
#tdg .cfg .cf2{padding:8px 12px;border-top:1px solid #e2e8f0;background:#fff;flex:0 0 auto}
#tdg .cfg .dirty{display:none;color:#b45309;font-size:12.5px;font-weight:700;margin-bottom:6px}#tdg .cfg.isdirty .dirty{display:block}
#tdg .cfg label{font-size:12px;color:#475569;display:block}
#tdg .cfg input{width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:5px 6px;font-size:12.5px;margin:2px 0 6px}
#tdg .cfg label.ck{display:flex;gap:6px;align-items:center;margin-bottom:5px}#tdg .cfg label.ck input{width:auto;margin:0}
#tdg .cfg .kb{font-size:11.5px;color:#64748b;margin-top:6px;line-height:1.5}
#tdg .cfg .sc{font-size:12px;color:#1f2937;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:6px 8px;margin-top:6px;line-height:1.5}
#tdg .cfg .foot{font-size:11px;color:#94a3b8;margin-top:4px}
#tdg .lg{margin-top:6px;background:#0f172a;color:#cbd5e1;border-radius:8px;padding:4px 8px;font-size:10px;line-height:1.5;max-height:140px;overflow:auto}
#tdg .lg div{border-bottom:1px dashed #1e293b}#tdg .lg .err{color:#fca5a5;font-size:10px;margin:0;font-weight:400}#tdg .lg .ok{color:#86efac}#tdg .lg .warn{color:#fcd34d}
#tdg .rz{position:absolute;left:-5px;top:0;bottom:0;width:10px;cursor:ew-resize;z-index:3}
#tdg .rz:hover,#tdg .rz.on{background:linear-gradient(90deg,transparent 2px,var(--ok) 2px,var(--ok) 6px,transparent 6px)}#tdg.min .rz{display:none}
#tdg ul.chk{list-style:none;padding:0;margin:4px 0 6px}#tdg ul.chk li{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed #e2e8f0;font-size:12.5px}
#tdg ul.chk li span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .okk{color:#15803d;font-weight:700}#tdg .no{color:#b91c1c;font-weight:700}#tdg .mini{font-size:11px;color:#64748b}
#tdg textarea.don{width:100%;min-height:150px;border:1.5px solid #cbd5e1;border-radius:10px;padding:7px 9px;font-size:13.5px;line-height:1.45;background:#fffdf7}
.tdg-flashbox{animation:tdgBox 1.2s ease-out 1 !important}@keyframes tdgBox{0%{background:#ccfbf1 !important;box-shadow:0 0 0 3px #14b8a6 inset}100%{background:transparent;box-shadow:none}}
`;
  let panel, els = {};
  function buildUi() {
    const st = document.createElement('style'); st.id = 'tdgp-style'; st.textContent = css; document.head.appendChild(st);
    panel = document.createElement('div'); panel.id = 'tdg'; if (cfg.minimized) panel.classList.add('min');
    const PW_MIN = 360, pwMax = () => Math.min(980, window.innerWidth - 28);
    panel.innerHTML = `<div class="rz" id="tdg-rz" title="Kéo để co giãn"></div>
      <div class="hd"><span class="ver" title="${TITLE}">${VERSION}</span><b></b><span class="br" id="tdg-br" style="display:none"></span><span class="aib" id="tdg-aib">AI…</span><a class="upd" id="tdg-upd" style="display:none" target="_blank" title="Cài bản mới ngay"></a><span class="wb hen" id="tdg-hen" title=""></span><span class="wb xl" id="tdg-xl" title="Đơn SPX cần xử lý – bấm để xem"></span><span class="wb" id="tdg-wb" title="Mở khách chờ tiếp theo (Alt+W)"></span><a class="adv" id="tdg-adv" title="Chuyển bản gọn / bản nâng cao (mỗi máy tự nhớ)"></a><button class="hsb" id="tdg-hsbtn" title="Xem hồ sơ khách: đã mua gì, size, việc đang dở…">👤 Hồ sơ khách ▾</button><button class="mn" id="tdg-min">▾ Thu gọn</button></div>
      <div class="xlbox" id="tdg-xlbox" style="display:none"></div>
      <div class="hs" id="tdg-hs" style="display:none"></div>
      <div class="tabs"><div class="tab on" id="tdg-tab-goi">💬 Gợi ý</div><div class="tab" id="tdg-tab-don">📦 Đơn &amp; Bảo hành</div></div>
      <div class="bd">
        <div class="ctx" id="tdg-ctx"></div>
        <div class="more"><span id="tdg-morel">bot đọc hội thoại + ghi chú, không gửi gì khi chưa bấm</span><a id="tdg-detbtn">chi tiết ▾</a></div>
        <div class="det" id="tdg-det"></div>
        <div class="nav"><button id="tdg-prev" title="Quay lại khách vừa xem (Alt+Q)">◂ Trước</button><button class="nx" id="tdg-next" title="Mở khách đang chờ tiếp theo (Alt+W)"></button></div>
        <div id="tdg-pane-goi">
          <div class="zone idle" id="tdg-zone"><div class="zst" id="tdg-zst"></div><button class="redo" id="tdg-redo" title="Bot soạn lại 3 câu khác (Alt+R)">↻ Soạn lại 3 câu khác</button><div id="tdg-lines"></div><div id="tdg-zact"></div></div>
          <div id="tdg-flag"></div>
          <div class="ft3"><a href="https://zgml41unmm8.sg.larksuite.com/wiki/BFHDwYjieiRnjqkTFzelUVnFgXg?sheet=a989f2" target="_blank" title="Mở trang chính sách Zalo trên Lark">Chính sách Zalo ↗</a><a href="https://spx.vn/spx-admin/order/trackings" target="_blank" title="Mở trang theo dõi đơn SPX">SPX ↗</a><a href="https://zgml41unmm8.sg.larksuite.com/wiki/X1jDwYrmFi1JDqkpMX5l20rAgCh?table=tblpSanoUbYlShkG&view=vew6SJ8Hzp" target="_blank" title="Mở bảng Lark base CSKH 5">Lark base ↗</a><span class="mk" id="tdg-mk" title="Bot đọc ngầm chữ trong các hội thoại để lấy SĐT, mã đơn sàn, mã vận đơn của khách (không làm hội thoại thành đã xem)"></span><span class="sp"></span><button class="i gonly" data-act="notcust" title="Không phải khách mua (nhân viên nội bộ, nhà cung cấp, quảng cáo…)">🚫</button><button class="i gonly" id="tdg-cfgbtn3" title="Cấu hình (Alt+K)">⚙</button></div>
          <div id="tdg-fb"></div>
          <div class="ft"><button class="i" id="tdg-up" title="Bot soạn tốt">👍 Tốt</button><button class="i" id="tdg-down" title="Báo câu trả lời sai">👎 Sai</button><button class="i" id="tdg-outreach" title="Soạn tin Shop chủ động nhắn khách đánh giá xấu trên sàn">✉ Khách đánh giá xấu</button><span class="sp"></span><span class="hint">Alt+1/2/3 điền · Enter gửi · Alt+R · Alt+W/Q · Alt+K</span><button class="i" id="tdg-cfgbtn" title="Cấu hình (Alt+K)">⚙</button></div>
        </div>
        <div id="tdg-pane-don" style="display:none">
          <ul class="chk" id="tdg-chk"></ul>
          <div class="imgsug" id="tdg-imgsug"></div>
          <textarea class="don" id="tdg-don"></textarea>
          <div class="row" style="margin-top:6px;flex-wrap:wrap;gap:6px"><button class="b p" id="tdg-lark" title="Gửi nguyên văn tin tạo đơn vào nhóm Lark Tạo đơn TDG (có ô sửa + xem trước)">📤 Gửi Lark</button><button class="b" id="tdg-copy">📋 Chép</button><button class="b" id="tdg-note">📝 Ghi ô Thông tin</button></div>
          <div class="mini lark-st" id="tdg-larkst" style="margin-top:5px"></div>
          <div class="mini" id="tdg-donnotes" style="margin-top:6px"></div>
          <div class="ft"><span class="sp"></span><span class="hint" id="tdg-autonote"></span><button class="i" id="tdg-cfgbtn2" title="Cấu hình (Alt+K)">⚙</button></div>
        </div>
        <div class="err" id="tdg-err"></div>
      </div>
      <div class="cfg" id="tdg-cfg">
        <div class="ch2"><span>⚙ Cấu hình ${TITLE}</span><button class="x" id="tdg-cfgx">✕</button></div>
        <div class="cb2">
          <label class="ck"><input type="checkbox" id="c-auto"> Tự soạn khi khách nhắn</label>
          <label class="ck"><input type="checkbox" id="c-fill"> Tự điền phương án 1 vào ô chat</label>
          <label class="ck"><input type="checkbox" id="c-note"> Tự ghi ô Thông tin khi đủ thông tin đơn (1 ghi chú/khách, có thay đổi thì sửa)</label>
          <label class="ck"><input type="checkbox" id="c-img"> Đọc ảnh khách gửi</label>
          <label class="ck"><input type="checkbox" id="c-blink"> Panel nhấp nháy theo trạng thái</label>
          <label class="ck"><input type="checkbox" id="c-scrape"> Cào hội thoại chạy ngầm (${cfg.scrapeDays} ngày gần nhất)</label>
          <label class="ck"><input type="checkbox" id="c-learn"> Tự học từ nhân viên (câu tự gõ, câu sửa, 👎, sửa tin đơn)</label>
          <label class="ck"><input type="checkbox" id="c-review"> Tự rà soát mỗi đêm + gửi báo cáo</label>
          <label>Khuyến mãi đang chạy – Zalo Sơn Mộc Hương (mỗi dòng 1 mốc)</label><textarea class="promo" id="c-promo-smh"></textarea>
          <label>Khuyến mãi đang chạy – Zalo Trầm Hương Hà Xá (để trống nếu không có)</label><textarea class="promo" id="c-promo-thhx"></textarea>
          <div class="kb" id="c-learninfo"></div>
          <div class="row" style="margin-top:4px"><button class="b" data-act="relearn">⟳ Tải lại bài học</button><button class="b" data-act="reviewnow">🔍 Rà soát ngay</button></div>
          <div class="kb">Người dùng: <b id="c-user">${esc(cfg.userName || '(đang lấy từ tài khoản Pancake…)')}</b></div>
          <label>API key Gemini</label><input type="password" id="c-key" placeholder="dán key vào đây">
          <label>Model</label><input id="c-model">
          <label>Chọn đường truyền</label><select id="c-rtmain"><option value="gemini">Chính: Gemini – Dự phòng: Claude</option><option value="claude">Chính: Claude – Dự phòng: Gemini</option></select>
          <label>Khoá Claude (chỉ lưu trên máy này)</label><input type="password" id="c-ckey" placeholder="sk-ant-…">
          <label>Model Claude · lượt tối đa/ngày/máy</label><div style="display:flex;gap:6px"><input id="c-cmodel" style="flex:2"><input id="c-cmax" type="number" min="0" style="flex:1"></div>
          <label>Link Sheet bộ não (đã xuất bản)</label><input id="c-sheet">
          <label>Link Apps Script Pancake</label><input id="c-hook" placeholder="https://script.google.com/macros/s/…/exec">
          <label>Miễn phí ship cho đơn từ (đồng)</label><input id="c-freeship" type="number" min="0" step="10000">
          <label>Khách chờ quá (phút) thì panel nháy đỏ</label><input id="c-wait" type="number" min="1">
          <div class="kb" id="c-kb"></div>
          <div class="sc" id="c-sc"></div>
          <div class="row" style="margin-top:6px"><button class="b" id="c-ping">Thử Apps Script</button><button class="b" id="c-scrapenow">Cào ngay</button></div>
          <div class="foot" id="c-foot"></div>
          <div class="lg" id="tdg-log"></div>
        </div>
        <div class="cf2"><div class="dirty">● Bạn vừa thay đổi – nhớ bấm Lưu cấu hình</div><div class="row" style="margin-top:0"><button class="b p" id="c-save">✓ Lưu cấu hình</button><button class="b" id="c-reload">⟳ Tải lại kho</button></div></div>
      </div>`;
    document.body.appendChild(panel);
    const $ = (id) => panel.querySelector('#' + id);
    els = { hs: $('tdg-hs'), hsbtn: $('tdg-hsbtn'), upd: $('tdg-upd'), zact: $('tdg-zact'), br: $('tdg-br'), aib: $('tdg-aib'), wb: $('tdg-wb'), min: $('tdg-min'), tabGoi: $('tdg-tab-goi'), tabDon: $('tdg-tab-don'), ctx: $('tdg-ctx'), det: $('tdg-det'), detbtn: $('tdg-detbtn'), prev: $('tdg-prev'), next: $('tdg-next'), paneGoi: $('tdg-pane-goi'), paneDon: $('tdg-pane-don'), zone: $('tdg-zone'), zst: $('tdg-zst'), redo: $('tdg-redo'), lines: $('tdg-lines'), flag: $('tdg-flag'), fb: $('tdg-fb'), up: $('tdg-up'), down: $('tdg-down'), outreach: $('tdg-outreach'), chk: $('tdg-chk'), don: $('tdg-don'), copy: $('tdg-copy'), note: $('tdg-note'), donnotes: $('tdg-donnotes'), autonote: $('tdg-autonote'), err: $('tdg-err'), cfg: $('tdg-cfg'), log: $('tdg-log'), opt: [] };
    const applyW = () => { panel.style.width = panel.classList.contains('min') ? '' : Math.max(PW_MIN, Math.min(pwMax(), Number(cfg.panelW) || 470)) + 'px'; };
    applyW(); window.addEventListener('resize', applyW);
    const toggleMin = () => { panel.classList.toggle('min'); cfg.minimized = panel.classList.contains('min'); els.min.textContent = cfg.minimized ? '▴ Mở rộng' : '▾ Thu gọn'; applyW(); saveCfg(); render(); };
    els.min.textContent = cfg.minimized ? '▴ Mở rộng' : '▾ Thu gọn';
    els.min.onclick = (e) => { e.stopPropagation(); toggleMin(); };
    { const adv = $('tdg-adv'); const setAdv = () => { panel.classList.toggle('gon', !cfg.adv); adv.textContent = cfg.adv ? '◂ Bản gọn' : 'Bản nâng cao ▸'; }; setAdv(); adv.onclick = (e) => { e.stopPropagation(); cfg.adv = !cfg.adv; saveCfg(); setAdv(); log(cfg.adv ? 'Chuyển sang Bản nâng cao' : 'Chuyển sang Bản gọn', '', false); render(); }; }
    { const c3 = $('tdg-cfgbtn3'); if (c3) c3.onclick = (e) => { e.stopPropagation(); S.toggleCfg(); }; }
    els.hsbtn.onclick = (e) => { e.stopPropagation(); cfg.hsOpen = !cfg.hsOpen; saveCfg(); renderHs(); if (cfg.hsOpen && S.active) maybeProfile(S.active); };
    els.wb.onclick = (e) => { e.stopPropagation(); nextWaiting(); };
    els.hen = $('tdg-hen'); els.hen.onclick = (e) => { e.stopPropagation(); openHen(); };
    els.xl = $('tdg-xl'); els.xlbox = $('tdg-xlbox'); els.mk = $('tdg-mk'); els.xl.onclick = (e) => { e.stopPropagation(); S.xl.open = !S.xl.open; renderXl(); if (S.xl.open) xlLoad(true); };
    panel.querySelector('.hd').addEventListener('click', (e) => { if (panel.classList.contains('min') && e.target !== els.min && e.target !== els.wb) toggleMin(); });
    const rz = $('tdg-rz'); let rs = null;
    rz.addEventListener('mousedown', (e) => { rs = { x: e.clientX, w: panel.getBoundingClientRect().width }; rz.classList.add('on'); document.body.style.userSelect = 'none'; e.preventDefault(); });
    window.addEventListener('mousemove', (e) => { if (!rs) return; panel.style.width = Math.max(PW_MIN, Math.min(pwMax(), rs.w + (rs.x - e.clientX))) + 'px'; });
    window.addEventListener('mouseup', () => { if (!rs) return; rs = null; rz.classList.remove('on'); document.body.style.userSelect = ''; cfg.panelW = Math.round(panel.getBoundingClientRect().width); saveCfg(); });
    els.tabGoi.onclick = () => { S.tab = 'goi'; if (S.active) S.tabManual[S.active.convId] = true; render(); };
    els.tabDon.onclick = () => { S.tab = 'don'; if (S.active) S.tabManual[S.active.convId] = true; render(); };
    els.detbtn.onclick = () => { els.det.classList.toggle('show'); els.detbtn.textContent = els.det.classList.contains('show') ? 'thu gọn ▴' : 'chi tiết ▾'; renderDet(); };
    els.prev.onclick = prevConv; els.next.onclick = nextWaiting;
    els.redo.onclick = () => { if (S.active && S.active.page) resuggest(); else { S.err = 'Chưa mở hội thoại Zalo nào'; render(); } };
    els.up.onclick = () => feedback(true);
    els.down.onclick = () => { S.fb = S.fb ? null : { reasons: [], note: '' }; render(); };
    els.outreach.onclick = () => { S.outreach = S.outreach ? null : { san: 'Shopee', sao: '1', sp: '', lydo: '' }; render(); };
    els.copy.onclick = async () => { const t = els.don.value; learnDon(S.active, t); try { await navigator.clipboard.writeText(t); } catch (e) { els.don.select(); document.execCommand('copy'); } els.copy.textContent = '✓ Đã chép'; log('Đã chép tin tạo đơn', 'ok', false); setTimeout(() => { els.copy.textContent = '📋 Chép'; }, 1500); };
    els.imgsug = $('tdg-imgsug'); els.lark = $('tdg-lark'); els.larkst = $('tdg-larkst'); els.lark.onclick = (e) => { e.stopPropagation(); openLarkBox(); };
    els.note.onclick = async () => {
      const A = S.active; const b = els.note; if (!A || !A.page) return; if (b.dataset.busy) return;
      const t = els.don.value.trim(); if (!t) { b.textContent = '⚠ Tin đơn đang trống'; setTimeout(render, 2500); return; }
      if (/⚠ THIẾU/.test(t) && !confirm('Tin còn ô thiếu (⚠). Vẫn ghi vào ô Thông tin?')) return;
      b.dataset.busy = '1'; b.disabled = true; b.textContent = '⏳ Đang kiểm tra ghi chú…'; learnDon(A, t);
      let res = '';
      try {
        try { const d = await fetchMsgs(A.pid, A.convId, A.custId, 1); A.notes = d.notes; } catch (e) {}
        const cur = orderNoteOf(A);
        if ((A.notes || []).some((n) => norm(n.msg) === norm(t))) { res = '✅ Đã có sẵn – không ghi thêm'; log('Ghi chú đơn này đã có sẵn – không ghi thêm', 'ok', { conv: A.convId }); }
        else if (cur) { b.textContent = '⏳ Đang sửa ghi chú cũ…'; const ok = await editNote(A, cur, t); if (ok) { res = '✅ Đã sửa ghi chú'; log('Đã sửa ghi chú đơn', 'ok', { conv: A.convId, text: t }); } else { res = '⚠ Không sửa được'; log('Không sửa được ghi chú đơn – không tạo thêm', 'warn', { conv: A.convId }); alert('Không sửa được ghi chú đơn trên Pancake. Bạn bấm bút chì ✏ ở ghi chú trong ô Thông tin để sửa tay nhé.'); } }
        else { b.textContent = '⏳ Đang ghi…'; const ok = await postNote(A, t); res = ok ? '✅ Đã ghi ô Thông tin' : '⚠ Không ghi được – xem nhật ký'; }
        if (/^✅/.test(res)) { const m = noteMem[A.convId] || { order: '', at: 0 }; m.order = hash(norm(t)); m.at = Date.now(); noteMem[A.convId] = m; saveNoteMem(); }
      } catch (e) { res = '⚠ Lỗi: ' + e.message; log('Ghi ô Thông tin lỗi: ' + e.message, 'err'); }
      b.textContent = res; setTimeout(() => { delete b.dataset.busy; b.disabled = false; render(); }, 2500);
    };
    els.don.oninput = () => { if (S.active) S.donEdit[S.active.convId] = els.don.value; };
    // cấu hình
    const C = (id) => $(id);
    const fillCfg = () => { C('c-auto').checked = !!cfg.autoSuggest; C('c-fill').checked = !!cfg.autoFill; C('c-note').checked = !!cfg.autoNote; C('c-img').checked = !!cfg.readImages; C('c-blink').checked = !!cfg.blink; C('c-scrape').checked = !!cfg.scrape; C('c-learn').checked = !!cfg.learn; C('c-review').checked = !!cfg.selfReview; C('c-promo-smh').value = cfg.promoSMH || ''; C('c-promo-thhx').value = cfg.promoTHHX || ''; C('c-key').value = cfg.geminiKey; C('c-model').value = cfg.model; C('c-ckey').value = cfg.claudeKey || ''; C('c-rtmain').value = rtMain(); C('c-cmodel').value = cfg.claudeModel || DEFAULTS.claudeModel; C('c-cmax').value = cfg.claudeMax; C('c-sheet').value = cfg.sheetPub; C('c-hook').value = cfg.hook; C('c-wait').value = cfg.waitMin; C('c-freeship').value = cfg.freeshipMin; C('c-user').textContent = cfg.userName || '(đang lấy từ tài khoản Pancake…)'; els.cfg.classList.remove('isdirty'); renderCfgInfo(); };
    const cfgShow = (on) => { els.cfg.classList.toggle('show', on); if (on) fillCfg(); };
    const applyCfg = () => { const wasScrape = cfg.scrape; cfg.autoSuggest = C('c-auto').checked; cfg.autoFill = C('c-fill').checked; cfg.autoNote = C('c-note').checked; cfg.readImages = C('c-img').checked; cfg.blink = C('c-blink').checked; cfg.scrape = C('c-scrape').checked; cfg.learn = C('c-learn').checked; cfg.selfReview = C('c-review').checked; cfg.promoSMH = C('c-promo-smh').value.trim(); cfg.promoTHHX = C('c-promo-thhx').value.trim(); cfg.geminiKey = C('c-key').value.trim(); cfg.model = C('c-model').value.trim() || DEFAULTS.model; cfg.claudeKey = C('c-ckey').value.trim(); cfg.routeMain = C('c-rtmain').value === 'claude' ? 'claude' : 'gemini'; cfg.claudeModel = C('c-cmodel').value.trim() || DEFAULTS.claudeModel; cfg.claudeMax = Math.max(0, Number(C('c-cmax').value) || 0); if (C('c-cmax').value === '') cfg.claudeMax = DEFAULTS.claudeMax; cfg.sheetPub = C('c-sheet').value.trim() || DEFAULTS.sheetPub; cfg.hook = C('c-hook').value.trim(); cfg.waitMin = Number(C('c-wait').value) || DEFAULTS.waitMin; cfg.freeshipMin = Math.max(0, Number(C('c-freeship').value)); if (!C('c-freeship').value) cfg.freeshipMin = DEFAULTS.freeshipMin; saveCfg(); els.cfg.classList.remove('isdirty'); log('Đã lưu cấu hình', 'ok', false); if (cfg.scrape && !wasScrape) scrapeLoop(); if (cfg.hook) flushHook(); if (!S.kb) loadKB(true); render(); };
    panel.querySelector('.cb2').addEventListener('input', () => els.cfg.classList.add('isdirty')); panel.querySelector('.cb2').addEventListener('change', () => els.cfg.classList.add('isdirty'));
    C('tdg-cfgx').onclick = () => { if (els.cfg.classList.contains('isdirty') && !confirm('Có thay đổi chưa lưu. Đóng và bỏ thay đổi?')) return; cfgShow(false); };
    C('c-save').onclick = () => { applyCfg(); cfgShow(false); };
    C('c-reload').onclick = () => loadKB(true);
    C('c-ping').onclick = async () => { cfg.hook = C('c-hook').value.trim(); C('c-ping').textContent = '⏳'; const r = await hookPing(); C('c-ping').textContent = 'Thử Apps Script'; C('c-sc').textContent = 'Apps Script: ' + r; };
    C('c-scrapenow').onclick = () => { if (!S.scrape.on) { cfg.scrape = true; saveCfg(); scrapeLoop(); } else C('c-sc').textContent = 'Đang cào rồi · ' + S.scrape.stage; };
    S.toggleCfg = () => cfgShow(!els.cfg.classList.contains('show'));
    $('tdg-cfgbtn').onclick = S.toggleCfg; $('tdg-cfgbtn2').onclick = S.toggleCfg;
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keydown', (e) => { const t = e.target; if (t && /TEXTAREA|INPUT/.test(t.tagName) && !t.closest('#tdg')) S.typingAt = Date.now(); }, true);
    panel.addEventListener('click', (e) => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, val = t.dataset.val;
      if (act === 'pickopt') pickOpt(Number(val), true);
      else if (act === 'sendopt') sendOpt(Number(val));
      else if (act === 'wait') { const w = S.waiting.find((x) => x.convId === val); if (w) openConv(w.convId, w.name); }
      else if (act === 'reason' && S.fb) { const r = S.fb.reasons; const i = r.indexOf(val); if (i >= 0) r.splice(i, 1); else r.push(val); renderFb(true); }
      else if (act === 'fbsend' && S.fb) feedback(false, S.fb.reasons.join(', '), (els.fb.querySelector('#tdg-fbn') || {}).value);
      else if (act === 'fbclose') { S.fb = null; render(); }
      else if (act === 'orgo' && S.outreach) { const o = S.outreach; o.san = els.fb.querySelector('#tdg-osan').value; o.sao = els.fb.querySelector('#tdg-osao').value; o.sp = els.fb.querySelector('#tdg-osp').value.trim(); o.lydo = els.fb.querySelector('#tdg-oly').value.trim(); if (!o.sp) { alert('Nhập tên sản phẩm khách đánh giá'); return; } draftOutreach(o); }
      else if (act === 'orclose') { S.outreach = null; render(); }
      else if (act === 'notcust') { if (confirm('Đánh dấu "' + ((S.active || {}).name || '') + '" KHÔNG phải khách mua? Bot sẽ không soạn cho người này trên mọi máy.')) markNotCust(true); }
      else if (act === 'iscust') markNotCust(false);
      else if (act === 'forcedraft') { if (S.active) { S.force[S.active.convId] = true; resuggest(); } }
      else if (act === 'proactive') resuggest();
      else if (act === 'xlfill') xlFill(val);
      else if (act === 'xlxong') xlXong(val);
      else if (act === 'xlopen') xlOpen(val);
      else if (act === 'xlclose') { S.xl.open = false; renderXl(); }
      else if (act === 'relearn') { loadLessons(true).then(() => { renderCfgInfo(); }); }
      else if (act === 'adno') fillDecline(S.active, true);
      else if (act === 'godon') { if (S.active) { S.tab = 'don'; S.tabManual[S.active.convId] = true; render(); } }
      else if (act === 'golark') openLarkBox();
      else if (act === 'vid') attachVideo(val);
      else if (act === 'dxok') useDoiDx();
      else if (act === 'imgok') useImgInfo(true);
      else if (act === 'imgno') useImgInfo(false);
      else if (act === 'sendimg') sendImage(val);
      else if (act === 'editimg') openImgEditor(val);
      else if (act === 'addrmsg') { const sg = curSg(); const t = sg && addrMsg(sg.addr, sg.pron); const ta = chatBox(); if (t && ta) { const cur = (ta.value || '').trim(); if (cur && !isBotText(cur)) { S.err = 'Ô chat đang có chữ bạn gõ – gửi hoặc xoá trước rồi bấm lại'; render(); } else { setChat(ta, t); S.imgFill = S.imgFill || {}; S.imgFill[S.active.convId] = { kind: 'diachi', text: t, at: Date.now() }; log('Đã điền câu ' + (sg.addr.status === 'ok' ? 'xác nhận địa chỉ mới' : 'hỏi lại xã/phường mới') + ' vào ô chat', 'ok', false); } } }
      else if (act === 'hsrefresh') { if (S.active) { const pf = PROF[S.active.convId]; if (pf) pf.fullLast = '__'; buildProfile(S.active, 'nhân viên bấm ↻'); } }
      else if (act === 'opencross') { const x = (S.active && S.active.cross || []).find((y) => y.conv === val); openConv(val, x ? x.name : ''); }
      else if (act === 'reviewnow') { localStorage.removeItem(REV_KEY); selfReviewTick(true); }
    });
    render();
  }
  function onKey(e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.code || ''; const map = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };
    if (map[c] !== undefined) { e.preventDefault(); e.stopPropagation(); if (!aiBusyHere()) pickOpt(map[c], true); }
    else if (c === 'KeyR') { e.preventDefault(); els.redo.onclick(); }
    else if (c === 'KeyW') { e.preventDefault(); e.stopPropagation(); nextWaiting(); }
    else if (c === 'KeyQ') { e.preventDefault(); e.stopPropagation(); prevConv(); }
    else if (c === 'KeyK') { e.preventDefault(); e.stopPropagation(); S.toggleCfg(); }
  }
  function autosize(ta) { ta.style.height = 'auto'; ta.style.height = Math.max(38, ta.scrollHeight + 2) + 'px'; }

  function render() { if (!panel) return; renderHs(); renderHead(); renderCtx(); renderDet(); renderNav(); renderTabs(); renderZone(); renderFlag(); renderFb(); renderDon(); els.err.textContent = S.err ? '⚠ ' + S.err : ''; }
  function renderHs() {
    if (!panel || !els.hs) return; els.hsbtn.textContent = '👤 Hồ sơ khách ' + (cfg.hsOpen ? '▴' : '▾'); els.hsbtn.classList.toggle('on', !!cfg.hsOpen);
    els.hs.style.display = cfg.hsOpen && !panel.classList.contains('min') ? '' : 'none'; if (!cfg.hsOpen) return;
    const A = S.active; if (!A || !A.page) { els.hs.innerHTML = '<div class="hsx">Mở một khách Zalo để xem hồ sơ</div>'; return; }
    const v = profileView(A); const lp = v.lp; const pf = v.pf; const busy = S.hsBusy === A.convId;
    const row = (lab, val, cls) => val ? `<div class="hr"><span>${lab}</span><span class="${cls || ''}">${esc(val)}</span></div>` : ''; // 1.3.4: mục trống thì không hiện
    const mk = ((SPXD[A.convId] || {}).ma || []); const mkL = (l) => [...new Set(mk.filter((x) => x.loai === l).map((x) => x.ma))]; // 1.4.5: bỏ trùng
    const mkHtml = mk.length ? `<div class="hr"><span>🔑 Mã khách</span><span>${[mkL('sdt').map(esc).join(', '), mkL('shopee').concat(mkL('tiktok')).map((m) => 'đơn ' + esc(m)).join(', '), mkL('spx').map((m) => `<a href="${trackUrl(esc(m))}" target="_blank" title="Mở trang tra cứu SPX">${esc(m)}</a>`).join(', ')].filter(Boolean).join(' · ')}</span></div>` : '';
    const buy = lp.orders.filter((o) => !o.doi), fix = lp.orders.filter((o) => o.doi); const tong = buy.reduce((a, o) => a + (o.tien || 0), 0);
    const cross = (A.cross || []).map((x) => `<div class="hcross">🔁 Khách này cũng nhắn <b>Zalo ${esc(x.br)}</b> (${esc(x.name || '')}) – ${x.orders ? 'đã mua ' + x.orders + ' đơn' : 'đã hỏi, chưa thấy đơn'}${x.lastT ? ' · gần nhất ' + esc(dmy(x.lastT)) : ''} <a data-act="opencross" data-val="${esc(x.conv)}">mở</a></div>`).join('');
    let secN = 0; const sec = (t, body) => String(body || '').trim() ? `<div class="hsec"><div class="ht">${++secN}. ${t}</div>${body}</div>` : '';
    const html = [
      `<div class="hh"><b>👤 ${esc(A.name || '')}</b><span class="hu">${S.hsStage ? esc(S.hsStage) : busy ? '⏳ đang tóm tắt toàn bộ lịch sử…' : pf.at ? 'cập nhật ' + fmtT(pf.at) + ' ' + dmy(pf.at) : 'chưa tóm tắt'}</span><a data-act="hsrefresh" title="Tóm tắt lại toàn bộ lịch sử (1 lượt AI)">↻</a></div>`,
      cross,
      `<div class="hsrc">Đã đọc ${lp.nMsg} tin${lp.first ? ' từ ' + esc(dmy(lp.first)) : ''}${pf.fullN ? ' · hồ sơ AI làm từ ' + pf.fullN + ' tin' : ''}</div>`,
      (v.dan_rieng || lp.dan.length) ? `<div class="hdan"><b>📦 Khách dặn riêng</b>${v.dan_rieng ? `<div>${esc(v.dan_rieng)}</div>` : ''}${lp.dan.length ? `<details${v.dan_rieng ? '' : ' open'}><summary>Tin gốc (${lp.dan.length})</summary>${lp.dan.map((x) => `<div class="hq">${esc(x.d)} ${x.k ? 'Khách' : 'Shop'}: ${esc(x.text)}</div>`).join('')}</details>` : ''}</div>` : '',
      sec('Nhận diện', row('Khách', lp.first ? `${lp.orders.length || lp.days > 1 ? 'Khách quen' : 'Khách mới'} – nhắn từ ${dmy(lp.first)} (${lp.days} ngày có nhắn)` : '') + row('Xưng hô', v.xung_ho) + row('Tên nhận hàng · SĐT', [lp.ten, lp.phones.join(', ')].filter(Boolean).join(' · ')) + row('Địa chỉ đã dùng', lp.addrs.slice(-2).join(' | ')) + mkHtml + (lp.codes.length && !mk.length ? row('Mã đơn sàn khách gửi', lp.codes.slice(-3).map((c) => c.ma + ' (' + c.d + ')').join(', ')) : '')),
      sec(`Đã mua · ${buy.length} đơn${tong ? ' · khoảng ' + money(tong) : ''}`, buy.length ? buy.slice(-6).map((o) => `<div class="hr"><span>${esc(o.d)} · ${esc(o.kenh)}</span><span>${esc(o.viec.split('\n').join(' + ').slice(0, 120))}${o.qua ? ' · ' + esc(o.qua) : ''}${o.thu ? ' · ' + esc(o.thu.slice(0, 40)) : ''}</span></div>`).join('') : ''),
      sec('Số đo &amp; sở thích', row('Cổ tay', v.co_tay, 'ok') + row('Size đang đeo', v.size) + row('Mua cho ai', v.mua_cho_ai) + row('Mệnh / tuổi', v.menh) + row('Tầm giá', v.tam_gia) + row('Đang quan tâm', v.quan_tam)),
      sec('Bảo hành · đổi trả', (fix.length ? fix.map((o) => `<div class="hr"><span>${esc(o.d)}</span><span>${esc(o.viec.split('\n')[0].slice(0, 110))}</span></div>`).join('') : '') + (v.bao_hanh ? `<div class="hpre">${esc(v.bao_hanh)}</div>` : '')),
      sec('Việc đang dở', row('Shop đã hứa / khách đang chờ', v.viec_dang_do, 'no')),
      sec('Dòng thời gian (cũ → mới)', v.tl.length ? `<div class="htl">${v.tl.slice(-12).map((x) => `<div class="hev">${esc(x)}</div>`).join('')}</div>` : (busy ? '<div class="mu">đang tóm tắt…</div>' : '')),
      v.luu_y ? `<div class="hwarn">⚠ ${esc(v.luu_y)}</div>` : '',
    ].join('');
    if (els.hs.dataset.h !== html) { els.hs.dataset.h = html; els.hs.innerHTML = html; }
  }
  function renderHead() {
    const A = S.active; const page = A && A.page;
    els.br.style.display = page ? '' : 'none'; els.br.textContent = page ? 'Zalo ' + page.short : '';
    if (els.upd) { els.upd.style.display = S.newVer ? '' : 'none'; els.upd.textContent = '⬆ Cập nhật ' + S.newVer; els.upd.title = (S.newWhat ? 'Bản mới có: ' + S.newWhat + '\n' : '') + (window.__TDGP_LOADER ? 'Bot sẽ tự cập nhật khi máy rảnh – bấm để cập nhật ngay' : 'Bấm để cài bản mới'); els.upd.removeAttribute('href'); els.upd.onclick = (e) => { e.preventDefault(); e.stopPropagation(); doUpdateNow(); }; }
    const n = S.waiting.length; const late = S.waiting.some((w) => w.min >= cfg.waitMin);
    els.wb.className = 'wb' + (n ? ' on' : '') + (late ? ' red' : ''); els.wb.textContent = n ? `⏳ ${n} khách chờ` : '';
    if (els.hen) { const hd = henDue(); els.hen.className = 'wb hen' + (hd.length ? ' on' : ''); els.hen.textContent = hd.length ? `⏰ ${hd.length} khách hẹn chưa gửi` : ''; els.hen.title = hd.map((p) => `${p.name || ''}: ${p.hen.viec}${p.hen.luc ? ' (' + p.hen.luc + ')' : ''}`).join('\n') + (hd.length ? '\nBấm để mở khách đầu tiên và điền sẵn câu nhắc' : ''); }
    if (els.xl) { const xn = xlCon().length; els.xl.className = 'wb xl' + (xn ? ' on' : ''); els.xl.textContent = xn ? `🚚 ${xn} đơn` : ''; els.xl.title = xn ? `${xn} đơn SPX cần xử lý – bấm để xem` : ''; }
    els.aib.className = 'aib' + (S.busy ? ' on' : '');
    const typing = Date.now() - S.typingAt < 30000;
    panel.className = (cfg.minimized ? 'min ' : '') + (cfg.adv ? '' : 'gon ') + (S.tab === 'don' ? 'ondon ' : '') + (cfg.blink && !typing ? (aiBusyHere() ? 's-ai' : late ? 's-late' : n ? 's-wait' : '') : (aiBusyHere() ? 's-ai still' : late ? 's-late still' : n ? 's-wait still' : ''));
    if (!cfg.minimized) panel.classList.remove('min');
    if (page) panel.classList.add(page.short === 'THHX' ? 'b-thhx' : 'b-smh');
  }
  function renderCtx() {
    if (!panel || !els.ctx) return;
    const A = S.active; const sg = curSg();
    if (!A) { els.ctx.innerHTML = '<span class="chip">Chưa mở hội thoại nào</span>'; return; }
    if (!A.page) { els.ctx.innerHTML = `<span class="chip bad">Hội thoại này không thuộc 2 Zalo (${/^\d+$/.test(A.pid) ? 'Facebook' : 'kênh khác'}) → bot bỏ qua</span>`; return; }
    const nick = domNick(); const okNick = !nick || !A.name || similarity(nick, A.name) >= 0.6;
    const info = A.info || {};
    const chip = (html, cls, title) => `<span class="chip${cls ? ' ' + cls : ''}" title="${esc(title || '')}">${html}</span>`;
    const pendN = (A.msgs || []).length ? (() => { let i = A.msgs.length; while (i > 0 && A.msgs[i - 1].k) i--; return A.msgs.length - i; })() : 0;
    const pendAtt = pendN ? A.msgs.slice(-pendN).flatMap((m) => m.att.map((a) => a.type)) : [];
    els.ctx.innerHTML = [
      chip(`<b>${esc(A.name || '…')}</b> ${okNick ? '✓' : '✗ khung chat là ' + esc(nick)}`, okNick ? '' : 'bad'),
      chip(esc(A.page.short) + ' · Zalo', '', A.page.brand),
      sg && sg.tinh ? chip(esc(sg.tinh.slice(0, 48)), '', sg.tinh) : '',
      chip('gọi: ' + esc((sg && sg.pron) || 'bạn')),
      info.ma ? chip('mã đơn ' + esc(info.ma), 'ok') : '',
      info.track && !info.ma ? chip('⚠ mã vận đơn ' + esc(info.track) + ' – cần mã đơn hàng', 'bad') : '',
      (A.notes || []).length ? chip('📝 ' + A.notes.length + ' ghi chú', '', A.notes.map((n) => n.msg).join('\n---\n')) : '',
      S.kb && !S.kb.hasPancake ? chip('kiến thức tạm', 'att', 'Chưa có bộ não Pancake – đang dùng kho sàn + quy tắc Zalo') : '',
      pendAtt.length ? chip('📎 Khách gửi: ' + esc(pendAtt.join(', ')), 'att') : '',
      sg && sg.handoff ? chip('nên chuyển người', 'bad', sg.lydo) : '',
      (A.cross || []).length ? chip('🔁 ' + esc(A.cross.map((x) => x.br + (x.orders ? ' đã mua ' + x.orders + ' đơn' : ' đã hỏi')).join(', ')), 'att', 'Trùng SĐT với khách bên Zalo kia – bấm 👤 Hồ sơ khách để xem') : '',
    ].filter(Boolean).join('');
  }
  function renderDet() {
    if (!els.det.classList.contains('show')) return;
    const A = S.active; const sg = curSg(); const info = (A && A.info) || {};
    els.det.innerHTML = [
      A && A.page ? `<div><b>Đã trích:</b> ${['ten', 'sdt', 'dc', 'viec'].map((k) => info[k] ? '✓' : '✗').join(' ')} tên/SĐT/địa chỉ/sản phẩm${info.from && info.from.length ? ' · từ ' + esc([...new Set(info.from)].join(', ')) : ''}</div>` : '',
      sg && sg.img ? `<div><b>Ảnh khách gửi:</b> ${esc(sg.img)}</div>` : '',
      sg ? `<div><b>AI:</b> ${esc(sg.model)} · ${sg.sec} giây</div>` : '',
      sg && sg.handoff ? `<div><b>Bot đề nghị chuyển người:</b> ${esc(sg.lydo)}</div>` : '',
      S.waiting.length ? `<div><b>Đang chờ:</b> ${S.waiting.slice(0, 8).map((w) => `<a class="w" data-act="wait" data-val="${esc(w.convId)}" title="${esc(w.snippet)}">${esc(w.name)} ${w.min}p</a>`).join('')}${S.waiting.length > 8 ? ' +' + (S.waiting.length - 8) : ''}</div>` : '',
      `<div><b>Kho:</b> ${esc(S.kbStatus)} · ${PAIRS.length} cặp chat cũ (${PSTAT.chot} đã chốt đơn) · ${allLessons().length} bài học từ nhân viên</div>`,
      sg && sg.nhom ? `<div><b>Nhóm:</b> ${esc(sg.nhom)}</div>` : '',
    ].filter(Boolean).join('') || 'Chưa có thêm thông tin';
  }
  function renderNav() {
    const cur = S.active && S.active.convId; const w = S.waiting.find((x) => x.convId !== cur);
    const thl = S.waiting.some((x) => x.spx === 'thuhoiloi' && x.convId !== cur);
    els.next.className = 'nx' + (w ? '' : ' none') + (thl ? ' xlnhay' : '');
    els.next.innerHTML = w ? `<span>Khách chờ tiếp ▸</span><small>${w.spx === 'thuhoiloi' ? '🔴 SPX chưa lấy được hàng · ' : w.spx ? '🚚 ' : ''}${esc(w.name)}${w.spx ? '' : ' · ' + w.min + 'p'} · ${w.short}</small>` : `<span>✓ Không có khách chờ</span><small>${S.waiting.length ? '' : 'đang theo dõi 2 Zalo'}</small>`;
    els.prev.disabled = !S.hist.length;
  }
  function renderTabs() { panel.classList.toggle('ondon', S.tab === 'don'); els.tabGoi.classList.toggle('on', S.tab === 'goi'); els.tabDon.classList.toggle('on', S.tab === 'don'); els.paneGoi.style.display = S.tab === 'goi' ? '' : 'none'; els.paneDon.style.display = S.tab === 'don' ? '' : 'none'; }
  function renderZone() {
    const sg = curSg(); const busy = aiBusyHere(); const secs = Math.round((Date.now() - S.busyAt) / 1000);
    els.zone.className = 'zone ' + (busy ? 'ai' : sg ? '' : 'idle');
    els.redo.disabled = busy || !S.active || !S.active.page;
    if (busy) els.zst.className = 'zst ai', els.zst.innerHTML = `<span class="dt"></span>${S.stage === 'nghe thoại' ? 'ĐANG NGHE TIN THOẠI' : 'AI ĐANG SOẠN 3 PHƯƠNG ÁN'}${/^Claude/.test(S.aiModel || '') ? ' (Claude' + (rtMain() === 'claude' ? '' : ' dự phòng') + ' · ' + claudeTinh().n + '/' + claudeTinh().max + ' lượt hôm nay)' : S.aiModel && rtMain() === 'claude' ? ' (Gemini dự phòng)' : S.aiModel && S.aiModel !== cfg.model ? ' (dự phòng)' : ''}<span class="sec">${secs}s</span>`;
    else if (!S.active) els.zst.className = 'zst', els.zst.innerHTML = 'Mở một khách Zalo bên trái (hoặc bấm "Khách chờ tiếp") để bắt đầu';
    else if (!S.active.page) els.zst.className = 'zst', els.zst.innerHTML = 'Hội thoại này không phải Zalo SMH/THHX';
    else if (notCust[S.active.convId] && !S.force[S.active.convId]) els.zst.className = 'zst', els.zst.innerHTML = isAdConv(S.active.convId) ? `🚫 CHÀO MỜI DỊCH VỤ / QUẢNG CÁO<span class="h">câu từ chối: "${esc(DECLINE_AD)}" · bấm nút bên dưới để điền vào ô chat</span>` : `🚫 KHÔNG PHẢI KHÁCH MUA HÀNG<span class="h">${esc(notCust[S.active.convId])} · bot không soạn, không tính khách chờ</span>`;
    else if (!sg && S.active.closed) els.zst.className = 'zst sent', els.zst.innerHTML = `✓ KHÁCH ĐÃ KẾT THÚC<span class="h">khách nhắn cảm ơn / ok / sticker – không cần trả lời</span>`;
    else if (sg && sg.staffReplied && !sg.sent) els.zst.className = 'zst sent', els.zst.innerHTML = `✓ NHÂN VIÊN ĐÃ TỰ TRẢ LỜI<span class="h">khách nhắn tiếp bot sẽ soạn tiếp · ↻ để soạn lại</span>`;
    else if (sg && sg.sent) els.zst.className = 'zst sent', els.zst.innerHTML = `✓ ĐÃ GỬI phương án ${sg.sent}<span class="h">chờ khách nhắn tiếp</span>`;
    else if (sg) els.zst.className = 'zst ok', els.zst.innerHTML = `✓ ĐÃ SOẠN lúc ${fmtT(sg.at)} · ${sg.sec}s<span class="h">Alt+1/2/3 đổi câu · Enter gửi</span>`;
    else if (S.err) els.zst.className = 'zst err', els.zst.textContent = '⚠ ' + S.err.slice(0, 120);
    else els.zst.className = 'zst', els.zst.textContent = (S.active.msgs && S.active.msgs.length && !S.active.msgs[S.active.msgs.length - 1].k) ? 'Shop đang là người nhắn cuối – khách nhắn tiếp bot sẽ soạn · ↻ để soạn ngay' : 'Chưa có câu gợi ý – bấm ↻ Soạn lại nếu cần';
    if (S.active && sg && !busy) xlInject(S.active, sg);
    renderLines(busy, sg);
    const A = S.active; const z = [];
    if (A && A.page && !busy) {
      const nc = notCust[A.convId] && !S.force[A.convId];
      const ended = !sg && (A.closed || (A.msgs && A.msgs.length && !A.msgs[A.msgs.length - 1].k));
      if (nc) z.push((isAdConv(A.convId) ? '<button class="p" data-act="adno" title="Điền vào ô chat: ' + esc(DECLINE_AD) + '">✍ Câu từ chối</button>' : '') + '<button class="p" data-act="forcedraft">Vẫn soạn</button><button data-act="iscust">✓ Là khách mua</button>');
      else { if (ended) z.push('<button class="p" data-act="proactive">✍ Soạn câu nhắn chủ động</button>'); z.push('<button data-act="notcust" title="Nhân viên nội bộ, nhà cung cấp, quảng cáo… – bot sẽ nhớ cho mọi máy">🚫 Không phải khách</button>'); }
    }
    if (A && A.page && !busy) { const h = imgHint(A, sg); const ib = (k, lab) => `<button class="${h[k] ? 'p ib' : 'ib'}" data-act="sendimg" data-val="${k}" ${S.sending ? 'disabled' : ''} title="Đưa ${IMG[k].label} + câu kèm vào ô chat để bạn xem lại rồi gửi">${h[k] ? '⭐ ' : ''}📎 ${lab}</button>`; const pen = (k) => `<button class="pen" data-act="editimg" data-val="${k}" title="Đổi ảnh / sửa câu kèm cho Zalo ${A.page.short}">✏️</button>`; if (sg && sg.addr) z.push(`<button class="ib p" data-act="addrmsg" title="${esc(sg.addr.status === 'ok' ? 'Khách gửi địa chỉ cũ: ' + sg.addr.old + ' → mới: ' + sg.addr.neu : 'Xã cũ đã tách, cần hỏi khách xã/phường mới')}">📍 ${sg.addr.status === 'ok' ? 'Xác nhận địa chỉ mới' : 'Hỏi xã/phường mới'}</button>`); z.push(`<span class="ibw">${hasImg(A.page.short, 'dotay') ? ib('dotay', 'Ảnh đo tay') : `<button class="ib off" data-act="editimg" data-val="dotay" title="Zalo ${A.page.short} chưa có ảnh đo tay – bấm để chọn ảnh">📎 Ảnh đo tay</button>`}${pen('dotay')}</span><span class="ibw">${ib('qr', 'Mã QR chuyển khoản')}${pen('qr')}</span>`); const vh = vidHint(A); if (A.page.short === 'SMH' || A.page.short === 'THHX') z.push(Object.keys(VIDS).map((k) => `<button class="${vh[k] ? 'p ib' : 'ib'}" data-act="vid" data-val="${k}" ${S.sending ? 'disabled' : ''} title="Mở Video và tài liệu, chọn video + điền câu kèm vào ô chat – bạn xem lại rồi tự bấm Gửi">${vh[k] ? '⭐ ' : ''}🎬 ${VIDS[k].label}</button>`).join('')); if (S.imgStage) z.push(`<span class="mini">${esc(S.imgStage)}</span>`); }
    if (A && A.page && !busy) { const ck = ckLine(A); if (ck) z.unshift(ck); const sp = spxLine(A); if (sp) z.unshift(sp); spxLoad(A); }
    if (A && A.page && !busy && sg) { if (sg.imgInfo && (sg.imgInfo.ten || sg.imgInfo.sdt || sg.imgInfo.dc || sg.imgInfo.ma || sg.imgInfo.cu || sg.imgInfo.dxViec)) z.push('<button class="p ib gonly" data-act="godon" title="Mở thẻ Đơn để kiểm tra thông tin đọc từ ảnh">📷 Thông tin từ ảnh – kiểm tra</button>'); if (donComplete(sg.don)) z.push('<button class="p ib gonly" data-act="golark" title="Mở hộp Gửi Lark (xem trước rồi mới gửi)">📦 Đủ thông tin – Gửi Lark</button>'); }
    const zh = z.join(''); if (els.zact.innerHTML !== zh) els.zact.innerHTML = zh;
  }
  function renderLines(busy, sg) {
    if (busy) { if (els.lines.dataset.at !== 'busy') { els.lines.dataset.at = 'busy'; els.lines.innerHTML = [1, 2, 3].map((i) => `<div class="o sk"><div class="k">${i}<small>Alt</small></div><div class="t"></div><button class="s" disabled>Gửi</button></div>`).join(''); els.opt = []; } return; }
    if (!sg) { if (els.lines.dataset.at !== 'none') { els.lines.dataset.at = 'none'; els.lines.innerHTML = ''; els.opt = []; } return; }
    if (els.lines.dataset.at !== String(sg.at)) {
      els.lines.dataset.at = String(sg.at);
      els.lines.innerHTML = sg.opts.map((o, i) => `<div class="o" data-i="${i}"><button class="k" data-act="pickopt" data-val="${i}" title="Điền phương án ${i + 1} vào ô chat (Alt+${i + 1})">${i + 1}<small>Alt</small></button><div class="t"><div class="tg"><span>${esc(o.kieu)}</span><span class="inb">● đang trong ô chat</span></div><textarea>${esc(o.text)}</textarea></div><button class="s" data-act="sendopt" data-val="${i}" title="Gửi luôn phương án ${i + 1}">Gửi</button></div>`).join('');
      els.opt = [...els.lines.querySelectorAll('textarea')];
      els.opt.forEach((ta, i) => {
        autosize(ta);
        ta.oninput = () => { autosize(ta); sg.opts[i].text = ta.value; if (sg.cur === i) { const cb = chatBox(); if (cb && isBotText(cb.value)) setChat(cb, ta.value); } };
        ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); pickOpt(i, true); } };
        ta.onfocus = () => { if (sg.cur !== i && !sg.sent) pickOpt(i, true, true); };
      });
      els.lines.querySelectorAll('.o').forEach((b) => { b.addEventListener('click', (e) => { if (e.target.closest('button') || e.target.closest('textarea')) return; pickOpt(Number(b.dataset.i), true); }); });
    }
    els.lines.querySelectorAll('.o').forEach((box, i) => { const o = sg.opts[i]; if (!o) return; box.classList.toggle('cur', sg.cur === i && !sg.sent && !sg.staffReplied); box.classList.toggle('dim', (!!sg.sent && !o.sent) || !!sg.staffReplied); box.classList.toggle('sent', !!o.sent); const b = box.querySelector('.s'); b.textContent = o.sent ? '✓' : S.sending ? '…' : 'Gửi'; b.disabled = !!o.sent || S.sending; });
  }
  function renderFlag() {
    const sg = curSg(); const A = S.active; const info = (A && A.info) || {};
    const parts = [];
    if (info.track && !info.ma) parts.push(`<div class="flag red">Khách gửi mã vận đơn ${esc(info.track)} → cần xin mã đơn hàng trên app</div>`);
    if (sg && sg.bh) parts.push(`<div class="flag">Bảo hành: ${esc(sg.bh)}</div>`);
    if (sg && donComplete(sg.don) && S.tab === 'goi') parts.push(`<div class="flag">📦 Đã đủ thông tin lên đơn – xem thẻ "Đơn &amp; Bảo hành"</div>`);
    els.flag.innerHTML = parts.join('');
  }
  function renderFb(force) {
    const html = [];
    if (S.fb) {
      if (!force && document.activeElement && els.fb.contains(document.activeElement)) return;
      html.push(`<div class="fbx"><h4>👎 Bot sai ở đâu?<a data-act="fbclose" style="cursor:pointer">✕</a></h4>${['Sai kiến thức', 'Sai giá', 'Sai giọng', 'Sai xưng hô', 'Dài quá', 'Không đúng ý khách', 'Sai thông tin đơn', 'Khác'].map((r) => `<span class="opt${S.fb.reasons.includes(r) ? ' on' : ''}" data-act="reason" data-val="${r}">${r}</span>`).join('')}<input type="text" id="tdg-fbn" placeholder="Câu đúng phải là… (bot sẽ học câu này cho lần sau)" value="${esc(S.fb.note)}"><div class="row" style="margin-top:2px"><button class="b p" data-act="fbsend">Gửi phản hồi</button><button class="b" style="flex:0 0 70px" data-act="fbclose">Huỷ</button></div></div>`);
    }
    if (S.outreach) {
      if (!force && document.activeElement && els.fb.contains(document.activeElement)) return;
      const o = S.outreach;
      html.push(`<div class="fbx" style="border-color:#f59e0b;background:#fffbeb"><h4 style="color:#92400e">✉ Tin Shop chủ động nhắn khách đánh giá xấu<a data-act="orclose" style="cursor:pointer">✕</a></h4><div class="row" style="margin-top:0"><select id="tdg-osan"><option${o.san === 'Shopee' ? ' selected' : ''}>Shopee</option><option${o.san === 'Tiktok' ? ' selected' : ''}>Tiktok</option></select><select id="tdg-osao"><option>1</option><option>2</option><option>3</option></select><span class="mini">sao</span></div><input type="text" id="tdg-osp" placeholder="Sản phẩm khách đánh giá (vd 108 trầm chuẩn 6li)" value="${esc(o.sp)}"><input type="text" id="tdg-oly" placeholder="Lý do khách ghi (nếu có)" value="${esc(o.lydo)}"><div class="row" style="margin-top:2px"><button class="b p" data-act="orgo">Soạn 3 phương án</button></div></div>`);
    }
    els.fb.innerHTML = html.join('');
    if (S.outreach) { const s = els.fb.querySelector('#tdg-osao'); if (s) s.value = S.outreach.sao; }
  }
  function renderDon() {
    const A = S.active; const sg = curSg();
    if (!A || !A.page) { els.chk.innerHTML = '<li>Mở một khách Zalo để xem thông tin đơn</li>'; if (document.activeElement !== els.don) els.don.value = ''; els.donnotes.textContent = ''; return; }
    const d = donOf(A); const info = A.info || {};
    const li = (lab, v, miss) => `<li><span>${lab}</span>${v ? `<span class="okk" title="${esc(v)}">✓ ${esc(String(v).split('\n')[0].slice(0, 34))}</span>` : `<span class="no">✗ ${miss || 'thiếu'}</span>`}</li>`;
    els.chk.innerHTML = li('Mã đơn sàn', d.ma, info.track ? 'khách gửi mã vận đơn' : 'chưa có (đơn mới thì bỏ qua)') + li('Tên', d.ten) + li('SĐT', d.sdt) + li('Địa chỉ', d.dc) + addrRow(curSg()) + li('Sản phẩm / việc', d.viec) + `<li><span>Ngày đặt · đã đánh giá</span><span class="mini">bản 2.0 tự tra sàn</span></li>`;
    const txt = S.donEdit[A.convId] !== undefined ? S.donEdit[A.convId] : orderText(d, A.page, A);
    if (document.activeElement !== els.don && els.don.value !== txt) els.don.value = txt;
    const ns = (A.notes || []); const cur = orderNoteOf(A);
    if (!els.note.dataset.busy) els.note.textContent = cur ? '📝 Sửa ghi chú đơn' : '📝 Ghi ô Thông tin';
    els.donnotes.innerHTML = ns.length ? `Ghi chú đã có (${ns.length})${cur ? ' · bot sẽ sửa ghi chú đơn hiện có, không tạo thêm' : ''}: ${ns.slice(-3).map((n) => esc(n.msg.split('\n')[0].slice(0, 40))).join(' · ')}` : 'Chưa có ghi chú ở ô Thông tin · đủ tên/SĐT/địa chỉ/sản phẩm bot mới ghi';
    els.autonote.textContent = 'Tự ghi ô Thông tin: ' + (cfg.autoNote ? 'BẬT' : 'tắt');
    if (els.larkst) { const lk = (PROF[A.convId] || {}).lark; els.larkst.innerHTML = !lk ? '' : lk.stale ? `<span style="color:#dc2626;font-weight:700">⚠ Đơn đã gửi Lark lúc ${esc(fmtAt(lk.at))} – thông tin vừa đổi, bấm Gửi Lark lại</span>` : `<span class="okk">✓ Đã gửi Lark lúc ${esc(fmtAt(lk.at))}${lk.who ? ' (' + esc(lk.who) + ')' : ''}${lk.n > 1 ? ' · ' + lk.n + ' lần' : ''}</span>`; }
    if (els.imgsug) { const ii = sg && sg.imgInfo; els.imgsug.innerHTML = !ii || !(ii.ten || ii.sdt || ii.dc || ii.ma || ii.cut || ii.cu || ii.dxViec) ? '' : `<div class="is-h">📷 Đọc từ ảnh khách gửi – kiểm tra rồi bấm ✓</div>${[['ten', 'Tên'], ['sdt', 'SĐT'], ['dc', 'Địa chỉ'], ['ma', 'Mã vận đơn']].filter(([k]) => ii[k]).map(([k, l]) => `<div><span>${l}:</span> <b>${esc(ii[k])}</b></div>`).join('')}${ii.cut ? `<div class="is-cut">Địa chỉ trong ảnh bị cắt: "${esc(ii.cut.slice(0, 80))}" → đã soạn câu nhờ khách gửi đủ địa chỉ</div>` : ''}${ii.ten || ii.sdt || ii.dc || ii.ma ? '<div class="row" style="margin-top:5px"><button class="b p" data-act="imgok">✓ Dùng thông tin này</button><button class="b" data-act="imgno">✕ Bỏ</button></div>' : ''}${ii.cu ? `<div style="margin-top:5px"><span>Đơn cũ:</span> <b>${esc(ii.cu)}</b></div>` : ''}${ii.dxViec ? `<div><span>Đề xuất đổi:</span> <b>${esc(ii.dxViec)}${ii.dxThu ? ' · ' + esc(ii.dxThu) : ''}</b></div><div class="row" style="margin-top:5px"><button class="b p" data-act="dxok">✓ Dùng đề xuất</button></div>` : ''}`; }
  }
  function addrRow(sg) {
    const a = sg && sg.addr; if (!a) return '';
    if (a.status === 'ok') return `<li class="adr"><span>📍 Địa chỉ cũ → mới</span><span class="mini">${esc(a.old)} → <b>${esc(a.neu)}</b>${a.stale ? ' <span style="color:#b45309">⚠ tên xã có thể đã đổi sau 2025, kiểm tra lại</span>' : ''} <button class="ib" data-act="addrmsg">💬 Câu xác nhận</button></span></li>`;
    return `<li class="adr"><span>⚠ Xã cũ đã tách</span><span class="mini">${esc(a.oldWard)} cũ nay thuộc ${a.opts.map((o) => esc(wardShow(o.ward))).join(' hoặc ')} – chưa đổi được <button class="ib" data-act="addrmsg">💬 Câu hỏi khách</button></span></li>`;
  }
  function renderCfgInfo() { if (!panel) return; const sc = S.scrape; const k = panel.querySelector('#c-kb'); if (k) k.textContent = 'Kho tri thức: ' + S.kbStatus + ' · Địa giới: ' + (AD.map ? (AD.ver || 'bản 2025') + (AD.at ? ' (tải ' + new Date(AD.at).toLocaleDateString('vi-VN') + ')' : '') : 'chưa tải'); const e = panel.querySelector('#c-sc'); if (e && !/Apps Script:/.test(e.textContent)) e.innerHTML = `<b>Cào dữ liệu</b>: ${cfg.scrape ? (sc.on ? '● đang chạy' : 'chờ') : 'đã tắt'} · ${esc(sc.stage)}<br>Hội thoại ${sc.done}/${sc.total} · ${sc.msgs} tin · chờ gửi Sheet ${sc.unsynced}${sc.last ? ' · lượt cuối ' + sc.last : ''}${sc.err ? `<br><span class="no">Lỗi gần nhất: ${esc(sc.err)}</span>` : ''}`; const f = panel.querySelector('#c-foot'); if (f) f.textContent = `Người dùng: ${cfg.userName || '?'} · ${TITLE}${S.newVer ? ' · có bản mới ' + S.newVer : ''} · ${nkTom()}`; const li = panel.querySelector('#c-learninfo'); if (li) { const all = allLessons(); li.innerHTML = `<b>Tự học</b>: ${all.length} bài học (${all.filter((l) => l.type === 'mẫu câu').length} mẫu câu · ${all.filter((l) => l.type === 'sửa sai').length} sửa sai · ${all.filter((l) => l.type === 'sửa đơn').length} sửa đơn · ${Object.keys(notCust).length} không phải khách)${LEARN.local.length ? ' · ' + LEARN.local.length + ' bài chưa lên Sheet' : ''}<br>Chat cũ: ${PAIRS.length} cặp · ${PSTAT.chot} dẫn tới chốt đơn · ${PSTAT.vui} khách hài lòng · ${PSTAT.xau} bị loại<br>Rà soát gần nhất: ${esc(localStorage.getItem(REV_KEY) || 'chưa')}${LEARN.at ? ' · tải bài học lúc ' + fmtT(LEARN.at) : ''}`; } }
  function renderLog() { if (!els.log) return; els.log.innerHTML = S.log.slice(0, 60).map((l) => `<div class="${l.cls}">${l.t} ${esc(l.msg)}</div>`).join(''); }

  // ===================== NGƯỜI DÙNG = TÀI KHOẢN PANCAKE =====================
  async function loadUser() { try { const j = await api('/api/v1/users/me'); const n = j && j.data && j.data.name; if (n && n !== cfg.userName) { cfg.userName = n; saveCfg(); renderCfgInfo(); const u = panel && panel.querySelector('#c-user'); if (u) u.textContent = n; } } catch (e) { } }

  // ===================== KHỞI ĐỘNG =====================
  buildUi();
  loadUser(); loadKB(false); loadCustom(); setTimeout(() => loadDvhc(false), rnd(5000, 12000)); setInterval(() => loadDvhc(false), 6 * 3600e3); buildPairs().catch(() => { }); setTimeout(() => loadLessons(true), 4000);
  setInterval(() => loadLessons(false), 15 * 60000);
  setInterval(() => selfReviewTick(false), 10 * 60000 + rnd(0, 60000)); setTimeout(() => selfReviewTick(false), rnd(60000, 120000));
  setTimeout(checkUpdate, 20000); setInterval(checkUpdate, rnd(25, 35) * 60000); setTimeout(reportVersion, rnd(8000, 20000)); setInterval(verifyHen, rnd(4, 6) * 60000); setTimeout(verifyHen, rnd(30000, 60000)); setInterval(reportVersion, 6 * 3600e3);
  setInterval(() => { try { watchActive(); } catch (e) { } }, 1200);
  setInterval(() => { if (S.busy && S.busyAt && Date.now() - S.busyAt > 180000) { S.busyTok = (S.busyTok || 0) + 1; S.busy = false; S.busyConv = ''; S.err = 'Bot soạn quá 3 phút không xong → đã dừng, bấm soạn lại'; log('Soạn quá 3 phút → tự dừng để bot không đứng', 'warn', false); nk('soan', 'loi', { loi: 'quá 3 phút – tự dừng', pa: 'C', ms: Date.now() - S.busyAt }); } if (S.busy) renderZone(); renderHead(); }, 1000);
  setInterval(() => { try { const l = JSON.parse(localStorage.getItem('tdgp_leader') || 'null'); if (l && l.id === TAB_ID) localStorage.setItem('tdgp_leader', JSON.stringify({ id: TAB_ID, at: Date.now() })); } catch (e) { } }, 5000); laTabChinh();
  setInterval(() => { refreshWaiting(); }, 15000); setTimeout(refreshWaiting, 3000);
  setTimeout(() => xlLoad(true), rnd(6000, 10000)); setInterval(() => xlLoad(false), 30000);
  setTimeout(() => { shipTick(); setInterval(shipTick, 20000); }, rnd(20000, 30000));
  setTimeout(() => { mkTick(); setInterval(mkTick, rnd(4, 7) * 1000); }, rnd(15000, 25000));
  setInterval(() => loadKB(false), 5 * 60000);
  if (cfg.scrape) setTimeout(scrapeLoop, rnd(15000, 30000));
  // 1.4.4: dọn bộ nhớ mỗi 30 phút (tab Pancake mở nhiều ngày không phình)
  setInterval(() => { try { const cut = Date.now() - 6 * 3600e3; const act = S.active && S.active.convId;
    Object.keys(S.sg).forEach((k) => { if (k !== act && (S.sg[k].at || 0) < cut) delete S.sg[k]; });
    Object.keys(DRAFTS).forEach((k) => { if (k !== act && !(DRAFTS[k] || []).some((d) => (d.at || 0) > cut)) delete DRAFTS[k]; });
    Object.keys(SPXD).forEach((k) => { if (k !== act && !SPXD[k].busy && (SPXD[k].at || 0) < cut) delete SPXD[k]; });
    Object.keys(S.imgFill || {}).forEach((k) => { if (k !== act && (S.imgFill[k].at || 0) < cut) delete S.imgFill[k]; });
  } catch (e) { } }, 30 * 60000);
  log(`${TITLE} đã chạy`, 'ok', false); nk('khoi_dong', 'ok', { loi: window.__TDGP_LOADER ? 'qua bộ nạp' : 'cài thẳng' });
  // Cửa sổ kiểm thử nội bộ (không ảnh hưởng người dùng)
  window.TDGP = { S, cfg, CK, SPXD, MK, shipTick, bgNote, soShip, shipCau, mkTick, mkCodes, mkFlush, xlLoad, xlTim, renderXl, renderNav, renderHs, spxLoad, xlInject, ckStart, moneyIn, staffBlockNote, attachVideo, fillDecline, giaWeb, vidHint, useDoiDx, compareSent, rememberDraft, extractInfo, parseOrderBlock, findCodes, phonesIn, draftFor, fetchMsgs, buildSystem, pairs: () => PAIRS, refreshWaiting, openConv, isClosing, pendingOf, isShopAddr, lessons: allLessons, addLesson, loadLessons, selfReviewTick, notCust, lessonsFor, VERSION, PROF, PHONE_IDX, localProfile, histOf, profileView, profileText, buildProfile, crossOf, sendImage, imgHint, copyImg, openLarkBox, setHen, henDue, dueOf, openHen, checkHenDone, renderHead, render };
})();
