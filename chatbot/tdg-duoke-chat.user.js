// ==UserScript==
// @name         TDG-duoke chat
// @namespace    smh.duoke
// @version      1.3.15
// @description  Bot gợi ý 3 phương án trả lời khách trong Duoke cho Sơn Mộc Hương & Trầm Hương Hà Xá – đọc kho tri thức từ Google Sheet, soạn câu trả lời theo giọng nhân viên, nhận đúng khách theo khung chat, ghi nhật ký đầy đủ và nhận phản hồi để sửa kho tri thức
// @match        https://web.duoke.com/*
// @match        https://ai.duoke.com/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke-chat.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke-chat.user.js
// ==/UserScript==

(function () {
  'use strict';
  // (1.3.3) TỰ CẬP NHẬT KHÔNG CẦN CHỜ TAMPERMONKEY: có mã bản mới hơn đã tải sẵn (từ GitHub, dự phòng Sheet – 1.3.8) → chạy mã đó thay cho bản này
  {
    const HV = '1.3.15', HED = 'chat', HKEY = 'tdg_code_' + HED;
    const vn = (v) => String(v || '').split('.').map((x) => parseInt(x, 10) || 0).concat([0, 0, 0]).slice(0, 3).reduce((a, x) => a * 1000 + x, 0);
    let c = null; try { c = JSON.parse(localStorage.getItem(HKEY) || 'null'); } catch (e) { c = null; }
    const BAD = 'tdg_code_bad_' + HED; let bad = ''; try { bad = localStorage.getItem(BAD) || ''; } catch (e) { } // (D2) nhớ bản tải sẵn đã chạy hỏng → không chạy/cất lại bản đó
    const markBad = () => { try { localStorage.removeItem(HKEY); localStorage.setItem(BAD, c.ver); } catch (e) { } };
    if (c && c.code && vn(c.ver) > vn(HV) && c.ver !== bad && !window.__TDG_HOT && !window.__TDG_LOADED) {
      window.__TDG_HOT = c.ver;
      try {
        const u = URL.createObjectURL(new Blob([c.code], { type: 'text/javascript' }));
        const sc = document.createElement('script'); sc.src = u; sc.onerror = markBad; (document.head || document.documentElement).appendChild(sc);
        setTimeout(() => { if (!(window.TDG && window.TDG.VERSION === c.ver)) { markBad(); location.reload(); } }, 15000); // chạy bản mới lỗi → đánh dấu bản hỏng, bỏ mã tải sẵn, tải lại trang chạy bản đang cài
        return;
      } catch (e) { markBad(); window.__TDG_HOT = null; }
    } else if (c && c.ver && (vn(c.ver) <= vn(HV) || c.ver === bad) && !window.__TDG_HOT) { try { localStorage.removeItem(HKEY); } catch (e) { } } // Tampermonkey đã cài bản mới hơn / bản đã hỏng → bỏ mã cũ
  }
  if (window.__TDG_LOADED) return;
  window.__TDG_LOADED = true;

  // ===================== CẤU HÌNH MẶC ĐỊNH =====================
  const VERSION = '1.3.15';
  // (1.1.2) địa chỉ kiểm tra bản mới trên Sheet (Apps Script 2.7) – bot tự báo khi có bản mới hơn
  const UPDATE_URL = 'https://script.google.com/macros/s/AKfycbzvHuG_u0_S_bpsw4E9d4xX8zM5-JyKu40byNGFAJE3Wb_ykfdw5PzJ-z2js83oXUzQMQ/exec';
  const EDITION = 'chat'; // 'full' = máy Cao (đầy đủ + quản trị) · 'chat' = máy nhân sự (đơn giản)
  const IS_CHAT = EDITION === 'chat';
  const TITLE = IS_CHAT ? 'TDG-duoke chat ' + VERSION : 'TDG-duoke ' + VERSION;
  // mật khẩu mở cấu hình ở bản nhân sự – lưu dạng mã băm, không ghi rõ chữ trong script
  const PW_H = '1qjy0ki';
  const pwHash = (s) => { let x = 5381; for (const ch of String(s)) x = ((x * 33) ^ ch.codePointAt(0)) >>> 0; return x.toString(36); };
  // (1.3.9) MẬT KHẨU CẤU HÌNH MÁY NHÂN SỰ: máy Cao đặt mật khẩu mới trong ⚙ Cấu hình → bot ghi MÃ KHOÁ (PBKDF2-SHA256, có muối, không dò ngược được) vào Sheet tab ĐƯỜNG TRUYỀN.
  // Máy nhân sự đọc mã khoá đó (nhớ bản gần nhất trên máy); có mã khoá thì chỉ nhận mật khẩu mới, chưa có thì vẫn nhận mật khẩu cũ.
  const PW_ROW = 'Mã khoá cấu hình nhân sự', PW2_KEY = 'tdg_pw2';
  const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), (c) => c.charCodeAt(0)); };
  const pwValid = (c) => /^p2\$\d{5,7}\$[\w-]{16,}\$[\w-]{40,}$/.test(String(c || '').trim());
  function pwCode() { let k = ''; try { k = (KB.route && KB.route.pw) || ''; } catch (e) { } if (pwValid(k)) { try { if (localStorage.getItem(PW2_KEY) !== k.trim()) localStorage.setItem(PW2_KEY, k.trim()); } catch (e) { } return k.trim(); } let c = ''; try { c = localStorage.getItem(PW2_KEY) || ''; } catch (e) { } return pwValid(c) ? c : ''; }
  async function pbk(v, salt, it) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(v), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 256)); }
  async function pwMake(v) { const salt = crypto.getRandomValues(new Uint8Array(16)), it = 310000; return 'p2$' + it + '$' + b64u(salt) + '$' + b64u(await pbk(v, salt, it)); }
  async function pwOkWith(v, c) { const [, it, salt, h] = c.split('$'); return b64u(await pbk(v, unb64u(salt), +it)) === h; }
  async function pwOk(v) { const c = pwCode(); if (!c) return pwHash(v) === PW_H; const [, it, salt, h] = c.split('$'); return b64u(await pbk(v, unb64u(salt), +it)) === h; }
  const DEFAULTS = {
    geminiKey: '',
    claudeKey: '', claudeKeyAt: 0, claudeModel: 'claude-haiku-4-5', routeMain: 'gemini', claudeLim1: 300, claudeLim2: 1500, // (1.3.6)
    model: 'gemini-flash-lite-latest', // (1.1.4) bản lite trả lời nhanh hơn
    sheetPub: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSyjBVTnCd7pyxmiUCqC8pwHrtMFCDA33764izkiBXqdAklXAyGb4K6AFJbNsVLH690C2DYYjvHHmFH',
    panelScale: 0.9,     // (1.3.4) cỡ bảng popup: mặc định 90% so với trước, chỉnh 50–120% trong Cấu hình
    autoSuggest: true,   // tự soạn khi khách nhắn tin mới
    autoFill: true,      // tự điền DÒNG 1 vào ô chat
    pollSec: 15,         // chu kỳ kiểm tra tin mới (giây, có ngẫu nhiên ±40%)
    kbRefreshMin: 30,    // tải lại kho tri thức mỗi N phút
    maxHistory: 36,      // số tin gần nhất đưa cho AI
    logWebhook: 'https://script.google.com/macros/s/AKfycbzvHuG_u0_S_bpsw4E9d4xX8zM5-JyKu40byNGFAJE3Wb_ykfdw5PzJ-z2js83oXUzQMQ/exec', // (1.1.3) nối sẵn Sheet nhật ký · (tuỳ chọn) URL Apps Script để ghi nhật ký thẳng vào Sheet
    escalateTag: 'GẤP',  // tên thẻ Duoke gắn khi bấm "Chuyển người"
    waitMin: 5,          // khách chờ quá N phút thì hiện trong danh sách chờ
    waitMaxHours: 12,    // chỉ nhắc khách chờ trong 12 giờ gần đây
    userName: '',        // tên người dùng máy này (ghi vào nhật ký)
    panelW: 470,         // (1.0) độ rộng panel (kéo mép trái để co giãn); panel luôn cố định góc phải dưới
    minimized: false,
    bgDraft: true,       // soạn nền sẵn cho khách CHƯA ĐỌC (chưa ai mở) trên máy này
    blink: true,         // panel nhấp nháy khi có khách chờ
    readImages: true,    // đọc ảnh khách gửi (tối đa 2 ảnh gần nhất)
    autoSaveKB: false,
    auto: { on: false, from: '19:00', to: '24:00', sureMin: 5, guessMin: 15 }, // (2.7) tự động trả lời – lưới an toàn
    scanFollow: false,   // (2.6) MÁY QUÉT: quét 13 shop tìm khách cần chăm sóc lại + gửi thống kê khách trước mua (chỉ bật trên 1 máy)   // tự lưu câu hỏi mới vào bộ não (tắt = phải bấm "Lưu vào bộ não")
  };
  const CFG_KEY = 'tdg_cfg_v1', KB_KEY = 'tdg_kb_v1', LOG_KEY = 'tdg_log_v1';
  const cfg = Object.assign({}, DEFAULTS, (() => { try { return JSON.parse(localStorage.getItem(CFG_KEY) || '{}') || {}; } catch (e) { return {}; } })());
  cfg.auto = Object.assign({}, DEFAULTS.auto, cfg.auto || {});
  const saveCfg = () => localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

  // ===================== TIỆN ÍCH =====================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pad = (n) => String(n).padStart(2, '0');
  const nowStr = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  const fmtTime = (ts) => { if (!ts) return ''; const d = new Date(Number(ts)); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
  const stripDiacritics = (s) => norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const tokens = (s) => stripDiacritics(s).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((t) => t.length > 1);
  const STOP = new Set(['shop', 'minh', 'ban', 'da', 'a', 'oi', 'co', 'khong', 'ko', 'la', 'cho', 'cua', 'va', 'thi', 'de', 'em', 'anh', 'chi', 'nha', 'nhe', 'voi', 'duoc', 'dc', 'roi', 'nay', 'kia', 'do', 'the', 'nao', 'gi', 'may', 'bao', 'nhieu', 'hoi', 'xin', 'cam', 'on', 'vay', 'ah', 'uh', 'um', 'the', 'ma', 'nhung', 'hay', 'hoac', 'neu', 'ok', 'oke', 'vang', 'tren', 'duoi', 'trong', 'ngoai', 'khi', 'luc', 'dang', 'se', 'cung', 'con', 'thoi', 'lam', 'den', 'toi', 'ra', 'vao', 'len', 'xuong', 'hon', 'nhat', 'rat', 'qua', 'lam', 'cai', 'con', 'chiec', 'ne', 'ha', 'hong', 'uk', 'ok']);
  const keyTokens = (s) => tokens(s).filter((t) => !STOP.has(t));
  function similarity(a, b) { // tỉ lệ giống nhau 0..1 (Dice trên bigram)
    const g = (s) => { const t = stripDiacritics(s).replace(/[^a-z0-9]/g, ''); const m = new Map(); for (let i = 0; i < t.length - 1; i++) { const k = t.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
    const A = g(a), B = g(b); let inter = 0, tot = 0; A.forEach((v, k) => { tot += v; if (B.has(k)) inter += Math.min(v, B.get(k)); }); B.forEach((v) => { tot += v; });
    return tot ? (2 * inter) / tot : 0;
  }
  function getToken() { const m = document.cookie.match(/(?:^|;\s*)token=([^;]*)/); return m ? decodeURIComponent(m[1]) : ''; }

  // ===================== API DUOKE =====================
  async function dk(path, { method = 'GET', query = null, json = null } = {}) {
    const token = getToken(); if (!token) throw new Error('Chưa đăng nhập Duoke');
    let url = '/api/v1/' + path + (path.includes('?') ? '&' : '?') + '_tdg=1'; // đánh dấu request của bot để không nhầm là Duoke tự gọi
    if (query) { const qs = Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); if (qs) url += '&' + qs; }
    const headers = { 'x-access-token': token, Accept: 'application/json' }; const init = { method, headers };
    if (json) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(json); }
    let last; const t0 = Date.now(), p0 = path.split('?')[0];
    for (let i = 1; i <= 3; i++) {
      try { const r = await fetchT(url, init, 15000); if (r.status === 401 || r.status === 403) throw new Error('Hết phiên đăng nhập Duoke'); const j = await r.json(); if (j.code !== 0) { const be = new Error(j.message || 'code ' + j.code); be.biz = true; throw be; } if (i > 1 || Date.now() - t0 > 8000) stepLog('duoke:' + p0, 'ok', i > 1 ? 'B' : 'A', { ms: Date.now() - t0, g: 'lần ' + i }); return j.data; } // (1.3.14) hạn 15 giây/lần
      catch (e) { last = e; if (/Hết phiên/.test(e.message)) { stepLog('duoke:' + p0, 'loi', 'C', { ms: Date.now() - t0, loi: e }); throw e; } if (e.biz && i >= 2) break; await sleep(800 * i); } // (1.3.14) lỗi nghiệp vụ (code≠0) chỉ thử lại 1 lần
    }
    stepLog('duoke:' + p0, 'loi', 'C', { ms: Date.now() - t0, loi: last });
    throw last;
  }
  async function fetchMessages(ctx, n) {
    const d = await dk('im/message/list', { query: { shopId: ctx.shopId, conversationId: ctx.conversationId, language: 'vi', platform: ctx.platform, pageNo: 1, pageSize: n || 50 } });
    return (d && d.list) || [];
  }
  async function fetchOrders(ctx, buyerId) {
    try { const d = await dk('dk/unity/order/list', { method: 'POST', json: { shopId: ctx.shopId, buyerId, pageSize: 6, pageNo: 1, platform: ctx.platform, conversationId: ctx.conversationId } }); return (d && d.list) || []; }
    catch (e) { const a = []; a.err = String(e.message || e); return a; } // (A6) lỗi API ≠ chưa có đơn: mảng rỗng gắn .err
  }
  async function fetchConvInfo(ctx) {
    try { return await dk('im/conversation/getConversationByConversationId', { query: { shopId: ctx.shopId, conversationId: ctx.conversationId, platform: ctx.platform } }); } catch (e) { return null; }
  }

  // ===================== CHUẨN HOÁ TIN NHẮN =====================
  function parseContent(raw) { if (!raw) return {}; if (typeof raw === 'object') return raw; try { return JSON.parse(raw); } catch (e) { return { text: String(raw) }; } }
  // (1.1.7) Duoke mới có loại tin lạ (vd "variation_card" = khách gửi thẻ sản phẩm) → dùng loại chuẩn của Duoke (dkMessageType)
  const KNOWN_TYPE = /^(item|goods_card|product|order_card|order|file_image|image|emoticons|sticker|video|file_video|notification|allocated_service|text)$/;
  function msgType(m) { const t = m.messageType || '', dk = m.dkMessageType || ''; return KNOWN_TYPE.test(t) ? t : (KNOWN_TYPE.test(dk) ? dk : (t || dk)); }
  function msgText(m) {
    const c = parseContent(m.messageContent); const type = msgType(m);
    if (c.text && !/^(item|goods_card|order_card|product|order)$/.test(type)) return String(c.text);
    switch (type) {
      case 'item': case 'goods_card': case 'product': return '[Sản phẩm] ' + [c.title, c.skuValue, c.price ? Math.round(Number(c.price)).toLocaleString('vi-VN') + 'đ' : ''].filter(Boolean).join(' | ') + (c.itemId ? ' #' + c.itemId : '');
      case 'order_card': case 'order': return '[Đơn hàng] ' + [c.orderId || c.orderSn || '', c.status || '', c.productName || '', c.price ? Math.round(Number(c.price)).toLocaleString('vi-VN') + 'đ' : ''].filter(Boolean).join(' | ');
      case 'file_image': case 'image': return '[Ảnh]';
      case 'emoticons': case 'sticker': return '[Sticker]';
      case 'video': case 'file_video': return '[Video]';
      case 'notification': case 'allocated_service': return '[Thông báo] ' + (c.text || '');
      default:
        if (c.text) return String(c.text);
        if (c.unknownData) { try { const u = typeof c.unknownData === 'string' ? JSON.parse(c.unknownData) : c.unknownData; const inner = typeof u.message === 'string' ? JSON.parse(u.message) : (u.message || u); if (inner && (inner.product_id || inner.item_id)) { const pid = String(inner.product_id || inner.item_id); const kp = (typeof KB !== 'undefined' && KB.products || []).find((p) => String(p.id) === pid); return '[Sản phẩm] ' + (kp ? [kp.ten, kp.gia].filter(Boolean).join(' | ') : 'mã ' + pid) + ' #' + pid; } if (inner && inner.text) return String(inner.text); } catch (e) { } }
        return '[' + type + ']';
    }
  }
  // Tin của Shop do máy tự gửi (KHÔNG tính là nhân viên đã trả lời): 3 = "Trả lời tự động" của Duoke, 16 = tự động theo đơn, 1 = thẻ sàn (voucher…)
  const AUTO_SOURCES = [1, 3, 16];
  function imgUrlOf(m) { const c = parseContent(m.messageContent); return c.imageUrl || c.url || c.originUrl || c.thumbUrl || c.imgUrl || ''; }
  function normMsg(m) {
    const type = msgType(m);
    return { id: m.messageId || m.id, ts: Number(m.createdTimestamp || m.createTime || 0), from: m.fromAccountType, auto: m.fromAccountType === 2 && AUTO_SOURCES.includes(Number(m.messageSource)), type, text: msgText(m), img: /image/.test(type) ? imgUrlOf(m) : '', raw: m };
  }
  // tin thật (bỏ tin hệ thống + tin Shop tự động), cũ → mới
  // (1.2.3) tin tự động của sàn/Shop lẫn vào tin khách ("Xin chào! Tôi có thể giúp gì cho bạn?", giờ làm việc…) → bỏ
  const AUTO_TXT_RX = /Xin chào! Tôi có thể giúp gì cho bạn\??|Quý khách đợi xíu nha shop onl sẽ trả lời ngay ạ|Chat với Người bán/gi;
  const SHOP_AUTO_RX = /Shop sẽ quay lại trả lời tin nhắn|Thứ 2 – Thứ 7: 9h00|thời gian làm việc của shop/i;
  const cleanAuto = (m) => { if (m.from !== 1 || !m.text || /^\[/.test(m.text)) return m; if (SHOP_AUTO_RX.test(m.text)) return null; const t = m.text.replace(AUTO_TXT_RX, ' ').replace(/^[\s\/]+|[\s\/]+$/g, '').replace(/\s{2,}/g, ' ').trim(); if (!t && !m.img) return null; return t === m.text ? m : { ...m, text: t }; };
  const realMsgs = (raw) => raw.map(normMsg).filter((m) => m.from !== 3 && !m.auto).map(cleanAuto).filter(Boolean).sort((a, b) => a.ts - b.ts);
  // tin xã giao: sticker, cảm ơn, ok, dạ vâng… (không có câu hỏi, không nhắc việc gì)
  function isSocial(text) {
    const t = norm(text);
    if (t === '[sticker]') return true;
    return t.length <= 40 && !/\?/.test(t) && /^(dạ|vâng|ok|oke|okie|okela|uk|ừ|ừm|hihi|haha|hehe|cảm ơn|cám ơn|camon|thanks|thank|tks|👍|❤|🥰|😍|đã nhận|nhận được|tuyệt|đẹp)/.test(t) && !/(còn|bao nhiêu|giá|size|ship|giao|đổi|lỗi|hỏng|sao|chưa|không|ko|hủy|huỷ|hoàn|trả)/.test(t);
  }
  // (1.2) TIN CHÀO MỜI DỊCH VỤ (người bán dịch vụ cho shop, không phải khách): không tính khách chờ, không chăm sóc lại, chỉ soạn câu từ chối
  const PROMO_REPLY = 'Dạ Shop cảm ơn bạn, hiện tại Shop chưa có nhu cầu về dịch vụ này ạ';
  const SHOP_DECLINE_RX = /chưa có nhu cầu|không có nhu cầu|chua co nhu cau|khong co nhu cau/i;
  function isPromo(text) {
    const raw = String(text || ''); if (raw.length < 25) return false;
    const s = stripDiacritics(raw);
    const strong = /kiem tra s\W{0,3}d\W{0,3}t|check (sdt|so dien thoai|so khach)|tra cuu (sdt|so dien thoai)|giai phap (ho tro|cho|giup) shop|cho shop lau dai|giam gia cho shop|giup shop (cskh|tang|ban hang|cham soc)|dich vu (tang|seeding|quang cao|chay ads|marketing|cham soc khach|cskh|kiem tra)|tang (doanh so|tuong tac|luot follow|luot ban)|tang don (cho|hang cho) shop|seeding|chay (ads|quang cao) (cho|giup) shop/.test(s);
    const hidden = /z[^a-z0-9\s]{1,3}a[^a-z0-9\s]{1,3}l[^a-z0-9\s]{1,3}o/.test(s) || /\d{2,4}(\s*[»«·•_~^|]+\s*\d{1,4}){2,}/.test(raw); // Zalo / số điện thoại viết méo
    let weak = 0;
    [/mien phi/, /chi tu \d+ ?k/, /ho tro shop/, /\bcskh\b/, /lau dai/, /zalo|\bzl\b/, /dich vu/, /shop (co )?(dang )?(can|nhu cau)/].forEach((r) => { if (r.test(s)) weak++; });
    if ((raw.match(/[🚀✅⚡📞💬🎁📩🔥👉💯]/gu) || []).length >= 3) weak++;
    return strong || hidden || weak >= 3;
  }
  // (1.2) khách hỏi giá sỉ / mua số lượng lớn → câu chuẩn của nhân viên (không chuyển bộ phận báo giá, không gửi giá sỉ qua chat, không gì ngoài sàn)
  const WHOLESALE_REPLY = 'Dạ vì bán trên sàn nên giá hiển thị theo hệ thống, Shop không báo giá sỉ riêng được, bạn thông cảm giúp Shop nha';
  const WS_BAD = /bộ phận|báo giá|gửi (bảng |lại )?giá|giá sỉ (qua|trong)|ngoài sàn|liên hệ/i;
  function isWholesale(text) {
    const t = norm(text); if (!t) return false;
    if (/(^|[^\p{L}])sỉ([^\p{L}]|$)|(^|[^\p{L}])(gia|lay|ban|mua) si([^\p{L}]|$)|số lượng lớn|so luong lon|(^|[^\p{L}])sll([^\p{L}]|$)|đại lý|dai ly|lấy nhiều|lay nhieu|mua nhiều|mua nhieu|lấy số lượng|lay so luong/u.test(t)) return true;
    return [...t.matchAll(/(\d{2,4})\s*(cái|chiếc|vòng|chuỗi|hộp|hũ|combo|set|sợi)(?![\p{L}])/gu)].some((m) => Number(m[1]) >= 10);
  }
  const pron = (t, ctx) => fixMinh(String(t), (ctx && ctx.customerPronoun) || 'mình'); // (1.2.3)
  // khách đang chờ? = tin thật cuối cùng là của khách. Trả về tin khách đầu tiên chưa được trả lời.
  function waitInfo(msgs) {
    const last = msgs[msgs.length - 1]; if (!last || last.from !== 1) return null;
    let i = msgs.length - 1; while (i > 0 && msgs[i - 1].from === 1) i--;
    const pend = msgs.slice(i);
    const social = pend.every((m) => isSocial(m.text));
    const promo = pend.some((m) => isPromo(m.text)); // (1.2) tin chào mời dịch vụ → không tính khách chờ
    return { since: pend[0].ts, lastId: last.id, lastTs: last.ts, social, promo };
  }

  // ===================== KHO TRI THỨC (Google Sheet đã xuất bản) =====================
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function rowsToObjects(rows) { if (!rows.length) return []; const h = rows[0].map((x) => norm(x)); return rows.slice(1).filter((r) => r.some((c) => c && c.trim())).map((r) => { const o = {}; h.forEach((k, i) => { o[k] = (r[i] || '').trim(); }); return o; }); }
  // lấy ô theo tên cột: ưu tiên tên cột trùng khớp hẳn, sau đó mới tới cột bắt đầu bằng tên đó ("Nhóm" ≠ "Nhóm gộp")
  const col = (o, ...names) => { for (const n of names) { const nn = norm(n); const keys = Object.keys(o); const k = keys.find((x) => x === nn) || keys.find((x) => x.startsWith(nn)); if (k) return o[k]; } return ''; };

  const KB = { loadedAt: 0, tabs: {}, shops: [], voice: {}, policies: [], groups: [], products: [], faq: [], realqa: [], realqaNew: [], samples: [], promos: [] };

  // ===================== 10 NHÓM SẢN PHẨM + LOẠI TRẦM =====================
  // Nhóm = DẠNG sản phẩm (khách hỏi gì). Loại trầm = CHẤT LIỆU (chuẩn, tốc, tốc kiến, banh, bông, sánh chìm, bách xanh) – cột riêng.
  const NEW_GROUPS = ['nhang nụ', 'vòng 108', 'vòng tròn đơn', 'vòng vô định', 'lư xông & dụng cụ', 'bột trầm & trầm xông', 'vòng mix charm / phật', 'charm / mặt dây / phụ kiện', 'nhang cây', 'nhang vân mây', 'khác'];
  const OLD2NEW = { 'nhang nụ trầm': 'nhang nụ', 'nhang nụ bách xanh': 'nhang nụ', 'vòng 108 trầm chuẩn/tốc': 'vòng 108', 'tròn đơn / vòng đơn': 'vòng tròn đơn', 'lu thống': 'vòng tròn đơn', 'trụ trúc': 'vòng tròn đơn', 'lư xông / dụng cụ': 'lư xông & dụng cụ', 'bột trầm': 'bột trầm & trầm xông', 'miếng trầm / trầm xông': 'bột trầm & trầm xông', 'vòng mix / khác': 'vòng mix charm / phật', 'charm / phụ kiện': 'charm / mặt dây / phụ kiện', 'mặt phật / mặt dây': 'charm / mặt dây / phụ kiện', 'nhang khoanh': 'nhang cây', 'combo / quà tặng': 'khác', 'chung': 'chung' };
  const MATERIAL_GROUPS = { 'vòng tốc kiến': 'tốc kiến', 'vòng sánh chìm': 'sánh chìm', 'vòng trầm banh': 'trầm banh', 'vòng trầm bông': 'trầm bông' };
  const VONG_GROUPS = ['vòng 108', 'vòng tròn đơn', 'vòng vô định', 'vòng mix charm / phật', 'charm / mặt dây / phụ kiện'];
  function mapGroup(g) {
    const n = norm(g); if (!n) return '';
    const hit = NEW_GROUPS.find((x) => norm(x) === n); if (hit) return hit;
    for (const k in OLD2NEW) if (norm(k) === n) return OLD2NEW[k];
    return g; // nhóm lạ do Cao tự thêm → giữ nguyên
  }
  const loaiOfOldGroup = (g) => { const n = norm(g); for (const k in MATERIAL_GROUPS) if (norm(k) === n) return MATERIAL_GROUPS[k]; return ''; };
  function loaiFromText(t) {
    const s = stripDiacritics(t); const out = [];
    if (/toc kien|\bkien\b/.test(s)) out.push('tốc kiến');
    if (/sanh chim|\bsanh\b|\bchim\b/.test(s)) out.push('sánh chìm');
    if (/tram banh|\bbanh\b/.test(s)) out.push('trầm banh');
    if (/tram bong/.test(s)) out.push('trầm bông');
    if (/bach xanh/.test(s)) out.push('bách xanh');
    if (/\btoc\b/.test(s.replace(/toc kien/g, ''))) out.push('trầm tốc');
    if (/tram chuan|\bchuan\b/.test(s)) out.push('trầm chuẩn');
    return out;
  }
  // DẠNG vòng theo tên sản phẩm (dùng cho SP đang nằm ở nhóm chất liệu / vòng mix cũ)
  function vongFormFromName(name) {
    const s = stripDiacritics(name);
    if (/vo dinh/.test(s)) return 'vòng vô định'; // Cao 11/10: có chữ "vô định" (hình dạng không cố định) → nhóm vô định
    if (/\b108\b|\b216\b|chuoi/.test(s)) return 'vòng 108';
    if (/tron don|vong don|lu thong|tru truc|tron chuan|1 vong|mot vong/.test(s)) return 'vòng tròn đơn';
    if (/\bmix\b|charm|\bphat\b|hoa sen|ty huu|ho ly|dong tien|kim tien|hoa mai|ho lo|\bbi\b|bac/.test(s) && /vong|lac|chuoi/.test(s)) return 'vòng mix charm / phật';
    if (/moc khoa|deo co|day chuyen|mat day|mat phat|charm/.test(s)) return 'charm / mặt dây / phụ kiện';
    return '';
  }
  // nhóm mới + loại trầm của 1 sản phẩm (kể cả khi Sheet chưa gộp nhóm)
  function productNewGroup(p) {
    const old = p.nhom0 || p.nhom || '';
    const mat = loaiOfOldGroup(old);
    const fromSheetLoai = p.loaiSheet ? p.loaiSheet.split(/[,;]/).map((x) => x.trim()).filter(Boolean) : null;
    let group = '', unsure = false;
    const mapped = mapGroup(old);
    if (mat || norm(old) === norm('vòng mix / khác')) {
      group = vongFormFromName(p.ten + ' ' + (p.tenngan || ''));
      if (!group) { group = 'vòng mix charm / phật'; unsure = true; }
    } else if (VONG_GROUPS.includes(mapped) && !NEW_GROUPS.some((g) => norm(g) === norm(old))) {
      // nhóm vòng cũ (lu thống, trụ trúc, tròn đơn, 108…): tên có "108" thì là vòng 108 dù trước đây xếp ở lu thống
      const byName = vongFormFromName(p.ten + ' ' + (p.tenngan || ''));
      group = (byName === 'vòng 108' || byName === 'vòng vô định' || (byName && mapped === 'vòng mix charm / phật')) ? byName : mapped;
    } else group = mapped;
    let loai = fromSheetLoai || [];
    if (!fromSheetLoai && (VONG_GROUPS.includes(group) || mat)) { loai = [...new Set([...loaiFromText(p.ten), ...loaiFromText(p.phanloai)])]; if (!loai.length && mat) loai = [mat]; } // gộp chất liệu ở TÊN + mọi PHÂN LOẠI (1 mã có thể nhiều chất liệu)
    return { group, loai: loai.join(', '), unsure };
  }
  async function loadKB(force) {
    let cached = null; try { cached = JSON.parse(localStorage.getItem(KB_KEY) || 'null'); } catch (e) { cached = null; }
    if (!force && cached && Date.now() - cached.loadedAt < cfg.kbRefreshMin * 60000) { Object.assign(KB, cached); IDF = null; finishKB(); return KB; }
    const base = cfg.sheetPub.replace(/\/(pubhtml|pub).*$/, '');
    const tabs = {};
    try {
      const t0k = Date.now(); const r0 = await fetchT(base + '/pubhtml', {}, 45000); if (!r0.ok) throw new Error('Sheet trả lỗi HTTP ' + r0.status);
      const html = await r0.text();
      const names = [...html.matchAll(/\{name: "([^"]+)", pageUrl: "[^"]*?gid=(\d+)/g)].map((m) => ({ name: m[1], gid: m[2] }));
      if (!names.length) throw new Error('Không đọc được danh sách tab từ Sheet đã xuất bản');
      const want = ['LỜI DẶN', 'ĐƯỜNG TRUYỀN', 'CLAUDE – NHẬT KÝ', 'SHOP', 'GIỌNG ĐIỆU', 'CHÍNH SÁCH', 'NHÓM SẢN PHẨM', 'SẢN PHẨM', 'HỎI–ĐÁP', 'HỎI–ĐÁP THẬT', 'HỘI THOẠI MẪU', 'KHUYẾN MÃI', 'CÂU ĐÃ DUYỆT', 'CẢNH BÁO', 'QUY TẮC', 'CÂU MẪU HỌC'];
      for (const w of want) {
        const t = names.find((n) => norm(n.name).startsWith(norm(w)) && !(w === 'HỎI–ĐÁP' && /thật/i.test(n.name)));
        if (!t) continue;
        const r1 = await fetchT(base + '/pub?output=csv&gid=' + t.gid, {}, 45000); const csv = await r1.text();
        if (!r1.ok || /^\s*<(!doctype|html|head|body)/i.test(csv)) throw new Error('tab ' + w + ' trả về ' + (r1.ok ? 'trang HTML thay vì CSV' : 'lỗi HTTP ' + r1.status));
        tabs[w] = rowsToObjects(parseCSV(csv));
        await sleep(150);
      }
      // (1.3.14) KIỂM BẢN VỪA TẢI: tab quan trọng mất hẳn hoặc còn dưới nửa số dòng so với bản đang dùng → coi như tải lỗi, giữ bản cũ
      if (cached && cached.loadedAt) {
        const chk = [['CÂU ĐÃ DUYỆT', 'approved'], ['SẢN PHẨM', 'products'], ['HỎI–ĐÁP', 'faq'], ['QUY TẮC', 'rules'], ['CHÍNH SÁCH', 'policies'], ['NHÓM SẢN PHẨM', 'groups']];
        for (const [tab, k] of chk) { const cu = (cached[k] || []).length, moi = (tabs[tab] || []).length; if (cu >= 10 && moi < cu * 0.5) throw new Error('tab ' + tab + ' chỉ còn ' + moi + '/' + cu + ' dòng'); }
      }
      stepLog('kho', 'ok', 'A', { ms: Date.now() - t0k, g: Object.keys(tabs).length + ' tab' });
    } catch (e) { // (A5) Sheet/mạng lỗi → giữ bộ đệm tốt, không ghi đè bằng dữ liệu hỏng
      if (!cached || !cached.loadedAt) { stepLog('kho', 'loi', 'C', { loi: e, g: 'không có bản lưu' }); throw e; }
      stepLog('kho', 'ok', 'B', { loi: e, g: 'dùng bản lưu ' + fmtTime(cached.loadedAt) });
      if (!KB.loadedAt) { Object.assign(KB, cached); IDF = null; finishKB(); }
      logLine('Không tải mới được kho tri thức (' + String(e.message || e).slice(0, 100) + ') → tạm dùng bản lưu lúc ' + fmtTime(cached.loadedAt), 'warn');
      return KB;
    }
    KB.tabs = tabs; KB.loadedAt = Date.now();
    { const rr = {}; (tabs['ĐƯỜNG TRUYỀN'] || []).forEach((o) => { rr[norm(col(o, 'mục'))] = col(o, 'giá trị'); }); KB.route = { chinh: rr['đường chính'] || '', claudeTT: rr['claude trạng thái'] || '', thuHoi: rr['thu hồi khoá lúc'] || '', lim1: rr['giới hạn mỗi máy/ngày'] || '', lim2: rr['giới hạn hệ thống/ngày'] || '', pw: rr['mã khoá cấu hình nhân sự'] || rr['mã khóa cấu hình nhân sự'] || '' };
      const td = dayStr(); KB.claudeDay = td; KB.claudeToday = (tabs['CLAUDE – NHẬT KÝ'] || []).filter((o) => String(col(o, 'ngày')).slice(0, 10) === td).length; const u = cuGet(); u.nAtLoad = u.n; cuSet(u);
      if (!IS_CHAT && !danAll().length) { const fromSheet = (tabs['LỜI DẶN'] || []).filter((o) => col(o, 'lời dặn') && !/xoá|xóa/i.test(col(o, 'trạng thái'))).map((o) => ({ id: col(o, 'mã'), at: col(o, 'thời gian'), pv: ({ 'tình huống': 'tinhhuong', 'sản phẩm': 'sanpham', 'khách': 'khach' })[norm(col(o, 'áp dụng cho'))] || 'moi', th: col(o, 'thương hiệu'), gd: col(o, 'giai đoạn'), chude: col(o, 'chủ đề'), spId: col(o, 'mã sp'), conv: col(o, 'mã hội thoại'), nd: col(o, 'lời dặn'), on: !/tắt/i.test(col(o, 'trạng thái')) })); if (fromSheet.length) danSave(fromSheet); }
      claudeRevokeCheck(); }
    KB.shops = (tabs['SHOP'] || []).map((o) => ({ ma: col(o, 'mã'), ten: col(o, 'thương hiệu'), gianhang: col(o, 'các gian hàng'), xung: col(o, 'xưng hô'), goi: col(o, 'gọi khách'), giong: col(o, 'giọng'), showroom: col(o, 'showroom'), gio: col(o, 'giờ'), phankhuc: col(o, 'phân khúc'), web: col(o, 'website') }));
    KB.voice = {}; (tabs['GIỌNG ĐIỆU'] || []).forEach((o) => { KB.voice[col(o, 'thương hiệu')] = col(o, 'hồ sơ giọng'); });
    KB.policies = (tabs['CHÍNH SÁCH'] || []).map((o) => ({ th: col(o, 'thương hiệu'), muc: col(o, 'mục'), nd: col(o, 'nội dung'), duyet: col(o, 'duyệt') })).filter((p) => p.nd);
    KB.groups = (tabs['NHÓM SẢN PHẨM'] || []).map((o) => ({ th: col(o, 'thương hiệu'), nhom: col(o, 'nhóm'), tengoi: col(o, 'tên gọi'), mota: col(o, 'mô tả nhóm'), thanhphan: col(o, 'thành phần'), cachlam: col(o, 'cách làm'), quycach: col(o, 'kích thước'), chay: col(o, 'thời gian cháy'), mui: col(o, 'mùi'), dung: col(o, 'cách sử dụng'), baoquan: col(o, 'bảo quản'), size: col(o, 'hướng dẫn chọn size'), phongthuy: col(o, 'ý nghĩa'), khacbiet: col(o, 'điểm khác biệt'), chinhsach: col(o, 'chính sách'), faq: col(o, 'câu hỏi hay gặp'), duyet: col(o, 'duyệt'), ghichu: col(o, 'ghi chú'), nhomGop: col(o, 'nhóm gộp') }));
    IDF = null;
    KB.products = (tabs['SẢN PHẨM'] || []).map((o) => ({ th: col(o, 'thương hiệu'), shop: col(o, 'shop'), nhom: col(o, 'nhóm'), id: col(o, 'id'), ten: col(o, 'tên đầy đủ'), tenngan: col(o, 'tên ngắn'), gia: col(o, 'khoảng giá'), phanloai: col(o, 'phân loại'), ton: col(o, 'tồn kho'), diemrieng: col(o, 'điểm riêng'), loaiSheet: col(o, 'loại trầm'), daban: col(o, 'đã bán') }));
    KB.faq = (tabs['HỎI–ĐÁP'] || []).map((o) => ({ th: col(o, 'thương hiệu'), nhom: col(o, 'áp dụng cho nhóm'), don: col(o, 'tình huống'), hoi: col(o, 'câu hỏi'), dap: col(o, 'câu trả lời'), duyet: col(o, 'duyệt') })).filter((q) => q.hoi && q.dap);
    const realAll = (tabs['HỎI–ĐÁP THẬT'] || []).map((o) => ({ th: col(o, 'thương hiệu'), nhom: col(o, 'nhóm'), don: col(o, 'tình huống'), chude: col(o, 'chủ đề'), hoi: col(o, 'khách hỏi'), dap: col(o, 'shop trả lời'), cl: col(o, 'chất lượng'), mau: col(o, 'dùng làm mẫu'), chot: /đã chốt đơn/i.test(col(o, 'nguồn')) })).filter((q) => q.hoi && q.dap);
    KB.realqa = realAll.filter((q) => q.mau === 'OK' || q.cl === 'tốt');
    // cặp hỏi–đáp TDG-học việc tự gom từ chat thật (chưa duyệt) → chỉ dùng để bắt chước cách nói của nhân viên
    KB.realqaNew = realAll.filter((q) => !(q.mau === 'OK' || q.cl === 'tốt') && /^chưa duyệt/i.test(q.cl)).slice(-3000);
    KB.samples = (tabs['HỘI THOẠI MẪU'] || []).map((o) => ({ th: col(o, 'thương hiệu'), lydo: col(o, 'vì sao'), nd: col(o, 'nội dung') })).filter((s) => s.nd);
    KB.promos = (tabs['KHUYẾN MÃI'] || []).filter((o) => col(o, 'đang chạy')).map((o) => ({ th: col(o, 'thương hiệu'), ct: col(o, 'chương trình'), ad: col(o, 'áp dụng'), ma: col(o, 'mã'), den: col(o, 'đến ngày') }));
    // (2.7) câu chủ shop đã duyệt từng chữ (Claude chép từ trang "Duyệt bộ não TDG" mỗi đêm) + cảnh báo đầu panel
    const splitList = (v) => String(v || '').split(/\s*[,;|]\s*/).map((x) => x.trim()).filter(Boolean);
    KB.approved = (tabs['CÂU ĐÃ DUYỆT'] || []).map((o) => ({ id: col(o, 'mã'), th: col(o, 'thương hiệu'), dong: splitList(col(o, 'dòng sản phẩm')), loai: splitList(col(o, 'loại vòng')), gd: splitList(col(o, 'giai đoạn')), hoi: col(o, 'câu hỏi'), vidu: col(o, 'khách hay hỏi'), dap: col(o, 'câu trả lời'), tiktok: col(o, 'bản tiktok'), ruiro: col(o, 'rủi ro') })).filter((a) => a.id && a.hoi && a.dap);
    KB.alerts = (tabs['CẢNH BÁO'] || []).map((o) => ({ at: col(o, 'thời gian'), nd: col(o, 'nội dung'), het: col(o, 'hết hạn') })).filter((a) => a.nd);
    // (1.1) QUY TẮC Cao đã duyệt (Claude chép từ trang bộ não): 'thay từ' = bot tự thay chữ; 'quy tắc viết' = đưa vào chỉ dẫn cho AI
    KB.rules = (tabs['QUY TẮC'] || []).map((o) => ({ id: col(o, 'mã'), loai: col(o, 'loại'), tu: col(o, 'từ nên tránh'), thay: col(o, 'từ thay thế'), qt: col(o, 'quy tắc'), ad: col(o, 'áp dụng cho') })).filter((r) => (r.loai || '').startsWith('thay') ? r.tu : r.qt);
    // (1.1.6) CÂU MẪU HỌC: câu nhân viên thật trả lời + bối cảnh (Claude chọn mỗi đêm, không cần Cao duyệt)
    KB.learn = (tabs['CÂU MẪU HỌC'] || []).map((o) => ({ id: col(o, 'mã'), th: col(o, 'thương hiệu'), nhom: col(o, 'nhóm sp'), gd: col(o, 'giai đoạn'), tinhHuong: col(o, 'tình huống đơn'), sauDat: col(o, 'ngày sau đặt'), sauGiao: col(o, 'ngày sau giao'), buoi: col(o, 'buổi'), san: col(o, 'sàn'), loaiHoi: col(o, 'loại câu hỏi'), hoi: col(o, 'khách hỏi'), tl: col(o, 'nhân viên trả lời'), bot: col(o, 'bot đã soạn'), baiHoc: col(o, 'bài học') })).filter((x) => x.tl && x.hoi);
    { const kv = JSON.stringify({ ...KB, tabs: {}, products: KB.products.map(({ ntoks, vtoks, ...p }) => p) }); try { localStorage.setItem(KB_KEY, kv); } catch (e) { try { boNhoGon('kho tri thức'); localStorage.setItem(KB_KEY, kv); } catch (e2) { stepLog('kho', 'loi', 'C', { loi: e2, g: 'bộ nhớ trình duyệt đầy – không cất được bản lưu kho' }); } } } // (1.3.15) đầy bộ nhớ → dọn nhật ký cũ rồi cất lại
    finishKB();
    return KB;
  }
  function kbSummary() { return `${KB.groups.length} nhóm · ${KB.products.length} SP · ${KB.faq.length + KB.realqa.length} hỏi–đáp · ${KB.policies.length} chính sách · ${KB.samples.length} hội thoại mẫu · tải ${KB.loadedAt ? fmtTime(KB.loadedAt).slice(11) : '-'}`; }
  // chuẩn hoá về 10 nhóm (chạy được cả khi Sheet chưa gộp nhóm)
  function finishKB() {
    KB.products.forEach((p) => { if (p.nhom0 === undefined) p.nhom0 = p.nhom; const r = productNewGroup(p); p.nhom = r.group; p.loai = r.loai; p.unsure = r.unsure; });
    KB.groups.forEach((g) => { const gop = String(g.nhomGop || ''); const m = gop.match(/^loại trầm\s*:\s*(.+)$/i); g.loai = m ? m[1].trim() : loaiOfOldGroup(g.nhom); g.key = g.loai ? '' : mapGroup(gop || g.nhom); });
    [...KB.faq, ...KB.realqa, ...(KB.realqaNew || [])].forEach((q) => { if (q.nhom0 === undefined) q.nhom0 = q.nhom; q.loai = loaiOfOldGroup(q.nhom0); q.nhom = q.loai ? '' : mapGroup(q.nhom0); });
    IDF = null;
  }

  // ===================== NHẬN DIỆN THƯƠNG HIỆU / NHÓM / TÌNH HUỐNG =====================
  function brandOf(shopName) {
    const n = norm(shopName);
    for (const s of KB.shops) { if (s.gianhang && norm(s.gianhang).includes(n) && n) return s.ten; }
    if (/hà xá|ha xa/.test(stripDiacritics(n) + n)) return 'Trầm Hương Hà Xá';
    if (/sơn mộc|son moc/.test(stripDiacritics(n) + n)) return 'Sơn Mộc Hương';
    return shopName;
  }
  // đoán NHÓM từ chữ khách nhắn / thẻ sản phẩm (thứ tự quan trọng: cụ thể trước, chung sau)
  const GROUP_RULES = [
    ['nhang vân mây', /van may/],
    ['nhang cây', /khoanh|nhang cay|nhang tram huong (cay|thap|xong)|\bque\b|30cm|40cm|nhang 1kg|nhang 500g/],
    ['nhang nụ', /nhang nu|\bnu tram|\bnu huong|hop nu|\bnu xong|\bnu dot|nu (hinh )?thap|(\bnu\b.*bach xanh)|(bach xanh.*\bnu\b)/],
    ['bột trầm & trầm xông', /bot tram|mieng tram|khoi tram|tram xong|tinh dau/],
    ['lư xông & dụng cụ', /\blu xong|\blu dot|\blu su|dung cu|thac khoi|\bde dot|than xong|than hoa|\bde cam|de nhang|mang (cam|nhung|lot|dot)|ong (go|nhua) nhang|ho lo go/], // (1.1.8) đế cắm hồ lô gỗ, máng, ống đựng nhang = dụng cụ (không phải charm)
    ['vòng vô định', /vo dinh/],
    ['vòng 108', /\b108\b|\b216\b|chuoi/],
    ['vòng tròn đơn', /tron don|vong don|tron chuan|vong tron|lu thong|tru truc/],
    ['vòng mix charm / phật', /(vong|lac).*(mix|charm|phat|hoa sen|ty huu)|\bmix\b/],
    ['charm / mặt dây / phụ kiện', /mat phat|mat day|day chuyen|deo co|phat ban menh|charm|\bnhan (bac|go|tram|deo)|bong tai|moc khoa|li xi|ty huu|ho lo/],
    ['khác', /combo|\bset\b|hop qua/],
  ];
  function groupFromText(t) { const s = stripDiacritics(t); for (const [g, rx] of GROUP_RULES) if (rx.test(s)) return g; return ''; }
  let IDF = null; // trọng số từ hiếm: từ xuất hiện ở ít sản phẩm thì quan trọng hơn ("108", "nu", "van may") so với từ chung ("vong", "tram", "huong")
  function buildIDF() { KB.products.forEach((p) => { p.ntoks = new Set(keyTokens(p.ten)); p.vtoks = new Set(keyTokens(p.phanloai)); }); const df = new Map(); KB.products.forEach((p) => p.ntoks.forEach((t) => df.set(t, (df.get(t) || 0) + 1))); const N = KB.products.length || 1; IDF = new Map(); df.forEach((c, t) => IDF.set(t, Math.log(1 + N / c))); }
  // Khớp sản phẩm: 1) tên đầy đủ nằm trong văn bản (thẻ sản phẩm) → chắc chắn; 2) điểm theo từ hiếm, cần khớp >= 2 từ; nếu đã biết nhóm thì chỉ xét sản phẩm trong nhóm
  function matchProducts(brand, text, limit, group) {
    if (!IDF) buildIDF();
    const nt = stripDiacritics(text); const kt = keyTokens(text); if (!kt.length) return [];
    let cands = KB.products.filter((p) => !brand || p.th === brand);
    const exact = cands.filter((p) => p.ten && nt.includes(stripDiacritics(p.ten)));
    if (exact.length) return exact.slice(0, limit || 4);
    if (group) { const inG = cands.filter((p) => norm(p.nhom) === norm(group)); if (inG.length) cands = inG; }
    let qtot = 0; kt.forEach((t) => { qtot += IDF.get(t) || 0.3; });
    const scored = cands.map((p) => { let s = 0, n = 0; kt.forEach((t) => { if (p.ntoks.has(t)) { s += IDF.get(t) || 0.3; n++; } else if (p.vtoks.has(t)) { s += 0.5 * (IDF.get(t) || 0.3); n++; } }); return { p, s: qtot ? s / qtot : 0, n }; }).filter((x) => x.s > 0.3 && x.n >= 2).sort((a, b) => b.s - a.s);
    return scored.slice(0, limit || 4).map((x) => x.p);
  }
  // (1.2.6) YÊU CẦU TRẢ HÀNG / HOÀN TIỀN của khách (Duoke: order.reverseInfos) – trạng thái chính của đơn vẫn có thể là "Đã giao"
  const msTs = (v) => { v = Number(v) || 0; return v && v < 1e12 ? v * 1000 : v; }; // TikTok trả giờ lấy/giao hàng bằng GIÂY
  const REV_RS = { // câu Cao chốt 06/12 theo từng lý do (rút từ cách nhân viên đã trả lời)
    size: 'Dạ Shop có hỗ trợ đổi size ạ, mình chat với thẻ bảo hành để Shop hỗ trợ đổi hoặc hướng dẫn bớt hạt cho vừa tay nha',
    mota: 'Dạ trầm bên Shop trầm sạch, không pha tẩm hương liệu nên mùi dịu nhẹ, thoang thoảng ạ, mình không hợp mùi thì cứ hoàn lại Shop nha',
    saihang: 'Dạ để Shop kiểm tra lại đơn cho mình ạ, mình không ưng thì có thể hoàn lại Shop nha',
    doiy: 'Dạ vâng, không sao ạ, mình cần Shop hỗ trợ đặt lại mẫu khác không ạ',
    khac: 'Dạ bạn ơi Shop có thấy bạn bấm trả hàng ạ, nhờ bạn cho Shop biết thêm vấn đề để Shop hỗ trợ tốt hơn ạ',
    tien: 'Dạ tiền hoàn là sàn hoàn trực tiếp cho mình ạ, Shop thông qua sàn nên sẽ theo quy trình của sàn ạ, bạn có thể theo dõi trong phần đơn hàng nhé ạ',
  };
  const REV_LABEL = { size: 'sai size / muốn đổi size', mota: 'không đúng mô tả (thường chê không thơm)', saihang: 'nghi giao sai hàng', doiy: 'đổi ý / không cần nữa', khac: 'lý do khác' };
  function revInfo(o) {
    const v = ((o && o.reverseInfos) || []).slice().sort((a, b) => Number(b.reverseTime || 0) - Number(a.reverseTime || 0))[0];
    if (!v) return null;
    const st = (String(v.reverseStatus || '') + ' ' + String(v.reverseSubStatus || '')).toUpperCase();
    if (/REJECT|CANCEL|CLOSE|WITHDRAW|DENIED|FAIL/.test(st)) return null; // khách rút yêu cầu / Shop từ chối → coi như không trả
    const done = /COMPLETE|ACCEPTED|REFUNDED|REFUND_PAID|SUCCESS|FINISH/.test(st);
    const rs = String(v.reverseReason || ''), d = norm(String(v.reverseDescription || ''));
    const fake = /counterfeit|fake/i.test(rs);
    const key = fake ? 'khac' : /size|cỡ|rộng|chật|bó tay|vừa tay/.test(d) ? 'size' : /thơm|mùi|hương/.test(d) ? 'mota' : /wrong_size|size/i.test(rs) ? 'size' : /description|different|not_match|quality/i.test(rs) ? 'mota' : /wrong_product|wrong_item|missing/i.test(rs) ? 'saihang' : /change|no_need|no_longer|wrong_order/i.test(rs) ? 'doiy' : 'khac';
    return { done, key, label: fake ? 'nghi hàng giả' : REV_LABEL[key], desc: (() => { const x = String(v.reverseDescription || '').trim().slice(0, 80); return /^[\x00-\x7F]+$/.test(x) && /[a-z]{3,}/i.test(x) ? '' : x; })(), status: done ? 'sàn đã đồng ý / đã hoàn tiền' : /SHIPPED/.test(st) ? 'khách đã gửi hàng trả về' : /AWAITING_BUYER/.test(st) ? 'chờ khách gửi hàng trả' : 'chờ Shop xử lý', t: msTs(v.reverseTime) };
  }
  function lastRev(orders) { // đơn gần nhất (trong 3 đơn mới nhất) có yêu cầu trả hàng trong 45 ngày
    const os = (orders || []).slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0)).slice(0, 3);
    for (const o of os) { const r = revInfo(o); if (r && Date.now() - (r.t || Date.now()) < 45 * 86400000) return r; }
    return null;
  }
  function returnAnswer(ctx) {
    const r = ctx && ctx.rev; if (!r) return null; const q = norm(ctx.lastCustomerText);
    const flag = 'Khách đang trả hàng/hoàn tiền – lý do: ' + r.label + (r.desc ? ' («' + r.desc + '»)' : '') + ' – ' + r.status;
    if (/tiền|refund|bao giờ hoàn|hoàn chưa/.test(q)) return { text: REV_RS.tien, flag };
    if (r.done || isSocial(ctx.lastCustomerText)) return { text: '', flag }; // đã hoàn xong / khách chỉ dạ-ok → chỉ báo đỏ, không dùng câu cố định
    return { text: REV_RS[r.key] || REV_RS.khac, flag };
  }
  function orderState(orders) {
    if (!orders.length) return orders.err ? 'không rõ' : 'chưa đặt';
    const o = orders.slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0))[0];
    if (revInfo(o)) return 'huỷ-hoàn'; // (1.2.6) khách đã bấm trả hàng/hoàn tiền
    const st = norm((o.platformOrderStatus || '') + ' ' + (o.dkOrderStatus || '') + ' ' + (o.statuses || []).join(' '));
    if (/cancel|return|refund|huy|hoan/.test(st)) return 'huỷ-hoàn';
    if (/complete|delivered|to_confirm_receive|received|finish/.test(st)) return 'đã giao';
    if (/ship|transit|deliver|pickup|in_transit|dispatch/.test(st.replace(/ready_to_ship|pending[ _]?ship(ped)?|awaiting_shipment|awaiting_collection|to_ship|unshipped/g, ' '))) return 'đang giao';
    if (/ready_to_ship|pending|unpaid|processed|to_ship|paid|awaiting|unshipped/.test(st)) return 'đã đặt chưa giao';
    return 'không rõ';
  }
  // đánh giá của khách trên từng sản phẩm trong đơn
  const isGift = (it) => !(Number(it.price) > 0) && !(Number(it.originalPrice) > 0);
  const starsOf = (it) => { const r = it.productReview || {}; return Number(it.productRating || r.productRating || 0) || 0; };
  const reviewTextOf = (it) => String((it.productReview && (it.productReview.reviewText || it.productReview.comment)) || '').trim();
  function ratingInfo(orders) {
    const o = orders.slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0))[0];
    if (!o) return { label: 'chưa có đơn', rated: false, min: 0, text: '' };
    const all = o.productList || []; const items = all.filter((it) => !isGift(it)).length ? all.filter((it) => !isGift(it)) : all; const rated = items.filter((it) => starsOf(it) > 0);
    if (!rated.length && /tiktok/i.test(o.platform || '')) return { label: 'không xác định (Duoke không có đánh giá TikTok)', rated: false, unknown: true, min: 0, text: '' }; // (1.2.3)
    if (!rated.length) return { label: 'chưa đánh giá', rated: false, min: 0, text: '' };
    const min = Math.min(...rated.map(starsOf)); const text = rated.map(reviewTextOf).filter(Boolean).join(' / ');
    return { label: min + '★' + (rated.length < items.length ? ' (' + rated.length + '/' + items.length + ' SP)' : ''), rated: true, min, text };
  }
  function describeOrders(orders) {
    if (orders.err && !orders.length) return '(KHÔNG ĐỌC ĐƯỢC ĐƠN HÀNG do lỗi kết nối Duoke – chưa biết khách đã đặt hay chưa: KHÔNG coi là khách mới, KHÔNG khẳng định khách chưa đặt/đã đặt)';
    return orders.slice(0, 4).map((o) => {
      const items = (o.productList || []).map((p) => { const st = starsOf(p); const rv = reviewTextOf(p); if (isGift(p)) return `[QUÀ TẶNG KÈM 0đ] ${p.productName || ''}${p.variation ? ' (' + p.variation + ')' : ''}`; return `${p.productName || ''}${p.variation ? ' (' + p.variation + ')' : ''} x${p.quantity || 1}${Number(p.price) > 0 ? ' ' + Number(p.price).toLocaleString('vi-VN') + 'đ' : ''} – ${st ? 'ĐÃ ĐÁNH GIÁ ' + st + '★' + (rv ? ' "' + rv.slice(0, 120) + '"' : '') : 'chưa đánh giá'}`; }).join('; ');
      return `- Đơn ${o.orderNumber || ''} | ${fmtTime(o.platformCreateTime)} | trạng thái: ${o.platformOrderStatus || o.dkOrderStatus || ''}${vanChuyenText(o)}${(() => { const r = revInfo(o); return r ? ' | KHÁCH ĐÃ BẤM TRẢ HÀNG/HOÀN TIỀN: ' + r.status + ', lý do: ' + r.label + (r.desc ? ' (khách ghi: ' + r.desc + ')' : '') : ''; })()} | ${items}${o.buyerNotes ? ' | ghi chú khách: ' + o.buyerNotes : ''}`;
    }).join('\n');
  }

  // ===================== CHỌN KIẾN THỨC LIÊN QUAN =====================
  function pickQA(list, brand, group, state, queryText, limit, loai) {
    const kt = new Set(keyTokens(queryText));
    const scored = list.map((q) => {
      if (q.th && q.th !== brand && !/cả hai/i.test(q.th)) return null;
      let s = 0; const qt = keyTokens(q.hoi); qt.forEach((t) => { if (kt.has(t)) s += 1; });
      s = s / Math.sqrt(qt.length + 2);
      if (q.nhom && group && norm(q.nhom) === norm(group)) s += 0.35; else if (q.nhom && group && norm(q.nhom) !== norm(group) && q.nhom !== 'chung') s -= 0.3;
      if (q.loai && loai && loai.includes(q.loai)) s += 0.3;
      if (q.don && state && norm(q.don) === norm(state)) s += 0.2;
      if (q.chot) s += 0.15; // (2.6) câu nhân viên nói trong hội thoại khách ĐÃ CHỐT ĐƠN → ưu tiên nhẹ
      return s > 0.05 ? { q, s } : null;
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    return scored.slice(0, limit).map((x) => x.q);
  }

  // ===================== LỚP KIỂM TRA QUY ĐỊNH SÀN =====================
  const BANNED = [
    [/\b0\d{9}\b|\b\d{3,4}[ .]\d{3}[ .]\d{3,4}\b/, 'có số điện thoại'],
    [/zalo|facebook|\bfb\b|instagram|telegram|messenger|tiktok|shopee|lazada|website|\bweb\b|http|www\.|\.com|\.vn/i, 'nhắc nền tảng/kênh khác'],
    [/mua ngoài|ngoài sàn|chuyển khoản|\bstk\b|số tài khoản|ck trước|giao dịch ngoài|đặt ngoài|qua kênh khác/i, 'gợi ý giao dịch ngoài sàn'],
    [/địa chỉ|đ\.?c\b|sđt|số đt|số điện thoại|liên hệ|lien he/i, 'xin/cho thông tin liên hệ'],
    [/(?<!t)h[,.]+[uủ]|l[,.]+i[eê]n|đ[,.]+[iị]a/i, 'viết méo chữ để lách bộ lọc'],
  ];
  // (2.7.1) tự đổi chữ sau khi AI soạn: "bách xanh" → "bach xanh" (tránh vi phạm nền tảng); cụm thẻ bảo hành chuẩn = "chat với thẻ bảo hành"
  const TBH_RX = /(nhắn tin|nhắn|gửi|chat|liên hệ)((\s+(giúp|cho|lại|ngay|tin|trực tiếp))*)(\s+(Shop|shop))?((\s+(giúp|ngay|lại))*)\s+(qua|với|vào|tới|đến|bằng)\s+thẻ bảo hành/giu;
  function fixWords(t) {
    return String(t || '').replace(/(B|b)ách xanh/g, (m, b) => b + 'ach xanh').replace(/BÁCH XANH/g, 'BACH XANH')
      // (1.0) "thuỷ" chứa "huỷ" → bộ lọc Duoke chặn cả tin; luôn viết "th.uỷ" (phong th.uỷ, mệnh Th.uỷ, lọ th.uỷ tinh)
      .replace(/(T|t)h(u\.?[ỷủ]|ủy|uỷ)/g, (m, b) => b + 'h.uỷ').replace(/TH(U\.?[ỶỦ]|ỦY|UỶ)/g, 'TH.UỶ')
      .replace(/^[\s\S]*$/, (all) => applyWordRules(all))
      .replace(TBH_RX, (m, v, ...r) => { const off = r[r.length - 2], str = r[r.length - 1]; const before = str.slice(0, off);
        const join = /gửi/i.test(v) && before.trim() && !/(bạn|thể|thì|lòng|hãy|giúp|nhờ|cứ|nha|ạ|,)\s*$/i.test(before) ? 'rồi ' : '';
        return join + (/^[A-ZĐ]/.test(v) ? 'Chat' : 'chat') + ' với thẻ bảo hành'; });
  }
  // (1.2) chữ "tự nhiên" CHỈ dùng cho Tốc kiến → loại khác tự xoá chữ này (trước: bỏ cả phương án)
  function fixNatural(t, ctx) {
    const s0 = String(t || ''); if (!/tự nhiên/i.test(s0)) return s0;
    const loai = (ctx && ctx.loai) || []; const prod = norm(((ctx && ctx.products) || []).map((p) => (p.ten || '') + ' ' + (p.tenngan || '') + ' ' + (p._variant || '')).join(' '));
    const kienCtx = loai.some((x) => /kiến/.test(x)) || /tốc kiến|toc kien/.test(prod);
    return s0.split(/([,.;!?]\s*)/).map((c) => {
      if (!/tự nhiên/i.test(c)) return c;
      const n = norm(c);
      if (/kiến|kien/.test(n) || (kienCtx && !/chuẩn|chuan|banh|bông|bong|sánh|sanh|nhang|nụ|bach xanh|bách xanh|gió trắng/.test(n))) return c;
      return c.replace(/(\s*)(rất|hoàn toàn|100%|cực kỳ|cực kì|thật sự)?\s*tự nhiên/gi, '$1').replace(/\s{2,}/g, ' ');
    }).join('').replace(/\s+([,.;!?])/g, '$1').replace(/,\s*,/g, ',').trim();
  }
  // (1.2) giờ khách nhắn (không phải giờ bot soạn) · khách nhắn sau 21h / ban đêm → "sáng Shop đi đơn"
  const custTs = (c) => (c && ((c.wait && c.wait.lastTs) || (c.lastCustomer && c.lastCustomer.ts))) || Date.now();
  const isNight = (ts) => { const h = new Date(ts).getHours(); return h >= 21 || h < 5; };
  function fixNightShip(t, ctx) {
    const s0 = String(t || ''); if (!ctx || !isNight(custTs(ctx))) return s0;
    return s0.replace(/(trong\s+)?(hôm\s+)?nay\s+shop\s+(sẽ\s+)?(đi|gửi)\s+đơn/giu, (m) => (/^\p{Lu}/u.test(m) ? 'Sáng' : 'sáng') + ' Shop đi đơn');
  }
  // (2.7.1) vòng có gỗ bach xanh / gió trắng (không phải trầm) mà câu nói "để mộc, không keo sáp, không phủ sơn, trầm thật"
  // (2.7.2) KHÁCH ĐÃ ĐÁNH GIÁ / SHOP ĐÃ XIN ĐÁNH GIÁ → không xin lại (Duoke nhiều khi chưa báo đánh giá)
  const RV_DONE_RX = /((đánh giá|danh gia|đg|dg|vote|rate)[^.?!\n]{0,15}(rồi|rùi|roi|xong|r)(?=[\s.,!?]|$))|(đã|da|vừa|vua)\s+(đánh giá|danh gia|đg|dg|vote|rate)|((5|năm)\s*(\*|⭐|★|sao|s)\s*(rồi|rùi|roi|r)(?=[\s.,!?]|$))/i;
  function reviewState(ctx) {
    const msgs = (ctx && ctx.msgs) || [];
    const cust = msgs.filter((m) => m.from === 1 && !/^\[/.test(m.text || '')).slice(-30).map((m) => m.text || '');
    const shop = msgs.filter((m) => m.from !== 1).slice(-40).map((m) => m.text || '');
    const done = !!(ctx && ctx.rating && ctx.rating.rated) || cust.some((t) => RV_DONE_RX.test(t));
    const asked = shop.some((t) => String(t).split(/[,.;!?\n]/).some((c) => /(nhờ|mong|xin|giúp|hãy|vui lòng|để lại)[^,.;!?]*đánh giá|đánh giá[^,.;!?]*(giúp|cho)\s+shop/i.test(c) && !/đã[^,.;!?]{0,25}đánh giá/i.test(c)));
    return { done, asked: asked || !!(ctx && ctx.rating && ctx.rating.unknown) || !!(ctx && ctx.rev) }; // (1.2.6) đang trả hàng → không xin đánh giá
  }
  function fixReview(t, ctx) {
    const s = String(t || ''); if (!/đánh giá/i.test(s) || !ctx) return s;
    const st = ctx._rv || (ctx._rv = reviewState(ctx));
    const thanks = (c) => /đã[^,.;!?]{0,20}đánh giá/i.test(c);
    const parts = s.split(/(,\s*|\.\s+|;\s*)/); const keep = [];
    for (let i = 0; i < parts.length; i += 2) {
      let c = parts[i], sep = parts[i + 1] || '';
      if (/đánh giá/i.test(c)) {
        if (thanks(c)) { if (!st.done) { const cut = c.replace(/\s+(và|cũng như)\s+[^,.;]*đánh giá.*$/i, '').trim(); c = cut && !/đánh giá/i.test(cut) ? cut : ''; } }
        else if (st.done || st.asked) { const cut = c.replace(/(^|\s+)(và\s+|rồi\s+)?(nếu|nhờ|mong|xin|giúp|bạn nhớ|bạn ơi)(?=\s|$).*$/i, '').trim(); c = cut && cut !== c.trim() && !/đánh giá/i.test(cut) ? cut : ''; }
      }
      if (c.trim()) keep.push(c, sep); else if (keep.length) keep[keep.length - 1] = sep || keep[keep.length - 1];
    }
    const out = keep.join('').replace(/[,;\s]+$/, '').trim();
    return out.length >= 6 && !/^(dạ|vâng|dạ vâng|ok)[\s,ạ]*$/i.test(out) ? out : '';
  }
  // (1.1) quy tắc "thay từ" Cao đã duyệt (tab QUY TẮC): thay cả cụm, giữ chữ hoa đầu; từ thay thế rỗng = bỏ cụm đó
  const escRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function applyWordRules(t) {
    let s = String(t || '');
    for (const r of (KB.rules || [])) {
      if (!(r.loai || '').startsWith('thay') || !r.tu) continue;
      const rx = new RegExp('(^|[^\\p{L}])(' + escRx(r.tu.trim()) + ')(?![\\p{L}])', 'giu');
      s = s.replace(rx, (m, pre, w) => pre + (r.thay ? (/^\p{Lu}/u.test(w) ? r.thay.charAt(0).toUpperCase() + r.thay.slice(1) : r.thay) : ''));
    }
    return s.replace(/\s{2,}/g, ' ').replace(/\s+([,.;!?])/g, '$1').trim();
  }
  // (1.2.4) trầm SÁNH CHÌM là trầm ghép từ các mảnh trầm nhỏ, có sử dụng keo → không được nói "không keo/để mộc/nguyên hạt" cho sánh chìm
  function scIssue(t, ctx) {
    const loai = (ctx && ctx.loai) || []; const s = String(t || '');
    const hasSC = loai.some((x) => /sánh chìm/i.test(x)) || /sánh chìm/i.test(s);
    if (!hasSC) return false;
    return s.split(/[,.;!?]|\scòn\s/).some((c) => /không (dùng |có |sử dụng )?keo|không keo|keo sáp|để mộc|nguyên hạt|nguyên khối/i.test(c) && (/sánh chìm/i.test(c) || !/tốc kiến|trầm chuẩn|tốc đẹp|trầm tốc|banh|bông|bach xanh|gió trắng/i.test(c)));
  }
  function ntIssue(t, ctx) {
    const loai = (ctx && ctx.loai) || []; const s = String(t || '');
    const hasNT = loai.some((x) => /bách xanh|bach xanh|gió trắng/i.test(x)) || /bach xanh|bách xanh|gió trắng/i.test(s);
    if (!hasNT) return false;
    // xét từng vế câu: vế nói "để mộc/keo sáp…" mà không gắn với chữ "trầm", hoặc nói cùng vế với bach xanh/gió trắng → sai
    return s.split(/[,.;!?]|\scòn\s/).some((c) => /để mộc|keo sáp|không sáp|phủ sơn|trầm thật/i.test(c) && (!/trầm/i.test(c.replace(/trầm thật/gi, '')) || /bach xanh|bách xanh|gió trắng/i.test(c)));
  }
  function checkSafety(reply, customerText) {
    const issues = [];
    for (const [rx, why] of BANNED) if (rx.test(reply)) issues.push(why);
    if (/(^| )huy( |$)/.test(stripDiacritics(reply).replace(/[^a-z0-9 ]/g, ' '))) issues.push('dùng từ cấm "huỷ"'); // (2.6) TUYỆT ĐỐI không nhắn chữ "huỷ/hủy"
    return issues;
  }
  // ===================== LỚP SOÁT CÂU (2.6) – lỗi giọng điệu, không phải lỗi quy định sàn =====================
  // "mình" đứng một mình để gọi khách (không phải "Shop mình", "bên mình", "của mình" khi nói về Shop)
  const MINH_RX = /(^|[^\p{L}])(?<!(?:shop|bên|chúng|ben)\s)(mình)(?=[^\p{L}]|$)/giu;
  function fixMinh(t, pronoun) {
    const to = pronoun || 'mình';
    let s = String(t || '');
    if (to !== 'mình') s = s.replace(MINH_RX, (m, a, w) => a + (w[0] === 'M' ? to[0].toUpperCase() + to.slice(1) : to));
    if (to !== 'bạn') s = s.replace(/(^|[^\p{L}])(B|b)ạn(?!\s*(bè|thân|gái|trai|đời|học|cũ))(?=[^\p{L}]|$)/gu, (m, a, b) => a + (b === 'B' ? to[0].toUpperCase() + to.slice(1) : to)); // (1.2.3)
    if (to === 'mình') s = s.replace(/\s+(nha|nhé|nhe)\s+mình(\s*ạ)?\s*$/u, ' $1 ạ').replace(/(^|[^\p{L}])(?<!(?:cho|giúp|với|gửi|tặng|của|để|cùng|hộ)\s)mình\s+(nha|nhé|nhe)(\s*ạ)?\s*$/u, '$1ạ').replace(/\s+ạ$/u, ' ạ'); // (1.2.8) giữ "cho mình nha" (trước đây thành "cho ạ") · (1.2.3) đuôi "nha mình" nghe lạ → như nhân viên
    return s.replace(new RegExp('(^|[^\\p{L}])(' + to + ')\\s+\\2(?=[^\\p{L}]|$)', 'giu'), '$1$2');
  }
  function styleIssues(reply, ctx) {
    ctx = ctx || {}; const out = []; const t = String(reply || '');
    if ((ctx.customerPronoun || 'mình') !== 'mình' && new RegExp(MINH_RX.source, 'iu').test(t)) out.push('gọi khách là "mình" (phải gọi "' + (ctx.customerPronoun || 'bạn') + '")');
    // (1.2) chữ "tự nhiên" không còn bỏ phương án – fixNatural() đã tự xoá khi không phải Tốc kiến
    if (ntIssue(t, ctx)) out.push('nói "để mộc/không keo sáp" cho mẫu có bach xanh/gió trắng (chỉ nói cho vòng trầm hương)');
    if (scIssue(t, ctx)) out.push('nói "không keo/để mộc/nguyên hạt" cho trầm sánh chìm (sánh chìm là trầm ghép có sử dụng keo)'); // (1.2.4)
    if (t.length > 330) out.push('câu quá dài (khách đọc trên điện thoại – tối đa khoảng 2–3 câu ngắn)');
    if (/[.?!…]\s*$/.test(t)) out.push('có dấu chấm/hỏi cuối tin');
    return out;
  }
  const SAFE_FALLBACK = 'Dạ Shop xin ghi nhận và sẽ chuyển thông tin cho bộ phận phụ trách kiểm tra rồi phản hồi lại bạn sớm ạ. Bạn đợi giúp Shop xíu nha.';


  // ===================== ẢNH KHÁCH GỬI =====================
  async function imagePart(url) {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 9000);
    try {
      const r = await fetch(url, { signal: ac.signal }); if (!r.ok) return null;
      const b = await r.blob(); if (!b.size || b.size > 4.5e6) return null;
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(b); });
      let mime = b.type || 'image/jpeg'; if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) mime = /gif/.test(mime) ? '' : 'image/jpeg';
      return data && mime ? { inline_data: { mime_type: mime, data } } : null;
    } catch (e) { return null; } finally { clearTimeout(to); }
  }

  // ===================== GỌI GEMINI =====================
  // Gọi Gemini kiểu "chạy đua": gọi model chính trước; nếu sau 12 giây chưa xong thì gọi thêm model dự phòng nhanh,
  // sau 24 giây gọi thêm model nhẹ nhất. Câu nào về trước (hợp lệ) thì dùng, các câu còn lại huỷ. Tổng tối đa 40 giây (callAI cắt ở 42 giây và huỷ hẳn).
  const GEMINI_RACE = [
    { model: null, delay: 0 },                                   // model trong ⚙ (mặc định gemini-flash-latest)
    { model: 'gemini-3.5-flash-lite', delay: 12000 },  // (1.3.5) thay gemini-2.5-flash đã bị Google ngừng
    { model: 'gemini-flash-latest', delay: 24000 },              // (A10) dự phòng cuối – khác model mặc định gemini-flash-lite-latest để không bị gộp mất
  ];
  const OUT_SCHEMA = { type: 'OBJECT', properties: { reply_1: { type: 'STRING' }, kieu_1: { type: 'STRING' }, tu_suy_1: { type: 'BOOLEAN' }, reply_2: { type: 'STRING' }, kieu_2: { type: 'STRING' }, tu_suy_2: { type: 'BOOLEAN' }, reply_3: { type: 'STRING' }, kieu_3: { type: 'STRING' }, tu_suy_3: { type: 'BOOLEAN' }, nhom_san_pham: { type: 'STRING' }, tinh_huong_don: { type: 'STRING' }, chuyen_nguoi: { type: 'BOOLEAN' }, ly_do: { type: 'STRING' }, mo_ta_anh: { type: 'STRING' }, km_cau_hoi: { type: 'STRING' }, km_tra_loi: { type: 'STRING' }, km_mo_ta: { type: 'STRING' }, gui_the_sp: { type: 'BOOLEAN' }, sp_tim: { type: 'STRING' }, duyet_id: { type: 'STRING' }, chac_chan: { type: 'BOOLEAN' }, tu_dong_duoc: { type: 'BOOLEAN' } }, required: ['reply_1', 'reply_2', 'reply_3', 'tu_suy_1', 'tu_suy_2', 'tu_suy_3', 'chuyen_nguoi'] };
  async function callGemini(systemText, userText, opt) {
    opt = opt || {};
    if (!cfg.geminiKey) throw new Error('Chưa nhập API key Gemini (bấm ⚙ Cấu hình)');
    const parts = [{ text: userText }].concat(opt.images || []);
    const mkBody = (noThink) => {
      const gc = { temperature: 0.7, maxOutputTokens: 1500, responseMimeType: 'application/json', responseSchema: OUT_SCHEMA };
      if (noThink) gc.thinkingConfig = { thinkingBudget: 0 };
      return JSON.stringify({ systemInstruction: { parts: [{ text: systemText }] }, contents: [{ role: 'user', parts }], generationConfig: gc });
    };
    const plan = GEMINI_RACE.map((p) => ({ ...p, model: p.model || cfg.model || 'gemini-flash-latest' })).filter((p, i, a) => a.findIndex((x) => x.model === p.model) === i);
    const ctrls = []; const errs = [];
    const one = async (p) => {
      await sleep(p.delay);
      if (done) throw new Error('bỏ');
      if (opt.onModel) opt.onModel(p.model);
      for (let attempt = 1; attempt <= 2; attempt++) {
        const ac = new AbortController(); ctrls.push(ac);
        try {
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent`, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: mkBody(p.noThink) });
          if (r.status === 429 || r.status === 503) { if (done) throw new Error('bỏ'); await sleep(2000 * attempt); throw new Error('Gemini bận (' + r.status + ')'); }
          const j = await r.json();
          if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
          const text = j.candidates && j.candidates[0] && j.candidates[0].content && (j.candidates[0].content.parts || []).map((x) => x.text || '').join('');
          if (!text) throw new Error('Gemini không trả nội dung');
          let out; try { out = JSON.parse(text); } catch (e) { const m = text.match(/\{[\s\S]*\}/); if (!m) throw new Error('Gemini trả về không đúng định dạng'); out = JSON.parse(m[0]); }
          if (!out) throw new Error('rỗng');
          if (!String(out.reply_1 || '').trim() && String(out.reply || '').trim()) out.reply_1 = out.reply;
          if (!String(out.reply_1 || '').trim()) throw new Error('câu trả lời rỗng');
          out.reply = out.reply_1; out._model = p.model; return out;
        } catch (e) {
          if (done || e.name === 'AbortError') throw new Error('bỏ');
          errs.push(p.model + ': ' + String(e.message).slice(0, 100));
          if (/API key|not found|invalid|no longer available|permission/i.test(e.message) || attempt === 2) throw e;
        }
      }
    };
    let done = false;
    if (opt.signal) opt.signal.addEventListener('abort', () => { done = true; ctrls.forEach((c) => { try { c.abort(); } catch (e) { } }); }, { once: true }); // (A4) callAI hết giờ → huỷ hẳn mọi model đang chạy/chờ
    const timeout = sleep(40000).then(() => { if (!done) throw new Error('quá 40 giây chưa có trả lời'); return new Promise(() => { }); });
    try {
      return await Promise.race([Promise.any(plan.map(one)), timeout]);
    } catch (e) {
      throw new Error('Không gọi được Gemini – ' + (errs.length ? errs.join(' | ') : e.message));
    } finally {
      done = true; ctrls.forEach((c) => { try { c.abort(); } catch (e) { } });
    }
  }


  // ===================== (1.3.6) ĐƯỜNG TRUYỀN AI: CHÍNH / DỰ PHÒNG (Gemini ↔ Claude) =====================
  const RT_KEY = 'tdg_rt', CU_KEY = 'tdg_cu', DAN_KEY = 'tdg_dan';
  const rtGet = () => { try { return JSON.parse(localStorage.getItem(RT_KEY) || '{}'); } catch (e) { return {}; } };
  const rtSet = (o) => { try { localStorage.setItem(RT_KEY, JSON.stringify(o)); } catch (e) { } };
  const dayStr = (t) => fmtTime(t || Date.now()).slice(0, 10);
  const RT_NAME = { gemini: 'Gemini', claude: 'Claude' };
  function routeInfo() {
    const r = KB.route || {};
    const main = IS_CHAT ? (/claude/i.test(r.chinh || '') ? 'claude' : 'gemini') : (cfg.routeMain === 'claude' ? 'claude' : 'gemini');
    return { main, backup: main === 'gemini' ? 'claude' : 'gemini', lim1: Number(IS_CHAT ? r.lim1 : cfg.claudeLim1) || 300, lim2: Number(IS_CHAT ? r.lim2 : cfg.claudeLim2) || 1500, sheetLock: /khoá|khóa|khoa/i.test(r.claudeTT || ''), thuHoi: Number(r.thuHoi) || 0 };
  }
  function cuGet() { let o; try { o = JSON.parse(localStorage.getItem(CU_KEY) || '{}'); } catch (e) { o = {}; } const d = dayStr(), m = d.slice(0, 7); if (o.day !== d) { o.day = d; o.n = 0; o.cost = 0; o.nAtLoad = 0; } if (o.month !== m) { o.month = m; o.mn = 0; o.mcost = 0; } o.rec = (o.rec || []).filter((t) => Date.now() - t < 600000); return o; }
  const cuSet = (o) => { try { localStorage.setItem(CU_KEY, JSON.stringify(o)); } catch (e) { } };
  function sheetSet(muc, val) { postHook({ kind: 'feedback', nguoi: userLabel(), loaiPhanHoi: 'Đường truyền AI (tự ghi)', ghiChu: muc + ' = ' + val, action: 'editCell', tab: 'ĐƯỜNG TRUYỀN', matchCol: 'Mục', matchText: muc, setCol: 'Giá trị', value: String(val) }); }
  // khoá bị thu hồi trên máy Cao → máy nào có khoá dán trước lúc thu hồi thì xoá
  function claudeRevokeCheck() { const ri = routeInfo(); if (ri.thuHoi && cfg.claudeKey && (Number(cfg.claudeKeyAt) || 0) < ri.thuHoi) { cfg.claudeKey = ''; saveCfg(); logLine('Khoá Claude đã bị Cao thu hồi → đã xoá khoá trên máy này, cần dán khoá mới', 'warn'); } }
  function claudeGuard() {
    claudeRevokeCheck();
    if (!cfg.claudeKey) return 'chưa nhập khoá Claude';
    const ri = routeInfo(), u = cuGet();
    if (ri.sheetLock || u.lock) return 'Claude đang bị khoá' + (u.lockWhy ? ' (' + u.lockWhy + ')' : '') + ' – chờ Cao mở lại';
    if (u.n >= ri.lim1) return 'máy này đã dùng đủ ' + ri.lim1 + ' lượt Claude hôm nay';
    if ((KB.claudeDay === dayStr() ? (KB.claudeToday || 0) : 0) + (u.n - (u.nAtLoad || 0)) >= ri.lim2) return 'cả hệ thống đã dùng đủ ' + ri.lim2 + ' lượt Claude hôm nay';
    if (u.rec.length >= 60) { u.lock = true; u.lockWhy = 'quá 60 lượt trong 10 phút lúc ' + fmtTime(Date.now()).slice(11, 16); cuSet(u); sheetSet('Claude trạng thái', 'khoá – ' + u.lockWhy + ' (máy ' + userLabel() + ')'); logLine('Claude tự khoá: ' + u.lockWhy, 'err'); return 'Claude vừa tự khoá vì dùng bất thường'; }
    return '';
  }
  const toJS = (x) => { if (!x || typeof x !== 'object') return x; const o = {}; for (const k in x) o[k] = k === 'type' ? String(x[k]).toLowerCase() : (k === 'properties' ? Object.fromEntries(Object.entries(x[k]).map(([a, b]) => [a, toJS(b)])) : (k === 'items' ? toJS(x[k]) : x[k])); return o; };
  async function callClaude(systemText, userText, opt) {
    opt = opt || {};
    const why = claudeGuard(); if (why) throw new Error(why);
    const u0 = cuGet(); u0.n++; u0.mn++; u0.rec.push(Date.now()); cuSet(u0);
    const content = (opt.images || []).map((p) => p && p.inline_data ? { type: 'image', source: { type: 'base64', media_type: p.inline_data.mime_type, data: p.inline_data.data } } : null).filter(Boolean).concat([{ type: 'text', text: userText }]);
    const model = cfg.claudeModel || 'claude-haiku-4-5';
    if (opt.onModel) opt.onModel(model);
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 40000); if (opt.signal) opt.signal.addEventListener('abort', () => ac.abort(), { once: true });
    let j, r;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json', 'x-api-key': cfg.claudeKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 1500, temperature: 0.7, system: systemText, messages: [{ role: 'user', content }], tools: [{ name: 'tra_loi', description: 'Trả về các phương án trả lời khách theo đúng cấu trúc', input_schema: toJS(OUT_SCHEMA) }], tool_choice: { type: 'tool', name: 'tra_loi' } }) });
      j = await r.json();
    } catch (e) { throw new Error(e.name === 'AbortError' ? 'Claude quá 40 giây' : 'không kết nối được Claude'); } finally { clearTimeout(tm); }
    if (!r.ok) { const m = (j && j.error && j.error.message) || ('HTTP ' + r.status); if (r.status === 401) throw new Error('khoá Claude sai hoặc đã bị xoá'); throw new Error('Claude lỗi: ' + m); }
    const tu = (j.content || []).find((c) => c.type === 'tool_use'); const out = tu && tu.input;
    if (!out || !String(out.reply_1 || '').trim()) throw new Error('Claude trả về rỗng');
    out.reply = out.reply_1; out._model = model;
    // nhật ký dùng Claude (Haiku: ~1$/1 triệu chữ vào, 5$/1 triệu chữ ra; quy đổi ~26.000đ/$)
    const ti = (j.usage && j.usage.input_tokens) || 0, to = (j.usage && j.usage.output_tokens) || 0; const cost = Math.round((ti * 1 + to * 5) / 1e6 * 26000);
    const u = cuGet(); u.cost = (u.cost || 0) + cost; u.mcost = (u.mcost || 0) + cost; cuSet(u);
    postHook({ kind: 'feedback', nguoi: userLabel(), loaiPhanHoi: 'Claude – nhật ký (tự ghi)', ghiChu: model + ' ' + ti + '/' + to, action: 'addRow', tab: 'CLAUDE – NHẬT KÝ', values: { 'Ngày': dayStr(), 'Thời gian': fmtTime(Date.now()), 'Máy': userLabel(), 'Bản': EDITION + ' ' + VERSION, 'Mô hình': model, 'Chữ vào': ti, 'Chữ ra': to, 'Chi phí ước tính (đ)': cost, 'Kết quả': 'ok' } });
    return out;
  }
  function withTimeout(p, ms, label) { return Promise.race([p, sleep(ms).then(() => { throw new Error(label + ' quá ' + Math.round(ms / 1000) + ' giây'); })]); }
  async function callAI(systemText, userText, opt) {
    const ri = routeInfo(); const rt = rtGet(); const now = Date.now();
    const swapped = rt.until && now < rt.until; // đường chính lỗi 3 lần liền → dùng dự phòng làm chính 30 phút
    const order = swapped ? [ri.backup, ri.main] : [ri.main, ri.backup];
    const call = (p, signal) => { const o = Object.assign({}, opt, { signal }); return p === 'claude' ? callClaude(systemText, userText, o) : callGemini(systemText, userText, o); };
    let firstErr = null;
    for (let i = 0; i < order.length; i++) {
      const p = order[i];
      if (p === 'gemini' && !cfg.geminiKey) { if (!firstErr) firstErr = new Error('chưa nhập khoá Gemini'); if (p === ri.main) rtFail(ri, 'chưa nhập khoá Gemini'); continue; }
      if (p === 'claude' && i > 0 && claudeGuard()) { if (!firstErr) firstErr = new Error('dự phòng Claude: ' + claudeGuard()); continue; }
      try {
        const ac = new AbortController(); const out = await withTimeout(call(p, ac.signal), 42000, RT_NAME[p]).catch((e) => { ac.abort(); throw e; }); // (A4) 42 giây > hạn riêng 40 giây của Gemini/Claude → chỉ là lưới an toàn, hết giờ thì huỷ hẳn
        if (p === ri.main) { const r2 = rtGet(); if (r2.err || r2.fails || r2.until) rtSet({}); } else out._backup = true;
        stepLog('ai', 'ok', i === 0 ? 'A' : 'B', { ms: Date.now() - now, g: p + (swapped ? ' (đang đổi chính)' : '') });
        return out;
      } catch (e) {
        if (p === ri.main) rtFail(ri, String(e.message || e).slice(0, 140));
        if (!firstErr) firstErr = e;
        logLine('Đường ' + RT_NAME[p] + ' lỗi: ' + String(e.message || e).slice(0, 120) + (i === 0 ? ' → thử ' + RT_NAME[order[1]] : ''), 'warn');
      }
    }
    stepLog('ai', 'loi', 'B', { ms: Date.now() - now, loi: firstErr });
    throw firstErr || new Error('không gọi được AI');
  }
  function rtFail(ri, msg) {
    const r = rtGet(); r.fails = (r.fails || 0) + 1; r.err = msg; r.errAt = Date.now(); r.main = ri.main;
    if (r.fails >= 3 && !(r.until > Date.now())) { r.until = Date.now() + 30 * 60000; r.fails = 0; logLine('Đường chính ' + RT_NAME[ri.main] + ' lỗi 3 lần liền → dùng ' + RT_NAME[ri.backup] + ' làm chính 30 phút', 'err'); }
    r.hide = false; rtSet(r); try { renderAlert(); } catch (e) { }
  }
  function rtBannerHtml() {
    if (IS_CHAT) return '';
    const r = rtGet(); const ri = routeInfo(); const u = cuGet(); const bits = [];
    if (r.err && !r.hide) bits.push(`Đường chính ${RT_NAME[r.main || ri.main]} lỗi: ${esc_(r.err)} (${fmtTime(r.errAt).slice(11, 16)}) – ${r.until > Date.now() ? 'đang dùng dự phòng ' + RT_NAME[ri.backup] + ' đến ' + fmtTime(r.until).slice(11, 16) : (cfg.claudeKey || ri.backup === 'gemini' ? 'lượt lỗi được chuyển sang dự phòng ' + RT_NAME[ri.backup] : 'CHƯA có dự phòng (chưa nhập khoá Claude)')}`);
    { const nq = hookQGet().length; if (nq >= 20) bits.push(`${nq} dòng nhật ký chưa lên được Sheet${S.hook && S.hook.lastErr ? ' (lỗi: ' + esc_(S.hook.lastErr) + ')' : ''} – bot tự gửi lại 2 phút/lần`); } // (1.3.12)
    if (S.sheetLag) bits.push(`Sheet MÃ BOT (dự phòng) đang ${esc_(S.sheetLag.sh || '?')}, GitHub đã ${esc_(S.sheetLag.gh)} – cần đẩy mã lên Sheet`); // (1.3.12)
    if (ri.sheetLock || u.lock) bits.push('Claude đang bị khoá' + (u.lockWhy ? ': ' + esc_(u.lockWhy) : '') + ' – vào ⚙ Cấu hình bấm "Mở lại Claude"');
    return bits.length ? `<div class="alr" style="background:#fef3c7;color:#92400e;border-color:#f59e0b"><span>⚠ ${bits.join('<br>⚠ ')}</span><a data-rtx="1" title="Ẩn">✕</a></div>` : '';
  }
  // ===================== (1.3.6) LỜI DẶN CỦA CAO =====================
  const danAll = () => { try { return JSON.parse(localStorage.getItem(DAN_KEY) || '[]'); } catch (e) { return []; } };
  const danSave = (a) => { try { localStorage.setItem(DAN_KEY, JSON.stringify(a)); } catch (e) { } };
  function chuDe(t) {
    const q = norm(t || '');
    const R = [['size', /size|cổ tay|co tay|\bli\b|\bly\b|mấy li|hạt|rộng|chật|đo tay|cm\b|vòng tay/], ['đổi trả/bảo hành', /đổi|trả hàng|hoàn|bảo hành|thẻ bảo hành|lỗi|vỡ|mẻ|nứt|đứt/], ['giao hàng', /giao|ship|vận chuyển|bao lâu|khi nào nhận|đơn (đâu|tới)|hoả tốc|hỏa tốc/], ['mùi', /mùi|thơm|nồng|hắc|hương/], ['giá', /giá|bao nhiêu tiền|nhiêu tiền|sale|giảm|mã giảm/], ['quà', /quà|tặng/], ['thật giả', /thật|giả|fake|keo|sơn|phủ|nguyên mộc|để mộc/], ['cách dùng/bảo quản', /cách (dùng|đốt|đeo|bảo quản)|nước|tắm|bảo quản|xông|đốt/]];
    for (const [k, rx] of R) if (rx.test(q)) return k; return 'khác';
  }
  const GD_LABEL = { truoc: 'trước khi đặt', giao: 'đang giao', sau: 'đã giao' };
  function danScope(ctx) {
    const c = ctx || S.ctx || {}; const p = (c.products || [])[0];
    return { gd: gdOfState(c.state || '') || '', chude: chuDe(c.lastCustomerText), spId: p ? String(p.id || '') : '', spTen: p ? (p.tenngan || p.ten || '') : '', nhom: c.group || '', conv: (S.active && S.active.conversationId) || c.conversationId || '', nick: S.activeNick || c.buyerNick || '', th: c.brand || '' };
  }
  function danMatch(d, ctx) {
    if (!d.on) return false; const sc = danScope(ctx);
    if (d.pv === 'moi') return true;
    if (d.pv === 'khach') return !!d.conv && d.conv === String(ctx.conversationId || sc.conv);
    if (d.pv === 'sanpham') return (d.spId && (ctx.products || []).some((p) => String(p.id) === d.spId)) || (!d.spId && d.nhom && norm(d.nhom) === norm(ctx.group || ''));
    if (d.pv === 'tinhhuong') return (d.gd || '') === sc.gd && d.chude === sc.chude && (!d.th || brandKey(d.th) === brandKey(ctx.brand));
    return false;
  }
  function danBlock(ctx) {
    if (IS_CHAT) return '';
    const hit = danAll().filter((d) => danMatch(d, ctx)).slice(-8);
    return hit.length ? '\n\nLỜI DẶN CỦA CAO (chủ shop) – BẮT BUỘC LÀM THEO, ưu tiên hơn mọi kiến thức, câu mẫu, câu đã duyệt khác:\n' + hit.map((d) => '- ' + d.nd).join('\n') : '';
  }
  function danScopeText(pv, sc) {
    if (pv === 'tinhhuong') return 'Tình huống: ' + (GD_LABEL[sc.gd] || 'chưa rõ đơn') + ' – hỏi ' + sc.chude;
    if (pv === 'sanpham') return 'Sản phẩm: ' + (sc.spTen || sc.nhom || 'chưa nhận diện được sản phẩm');
    if (pv === 'khach') return 'Khách: ' + (sc.nick || '?');
    return 'Mọi tin nhắn (cả 2 thương hiệu)';
  }
  const PV_LABEL = { tinhhuong: 'Tình huống', sanpham: 'Sản phẩm', khach: 'Khách', moi: 'Mọi tin nhắn' };
  function danAdd(pv, nd) {
    const sc = danScope(); const d = { id: 'd' + Date.now().toString(36), at: fmtTime(Date.now()), pv, ...sc, nd: nd.trim(), on: true };
    const a = danAll(); a.push(d); danSave(a);
    postHook({ kind: 'feedback', nguoi: userLabel(), loaiPhanHoi: 'Lời dặn mới', khachHoi: (S.ctx && S.ctx.lastCustomerText) || '', dung: d.nd, ghiChu: danScopeText(pv, sc), action: 'addRow', tab: 'LỜI DẶN', values: { 'Mã': d.id, 'Thời gian': d.at, 'Áp dụng cho': PV_LABEL[pv], 'Phạm vi chi tiết': danScopeText(pv, sc), 'Thương hiệu': sc.th, 'Giai đoạn': sc.gd, 'Chủ đề': sc.chude, 'Mã SP': sc.spId, 'Mã hội thoại': pv === 'khach' ? sc.conv : '', 'Lời dặn': d.nd, 'Trạng thái': 'bật' } });
    logLine('Đã lưu lời dặn (' + danScopeText(pv, sc) + '): ' + d.nd.slice(0, 80), 'ok');
    return d;
  }
  function danUpd(id, fn) { const a = danAll(); const d = a.find((x) => x.id === id); if (!d) return; const before = { ...d }; const res = fn(d, a); if (res === 'del') a.splice(a.indexOf(d), 1); danSave(a);
    const val = res === 'del' ? 'đã xoá' : (d.on ? 'bật' : 'tắt');
    postHook({ kind: 'feedback', nguoi: userLabel(), loaiPhanHoi: 'Sửa lời dặn', ghiChu: id + ' → ' + val, action: 'editCell', tab: 'LỜI DẶN', matchCol: 'Mã', matchText: id, setCol: 'Trạng thái', value: val });
    if (res !== 'del' && before.nd !== d.nd) postHook({ kind: 'feedback', nguoi: userLabel(), loaiPhanHoi: 'Sửa lời dặn', ghiChu: id, action: 'editCell', tab: 'LỜI DẶN', matchCol: 'Mã', matchText: id, setCol: 'Lời dặn', value: d.nd });
  }

  // ===================== XÂY PROMPT =====================
  function groupBlock(g, title) {
    const f = [['Mô tả', g.mota], ['Thành phần', g.thanhphan], ['Cách làm', g.cachlam], ['Quy cách', g.quycach], ['Thời gian cháy/độ bền', g.chay], ['Mùi', g.mui], ['Cách dùng', g.dung], ['Bảo quản', g.baoquan], ['Chọn size', g.size], ['Phong thuỷ', g.phongthuy], ['Điểm khác biệt', g.khacbiet], ['Hỏi đáp gợi ý', g.faq], ['Ghi chú của chủ shop', g.ghichu]].filter((x) => String(x[1] || '').trim());
    return `\n## ${title}${g.duyet ? '' : ' (chưa duyệt – nếu khách hỏi chi tiết kỹ thuật thì trả lời mềm hoặc chuyển người)'}\n` + f.map((x) => x[0] + ': ' + x[1]).join('\n');
  }
  // ===================== (2.7) CÂU ĐÃ DUYỆT =====================
  const brandKey = (b) => { const n = stripDiacritics(b || ''); return /son moc|smh/.test(n) ? 'SMH' : /ha xa|thhx/.test(n) ? 'THHX' : String(b || '').toUpperCase(); };
  const PHONG_THUY_RX = /phong thu|menh|tai loc|may man|chieu tai|tru ta|ban menh|hop tuoi/;
  function dongOfGroup(g) { const n = norm(g); if (!n) return []; if (/bột trầm|trầm xông/.test(n)) return ['bột trầm', 'trầm xông']; if (/vân mây/.test(n)) return ['nhang cây']; return [n]; }
  function gdOfState(st) { const n = norm(st); if (/chưa đặt|huỷ|hủy/.test(n)) return 'truoc'; if (/chưa giao|đang giao/.test(n)) return 'giao'; if (/đã giao/.test(n)) return 'sau'; return ''; }
  const GD_TXT = { truoc: /trước/, giao: /đang giao|giao/, sau: /sau/ };
  // văn bản câu đã duyệt dùng trên sàn này ('' = không dùng được trên sàn này)
  function approvedText(a, platform) {
    if (/tiktok/i.test(platform || '')) { if (String(a.tiktok || '').trim()) return fixWords(a.tiktok.trim()); return PHONG_THUY_RX.test(stripDiacritics(a.dap)) ? '' : fixWords(a.dap); }
    return fixWords(a.dap);
  }
  function pickApproved(ctx, limit) {
    const bk = brandKey(ctx.brand); const dongs = dongOfGroup(ctx.group); const gd = gdOfState(ctx.state);
    const loai = (ctx.loai || []).map(norm);
    const q = String(ctx.lastCustomerText || '');
    return (KB.approved || []).filter((a) => brandKey(a.th) === bk && approvedText(a, ctx.platform))
      .filter((a) => { const d = a.dong.map(norm); return !dongs.length || !d.length || d.includes('chung') || d.some((x) => dongs.includes(x)); })
      .filter((a) => !gd || !a.gd.length || a.gd.some((x) => GD_TXT[gd].test(norm(x)) || norm(x) === gd))
      .filter((a) => !loai.length || !a.loai.length || a.loai.some((x) => /mọi loại vòng/.test(norm(x)) || (/mọi loại trầm/.test(norm(x)) && !loai.some((l) => /gió trắng|bách xanh|bach xanh/.test(l))) || loai.includes(norm(x)) || (norm(x) === 'trầm chuẩn' && loai.includes('trầm tốc')) || (norm(x) === 'trầm tốc' && loai.includes('trầm chuẩn'))))
      .filter((a) => !loai.some((l) => /sánh chìm|sanh chim/.test(l)) || !/để mộc|không (phủ |dùng |có |sử dụng )?keo|keo sáp|nguyên hạt/i.test(approvedText(a, ctx.platform) || '')) // (1.2.5) sánh chìm ghép có keo
      .map((a) => ({ a, s: Math.max(similarity(q, a.hoi), similarity(q, a.vidu || '')) + (a.dong.map(norm).some((x) => dongs.includes(x)) ? 0.08 : 0) }))
      .sort((x, y) => y.s - x.s).slice(0, limit || 14).map((x) => x.a);
  }
  // (1.1) quy tắc Cao đã duyệt thêm (tab QUY TẮC) đưa vào chỉ dẫn
  function rulesPrompt(brand) {
    const rs = (KB.rules || []).filter((r) => !r.ad || /chung|cả hai|tất cả/i.test(r.ad) || brandKey(r.ad) === brandKey(brand));
    const avoid = rs.filter((r) => (r.loai || '').startsWith('thay') && r.tu).map((r) => `"${r.tu}"${r.thay ? ' → "' + r.thay + '"' : ' (bỏ)'}`);
    const qt = rs.filter((r) => !(r.loai || '').startsWith('thay') && r.qt).map((r) => '- ' + r.qt);
    if (!avoid.length && !qt.length) return '';
    return `\n## QUY TẮC CHỦ SHOP BỔ SUNG (bắt buộc)\n${qt.join('\n')}${avoid.length ? '\n- Từ nên tránh → dùng thay: ' + avoid.join('; ') + '. Nói như nhân viên chat thật, không dùng từ văn hoa sách vở.' : ''}`;
  }
  // ===================== (1.1.6) BỐI CẢNH – học theo cách nhân viên trả lời đúng hoàn cảnh =====================
  const dayDiff = (ts) => (ts ? Math.max(0, Math.floor((Date.now() - Number(ts)) / 86400000)) : null);
  function buoiOf(d) { const h = (d || new Date()).getHours(); return h < 5 ? 'khuya' : h < 11 ? 'sáng' : h < 13 ? 'trưa' : h < 18 ? 'chiều' : h < 23 ? 'tối' : 'khuya'; }
  function boiCanhOf(c) {
    if (!c) return {};
    const os = (c.orders || []).slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0)); const o = os[0];
    const st = c.state || (o ? orderState(os) : 'chưa đặt');
    const gd = (c.orders && c.orders.err && !o) ? 'không rõ (không đọc được đơn)' : !o || /chưa đặt/.test(st) ? 'trước bán' : /đã giao/.test(st) ? 'sau bán' : /chưa giao|đang giao/.test(st) ? 'đang giao' : /hoàn/.test(st) ? 'đơn đóng-hoàn' : 'không rõ';
    const L = (o && o.logistics) || {}; const ps = String((o && (o.platformOrderStatus || o.dkOrderStatus)) || '').toUpperCase();
    const giaoTs = msTs(L.deliveryTime) || (/COMPLETE|TO_CONFIRM|DELIVERED/.test(ps) ? (o.completeTime || o.platformUpdateTime) : 0);
    const nDone = os.filter((x) => /COMPLETE/i.test(x.platformOrderStatus || '')).length;
    return { giaiDoan: gd, tinhHuong: st, sauDat: o ? dayDiff(o.platformCreateTime) : null, sauGiao: giaoTs ? dayDiff(giaoTs) : null, buoi: buoiOf(new Date(custTs(c))), gio: fmtTime(custTs(c)).slice(11, 16), san: c.platform || '', khach: (os.length >= 2 || nDone >= 1) ? 'khách cũ' : os.length ? 'khách mới (1 đơn)' : (c.orders && c.orders.err) ? 'chưa rõ khách cũ/mới' : 'khách mới', loaiTin: c.att ? Object.keys(c.att).join('+') : '' };
  }
  const boiCanhText = (b) => [b.giaiDoan, b.tinhHuong, b.sauDat != null ? b.sauDat + ' ngày sau đặt' : '', b.sauGiao != null ? b.sauGiao + ' ngày sau giao' : '', b.buoi ? b.buoi + (b.gio ? ' (khách nhắn ' + b.gio + ')' : '') : '', b.san, b.khach, b.loaiTin ? 'khách gửi ' + b.loaiTin : ''].filter(Boolean).join(' · ');
  // (1.2.1) SỐ NỤ MỖI HỘP – Cao chốt 25/11 (đối chiếu tên phân loại trên sàn)
  const NU_COUNT = {
    SMH: [['Nụ phổ thông SMH (1 HỘP NỤ PHỔ THÔNG)', 65], ['Nụ cao cấp SMH (1 HỘP NỤ CAO CẤP SMH)', 79], ['Nụ đặc biệt SMH (1 HỘP NỤ ĐẶC BIỆT)', 45], ['Nụ trầm hương mix bach xanh (1 HỘP NỤ TRẦM MIX BX)', 65], ['Nụ bach xanh (1 HỘP NỤ BACH XANH)', 45], ['Nụ gãy chóp (1 HỘP NỤ GÃY CHÓP)', 50]],
    THHX: [['Nụ ngải cứu (1 hộp nụ ngải cứu)', 45], ['Nụ cao cấp Hà Xá (1 hộp nụ cao cấp)', 50], ['Nụ VIP / Cực VIP (1 hộp nụ VIP)', 45], ['Nụ tiêu chuẩn = nụ sen (1 hộp nụ sen)', 60], ['Nụ mũi đạn (1 hộp nụ mũi đạn)', 60]],
  };
  function nuCountBlock(ctx) {
    const seen = norm(String(ctx.lastCustomerText || '') + ' ' + (ctx.group || '') + ' ' + (ctx.products || []).map((p) => (p.ten || '') + ' ' + (p.tenngan || '') + ' ' + (p._variant || '')).join(' '));
    if (!/(^|[^\p{L}])nụ([^\p{L}]|$)/u.test(seen)) return '';
    const t = NU_COUNT[brandKey(ctx.brand)] || NU_COUNT.SMH;
    return `\n## SỐ NỤ MỖI HỘP (${ctx.brand}) – chỉ nói khi khách hỏi số nụ; LUÔN theo bảng này (ưu tiên hơn câu mẫu cũ)\n` + t.map(([n, c]) => `- ${n}: khoảng ${c} nụ`).join('\n') + '\n- Chưa rõ khách hỏi loại nào → hỏi khách đang xem loại nào. Loại không có trong bảng → KHÔNG tự nói số, nói Shop kiểm tra rồi báo bạn. Không tự tính hay đưa số khác.';
  }
  // (1.2.1) KHÁCH HỎI ĐƠN ĐANG Ở ĐÂU – đọc hành trình đơn vị vận chuyển (Duoke: order/getTrackingInfosMsg)
  const DELIV_RX = /bao giờ|bao lâu|khi nào|mấy ngày|đâu rồi|tới đâu|đến đâu|ở đâu|chưa (nhận|thấy|giao|tới|đến|về)|giao chưa|tới chưa|đến chưa|về chưa|ship chưa|gửi chưa|đi đơn chưa|lâu (vậy|thế|quá)|nhận được chưa|hành trình/;
  function shipStage(o) {
    const s = String(o.platformOrderStatus || o.dkOrderStatus || (o.statuses || []).slice(-1)[0] || '').toUpperCase();
    if (/CANCEL|RETURN|REFUND/.test(s)) return 'dong';
    if (/COMPLETE|CONFIRMED/.test(s)) return 'xong';
    if (/TO_CONFIRM_RECEIVE|DELIVERED/.test(s)) return 'dagiao';
    if (/PENDING[ _]?SHIP|AWAITING|READY_TO_SHIP|PROCESSED|TO_SHIP|UNSHIPPED|^PENDING/.test(s)) return 'cho';
    if (/IN_TRANSIT|SHIPPED|TRANSIT/.test(s)) return 'dangiao';
    if (/UNPAID/.test(s)) return 'chuatt';
    return '';
  }
  const lastLiveOrder = (ctx) => (ctx.orders || []).filter((o) => !orderCancelled(o)).sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0))[0];
  async function enrichTracking(ctx) {
    if (ctx.rev) return; // (1.2.6) khách đang trả hàng/hoàn tiền → không trả lời theo hành trình giao
    // (1.2.3) đọc hành trình cho MỌI hội thoại sau đặt (≤20 ngày), không chỉ khi khách hỏi đơn ở đâu
    const o = lastLiveOrder(ctx); if (!o) return;
    const q = DELIV_RX.test(norm(ctx.lastCustomerText)); const st = shipStage(o);
    if (!q && !/^(cho|dangiao|dagiao)$/.test(st)) return;
    ctx.ship = { st, o, q };
    if (Date.now() - Number(o.platformCreateTime || 0) > 20 * 86400000) return;
    const L = o.logistics || {}; const code = (Array.isArray(L.trackingNumber) ? L.trackingNumber[0] : L.trackingNumber) || L.trackingNum || '';
    if (!code) return;
    try {
      const d = await dk('order/getTrackingInfosMsg', { query: { puid: o.puid, platform: o.platform, shopId: o.shopId, orderId: o.orderNumber, trackingCode: code } });
      const ti = (d && d.track_info) || {}; const pick = (ti.milestone || []).find((m) => m.key_stage === 'PickedUp' && m.time_utc);
      const evs = ((((ti.tracking || {}).providers || [])[0] || {}).events || []);
      ctx.ship.pickedAt = pick ? Date.parse(pick.time_utc) : 0;
      ctx.ship.events = evs.slice(0, 3).map((e) => fmtTime(Date.parse(e.time_utc)) + ' ' + String(e.description || '').trim()).filter((x) => x.length > 17);
      ctx.ship.descs = evs.slice(0, 6).map((e) => String(e.description || '').trim()); ctx.ship.lastDesc = ctx.ship.descs[0] || '';
      { const dd = ctx.ship.descs.map((x) => norm(x)); const iH = dd.findIndex((x) => /hoàn hàng|hoàn trả|sẽ được hoàn|đang hoàn|chuyển hoàn|trả hàng|return/.test(x)), iD = dd.findIndex((x) => /giao hàng thành công|đã giao/.test(x)); ctx.ship.hoan = st !== 'cho' && iH >= 0 && (iD < 0 || iH < iD); } // (1.2.3)
    } catch (e) { logLine('Không đọc được hành trình đơn: ' + e.message, 'warn'); }
  }
  const dayWord = (ts) => { const a = new Date(ts), b = new Date(); const d0 = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime(); return ts >= d0 ? 'hôm nay' : ts >= d0 - 86400000 ? 'hôm qua' : 'ngày ' + a.getDate() + '/' + (a.getMonth() + 1); };
  function khoName(descs) {
    // (1.2.3) chỉ lấy kho MỚI NHẤT; bỏ mã số đầu (vd "25-HYN "), bỏ kho trung chuyển lớn (SOC/Mega) và tên có mã → trả rỗng để nói chung chung
    const d = (descs || []).find((x) => /đến kho\s+\S/i.test(String(x))); if (!d) return '';
    const m = String(d).match(/đến kho\s+([^,.;]+?)(?:\s+(?:SOC|HUB|Hub|BC|LM|SC|FM|MM|DC)\b|[,.;]|$)/i); if (!m) return '';
    if (/\b(SOC|Mega)\b/i.test(d)) return '';
    const n = m[1].trim().replace(/^\d+-[A-Z]{2,4}\s+/, '');
    if (n.length < 3 || /[\/\d]/.test(n) || /^[A-Z]{1,4}\b/.test(n) && n === n.toUpperCase()) return '';
    return n;
  }
  // (1.3) khách ĐÃ NHẬN vòng mà đeo rộng/chật → câu Cao chốt 08/12 (không khuyên size khác)
  function fitAnswer(ctx) {
    const q = norm(ctx.lastCustomerText || ''); if (!q) return null;
    const rong = /rộng|lỏng|bị dư|dư (ra|tầm|khoảng|\d)|thừa (ra|tầm|khoảng|\d)/.test(q), chat = /chật|bó tay|xiết|siết|cấn tay|đỏ (hết )?tay/.test(q);
    if (!rong && !chat) return null;
    if (!/vòng|chuỗi|hạt|đeo|tay|nhận (hàng|được|đc|dc)/.test(q)) return null;
    const got = /(mới |đã |vừa )?nhận (được|đc|dc|hàng|vòng)|mua về|về đeo|đeo (lên|vào|thử)|đã mua|mới mua|em mua|mình mua|e mua|đổi size|đổi (lại )?vòng/.test(q) || (ctx.ship && ctx.ship.st === 'dagiao');
    if (!got || /có (bị )?(rộng|chật|lỏng)[^.]*(không|ko|k\b|hông|hk)/.test(q)) return null;
    return { text: rong ? 'Mời bạn chat với thẻ bảo hành để shop hướng dẫn bớt hạt hoặc đổi size ạ' : 'Mời bạn chat với thẻ bảo hành để shop hỗ trợ ạ' };
  }
  // (1.3.5) câu cố định Cao duyệt 12/12 – không phụ thuộc AI
  function fixed135(ctx) {
    const q = norm(ctx.lastCustomerText || ''); if (!q || q.length > 90) return null;
    if (/b[aá]ch xanh|bách xanh/.test(q) && /nồng|hắc|gắt|mùi (nặng|khó chịu|mạnh)/.test(q) && !/(có|bị) (nồng|hắc|gắt)[^.]*(không|ko|k\b|hông|hk)\b/.test(q)) return { kieu: 'bach xanh mới nhận bị nồng', text: 'Dạ bach xanh để mộc mùi hơi nồng lúc mới, mình cố gắng đeo thời gian vòng sẽ dịu ạ' };
    if (/không thấy (quà|đồ tặng|hàng tặng)|thiếu (quà|đồ tặng)|chưa (thấy|nhận được|nhận đc) quà|quà (đâu|tặng đâu)/.test(q)) return { kieu: 'không thấy quà', text: 'Dạ mình chụp Shop xem với nhé ạ' };
    if (/^(để |đợi |chờ )?(em|e|chị|c|anh|a|mình|tôi|t)? ?(đặt|order|mua) thử( (nha|nhé|nhe|nhá|đã|xem|coi))?( ạ| a)?$/.test(q) || /^để (em|e|chị|c|anh|a|mình|tôi) (đặt|mua) thử/.test(q)) return { kieu: 'khách sẽ đặt thử', text: 'Dạ vâng ạ' };
    if (q.length < 45 && /(^|\b)(em|e|chị|c|anh|a|mình|tôi|t)? ?(đã|vừa|mới)? ?(đặt|order|chốt) (hàng |đơn )?(rồi|r|xong|nha|nhé|nhe)\b/.test(q) && !/(chưa|sao|không|ko|hủy|huỷ|lộn|nhầm|sai)/.test(q)) return { kieu: 'khách báo đã đặt', text: 'Dạ vâng, nay Shop đi đơn cho mình ạ' };
    return null;
  }
  // (1.3.1) KIỂM CÂU NÓI VỀ DÂY / HẠT DỰ PHÒNG (Cao chốt 08/12) – không phụ thuộc AI
  const NO_SPARE_RX = /b[aá]ch xanh|gió trắng|gỗ mun|\bmun\b/;
  const SPARE_ASK_RX = /dây|hạt dự phòng|hạt dư|hạt (thêm|tặng|kèm)|tặng (kèm|thêm|hạt|dây)|kèm (theo|thêm|hạt|dây)|dự phòng|có hạt/;
  function spareIssue(t, ctx) {
    const x = norm(t); if (!/dự phòng|(tặng|kèm)( theo| thêm)? (\d+ )?(dây|hạt)/.test(x)) return '';
    const neg = /(không|hông|ko|chưa) (có )?(tặng|kèm)|sẽ không kèm/.test(x);
    const q = norm(ctx.lastCustomerText || ''); const lt = loaiText(ctx);
    if (NO_SPARE_RX.test(lt) && !neg) return 'nói tặng dây/hạt cho mẫu bách xanh/gió trắng/gỗ mun';
    if (!SPARE_ASK_RX.test(q) && !/chật|rộng|lỏng|sợ|vừa (không|ko|k\b|hông|hk)|phân vân/.test(q)) return 'tự nhắc dây dự phòng khi khách không hỏi';
    if (!neg && /hạt/.test(x) && !/mân côi/.test(lt + ' ' + x)) { const lis = (x.match(/(\d{1,2})\s*(?:li|ly)\b/g) || []).map((m) => parseInt(m, 10)); const own = (lt.match(/(\d{1,2})\s*(?:li|ly)\b/g) || []).map((m) => parseInt(m, 10)); const L = lis.length ? lis : own; if (L.length && L.every((n) => n >= 10)) return 'nói tặng hạt cho size từ 10li'; }
    return '';
  }
  function shipAnswer(ctx) {
    const sh = ctx.ship; if (!sh || !sh.q) return null; const q = norm(ctx.lastCustomerText); const ev = norm(sh.lastDesc || '');
    const dd = (sh.descs || []).map((x) => norm(x)); const HOAN = /hoàn hàng|hoàn trả|sẽ được hoàn|đang hoàn|chuyển hoàn|trả hàng|return/; const DONE = /giao hàng thành công|đã giao/;
    const iH = dd.findIndex((x) => HOAN.test(x)), iD = dd.findIndex((x) => DONE.test(x)); // (1.2.3) xét CẢ hành trình: đơn đã bị nhấn hoàn thì các dòng "trung chuyển" sau đó là đường hoàn về
    if (sh.st === 'cho') {
      if (sh.pickedAt) return { text: 'Dạ đơn mình Shop đi ' + dayWord(sh.pickedAt) + ' rồi ạ' }; // (1.2.3) sàn chưa đổi trạng thái nhưng shipper đã lấy hàng
      return { text: isNight(custTs(ctx)) ? 'Dạ vâng, sáng Shop đi đơn cho mình ạ' : 'Dạ Shop sẽ đi đơn sớm thôi nhé' };
    }
    // (1.2.3) theo hành trình thật
    if (sh.st !== 'cho' && iH >= 0 && (iD < 0 || iH < iD)) return { text: 'Dạ Shop thấy shipper đã nhấn hoàn đơn rồi ạ', flag: 'Hành trình báo đơn đang hoàn – kiểm tra đơn' };
    if (/không thành công|thất bại|failed|không liên lạc|hẹn lại/.test(ev)) return { text: 'Dạ Shop thấy ship cập nhật giao hàng không thành công ạ, mình xem số shipper trong hành trình đơn rồi gọi lại giúp Shop nha', flag: 'Hành trình báo giao không thành công – xem hành trình đơn' };
    if (/hoàn hàng|đang hoàn|chuyển hoàn|trả hàng|return/.test(ev)) return { text: 'Dạ Shop thấy shipper đã nhấn hoàn đơn rồi ạ', flag: 'Hành trình báo đơn đang hoàn – kiểm tra đơn' };
    if (sh.st === 'dangiao' && /đang giao|đang được giao|đang phát|bưu cục phát|trạm giao|out for delivery|giao hàng cho|shipper/.test(ev)) return { text: 'Dạ đơn mình tới trạm giao rồi ạ, mình để ý điện thoại giúp Shop nha' };
    if (sh.st === 'dangiao') {
      const from = sh.pickedAt || msTs((sh.o.logistics || {}).collectionTime) || Number(sh.o.platformCreateTime || 0);
      const days = from ? Math.floor((Date.now() - from) / 86400000) : 0; const kho = khoName(sh.descs);
      if (days > 5) return { text: 'Dạ Shop thấy đang giao mình đợi giúp Shop 1-2 ngày nữa xem sao ạ', flag: 'Đơn đang giao đã ' + days + ' ngày (quá 5 ngày) – xem hành trình đơn' };
      return { text: kho ? 'Dạ đơn mình đang ở kho ' + kho + ' rồi ạ, mình đợi giúp Shop thêm 1–2 ngày nha' : 'Dạ đơn đang trên đường giao tới mình rồi ạ, mình đợi giúp Shop thêm 1–2 ngày nha' };
    }
    if (sh.st === 'dagiao' && /chưa (nhận|thấy|có)|không (nhận|thấy)|ko (nhận|thấy)|(^|\s)k (nhận|thấy)|đâu rồi/.test(q)) return { text: 'Dạ hệ thống báo shipper đã giao rồi ạ, mình kiểm tra giúp Shop với người nhà hoặc bảo vệ nha', flag: 'Sàn báo đã giao nhưng khách báo chưa nhận – kiểm tra hành trình đơn' };
    return null;
  }
  // (1.2.3) SIZE TÍNH SẴN theo số đo cổ tay khách (công thức khớp các câu nhân viên đã trả lời)
  // chuỗi 108 hạt: số vòng = floor(108 × li ÷ (cổ tay mm + 5) + 0.3) · vòng tròn đơn: bảng size đã duyệt (c_sizecm)
  const TD_SIZE = { 13: '6li 25 hạt', 14: '8li 21 hạt (thích hạt nhỏ) hoặc 10li 18 hạt', 15: '8li 21 hạt (thích hạt nhỏ) hoặc 10li 18 hạt', 16: '8li 22 hạt (thích hạt nhỏ) hoặc 10li 19 hạt', 17: '12li 17 hạt', 18: '12li 18 hạt', 19: '14li 15 hạt hoặc 16li 14 hạt', 20: '14li 15 hạt hoặc 16li 14 hạt' };
  function wristCm(ctx) {
    const txt = norm(((ctx.msgs || []).filter((m) => m.from === 1).slice(-8).map((m) => m.text)).join(' . '));
    const all = [...txt.matchAll(/(?<![\d.,])(\d{2}(?:[.,]\d)?)\s*(?:cm|phân|centi|xen)/g)].map((x) => parseFloat(x[1].replace(',', '.'))).filter((v) => v >= 10 && v <= 24); // (A9) lấy số đo MỚI NHẤT, không cắt đuôi số dài (cao 160cm)
    if (all.length) return all[all.length - 1];
    const m = txt.match(/(?:cổ tay|co tay|tay)[^\d]{0,12}(\d{2}(?:[.,]\d)?)(?!\s*(?:kg|ký|ki|li|ly|hạt|tuổi|k\b))/);
    const cm = m ? parseFloat(m[1].replace(',', '.')) : 0;
    return cm >= 10 && cm <= 24 ? cm : 0;
  }
  // (1.3) BẢNG SIZE CHUỖI 108 HẠT Cao chốt 08/12 (thay công thức tính số vòng – công thức cũ làm tròn lên nên ra size quấn không khép được)
  // trầm chuẩn & các loại: 13–14 → 7li 5 vòng · 14,5–16 → 6li 4 vòng · 16,5–18 → 7li 4 vòng · 18,5–20 → 8li 4 vòng · sánh chìm lùi 0,5cm
  function rec108(cm, sanh) {
    const c = Math.round((cm + (sanh ? 0.5 : 0)) * 10) / 10; const f = (x) => String(sanh ? x - 0.5 : x).replace('.', ',');
    if (c < 13 || c > 20) return { out: true, text: 'NGOÀI BẢNG SIZE → KHÔNG tự tư vấn size, trả lời "Dạ để Shop kiểm tra rồi báo mình ngay nha"' };
    if (c <= 14) return { li: 7, text: '7li quấn 5 vòng (bảng: cổ tay ' + f(13) + '–' + f(14) + 'cm)' };
    if (c < 14.5) return { li: 0, mid: true, text: 'NẰM GIỮA 2 khoảng: 7li quấn 5 vòng (đeo ôm) hoặc 6li 4 vòng (thoải mái) → gợi ý mẫu mix charm/sen và hỏi khách thích đeo ôm hay rộng' };
    if (c < 16) return { li: 6, text: '6li quấn 4 vòng (bảng: cổ tay ' + f(14.5) + '–' + f(16) + 'cm)' };
    if (c === 16) return { li: 6, text: '6li quấn 4 vòng nhưng BÁO KHÁCH HƠI SÍT TAY, có thể chọn vòng 6li mix thêm charm để vừa hơn' };
    if (c < 16.5) return { li: 0, mid: true, text: 'NẰM GIỮA 2 khoảng: 6li (sít tay) hoặc 7li 4 vòng (rộng thoải mái) → gợi ý mẫu mix charm/sen và hỏi khách thích đeo ôm hay rộng' };
    if (c <= 18) return { li: 7, text: '7li quấn 4 vòng (bảng: cổ tay ' + f(16.5) + '–' + f(18) + 'cm)' };
    if (c < 18.5) return { li: 0, mid: true, text: 'NẰM GIỮA 2 khoảng: 7li 4 vòng (ôm) hoặc 8li 4 vòng (rộng) → gợi ý mẫu mix charm/sen và hỏi khách thích đeo ôm hay rộng' };
    return { li: 8, text: '8li quấn 4 vòng (bảng: cổ tay ' + f(18.5) + '–' + f(20) + 'cm)' };
  }
  function loaiText(ctx) { return norm(((ctx.loai || []).join(' ')) + ' ' + (ctx.group || '') + ' ' + ((ctx.msgs || []).filter((m) => m.from === 1).slice(-8).map((m) => m.text)).join(' . ')); }
  function sizeBlock(ctx) {
    const g = norm(ctx.group || ''); const txt = norm(((ctx.msgs || []).filter((m) => m.from === 1).slice(-8).map((m) => m.text)).join(' . '));
    if (!/vòng|108|tròn đơn|chuỗi/.test(g + ' ' + txt)) return '';
    const cm = wristCm(ctx); if (!cm) return '';
    const is108 = /108|chuỗi/.test(g + ' ' + txt); const isTD = /tròn đơn|vòng tròn|lu thống|trụ trúc/.test(g + ' ' + txt);
    const lt = loaiText(ctx); const sanh = /sánh/.test(lt), bach = /b[aá]ch xanh/.test(lt);
    const lines = [];
    if (is108 || !isTD) {
      const r = rec108(cm, sanh);
      lines.push('- Chuỗi 108 hạt' + (sanh ? ' (SÁNH CHÌM – bảng lùi 0,5cm)' : '') + ': ' + r.text);
      if (bach) lines.push('- Bách xanh: hạt đeo ôm hơn trầm chuẩn cùng size (nói rõ cho khách)');
      lines.push('- Điểm vừa ôm tham khảo (chỉ để nói ôm/rộng): 7li 5 vòng ~13,5cm · 6li 4 vòng ~15,5cm · 8li 5 vòng ~15,5cm (khách thích hạt to) · 7li 4 vòng ~17,5cm · 8li 4 vòng ~19,5cm. Mẫu mix charm/sen/lu đeo rộng hơn vòng trơn cùng size');
    }
    if (isTD || !is108) {
      if (cm < 12.5 || cm > 20.5) lines.push('- Vòng tròn đơn: ngoài bảng → "Dạ để Shop kiểm tra rồi báo mình ngay nha"');
      else { const k = Math.min(20, Math.max(13, Math.round(cm))); lines.push('- Vòng tròn đơn: cổ tay khoảng ' + k + 'cm đeo ' + TD_SIZE[k] + ' (vòng mix lu thống 8li: 21 hạt + lu thống); Shop xâu vừa tay theo số đo khách ghi chú vào đơn'); }
    }
    return `\n## SIZE TÍNH SẴN THEO SỐ ĐO KHÁCH (cổ tay ${String(cm).replace('.', ',')}cm) – dùng ĐÚNG các dòng này, KHÔNG tự tính số vòng/size khác\n` + lines.join('\n') + '\n- Nếu số đo này có vẻ sai (đo bằng AI, không khớp cân nặng, khách đeo đúng size theo số đo mà vẫn dư/thiếu nhiều hạt) → nhờ khách đo lại bằng tờ 100k quấn sát cổ tay rồi chụp gửi Shop (hoặc thước dây) và hỏi chiều cao, cân nặng';
  }
  // (1.2.9) đo cổ tay bằng tờ tiền – bảng khoảng hở Shop dùng (Cao gửi 07/12) + cách đọc ảnh khách quấn tờ tiền
  function measureBlock(ctx) {
    const txt = norm(((ctx.msgs || []).filter((m) => m.from === 1).slice(-10).map((m) => m.text)).join(' . ') + ' ' + (ctx.group || ''));
    const hasImg = (ctx.images && ctx.images.length) || /\[ảnh\]/.test(txt);
    if (!/tay|size|cm|tờ|tiền|quấn|đo|li\b|ly\b|vòng/.test(txt) && !hasImg) return '';
    return `\n## ĐO CỔ TAY BẰNG TỜ TIỀN (bảng Shop dùng)
- Độ dài tờ tiền: 2.000đ 13,4cm · 10.000đ 13,2cm · 20.000đ 13,6cm · 50.000đ 14,0cm · 100.000đ 14,4cm · 200.000đ 14,8cm · 500.000đ 15,2cm. Cổ tay ≈ độ dài tờ tiền + khoảng hở giữa 2 mép.
- Size chuỗi 108 theo khoảng hở khi quấn tờ 100.000đ: KHÔNG hở (2 mép chạm/chồng nhau) = cổ tay khoảng 13–14cm → 7li quấn 5 vòng; hở 0–2cm = khoảng 14,5–16cm → 6li; hở 2–4cm = khoảng 16,5–18cm → 7li; hở 4–6cm = khoảng 18,5–20cm → 8li (sánh chìm theo bảng sánh chìm lùi 0,5cm).
- Đọc ẢNH khách quấn tờ tiền: chỉ nhìn 2 mép NGẮN của tờ tiền ở mặt cổ tay; 2 mép chạm hoặc chồng lên nhau = không hở; so khe hở với CHIỀU RỘNG tờ tiền (6,5cm): khe gần bằng bề rộng tờ ≈ hở 4–6cm, khe khoảng 1/3 bề rộng ≈ hở 2cm. Ảnh không thấy rõ 2 mép hoặc khe → KHÔNG đoán số đo, hỏi khách "khoảng hở giữa 2 mép tờ tiền tầm bao nhiêu cm ạ".
- Khách đo bằng AI/ứng dụng: nhắc số đo có thể sai, nhờ đo lại bằng thước dây hoặc tờ tiền.`;
  }
  // (1.2.9) SIZE CÓ SẴN đọc trực tiếp từ sàn (danh sách sản phẩm + phân loại + tồn kho của shop trên Duoke), làm mới mỗi 12 giờ
  const LS_KEY = 'tdg_live_sizes';
  async function liveSizes(ctx) {
    const key = ctx.platform + '|' + ctx.shopId; let all = {}; try { all = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { all = {}; }
    let ent = all[key];
    if (!ent || Date.now() - ent.at > 12 * 3600000) {
      const list = [];
      try { for (let pg = 1; pg <= 4; pg++) { const d = await dk('dk/unity/product/list', { method: 'POST', json: { platform: ctx.platform, shopId: ctx.shopId, pageSize: 100, pageNo: pg } }); const L = (d && d.list) || []; list.push(...L); if (L.length < 100) break; } }
      catch (e) { return (ent && ent.p) || []; } // (1.3.9) lỗi mạng → dùng bảng size cũ thay vì bỏ cả khối size
      if (!list.length) return (ent && ent.p) || [];
      ent = { at: Date.now(), p: list.filter((p) => !/BANNED|DELETED|UNLIST|DRAFT/i.test(p.platformProductStatus || '')).map((p) => ({ n: String(p.productName || '').slice(0, 100), it: (p.items || []).filter((i) => i.itemSku || i.attribute).map((i) => [String((i.attribute || '') + ' ' + (i.itemSku || '')).slice(0, 90), Number(i.stock) || 0]) })) };
      all[key] = ent; try { localStorage.setItem(LS_KEY, JSON.stringify(all)); } catch (e) { }
    }
    return ent.p;
  }
  async function liveSizeBlock(ctx) {
    const q = norm(String(ctx.lastCustomerText || '')); if (!/\d{1,2}\s*(li|ly|mm)\b|size|mấy li|mấy ly|cỡ hạt|hạt nhỏ|hạt to|hạt bự|cổ tay|\d{2}([.,]\d)?\s*cm/.test(q)) return '';
    if (!ctx.shopId || !ctx.platform) return '';
    const P = await liveSizes(ctx); if (!P.length) return '';
    const g = norm((ctx.group || '') + ' ' + q);
    const want108 = /108|216|chuỗi|tràng/.test(g), wantTD = /tròn đơn|vòng tròn|lu thống|trụ trúc/.test(g) && !want108;
    const LV = { 'tốc kiến': 'kiến', 'trầm banh': 'banh', 'trầm bông': 'bông', 'sánh chìm': 'sánh', 'bách xanh': 'b[aá]ch xanh', 'trầm chuẩn': 'chuẩn|tốc', 'tốc đẹp': 'tốc', 'vân hoàn': 'vân hoàn' };
    const lvQ = [];
    [['kiến', /kiến/], ['banh', /banh/], ['b[aá]ch xanh', /b[aá]ch xanh/], ['sánh', /sánh/], ['vân hoàn', /vân hoàn/], ['huyết long', /huyết long/], ['bông', /trầm bông/]].forEach(([k, rx]) => { if (rx.test(q) && !lvQ.includes(k)) lvQ.push(k); }); /* (1.2.9) loại trầm khách gõ trong câu – ưu tiên hơn loại đoán từ ngữ cảnh */
    const lv = lvQ.length ? lvQ : (ctx.loai || []).map((x) => LV[norm(x)]).filter(Boolean);
    let askSz = (q.match(/(\d{1,2})\s*(?:li|ly|mm|ni)\b/i) || [])[1];
    if (!askSz && want108) { const cm = wristCm(ctx); if (cm) { const r = rec108(cm, /sánh/.test(loaiText(ctx))); if (r.li) askSz = String(r.li); } } // (1.3) size Shop khuyên theo cổ tay
    const build = (lvRx) => { const rows = [];
    for (const p of P) {
      const n = norm(p.n); if (!/vòng|chuỗi/.test(n) || /nhang|nụ|bột|lư |dây|charm|hộp/.test(n)) continue;
      if (want108 && !/108|216/.test(n)) continue; if (wantTD && /108|216/.test(n)) continue;
      if (lvRx && !lvRx.test(n)) continue;
      const sz = [...new Set(p.it.filter((i) => i[1] > 0).map((i) => (String(i[0]).match(/(\d{1,2})\s*(?:li|ly|mm)\b/i) || [])[1]).filter(Boolean).map(Number))].sort((a, b) => a - b);
      if (sz.length) rows.push('- ' + p.n.replace(/^[^:]{0,12}:\s*|Sơn Mộc Hương|Trầm Hương Hà Xá|đeo tay nam nữ|phong thủy|Phụ Kiện/gi, '').replace(/\s{2,}/g, ' ').trim().slice(0, 70) + ': ' + sz.join(', ') + 'li');
    }
    // (1.2.9) dòng có đúng size khách hỏi lên đầu, tối đa 18 dòng
    if (askSz) { const hit = (r) => new RegExp('\\b' + askSz + '\\b').test(r.split(': ').pop()); rows.sort((a, b) => hit(b) - hit(a)); }
    return rows.slice(0, 18); };
    let rows = build(lv.length ? new RegExp(lv.join('|'), 'i') : null);
    // (1.2.9) khách không nêu loại mà size hỏi không có trong loại đoán → xem toàn bộ
    const hasSz = (rr) => askSz && rr.some((r) => new RegExp('\\b' + askSz + '\\b').test(r.split(': ').pop()));
    if (!lvQ.length && lv.length && (!rows.length || (askSz && !hasSz(rows)))) rows = build(null);
    let other = '';
    if (lvQ.length && askSz && !hasSz(rows)) { const o = build(null).filter((r) => new RegExp('\\b' + askSz + '\\b').test(r.split(': ').pop())).slice(0, 6); if (o.length) other = '\n## LOẠI KHÁC CÓ SIZE ' + askSz + 'li (loại khách chọn đang không có size này → gợi ý các mẫu này)\n' + o.join('\n'); } // (1.3)
    if (!rows.length && !other) return '';
    return (rows.length ? '\n## SIZE CÓ SẴN TRÊN SÀN (đọc trực tiếp từ shop, chỉ phân loại còn hàng) – khách hỏi có size nào thì CHỈ trả lời theo bảng này\n' + rows.join('\n') : '') + other;
  }
  // (1.2.3) màu hợp mệnh – theo quan niệm ngũ hành (bản mệnh + tương sinh)
  function menhBlock(ctx) {
    if (/tiktok/i.test(ctx.platform || '')) return '';
    const txt = norm(((ctx.msgs || []).filter((m) => m.from === 1).slice(-6).map((m) => m.text)).join(' . '));
    if (!/mệnh|menh|mạng (kim|mộc|thủy|thuỷ|hỏa|hoả|thổ)|tuổi|năm sinh/.test(txt)) return '';
    return '\n## MÀU HỢP MỆNH (theo quan niệm ngũ hành, nói "theo quan niệm", không khẳng định chắc chắn)\n- Kim: trắng, xám, vàng, nâu đất\n- Mộc: xanh lá, đen, xanh dương\n- Th.uỷ: đen, xanh dương, trắng\n- Hỏa: đỏ, xanh lá (hồng, cam, tím cũng được)\n- Thổ: vàng, nâu đất, đỏ';
  }
  // trạng thái vận chuyển dễ hiểu (đọc từ đơn hàng Duoke) – để trả lời "đơn đang ở đâu" cho đúng
  function vanChuyenText(o) {
    const L = o.logistics || {}; const s = (String(o.platformOrderStatus || '') + ' ' + String(o.dkOrderStatus || '') + ' ' + (o.statuses || []).join(' ')).toUpperCase(); let t = '';
    if (/CANCEL|RETURN|REFUND/.test(s)) t = 'đơn đã đóng hoặc đang hoàn trả';
    else if (/TO_CONFIRM_RECEIVE|DELIVERED/.test(s)) t = 'shipper ĐÃ GIAO, khách chưa bấm xác nhận đã nhận hàng';
    else if (/COMPLETE|CONFIRMED/.test(s)) t = 'đã giao, đơn hoàn tất';
    else if (/IN_TRANSIT|TRANSIT/.test(s) || (/(?<![A-Z])SHIPPED/.test(s) && !/PENDING[ _]?SHIP/.test(s))) t = 'đã bàn giao đơn vị vận chuyển, đang trung chuyển trên đường giao';
    else if (/AWAITING_COLLECTION|READY_TO_SHIP|PROCESSED|TO_SHIP|AWAITING_SHIPMENT|AWAITING|UNSHIPPED|PENDING/.test(s)) t = 'khách đã đặt, Shop chưa giao cho đơn vị vận chuyển (có thể CHƯA đóng gói – không nói đã đóng gói xong)' + (L.shipByDate ? ', hạn gửi ' + fmtTime(msTs(L.shipByDate)).slice(0, 10) : '');
    else if (/UNPAID/.test(s)) t = 'khách chưa thanh toán';
    const parts = [t, L.logisticsServiceName || '', L.collectionTime ? 'lấy hàng ' + fmtTime(msTs(L.collectionTime)) : '', L.deliveryTime ? 'giao ' + fmtTime(msTs(L.deliveryTime)) : '', L.shippingStatus ? 'mã trạng thái: ' + L.shippingStatus : ''].filter(Boolean);
    return parts.length ? ' | vận chuyển: ' + parts.join(', ') : '';
  }
  // chọn câu mẫu nhân viên đã trả lời trong bối cảnh giống nhất
  function pickLearn(ctx, n) {
    const L = KB.learn || []; if (!L.length) return [];
    const b = boiCanhOf(ctx); const bk = brandKey(ctx.brand); const q = String(ctx.lastCustomerText || '');
    const num = (v) => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
    const bucket = (d) => (d == null ? -1 : d <= 1 ? 0 : d <= 3 ? 1 : d <= 7 ? 2 : d <= 30 ? 3 : 4);
    return L.filter((x) => !x.th || brandKey(x.th) === bk).map((x) => {
      let sc = 0;
      if (x.nhom && ctx.group && norm(x.nhom) === norm(ctx.group)) sc += 3;
      if (x.gd && norm(x.gd) === norm(b.giaiDoan)) sc += 2;
      if (x.tinhHuong && norm(x.tinhHuong) === norm(b.tinhHuong)) sc += 1;
      if (b.sauGiao != null && bucket(num(x.sauGiao)) === bucket(b.sauGiao)) sc += 1;
      else if (b.sauDat != null && bucket(num(x.sauDat)) === bucket(b.sauDat)) sc += 0.5;
      if (x.buoi && x.buoi === b.buoi) sc += 0.5;
      if (x.san && norm(x.san) === norm(b.san)) sc += 0.3;
      sc += 6 * similarity(x.hoi, q);
      return { x, sc };
    }).filter((o) => o.sc >= 3.5).sort((a, b2) => b2.sc - a.sc).slice(0, n || 6).map((o) => o.x);
  }
  function buildPrompt(ctx) {
    const brand = ctx.brand;
    const isTikTok = /tiktok/i.test(ctx.platform || '');
    const gRows = KB.groups.filter((g) => g.th === brand && g.key && norm(g.key) === norm(ctx.group));
    const lRows = KB.groups.filter((g) => g.th === brand && g.loai && (ctx.loai || []).includes(g.loai));
    const pol = KB.policies.filter((p) => !p.th || p.th === brand);
    const faq = pickQA(KB.faq, brand, ctx.group, ctx.state, ctx.lastCustomerText, 6, ctx.loai);
    const real = pickQA(KB.realqa, brand, ctx.group, ctx.state, ctx.lastCustomerText, 8, ctx.loai);
    const realNew = real.length < 8 ? pickQA(KB.realqaNew || [], brand, ctx.group, ctx.state, ctx.lastCustomerText, 8 - real.length, ctx.loai) : [];
    const samples = KB.samples.filter((s) => s.th === brand).sort(() => Math.random() - 0.5).slice(0, 2);
    const promos = KB.promos.filter((p) => !p.th || p.th === brand);
    const rt = ctx.rating || {};
    const appr = pickApproved(ctx, 14); ctx._approved = appr.map((a) => a.id);
    const learn = pickLearn(ctx, 6); const bc = boiCanhOf(ctx);
    const sys = [
      `Bạn là nhân viên chăm sóc khách hàng của ${brand}, đang trả lời khách trong khung chat của sàn thương mại điện tử (${ctx.platform}). Tên nội bộ của bạn: TDG-duoke. Mục tiêu: trả lời ĐÚNG sản phẩm khách đang hỏi, đúng tình huống đơn hàng, và GIỐNG HỆT cách nhân viên thật của shop nhắn.`,
      `\n## XƯNG HÔ\nShop luôn tự xưng là "Shop" (không xưng em/tôi). Gọi khách ĐÚNG như "Gọi khách là" ở phần NHẬN DIỆN SƠ BỘ: mặc định "mình" giống nhân viên (vd "mình kiểm tra giúp Shop", "Shop gửi mình", "đơn mình"); khách tự xưng anh/chị hoặc Shop đã gọi khách là anh/chị thì gọi theo đó. TUYỆT ĐỐI không gọi khách là "em".`,
      `\n## GIỌNG ĐIỆU (học từ chat thật)\n${KB.voice[brand] || ''}`,
      `\n## QUY TẮC VIẾT\n- Mỗi phương án là ĐÚNG 1 tin nhắn (KHÔNG xuống dòng). ĐỘ DÀI NHƯ NHÂN VIÊN THẬT: phương án 1 khoảng 15 chữ (tối đa ~20 chữ), 1 ý chính – trả lời thẳng đúng điều khách hỏi, KHÔNG thêm lời mời, giới thiệu thêm hay câu hỏi phụ khi khách không hỏi; phương án 2 và 3 tối đa ~25 chữ. Khách chỉ cần xác nhận thì trả lời gọn kiểu "dạ được ạ". KHÔNG đặt dấu chấm, dấu hỏi hay dấu chấm than ở CUỐI tin.\n- Dùng từ "để mộc" (KHÔNG dùng "nguyên mộc").\n- Khách gửi NHIỀU tin chưa được trả lời (chữ, ảnh, thẻ sản phẩm, thẻ đơn): đọc TẤT CẢ và trả lời ĐỦ mọi ý trong 1 tin; thẻ sản phẩm = khách đang hỏi đúng sản phẩm đó.\n- Mở đầu bằng "dạ" như nhân viên; kết bằng "ạ/nha/nhé ạ". Không emoji (trừ "^^" hiếm).\n- Chỉ trả lời đúng điều khách hỏi; KHÔNG dán nguyên đoạn mô tả dài, không quảng cáo thêm, không chào lại nếu đã chào trong hội thoại.\n- Không lặp lại y hệt câu Shop đã nhắn trước đó trong hội thoại.\n- Dùng tên sản phẩm ngắn gọn (vòng trầm, chuỗi 108 hạt, nụ trầm...). Viết "bach xanh" thay vì "bách xanh".\n- Nếu khách hỏi về sản phẩm mà chưa rõ đang nói mẫu nào, hỏi lại ngắn gọn thay vì đoán.\n- KHÔNG tự khẳng định còn hàng hay hết hàng (bot không có số tồn kho thật). Khách hỏi còn hàng/còn size không thì trả lời kiểu "Dạ bạn đợi Shop kiểm tra kho xíu rồi báo lại bạn ngay nha" (có thể kèm tư vấn size/mẫu nếu khách cần) và đặt chuyen_nguoi = true.\n- Tin cuối của khách chỉ là sticker / cảm ơn / ok / dạ vâng (xã giao): VẪN trả lời bằng 1 câu kết ngắn thân thiện để Shop là người nhắn cuối; đổi cách nói, không lặp câu Shop đã dùng, không hỏi thêm, không quảng cáo.\n- Ưu tiên dùng thông tin trong phần KIẾN THỨC dưới đây và trong hội thoại.
- Câu hỏi CHƯA có trong kiến thức: TỰ SUY NGHĨ ra câu trả lời hợp lý và trả lời khách luôn, dựa vào kiến thức nhóm/loại trầm, tên & phân loại sản phẩm, hội thoại và hiểu biết chung về trầm hương (cách dùng, bảo quản, cách đeo, cách đốt…). Phương án nào có ý tự suy (không lấy từ kiến thức) thì đặt tu_suy_1 / tu_suy_2 / tu_suy_3 = true.
- TUYỆT ĐỐI KHÔNG TỰ KHẲNG ĐỊNH khi dữ liệu không ghi: Shop có hay không có mẫu/size/màu nào; có hay không nhận làm riêng; tuổi phôi, số năm, nguồn gốc, độ chìm nước; cách xử lý có thể làm hỏng sản phẩm (phơi nắng, ngâm nước, sấy…). Gặp những điểm đó thì hỏi lại khách cho rõ hoặc nói "để Shop kiểm tra rồi báo bạn ạ".
- Dù tự suy cũng KHÔNG được bịa: giá/khuyến mãi không có trong dữ liệu; còn/hết hàng; chính sách đổi trả, hoàn tiền, bảo hành không có trong CHÍNH SÁCH; con số cụ thể (số phút cháy, số gram, số hạt…) không có trong dữ liệu; công dụng chữa bệnh. Gặp những điểm đó thì nói mềm và cụ thể (vd "Shop kiểm tra kho rồi báo bạn ngay nha"), phần còn lại vẫn trả lời bình thường.
- HẠN CHẾ câu chung chung kiểu "${SAFE_FALLBACK}". Chỉ dùng câu ghi nhận/chuyển người khi thật sự cần (khiếu nại nặng, hoàn tiền, kiểm tra tồn kho). Trong 3 phương án, TỐI ĐA 1 phương án là câu ghi nhận/chuyển người; 2 phương án còn lại BẮT BUỘC là câu trả lời cụ thể (bot tự nghĩ thì đánh dấu tu_suy) để nhân viên có gợi ý mà nhắn khách.` + (isTikTok ? `\n- Đây là TikTok: KHÔNG dùng từ ngữ phong thuỷ/tâm linh (phong thuỷ, hút tài lộc, may mắn, trừ tà, bản mệnh, chiêu tài…).` : ''),
      `\n## TỪ NGỮ THEO LOẠI SẢN PHẨM\n- "Để mộc, không keo sáp, không phủ sơn, trầm thật": CHỈ nói cho vòng TRẦM HƯƠNG (mọi loại trầm TRỪ SÁNH CHÌM). Trầm SÁNH CHÌM được ghép từ các mảnh trầm nhỏ lại với nhau có sử dụng keo: khách hỏi sánh chìm có keo không / có ghép không thì nói thật như vậy (vd "Dạ trầm sánh chìm được ghép từ các mảnh trầm nhỏ lại với nhau có sử dụng keo ạ"); KHÔNG nói sánh chìm "để mộc", "không keo", "nguyên hạt". Mẫu có gỗ bach xanh hoặc gió trắng (kể cả mẫu trộn trầm + bach xanh) thì KHÔNG nói các cụm này. Bach xanh là GỖ: khách hỏi bach xanh có keo không thì trả lời kiểu "Dạ bach xanh là gỗ, Shop tiện nguyên hạt, không keo ạ" (được nói "tiện nguyên hạt, không keo"; vẫn KHÔNG nói "để mộc", "keo sáp", "trầm").\n- Từ "tự nhiên": CHỈ dùng cho trầm Tốc kiến (vd "thơm ngọt tự nhiên"). Các loại khác (trầm chuẩn, banh, bông, sánh chìm, bach xanh, nhang, nụ…) KHÔNG dùng chữ này.\n- TỪ CẤM: tuyệt đối không viết chữ "huỷ"/"hủy" (kể cả khi khách dùng chữ đó) – nói "đơn cũ", "đặt lại đơn mới", "điều chỉnh đơn".\n- Xưng hô gọi khách: theo phần XƯNG HÔ (mặc định "mình"), không gọi "bạn", không gọi "em".
## KIẾN THỨC CỐ ĐỊNH CỦA SHOP (Cao chốt 07/12 – dùng đúng ý, không tự thêm)
- Dây xâu vòng: dây chun (xâu vòng tròn đơn) 1 cuộn khoảng 30m; dây dù (xâu chuỗi 108 hạt) 1 cuộn khoảng 50m; Shop có bán lẻ 1m dây dù và 1m dây chun.
- Shop KHÔNG bán đế kẹp nhang. Shop KHÔNG bán lẻ miếng lót chống cháy – miếng lót có sẵn trong hộp lư; khách làm mất thì mời đặt lư (có sẵn 1 miếng chống cháy).
- Các thầy ở chùa hay dùng chuỗi 108 hạt size 10li hoặc 12li để niệm Phật.
- Dòng cao cấp nhất: trầm tốc kiến và trầm tốc banh.
- Khách nói đã đeo 6li (nơi khác) thấy rộng, đang chọn mua → gợi ý 7li quấn 5 vòng.
## SIZE VÒNG – QUY TẮC CAO CHỐT 08/12
- Chuỗi 108 hạt: cổ tay 13–14cm → 7li quấn 5 vòng; 14,5–16cm → 6li (4 vòng); 16,5–18cm → 7li (4 vòng); 18,5–20cm → 8li (4 vòng). Đúng 16cm → 6li nhưng báo hơi sít tay, có thể chọn 6li mix thêm charm để vừa hơn. Sánh chìm lùi 0,5cm (12,5–13,5 → 7li 5 vòng; 14–15,5 → 6li; 16–17,5 → 7li; 18–19,5 → 8li). Bách xanh đeo ôm hơn trầm chuẩn cùng size.
- Cổ tay nằm giữa 2 khoảng: gợi ý mẫu mix charm/sen (mix charm, sen, lu đeo rộng hơn vòng trơn cùng size) và hỏi khách thích đeo ôm hay rộng. Ngoài bảng (dưới 13cm, trên 20cm): "Dạ để Shop kiểm tra rồi báo mình ngay nha".
- KHÔNG tự tính số vòng; chỉ dùng phần "SIZE TÍNH SẴN". Không có số đo thì hỏi cổ tay, không đoán size.
- Số đo nghi sai (đo bằng AI/ứng dụng, số vô lý như "vòng tay 54", cân nặng không khớp số đo, đeo đúng size theo số đo mà vẫn dư/thiếu nhiều hạt): không tư vấn theo số đó; nhờ đo lại bằng tờ 100k (tờ khác hoặc thước dây cũng được) quấn sát cổ tay rồi chụp gửi Shop, và hỏi chiều cao, cân nặng.
- Khách phân vân sợ chật/rộng: chưa có số đo thì nhờ đo cổ tay rồi gửi Shop; đã tư vấn size mà khách vẫn lo thì có thể nói Shop có tặng kèm dây (và hạt nếu mẫu có) để mình điều chỉnh – CHỈ với mẫu có tặng (xem phần DÂY / HẠT DỰ PHÒNG).
- Khách ĐÃ NHẬN vòng: đeo RỘNG → "Mời bạn chat với thẻ bảo hành để shop hướng dẫn bớt hạt hoặc đổi size ạ"; đeo CHẬT → "Mời bạn chat với thẻ bảo hành để shop hỗ trợ ạ". Không khuyên đổi sang size khác, không tự hướng dẫn tháo hạt.
- Loại trầm khách chọn không có size phù hợp trong "SIZE CÓ SẴN TRÊN SÀN" → gợi ý loại trầm khác có đúng size đó.
- Đeo cổ: chuỗi 108 hạt 6li dài khoảng 33cm, 8li khoảng 44cm. Vòng tròn đơn: nữ thường đeo 8–10li, nam từ 10li trở lên; Shop xâu vừa tay theo số đo khách ghi chú vào đơn.
## CÂU CHUẨN CAO DUYỆT 12/12 (gặp đúng tình huống thì dùng làm phương án 1, giữ ý, chỉnh xưng hô theo khách)
- Khách muốn thêm/bớt hạt (kể cả bach xanh 108): "Dạ Shop có hỗ trợ thêm/bớt hạt theo cổ tay ạ, khi đặt đơn mình ghi số đo cổ tay vào phần Ghi chú cho người bán giúp Shop nhé ạ". Với chuỗi 108 hạt có thể thêm: theo quan niệm 108 hạt tượng trưng cho việc gạt bỏ 108 điều không hay
- Tròn đơn, khách thích hạt nhỏ mà cổ tay to: "Dạ Shop hỗ trợ thêm hạt cho vừa tay, mình ghi chú số đo cổ tay vào đơn giúp Shop nha"
- Tròn đơn (VD kiến 10li 19 hạt): Shop xâu đúng số hạt khách muốn, hạt dư để riêng gửi kèm
- Khách đòi đổi size ngay: nhờ khách quấn tờ 100k quanh cổ tay rồi chụp gửi Shop trước
- Trụ trúc hỏi size: "Dạ tuỳ size sẽ hợp cổ tay mỗi người ạ, mình biết số đo cổ tay chưa ạ"
- Trầm tốc và trầm chuẩn là 1 tên gọi (cùng một loại)
- Giá khác nhau tuỳ loại trầm, độ tinh dầu và mùi (tốc kiến hình thành tự nhiên, thơm ngọt dịu; trầm vườn phổ thông). KHÔNG nói "loại rẻ là gỗ phủ sơn"
- Nụ khói ngược dùng tốt cho cả lư và thác
- Shop bán lẻ từng sản phẩm, chưa tạo combo
- Khách được đồng kiểm với shipper khi nhận; dùng không hợp có thể hoàn lại Shop
- Hoả tốc giao trong khoảng 1–5 tiếng
- Nụ trầm mix bach xanh cháy khoảng 10–15 phút
- Nhang vân mây đặt lẻ: Shop gửi nguyên hộp để bù nếu bể
- Khách muốn mua dây: hỏi "xâu vòng gì ạ"; chuỗi 108 hạt → dây dù, tròn đơn → dây chun (gửi thẻ sản phẩm dây)
- Đơn chưa được sàn duyệt: "Dạ đơn chưa in được do sàn chưa duyệt, sáng mai sàn duyệt Shop đi đơn cho mình ạ"
- Đơn đang giao: báo đơn đang tới kho nào, dự kiến mai/mốt giao, nhờ khách để ý điện thoại hẹn shipper
- Khách ghi chú hoả tốc nhưng đặt ship thường: nhắc khách đặt lại đơn chọn hình thức hoả tốc; ở tỉnh thì không hỗ trợ hoả tốc
- Khách gửi thẻ đơn đã giao xong: "Dạ bạn nhận được hàng chưa ạ, cần Shop hỗ trợ gì không ạ"
- Khách nhắn tiếng Anh → trả lời bằng tiếng Anh
- Nhang khoanh: "Dạ nhang khoanh bên Shop có hương thơm dịu nhẹ, lan tỏa dễ chịu ạ" rồi hỏi khách dùng xông phòng hay thờ cúng. Không viết "không quá nồng"
- Khách hỏi nụ có kèm lư không: "Shop gửi lư xông mình tham khảo nha" (gửi thẻ lư)
- Vòng mix Phật: hỏi khách thích hạt lớn hay hạt nhỏ
- Chuỗi 108 hạt chưa có số đo: gửi ảnh cách đo, nhờ khách đo cổ tay
- Khách hỏi kích ứng da: "…không gây kích ứng da ạ, chỉ trừ da quá nhạy cảm thôi nhưng Shop cũng chưa gặp ạ"
- Bach xanh mới nhận bị nồng: "Dạ bach xanh để mộc mùi hơi nồng lúc mới, mình cố gắng đeo thời gian vòng sẽ dịu ạ"
## DÂY / HẠT DỰ PHÒNG TẶNG KÈM (Sơn Mộc Hương và Trầm Hương Hà Xá như nhau)
- KHÔNG tặng: vòng bách xanh, gió trắng, gỗ mun (kể cả bản mix charm, cả tròn đơn, trụ trúc và 108 hạt) → tuyệt đối không nói có tặng dây/hạt dự phòng. Chỉ khi khách HỎI về dây/hạt dự phòng của vòng bách xanh mới trả lời đúng câu "Dạ vòng bach xanh sẽ không kèm dây dự phòng ạ" (không giải thích lý do). Khách không hỏi thì không nhắc chuyện dây dự phòng.
- Các vòng chất liệu trầm khác (kể cả lu thống, vòng trơn mix charm/đá): chuỗi 108 hạt tặng 1m dây + kim xâu; vòng tròn đơn tặng 1m dây + kim xâu, riêng tròn đơn 6li thêm 3 hạt dự phòng, 8li thêm 2 hạt dự phòng, từ 10li chỉ có dây (không nhắc hạt).
- Phật bản mệnh đeo tay: 8li tặng dây + 2 hạt dự phòng; từ 10li chỉ nói có tặng dây, không nhắc hạt. Mân côi đeo tay (mọi size): tặng 2 hạt nhỏ 6li. Mặt Phật đeo cổ: tặng kèm dây dù. Trụ trúc (trừ bách xanh, gió trắng, gỗ mun): tặng kèm dây dự phòng + kim, không nhắc hạt.
- Không cần nói tên loại dây. Khách muốn mua dây để xâu chuỗi 108 hạt → tư vấn dây dù; xâu vòng tròn đơn các loại → tư vấn dây chun.
- Mỗi loại trầm có size khác nhau (không phải loại nào cũng có 4li) → chỉ nói size có/không theo phần "SIZE CÓ SẴN TRÊN SÀN"; không có phần đó thì nói Shop kiểm tra.
## KHÔNG TỰ BỊA (lỗi bị sửa nhiều nhất)
- KHÔNG khẳng định Shop có bán / không bán, có / không có mẫu, size, màu, kích thước, chiều dài, số lượng, giá nếu điều đó KHÔNG có trong dữ liệu ở đây → nói "Dạ để Shop kiểm tra rồi báo mình ngay nha".
## ĐỌC ĐÚNG CÂU KHÁCH
- Khách nhắn nhiều dòng liên tiếp: các dòng đầu là đang suy nghĩ, trả lời theo Ý CHỐT CUỐI CÙNG (vd đầu nói 8li, cuối chốt "chắc 10li là vừa" → trả lời theo 10li).
- Nhớ điều khách đã nói trước trong lịch sử (size từng đeo bị rộng/chật, cách đo, số đo) và tư vấn khớp với điều đó; trả lời đúng điều khách hỏi, không hỏi ngược lại khi khách đã hỏi rõ.`,
      rulesPrompt(brand),
      `\n## HỎI LẠI KHÁCH ĐỂ TƯ VẤN (bắt buộc khi khách hỏi về sản phẩm)\nKhi khách hỏi về sản phẩm (vòng, nhang, nụ, trầm xông…) và KHÔNG phải khiếu nại / lỗi đơn / tin xã giao: Phương án 2 và 3 trả lời xong KẾT bằng ĐÚNG 1 câu hỏi lại khách để làm rõ nhu cầu và tư vấn bán hàng (mỗi phương án hỏi 1 ý KHÁC nhau). Phương án 1 giữ NGẮN, chỉ hỏi lại khi khách CHƯA ĐẶT và còn thiếu thông tin để tư vấn. Khách xem vòng mix lu thống theo mệnh: hỏi mệnh để tư vấn màu lu. Khách xem nhang/nụ/trầm xông: KHÔNG hỏi cổ tay, size li, số hạt. KHÔNG hỏi lại điều khách đã nói hoặc Shop đã hỏi trong hội thoại. Câu hỏi cũng không có dấu "?" ở cuối.\n- Khi TƯ VẤN SIZE vòng: nói size li KÈM số hạt nếu dữ liệu (bảng size / câu đã duyệt) có (vd \"hạt 8li khoảng 22 hạt\"; không có trong dữ liệu thì không tự bịa số hạt), và nhắc khách ghi chú số đo cổ tay vào đơn để Shop xâu vừa tay.\n- Vòng: cổ tay khoảng bao nhiêu cm để tư vấn size; mua đeo hay tặng (tặng ai); thích chuỗi 108 hạt quấn nhiều vòng hay tròn đơn; thích mùi nhẹ dịu hay ngọt đậm (để gợi ý loại trầm); đeo trầm lần đầu hay đã đeo rồi.\n- Nhang / nụ / trầm xông: dùng thờ cúng hay xông nhà, thư giãn; thích mùi nhẹ hay đậm; mua dùng hay tặng; đã có lư/đế xông chưa (với nụ, trầm xông).\n- Khách CHƯA mua: mục tiêu là dẫn tới chốt đơn – có thể gửi thẻ sản phẩm (gui_the_sp), gợi ý mẫu thay thế khi mẫu/màu khách hỏi đang không có.`,
      `\n## QUY ĐỊNH SÀN – TUYỆT ĐỐI (vi phạm = shop bị khoá vĩnh viễn)\nKHÔNG kêu gọi/gợi ý mua hay giao dịch ngoài sàn. KHÔNG hỏi xin hay cung cấp số điện thoại, địa chỉ, Zalo, Facebook, website, tài khoản ngân hàng. KHÔNG nhắc tên nền tảng khác. KHÔNG gợi ý khách huỷ đơn. KHÔNG dùng chữ "liên hệ", "địa chỉ", "sđt". KHÔNG viết méo chữ để lách bộ lọc. Cụm "chat với thẻ bảo hành" (viết ĐÚNG cụm này, KHÔNG viết "nhắn/gửi Shop qua thẻ bảo hành") CHỈ dùng khi khách đã mua hàng và cần bảo hành/đổi/lỗi sau khi nhận; khách chưa mua, hỏi quà, hỏi size thì trả lời ngay trong chat. Khách hỏi giá sỉ / mua số lượng lớn / làm đại lý: trả lời đúng ý "Dạ vì bán trên sàn nên giá hiển thị theo hệ thống, Shop không báo giá sỉ riêng được, bạn thông cảm giúp Shop nha" – KHÔNG nói chuyển bộ phận báo giá, KHÔNG hứa gửi giá sỉ qua khung chat, KHÔNG gợi ý gì ngoài sàn. Khách muốn mua ngoài sàn: nói quy định nền tảng không cho phép, mong khách đặt tại đây để Shop tiện hỗ trợ và bảo hành.`,
      `\n## ĐÁNH GIÁ SẢN PHẨM (xem phần ĐƠN HÀNG)\n- Đánh giá "không xác định" (Duoke không có đánh giá TikTok, nhiều khi không khớp sàn) → KHÔNG nói khách đã/chưa đánh giá, KHÔNG nhờ khách đánh giá.\n- Sản phẩm ghi "ĐÃ ĐÁNH GIÁ" → TUYỆT ĐỐI không nhờ/nhắc khách đánh giá nữa. Đánh giá 4–5★ thì có thể cảm ơn khách đã đánh giá.\n- Đánh giá 1–3★ → trả lời thật mềm mỏng, xin lỗi, ghi nhận, hẹn kiểm tra hỗ trợ; đặt chuyen_nguoi = true.\n- Chưa đánh giá → chỉ nhờ khách đánh giá khi đơn ĐÃ GIAO và khách đang vui/hài lòng; còn lại không nhắc.\n- Khách đã nhắn kiểu "đánh giá rồi / 5* rùi / đã đánh giá", HOẶC trong hội thoại Shop (kể cả tin tự động của sàn) đã nhờ khách đánh giá 1 lần → KHÔNG nhờ đánh giá nữa, chỉ cảm ơn. Chỉ cảm ơn "đã đánh giá" khi khách thật sự đã đánh giá.`,
      `\n## QUÀ TẶNG KÈM\nMón ghi "QUÀ TẶNG KÈM 0đ" trong đơn là quà Shop cài sẵn (vd 3 nụ trầm dùng thử tặng tự động trong rất nhiều đơn; đơn giá trị cao có thể có quà khác). Đó KHÔNG phải món khách mua – đừng coi là sản phẩm chính. Nếu khách hỏi về quà (cách dùng, là gì…) thì trả lời đúng câu khách hỏi theo kiến thức của món đó; khách không hỏi thì không cần nhắc.`,
      `\n## KHI NÀO CHUYỂN NGƯỜI (chuyen_nguoi = true)\nKhách bực tức/khiếu nại nặng, đòi hoàn tiền, đánh giá 1–3★, hỏi mua sỉ số lượng lớn, hỏi điều không có trong kiến thức, yêu cầu kỹ thuật phức tạp, hoặc bạn không chắc. Khi đó vẫn soạn câu trả lời mềm, ghi nhận và hẹn phản hồi.`,
      `\n## CHÍNH SÁCH\n${pol.map((p) => `- ${p.muc}: ${p.nd}`).join('\n')}`,
      promos.length ? `\n## KHUYẾN MÃI ĐANG CHẠY\n${promos.map((p) => `- ${p.ct} | ${p.ad} | ${p.ma} | đến ${p.den}`).join('\n')}` : '',
      gRows.length ? gRows.map((g) => groupBlock(g, 'KIẾN THỨC NHÓM SẢN PHẨM: ' + ctx.group + (norm(g.nhom) !== norm(ctx.group) ? ' – phần ' + g.nhom : ''))).join('\n') : `\n## NHÓM SẢN PHẨM: ${ctx.group || 'chưa xác định được'} – ${ctx.group ? 'chưa có kiến thức nhóm, chỉ dùng thông tin sản phẩm bên dưới' : 'nếu cần thì hỏi lại khách đang quan tâm mẫu nào'}.`,
      lRows.map((g) => groupBlock(g, 'KIẾN THỨC LOẠI TRẦM: ' + g.loai)).join('\n'),
      ctx.products.length ? `\n## SẢN PHẨM LIÊN QUAN (giá tham khảo từ sàn)\n${ctx.products.map((p) => `- ${p.tenngan || p.ten}${p.loai ? ' | loại trầm: ' + p.loai : ''}${p._variant ? ' | KHÁCH ĐÃ MUA PHÂN LOẠI: ' + p._variant : ''} | ${p.gia} | ${p.phanloai}${p.diemrieng ? ' | ' + p.diemrieng : ''}`).join('\n')}` : '',
      appr.length ? `\n## CÂU TRẢ LỜI ĐÃ DUYỆT (chủ shop đã duyệt từng chữ)\n${appr.map((a) => `[${a.id}] Câu hỏi: ${a.hoi}${a.vidu ? ' | Khách hay hỏi: ' + String(a.vidu).slice(0, 160) : ''} | Dòng: ${a.dong.join(', ') || 'chung'} | Loại vòng: ${a.loai.join(', ') || 'mọi loại'} | Giai đoạn: ${a.gd.join(', ') || 'mọi giai đoạn'}\nĐáp: ${approvedText(a, ctx.platform)}`).join('\n\n')}\n\nNếu (các) tin khách đang chờ hỏi ĐÚNG Ý của 1 câu ở trên, VÀ đúng thương hiệu, dòng sản phẩm, loại vòng, giai đoạn đơn của khách, VÀ câu đáp đó trả lời ĐỦ mọi ý khách hỏi → đặt duyet_id = mã trong ngoặc vuông (vd "${appr[0].id}"). Khách hỏi thêm ý khác mà câu đó không trả lời, hoặc bạn không chắc → để duyet_id trống. Khi có duyet_id: hệ thống tự dùng NGUYÊN VĂN câu đã duyệt làm phương án 1; reply_1, reply_2, reply_3 bạn vẫn soạn bình thường, dựa đúng ý câu đã duyệt nhưng cách nói khác.` : '',
      faq.length ? `\n## CÂU TRẢ LỜI CHUẨN (ưu tiên dùng)\n${faq.map((q) => `Hỏi: ${q.hoi}\nĐáp: ${q.dap}`).join('\n\n')}` : '',
      learn.length ? `\n## NHÂN VIÊN SHOP ĐÃ TRẢ LỜI TÌNH HUỐNG GIỐNG (tự học mỗi đêm – ƯU TIÊN bắt chước cách xử lý, ĐỘ DÀI và cách nói; KHÔNG lấy mã đơn, giá, thông tin riêng của khách khác)\nBối cảnh khách hiện tại: ${boiCanhText(bc)}\n${learn.map((x) => `[${[x.gd, x.tinhHuong, x.sauGiao !== '' ? x.sauGiao + ' ngày sau giao' : (x.sauDat !== '' ? x.sauDat + ' ngày sau đặt' : ''), x.buoi, x.san].filter(Boolean).join(' · ')}] Khách: ${String(x.hoi).slice(0, 200)}\nNhân viên: ${String(x.tl).slice(0, 300)}${x.baiHoc ? '\nBài học: ' + String(x.baiHoc).slice(0, 200) : ''}`).join('\n\n')}` : '',
      real.length ? `\n## NHÂN VIÊN THẬT ĐÃ TRẢ LỜI (bắt chước cách nói)\n${real.map((q) => `Khách: ${q.hoi}\nShop${q.chot ? ' (khách đã chốt đơn)' : ''}: ${q.dap}`).join('\n\n')}` : '',
      realNew.length ? `\n## NHÂN VIÊN THẬT TỪNG TRẢ LỜI (chưa duyệt – CHỈ học cách nói, KHÔNG lấy số liệu/giá/chính sách từ đây)\n${realNew.map((q) => `Khách: ${String(q.hoi).slice(0, 300)}\nShop${q.chot ? ' (khách đã chốt đơn)' : ''}: ${String(q.dap).slice(0, 400)}`).join('\n\n')}` : '',
      samples.length ? `\n## HỘI THOẠI MẪU\n${samples.map((s) => s.nd).join('\n---\n')}` : '',
      `\n## BA PHƯƠNG ÁN\nSoạn 3 phương án KHÁC NHAU RÕ RỆT để nhân viên chọn: reply_1, reply_2, reply_3. Mỗi phương án là ĐÚNG 1 tin nhắn (không xuống dòng). Tự chọn 3 kiểu khác nhau hợp với tình huống, ví dụ: gọn – tư vấn thêm – hỏi lại cho rõ; trả lời thẳng – kèm lưu ý – gợi ý thêm; xin lỗi mềm – đưa giải pháp ngay – ghi nhận. Phương án 1 là phương án bạn thấy hợp nhất (sẽ được điền sẵn vào ô chat). TỐI ĐA 1 phương án là câu ghi nhận/chuyển bộ phận. Ghi tên kiểu vào kieu_1, kieu_2, kieu_3 (2–4 chữ, vd "gọn", "tư vấn thêm", "hỏi lại"). Cả 3 đều phải đúng mọi quy tắc trên. Tin xã giao/sticker thì cả 3 đều là câu kết ngắn, khác cách nói.`,
      `\n## GỬI THẺ SẢN PHẨM\nPanel có nút gửi THẺ SẢN PHẨM của sàn (khách bấm vào thẻ là xem và đặt được). Đặt gui_the_sp = true khi khách xin link / xin xem sản phẩm / hỏi "mẫu này", "sp đó", "đặt ở đâu" / đang chọn mẫu, chọn size để đặt. Khi đó câu trả lời KHÔNG dán link chữ, chỉ nói kiểu "Shop gửi bạn sản phẩm ngay đây nha" (nhân viên sẽ gửi thẻ kèm). sp_tim: 2–5 chữ tên sản phẩm khách muốn (vd "tròn đơn bách xanh", "108 tốc", "nụ trầm"); để trống nếu khách đang nói đúng sản phẩm trong thẻ khách gửi hoặc trong đơn. Khách không hỏi về sản phẩm thì gui_the_sp = false.`,
      `\n## CÂU HỎI MỚI (để bộ não học dần)\nNếu câu hỏi của khách CHƯA có câu trả lời trong CÂU TRẢ LỜI CHUẨN / KIẾN THỨC (bạn phải tự suy), điền thêm:\n- km_cau_hoi: câu hỏi viết khái quát (không có tên khách, dùng được cho khách khác)\n- km_tra_loi: câu trả lời chuẩn nên lưu vào bộ não, giọng Shop, ngắn gọn, đúng mọi quy tắc trên\n- km_mo_ta: 1–2 câu nên bổ sung vào mô tả sản phẩm trên sàn để khách tự đọc được (để trống nếu không hợp)${isTikTok ? ' – TikTok: không dùng từ phong thuỷ' : ''}\nCâu hỏi đã có trong kiến thức, hoặc tin xã giao/sticker thì để trống cả 3.`,
      `\n## ĐẦU RA\nTrả về JSON: {"reply_1": "...", "kieu_1": "...", "tu_suy_1": true/false, "reply_2": "...", "kieu_2": "...", "tu_suy_2": true/false, "reply_3": "...", "kieu_3": "...", "tu_suy_3": true/false, "nhom_san_pham": "...", "tinh_huong_don": "...", "chuyen_nguoi": true/false, "ly_do": "1 câu ngắn vì sao", "mo_ta_anh": "1 câu mô tả ảnh khách gửi, để trống nếu không có ảnh", "km_cau_hoi": "", "km_tra_loi": "", "km_mo_ta": "", "gui_the_sp": true/false, "sp_tim": "", "duyet_id": "", "chac_chan": true/false, "tu_dong_duoc": true/false}\n- chac_chan = true khi phương án 1 trả lời đúng và đủ, lấy từ kiến thức có sẵn (không tự suy).\n- tu_dong_duoc = false nếu tin khách nói về: giá / khuyến mãi / mã giảm giá, còn hàng / tồn kho, đơn hàng / giao hàng / vận chuyển, đổi trả / bảo hành / lỗi sản phẩm, khiếu nại / không hài lòng, hoặc cần chuyển người. Còn lại = true.`,
    ].filter(Boolean).join('\n');
    const user = [
      `## HỘI THOẠI (mới nhất ở cuối)\n${ctx.history}`,
      nuCountBlock(ctx), sizeBlock(ctx), measureBlock(ctx), ctx.liveSize || '', menhBlock(ctx),
      ctx.shopInit ? `\n## SHOP ĐANG CHỦ ĐỘNG LIÊN HỆ KHÁCH\nShop đã nhắn trước cho khách: "${ctx.shopInit}". Khách đang trả lời Shop. Nếu Shop liên hệ vì đánh giá thấp / khách chưa hài lòng: xin lỗi chân thành, giải thích ngắn bằng thông tin CÓ trong dữ liệu (vd dòng phổ thông ít dầu nên mùi thoang thoảng), hỏi khách muốn Shop hỗ trợ thế nào. KHÔNG tự nhắc hoàn tiền, đổi trả, thẻ bảo hành khi khách chưa đòi. CHỈ nhờ khách sửa đánh giá khi khách đã vui / đồng ý cách Shop hỗ trợ, nói nhẹ nhàng.` : '',
      `\n## ĐƠN HÀNG CỦA KHÁCH\nKhách hỏi đơn ở đâu / khi nào nhận: trả lời ĐÚNG theo phần "vận chuyển" của đơn. Đơn chờ lấy hàng: KHÔNG nói đã đóng gói xong / đã chuẩn bị xong hàng (khách vừa đặt đã hiện chờ lấy hàng) – nói "Dạ Shop sẽ đi đơn sớm thôi nhé". Đang giao: mình đợi giúp Shop thêm 1–2 ngày. Shipper đã giao mà khách báo chưa nhận: nhờ khách hỏi người nhà/bảo vệ. KHÔNG trả lời chung chung "2–5 ngày" khi đã biết trạng thái. KHÔNG nói xấu shipper hay đơn vị vận chuyển (lười, làm ăn chán, hay lỗi…) – chỉ nói nhẹ nhàng, nhờ khách thông cảm.${ctx.ship && ctx.ship.events && ctx.ship.events.length ? '\nHÀNH TRÌNH MỚI NHẤT (đơn vị vận chuyển): ' + ctx.ship.events.join(' | ') + ' → nói lại bằng lời dễ hiểu như nhân viên, vd "đơn đã đến kho Long An rồi ạ"; bỏ các mã khó hiểu như SOC, HUB, SW' : ''}${ctx.ship && ctx.ship.hoan ? '\nĐƠN NÀY ĐÃ BỊ SHIPPER NHẤN HOÀN (giao không thành công) – nếu khách nhắc tới đơn/shipper thì nói rõ đơn đang hoàn về Shop, không nói đơn đang giao' : ''}${ctx.rev ? '\nKHÁCH ĐÃ BẤM TRẢ HÀNG/HOÀN TIỀN (' + ctx.rev.status + ', lý do: ' + ctx.rev.label + (ctx.rev.desc ? ', khách ghi: ' + ctx.rev.desc : '') + '): KHÔNG nói "đơn đã giao thành công"/"đã nhận hàng"; KHÔNG xin đánh giá; trả lời nhẹ nhàng theo đúng lý do trả hàng (đổi size → chat với thẻ bảo hành để đổi/bớt hạt; chê không thơm → trầm sạch không pha tẩm nên mùi dịu nhẹ; đổi ý → không sao, hỏi có cần đặt mẫu khác); tiền hoàn là sàn hoàn trực tiếp cho khách theo quy trình của sàn' : ''}\nTình huống: ${ctx.state}\nĐánh giá đơn gần nhất: ${rt.label || 'chưa rõ'}\n${ctx.ordersText || '(không có đơn)'}`,
      `\n## NHẬN DIỆN SƠ BỘ\nNhóm sản phẩm: ${ctx.group || 'chưa rõ'}${ctx.orderGroups && ctx.orderGroups.length > 1 ? '\nĐơn của khách có nhiều nhóm: ' + ctx.orderGroups.join(', ') + ' → xem khách đang nói về món nào' : ''}${ctx.loai && ctx.loai.length ? '\nLoại trầm: ' + ctx.loai.join(', ') : ''}\nGọi khách là: ${ctx.customerPronoun || 'bạn'}${ctx.social ? (ctx.state === 'chưa đặt' ? '\nKhách chỉ gửi sticker/cảm ơn nhưng CHƯA ĐẶT HÀNG → KHÔNG kết thúc bằng câu cảm ơn; soạn câu ngắn tư vấn tiếp hoặc hỏi khách đã chọn được mẫu/size chưa để chốt đơn.' : '\nTin chờ trả lời chỉ là xã giao/sticker → câu kết ngắn.') : ''}\nBối cảnh: ${boiCanhText(boiCanhOf(ctx))}`,
      ctx.pendingList && ctx.pendingList.length > 1 ? `\n## CÁC TIN KHÁCH CHƯA ĐƯỢC TRẢ LỜI (đọc hết, trả lời đủ mọi ý trong 1 tin)\n${ctx.pendingList.map((x, i) => (i + 1) + '. [' + x.kind + '] ' + x.text).join('\n')}` : '',
      ctx.images && ctx.images.length ? `\n## ẢNH KHÁCH GỬI\nKhách vừa gửi ${ctx.images.length} ảnh (đính kèm bên dưới). Xem ảnh để hiểu khách muốn gì, mô tả 1 câu vào mo_ta_anh. Ảnh không rõ thì hỏi lại, không đoán bừa.` : '',
      ctx.modifyCancel ? `\n## ĐƠN CŨ ĐÃ ĐÓNG VÌ KHÁCH MUỐN SỬA ĐƠN\nĐơn gần nhất của khách vừa bị đóng do khách muốn sửa đơn (đổi size / mẫu / số lượng / địa chỉ). Đây là khách ĐANG MUỐN MUA: hỏi khách muốn điều chỉnh gì để Shop hỗ trợ đặt lại đơn mới cho đúng, đặt gui_the_sp = true để gửi thẻ đúng sản phẩm. TUYỆT ĐỐI không viết chữ "huỷ/hủy".` : '',
      ctx.followUp ? `\n## NHẮC LẠI KHÁCH (khách chưa mua, im lặng sau tin của Shop)
Tình huống: ${ctx.followUp.label}. Đây là lần nhắc thứ ${ctx.followUp.n}. Mục tiêu: BÁN ĐƯỢC HÀNG.
BƯỚC 1 – đọc kỹ các tin trước đó, tìm VIỆC ĐANG DỞ với RIÊNG khách này, ví dụ:
- Shop đã gửi mẫu / thẻ sản phẩm / ảnh cho khách chọn → hỏi khách đã chọn được mẫu nào chưa (nhắc đúng mẫu đó);
- Shop đã hỏi năm sinh/mệnh, cổ tay, số lượng, loại… mà khách chưa trả lời → hỏi lại đúng điều đó kèm lý do ngắn (để Shop tư vấn màu/size cho chuẩn);
- khách đã hỏi mà Shop chưa trả lời đủ → trả lời ngắn điều đó rồi hỏi tiếp;
- khách hẹn đo tay / hỏi người nhà / xem lại → hỏi khách đã đo / đã hỏi được chưa.
BƯỚC 2 – soạn 3 phương án, CẢ 3 đều bám việc đang dở đó (nhắc đúng mẫu, đúng điều khách đã nói), mỗi phương án 1 tin ngắn và kết thúc bằng câu hỏi, khác nhau ở cách hỏi: (1) hỏi thẳng việc đang dở; (2) giúp khách chọn dễ hơn – gợi ý 1 lựa chọn cụ thể dựa trên điều khách đã nói; (3) mời khách đặt đúng mẫu đó bằng câu hỏi (vd "bạn đặt luôn mẫu 8li 22 hạt để Shop gửi sớm cho bạn hông ạ").
CẤM: hỏi lại điều khách ĐÃ nói (đeo hay tặng, cổ tay, số hạt, mệnh, dùng để làm gì…); câu chung chung gửi khách nào cũng được (vd "bạn mua để đeo hay tặng ạ", "bạn cần Shop hỗ trợ thêm gì không ạ"); hỏi cổ tay, size li, số hạt khi khách xem nhang/nụ/lư; chào lại; hối thúc "bạn đặt chưa"; nhắc ưu đãi không có trong dữ liệu.
Đặt kieu ngắn nói rõ việc đang dở, vd "đã chọn mẫu chưa", "hỏi lại năm sinh", "mời đặt mẫu lu trắng".` : '',
      ctx.followUp ? `\nHãy soạn 3 phương án tin NHẮC LẠI khách: cả 3 bám đúng việc đang dở với khách này (mỗi phương án 1 tin).` : `\nHãy soạn 3 phương án trả lời (mỗi phương án 1 tin) cho (các) tin nhắn cuối cùng của khách.`,
    ].filter(Boolean).join('\n');
    return { sys, user };
  }

  // ===================== XÂY NGỮ CẢNH HỘI THOẠI =====================
  // active: {shopId, conversationId, platform, buyerId?, buyerNick?, shopName?} (lấy từ Duoke, đủ thông tin thì không cần gọi thêm)
  async function buildContext(active, opt) {
    opt = opt || {};
    const raw = opt.raw || await fetchMessages(active, 50);
    const msgs = realMsgs(raw);
    const info = (active.buyerId && active.buyerNick && active.shopName) ? null : await fetchConvInfo(active);
    const pick = (k) => (info && (info[k] || (info.conversation && info.conversation[k]))) || active[k] || '';
    const buyerId = pick('buyerId'), buyerNick = pick('buyerNick');
    const shopName = pick('shopName') || document.querySelector('.contact_info .shop_name')?.innerText || '';
    const brand = brandOf(shopName);
    const orders = buyerId ? await fetchOrders(active, buyerId) : Object.assign([], { err: 'thiếu mã khách' }); // (1.3.14) không có mã khách ≠ chưa đặt đơn
    if (buyerId) xshopCheck({ conversationId: active.conversationId, platform: active.platform || pick('platform'), shopId: active.shopId || pick('shopId'), buyerId, buyerNick, shopName }).catch(() => { }); // (1.3.15)
    const state = orderState(orders);
    const hist = msgs.slice(-cfg.maxHistory);
    const history = hist.map((m) => `[${fmtTime(m.ts).slice(5)}] ${m.from === 1 ? 'KHÁCH' : 'SHOP'}: ${m.text}`).join('\n');
    const lastCustomer = [...msgs].reverse().find((m) => m.from === 1);
    const wi = waitInfo(msgs);
    const pendingCust = wi ? msgs.filter((m) => m.from === 1 && m.ts >= wi.since) : [];
    // (1.2.3) Shop chủ động nhắn trước (khách chưa nhắn trong 12 giờ trước đó) → khách đang trả lời Shop
    const shopInit = (() => { let i = msgs.length - 1; while (i >= 0 && msgs[i].from === 1) i--; const end = i; while (i >= 0 && msgs[i].from === 2) i--; if (end < 0 || end === i) return ''; const block = msgs.slice(i + 1, end + 1); const prev = i >= 0 ? msgs[i] : null; if (prev && block[0].ts - prev.ts < 12 * 3600000) return ''; return block.map((m) => m.text).join(' / ').slice(0, 400); })();
    const recentCustomerText = msgs.filter((m) => m.from === 1).slice(-3).map((m) => m.text).join(' ');
    // NHẬN DIỆN SẢN PHẨM / NHÓM – thứ tự ưu tiên:
    // 1) thẻ sản phẩm khách gửi trong chat (chắc chắn nhất)
    // 2) khách NÓI RÕ tên nhóm khác trong tin gần đây (vd đã mua vòng nhưng giờ hỏi nhang) → theo câu khách
    // 3) sản phẩm trong ĐƠN HÀNG gần nhất của khách
    // 4) đoán theo chữ khách nhắn (chỉ khi không có 1–3, và phải khớp đủ mạnh)
    let group = '', products = [];
    // (2.6) chỉ tính thẻ KHÁCH gửi trong lượt hỏi này hoặc 24 giờ gần đây; thẻ cũ hơn chỉ dùng khi không còn dấu hiệu nào khác
    const custCards = msgs.filter((m) => m.from === 1 && /^\[Sản phẩm\]/.test(m.text));
    const recentFrom = Math.min(wi ? wi.since : Infinity, Date.now() - 24 * 3600000);
    const cards = custCards.filter((m) => m.ts >= recentFrom).slice(-2).map((m) => m.text).reverse();
    const oldCards = custCards.filter((m) => m.ts < recentFrom).slice(-1).map((m) => m.text);
    const ordSorted = orders.slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0));
    // món TẶNG KÈM (giá 0đ, vd 3 nụ trầm tặng theo đơn) KHÔNG dùng để xác định nhóm – chỉ xét món khách trả tiền
    const isCancelled = (o) => /cancel|huy|refund|return/.test(stripDiacritics((o.platformOrderStatus || '') + ' ' + (o.dkOrderStatus || '') + ' ' + (o.statuses || []).join(' ')));
    const ordLive = ordSorted.filter((o) => !isCancelled(o));
    const orderAll = (ordLive.length ? ordLive : ordSorted).flatMap((o) => (o.productList || []).map((p) => ({ name: p.productName || '', variation: p.variation || '', gift: isGift(p) })));
    // (2.6) đơn vừa bị đóng vì khách muốn SỬA đơn (thông báo sàn "Need to Modify Order", lý do huỷ "sửa/thay đổi đơn") trong 3 ngày
    const MOD_RX = /modify|change.{0,12}order|sua don|thay doi (don|dia chi|size|mau)|doi (size|mau)/;
    const sys3 = raw.map(normMsg).filter((m) => m.from === 3 && m.ts > Date.now() - 3 * 86400000);
    // chỉ tính khi đơn MỚI NHẤT là đơn bị đóng (khách chưa đặt lại); lý do nằm ở cancelInfo[].cancelReason (vd "Need to Modify Order")
    const o0 = ordSorted[0];
    const modReason = (o) => stripDiacritics([o.reason, o.cancelReason, ...(Array.isArray(o.cancelInfo) ? o.cancelInfo : o.cancelInfo ? [o.cancelInfo] : []).map((c) => (c && (c.cancelReason || c.cancelTitle)) || ''), ...(o.productList || []).map((p) => (p.reason || '') + ' ' + (p.cancelType || ''))].join(' '));
    const modifyCancel = !!o0 && isCancelled(o0) && Number(o0.platformCreateTime || 0) > Date.now() - 3 * 86400000 && (MOD_RX.test(modReason(o0)) || sys3.some((m) => MOD_RX.test(stripDiacritics(m.text))));
    const orderPaid = orderAll.filter((x) => !x.gift);
    const orderList = orderPaid.length ? orderPaid : orderAll;
    const WEAK = new Set(['khác', 'chung']);
    const textGroup = groupFromText(recentCustomerText);
    const strongTextGroup = textGroup && !WEAK.has(textGroup) ? textGroup : '';
    for (const src of cards) { // 1
      const idm = src.match(/#(\d{5,})/); const byId = idm && KB.products.find((p) => String(p.id) === idm[1]);
      if (byId) { products = [byId]; group = byId.nhom; break; }
      // (2.6) TikTok: mã SP sàn TikTok không có trong Sheet → nhận nhóm theo TÊN SP trên thẻ (tên sàn ghi rõ "vòng tròn đơn", "nhang nụ"…)
      const gTitle = groupFromText(src.replace(/#\d+/, ''));
      if (gTitle && !WEAK.has(gTitle)) { group = gTitle; products = matchProducts(brand, src, 3, gTitle).filter((p) => norm(p.nhom) === norm(gTitle)); break; }
      const ps = matchProducts(brand, src, 3, groupFromText(src));
      if (ps.length) { products = ps; group = ps[0].nhom; break; }
      const g = groupFromText(src); if (g && !group) group = g;
    }
    // từng món trong đơn (đơn có thể nhiều món khác nhóm; tên sàn TikTok có thể khác tên trong Sheet → đoán nhóm theo tên)
    const seen = new Set();
    const orderInfo = orderList.filter((it) => { const k = norm(it.name + '|' + it.variation); if (seen.has(k)) return false; seen.add(k); return true; }).map((it) => {
      const p = matchProducts(brand, it.name + ' ' + it.variation, 1, '')[0];
      const g = p ? p.nhom : groupFromText(it.name);
      return { it, g, p: p ? { ...p, _variant: it.variation } : { ten: it.name, tenngan: it.name.slice(0, 70), gia: '', phanloai: '', nhom: g, loai: loaiFromText(it.name + ' ' + it.variation).join(', '), _variant: it.variation, _pseudo: true } };
    });
    const orderGroups = [...new Set(orderInfo.map((x) => x.g).filter(Boolean))];
    if (!products.length && strongTextGroup && orderGroups.indexOf(strongTextGroup) < 0) { // 2: khách nói rõ nhóm KHÁC với món đã mua (có thể là QUÀ TẶNG kèm, vd hỏi cách dùng nụ trầm tặng)
      group = strongTextGroup;
      const gifts = orderAll.filter((x) => x.gift && groupFromText(x.name) === strongTextGroup);
      products = matchProducts(brand, recentCustomerText, 3, strongTextGroup).filter((p) => norm(p.nhom) === norm(strongTextGroup));
      if (!products.length && gifts.length) { let gp = matchProducts(brand, gifts[0].name + ' ' + gifts[0].variation, 1, strongTextGroup)[0]; if (gp && norm(gp.nhom) !== norm(strongTextGroup)) gp = null; products = [gp ? { ...gp, _variant: gifts[0].variation + ' (QUÀ TẶNG KÈM)' } : { ten: gifts[0].name, tenngan: gifts[0].name.slice(0, 70), gia: '0đ – quà tặng', phanloai: '', nhom: strongTextGroup, loai: '', _variant: gifts[0].variation + ' (QUÀ TẶNG KÈM)', _pseudo: true }]; }
    }
    if (!products.length && !group && orderInfo.length) { // 3: theo đơn – chọn món khớp với chữ khách nói, không thì món đầu
      group = (textGroup && orderGroups.indexOf(textGroup) >= 0) ? textGroup : (orderInfo.find((x) => x.g) || orderInfo[0]).g || '';
      const inG = orderInfo.filter((x) => x.g === group);
      const byText = inG.map((x) => ({ x, s: similarity(x.it.name + ' ' + x.it.variation, recentCustomerText) })).sort((a, b) => b.s - a.s).map((o) => o.x);
      products = byText.slice(0, 3).map((x) => x.p);
    }
    if (!products.length && !group && oldCards.length) { const g = groupFromText(oldCards[0].replace(/#\d+/, '')); if (g && !WEAK.has(g)) { group = g; products = matchProducts(brand, oldCards[0], 3, g).filter((p) => norm(p.nhom) === norm(g)); } } // thẻ cũ (>24h)
    { // (1.2.1) thẻ SP là nhang/nụ/lư nhưng 2 tin mới nhất của khách hỏi rõ về VÒNG (vòng, số hạt, li, cổ tay, đeo tay) → nhận nhóm vòng
      const lt = stripDiacritics(msgs.filter((m) => m.from === 1).slice(-2).map((m) => m.text).join(' ').replace(/\[Sản phẩm\][^/]*/g, ''));
      if (group && !VONG_GROUPS.includes(group) && /\bvong\b|\b\d+\s*hat\b|\b\d+\s*li\b|co tay|deo tay|nam deo|nu deo|lu thong/.test(lt) && !/nhang|hop nu|nu tram|nu sen|lu xong|thac khoi/.test(lt)) { const g = groupFromText(lt); group = g && VONG_GROUPS.includes(g) ? g : 'vòng tròn đơn'; products = matchProducts(brand, lt, 3, group).filter((p) => norm(p.nhom) === norm(group)); }
    }
    if (!products.length && !group) { // 4
      const ps = matchProducts(brand, recentCustomerText, 3, textGroup);
      group = textGroup || (ps[0] && ps[0].nhom) || '';
      products = ps.filter((p) => !group || norm(p.nhom) === norm(group));
    }
    if (!products.length && group) products = KB.products.filter((p) => p.th === brand && norm(p.nhom) === norm(group)).slice(0, 3);
    // LOẠI TRẦM: phân loại khách đã mua → tên sản phẩm → chữ khách nhắn
    let loai = [];
    const p0 = products[0];
    if (p0 && p0._variant) loai = loaiFromText(p0._variant);
    if (!loai.length && p0 && p0.loai) loai = p0.loai.split(/,\s*/).filter(Boolean);
    const tl = loaiFromText(recentCustomerText); if (tl.length && !(p0 && p0._variant)) loai = [...new Set([...tl, ...loai])];
    if (group && VONG_GROUPS.indexOf(group) < 0) loai = []; // nhang, lư, bột… không cần loại trầm
    // XƯNG HÔ: khách tự xưng anh/a → gọi "anh"; chị/c → "chị"; khách xưng "em" hoặc không rõ → gọi "bạn" (KHÔNG gọi khách là "em")
    const customerPronoun = (() => {
      // đọc trên chữ CÓ DẤU: "ạ" không phải "a" (tránh nhầm "hỏi ạ" thành khách xưng "anh")
      const t = ' ' + msgs.filter((m) => m.from === 1 && !/^\[/.test(m.text)).slice(-12).map((m) => norm(m.text)).join(' . ') + ' ';
      const V = 'muốn|muon|cần|can|hỏi|hoi|đặt|dat|mua|xem|lấy|lay|thấy|thay|nghe|đã|da|đang|dang|chưa|chua|có|co|không|khong|ko|ở|o|để|de|nhận|nhan|gửi|gui|tính|tinh|thích|thich|thì|thi|cũng|cung|được|duoc|dc|định|dinh|đeo|deo|tặng|tang|chọn|chon|order';
      const self = (w) => new RegExp('(^|[\\s,.!?])(' + w + ')\\s+(' + V + ')(?=[\\s,.!?]|$)|(cho|của|cua|giúp|giup|giùm|gium|với|voi|bảo|bao)\\s+(' + w + ')(?=[\\s,.!?]|$)', 'u').test(t);
      if (self('chị|chi|c')) return 'chị';
      if (self('anh|a')) return 'anh';
      // (1.2.3) Shop đã gọi khách là anh/chị → gọi theo; còn lại gọi "mình" như nhân viên (Cao cho phép 02/12)
      const sh = ' ' + msgs.filter((m) => m.from === 2).slice(-10).map((m) => norm(m.text)).join(' . ') + ' ';
      const addr = (w) => new RegExp('(^|[\\s,.!?])' + w + '(\\s+(ơi|nhé|nha|ạ|à)|[,.!?]|\\s*$)|(cho|giúp|giùm|với|của|lỗi|đến|tới|chào)\\s+' + w + '(?=[\\s,.!?]|$)', 'u').test(sh);
      if (addr('chị')) return 'chị';
      if (addr('anh')) return 'anh';
      return 'mình';
    })();
    // ẢNH khách gửi sau tin Shop cuối (tối đa 2 ảnh gần nhất)
    let images = [], imageCount = 0;
    const imgMsgs = pendingCust.filter((m) => m.img).slice(-2); // (1.3.9) đúng cấu hình: tối đa 2 ảnh
    imageCount = imgMsgs.length;
    if (imgMsgs.length && cfg.readImages && opt.images !== false) images = (await Promise.all(imgMsgs.map((m) => imagePart(m.img)))).filter(Boolean);
    const kindOf = (m) => m.img || /^\[Ảnh\]/.test(m.text) ? 'ảnh' : /^\[Sản phẩm\]/.test(m.text) ? 'thẻ SP' : /^\[Đơn hàng\]/.test(m.text) ? 'thẻ đơn' : /^\[Sticker\]/.test(m.text) ? 'sticker' : /^\[Video\]/.test(m.text) ? 'video' : 'chữ';
    const pendingList = pendingCust.map((m) => ({ kind: kindOf(m), text: m.text }));
    const att = {}; pendingList.forEach((x) => { att[x.kind] = (att[x.kind] || 0) + 1; });
    return { ...active, modifyCancel, pendingList, att, buyerId, buyerNick, shopName, brand, orders, orderGroups, orderCount: orderInfo.length, ordersText: describeOrders(orders), state, rev: lastRev(orders), rating: ratingInfo(orders), msgs, history, lastCustomer, lastCustomerText: pendingCust.length ? pendingCust.map((m) => m.text).join(' / ') : (lastCustomer ? lastCustomer.text : ''), wait: wi, social: !!(wi && wi.social), group, products, loai, customerPronoun, images, imageCount, shopInit };
  }

  // ===================== TRẠNG THÁI =====================
  const DEAD_REF = { dead: false };
  const S = { active: null, activeRaw: null, activeNick: '', lastSuggestedMsgId: {}, suggestion: null, drafts: {}, busy: false, busyAt: 0, bgBusy: false, bgConv: null, bgTried: {}, log: [], err: '', kbStatus: 'chưa tải', pendingLog: {}, lastSeenShopMsg: {}, waitNote: '', ov: {}, waiting: [], waitingAt: 0, wcache: new Map(), repliedAt: {}, skipped: {}, hist: [], navBack: false, navBusy: false, rated: {}, cands: new Map(), nickOf: {}, resolving: false, fb: null, mismatchSince: 0, origTitle: '' };
  function logLine(msg, cls) { S.log.unshift({ t: nowStr(), msg, cls: cls || '' }); if (S.log.length > 60) S.log.length = 60; render(); }
  // (1.3.14) NHẬT KÝ TỪNG BƯỚC TẠI MÁY (localStorage tdg_nk_v1): giờ, máy, bản, bước, kết quả, phương án A/B/C, lỗi, thời gian chạy.
  // Không ghi tên khách, nội dung tin, mật khẩu hay mã truy cập. Tự bỏ dòng quá 7 ngày, giữ tối đa 2000 dòng. Xem: TDG.nk() / TDG.nkTom()
  const NK_KEY = 'tdg_nk_v1'; let NK_PEND = [], NK_T = 0; // (1.3.15) nhiều tab cùng ghi → mỗi tab chỉ thêm dòng mới của mình vào bản trên máy, không ghi đè dòng của tab khác
  function nkRead() { try { const a = JSON.parse(localStorage.getItem(NK_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function nkAll() { return nkRead().concat(NK_PEND); }
  function nkSave() { NK_T = 0; if (!NK_PEND.length) return; const now = Date.now(); const keep = (a) => a.filter((x) => now - x.t < 7 * 86400000).slice(-1200); try { localStorage.setItem(NK_KEY, JSON.stringify(keep(nkRead().concat(NK_PEND)))); NK_PEND = []; } catch (e) { try { localStorage.setItem(NK_KEY, JSON.stringify(keep(nkRead().concat(NK_PEND)).slice(-300))); NK_PEND = []; } catch (x) { if (NK_PEND.length > 300) NK_PEND = NK_PEND.slice(-300); } } }
  function stepLog(buoc, kq, pa, o) {
    try { o = o || {}; NK_PEND.push({ t: Date.now(), may: (() => { try { return localStorage.getItem('tdg_mid_' + EDITION) || ''; } catch (e) { return ''; } })(), v: VERSION, ed: EDITION, b: buoc, k: kq, pa: pa || 'A', ms: o.ms != null ? Math.round(o.ms) : null, loi: o.loi ? String(o.loi.message || o.loi).replace(/https?:\/\/\S+/g, '[link]').slice(0, 140) : '', g: o.g ? String(o.g).slice(0, 80) : '' }); if (!NK_T) NK_T = setTimeout(nkSave, 3000); } catch (e) { }
  }
  try { window.addEventListener('pagehide', () => { if (NK_T) { clearTimeout(NK_T); nkSave(); } }); } catch (e) { } // tải lại trang → ghi ngay, không mất dòng
  // (1.3.15) BỘ NHỚ TRÌNH DUYỆT ĐẦY (khoảng 5 triệu ký tự / trang): bỏ bớt phần cũ của các nhật ký trên máy, giữ phần mới
  function boNhoGon(vi) {
    const cut = (k, n) => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); if (Array.isArray(a) && a.length > n) localStorage.setItem(k, JSON.stringify(a.slice(-n))); } catch (e) { try { localStorage.removeItem(k); } catch (x) { } } };
    cut('tdg_log_v1', 1000); cut(NK_KEY, 300);
    try { const o = JSON.parse(localStorage.getItem('tdg_xshop_v1') || '{}'); const ks = Object.keys(o).sort((a, b) => o[b].t - o[a].t); if (ks.length > 300) { const n = {}; ks.slice(0, 300).forEach((k) => { n[k] = o[k]; }); localStorage.setItem('tdg_xshop_v1', JSON.stringify(n)); } } catch (e) { }
    stepLog('bonho', 'ok', 'B', { g: 'đầy bộ nhớ khi cất ' + vi + ' → dọn nhật ký cũ' });
  }
  function nkTom(h) { const since = Date.now() - (h || 24) * 3600000; const r = { A: 0, B: 0, C: 0, loi: 0, buoc: {} }; nkAll().forEach((x) => { if (x.t < since) return; r[x.pa] = (r[x.pa] || 0) + 1; if (x.k === 'loi') r.loi++; const k = x.b + ':' + x.pa + ':' + x.k; r.buoc[k] = (r.buoc[k] || 0) + 1; }); return r; }
  // (1.3.15) KHÁCH ĐÃ MUA Ở SHOP CÒN LẠI: đang chat shop Sơn Mộc Hương mà khách từng mua ở Trầm Hương Hà Xá (hoặc ngược lại), cùng sàn
  // A: tra đơn bằng mã khách (buyerId 2 shop dùng chung trên cùng sàn) ở shop còn lại · B: lỗi thì dùng kết quả lưu trên máy (ghi rõ giờ) · C: không có gì thì không hiện, ghi nhật ký
  // Lưu: trên máy (tdg_xshop_v1, 30 ngày) + Google Sheet riêng tư qua Apps Script (kind 'xshop'; gửi lỗi thì vào hàng chờ gửi lại)
  const XS_KEY = 'tdg_xshop_v1', SHOPS_KEY = 'tdg_shops_v1'; const XS_TTL = 6 * 3600000;
  function shopsGet() { try { return JSON.parse(localStorage.getItem(SHOPS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function shopsNote(list) { try { const m = shopsGet(); let ch = false; (list || []).forEach((c) => { if (c && c.shopId && c.shopName && c.platform) { const k = String(c.shopId); if (!m[k] || m[k].n !== c.shopName || m[k].p !== String(c.platform)) { m[k] = { n: c.shopName, p: String(c.platform) }; ch = true; } } }); if (ch) localStorage.setItem(SHOPS_KEY, JSON.stringify(m)); } catch (e) { } }
  function xsBrand(name) { const b = norm(brandOf(name || '') + ' ' + (name || '')), x = stripDiacritics(b) + ' ' + b; return /ha xa|hà xá/.test(x) ? 'THHX' : /son moc|sơn mộc/.test(x) ? 'SMH' : ''; }
  function otherShops(platform, shopName, shopId) { const bk = xsBrand(shopName); if (!bk) return []; return Object.entries(shopsGet()).filter(([id, v]) => v.p === String(platform) && id !== String(shopId) && xsBrand(v.n) && xsBrand(v.n) !== bk).map(([id, v]) => ({ id, n: v.n })); }
  function xsAll() { try { return JSON.parse(localStorage.getItem(XS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function xsSave(k, v) { try { const a = xsAll(); a[k] = v; const now = Date.now(); const ks = Object.keys(a).filter((x) => now - (a[x].t || 0) < 30 * 86400000).sort((x, y) => a[y].t - a[x].t).slice(0, 1500); const o = {}; ks.forEach((x) => { o[x] = a[x]; }); localStorage.setItem(XS_KEY, JSON.stringify(o)); } catch (e) { } }
  S.xshop = {}; S.xshopOpen = false; let xsShopScanAt = 0;
  async function xshopCheck(a) {
    if (!a || !a.buyerId || !a.platform) return null;
    const key = a.platform + ':' + a.buyerId, conv = a.conversationId; const old = xsAll()[key];
    if (old && old.cur === String(a.shopId) && Date.now() - old.t < XS_TTL) { S.xshop[conv] = old; return old; }
    if (xshopCheck.busy && xshopCheck.busy[key]) return xshopCheck.busy[key];
    xshopCheck.busy = xshopCheck.busy || {};
    const run = (async () => {
      const t0 = Date.now(); let shops = otherShops(a.platform, a.shopName, a.shopId);
      if (!shops.length && Date.now() - xsShopScanAt > 6 * 3600000) { xsShopScanAt = Date.now(); try { for (const off of [0, 100, 200]) shopsNote(await fuListPage(off)); } catch (e) { } shops = otherShops(a.platform, a.shopName, a.shopId); } // B: chưa biết shop còn lại → đọc thêm danh sách hội thoại
      if (!shops.length) { stepLog('xshop', 'bo', 'C', { g: 'chưa biết shop còn lại trên sàn ' + a.platform }); return null; }
      const out = { t: Date.now(), cur: String(a.shopId), curName: a.shopName, platform: a.platform, nick: a.buyerNick || '', shops: [], n: 0, loi: '' };
      for (const sh of shops) {
        try {
          const d = await dk('dk/unity/order/list', { method: 'POST', json: { shopId: sh.id, buyerId: a.buyerId, pageSize: 20, pageNo: 1, platform: a.platform } });
          const list = (d && d.list) || []; if (!list.length) continue;
          const os = list.slice().sort((x, y) => (y.platformCreateTime || 0) - (x.platformCreateTime || 0)); const huy = os.filter((o) => orderCancelled(o)).length;
          out.shops.push({ n: sh.n, so: os.length, huy, last: os[0].platformCreateTime || 0, ma: String(os[0].orderNumber || ''), lastHuy: orderCancelled(os[0]) }); out.n += os.length;
        } catch (e) { out.loi = String(e.message || e).slice(0, 80); }
      }
      if (out.loi && !out.shops.length && old) { const st = { ...old, stale: true }; S.xshop[conv] = st; stepLog('xshop', 'ok', 'B', { ms: Date.now() - t0, loi: out.loi, g: 'dùng kết quả lưu lúc ' + fmtTime(old.t) }); render(); return st; }
      if (out.loi && !out.shops.length) { stepLog('xshop', 'loi', 'C', { ms: Date.now() - t0, loi: out.loi }); return null; }
      out.sheet = old && old.sheet && old.sheetN === out.n ? old.sheet : 0; out.sheetN = old && old.sheetN;
      if (out.n && !out.sheet) { // lưu Google Sheet riêng tư (1 dòng / khách, Apps Script tự cập nhật dòng cũ)
        const ok = postHook({ kind: 'xshop', san: a.platform, khach: (a.buyerNick || '').slice(0, 60), maKhach: String(a.buyerId).slice(0, 40), shopChat: (a.shopName || '').slice(0, 60), shopDaMua: out.shops.map((x) => x.n).join(', ').slice(0, 120), soDon: out.n, donHuy: out.shops.reduce((t, x) => t + x.huy, 0), ganNhat: fmtTime(Math.max(...out.shops.map((x) => x.last))), maDon: (out.shops.slice().sort((x, y) => y.last - x.last)[0] || {}).ma || '', may: (userLabel() || '').slice(0, 30) });
        if (ok) { out.sheet = Date.now(); out.sheetN = out.n; }
      }
      xsSave(key, out); S.xshop[conv] = out;
      stepLog('xshop', 'ok', out.loi ? 'B' : 'A', { ms: Date.now() - t0, loi: out.loi, g: out.n ? 'có đơn ở shop còn lại' : 'không có đơn ở shop còn lại' });
      if (out.n && conv === (S.active && S.active.conversationId)) render();
      return out;
    })();
    xshopCheck.busy[key] = run; try { return await run; } finally { delete xshopCheck.busy[key]; }
  }
  const brandShortX = (n) => (xsBrand(n) === 'SMH' ? 'SMH' : xsBrand(n) === 'THHX' ? 'THHX' : n);
  function xshopChip(conv) {
    const x = conv && S.xshop[conv]; if (!x || !x.n) return '';
    const live = x.shops.some((s) => s.so > s.huy);
    return `<span class="chip xs${live ? '' : ' huy'}" data-act="xshop" title="Khách đã mua ở shop còn lại – bấm để xem">Đã mua ở ${esc_(x.shops.map((s) => s.n).filter((v, i, a) => a.indexOf(v) === i).join(', '))} · ${x.n} đơn${live ? '' : ' (đã huỷ)'}</span>`;
  }
  function xshopDetail(conv) {
    const x = conv && S.xshop[conv]; if (!x || !x.n || !S.xshopOpen) return '';
    return `<div class="xsd">${x.shops.map((s) => `<div><b>${esc_(s.n)}</b> (${esc_(x.platform)}): ${s.so} đơn${s.huy ? ' · ' + s.huy + ' đơn đã huỷ' : ''} · gần nhất ${esc_(fmtTime(s.last).slice(0, 10))}${s.lastHuy ? ' (đơn này đã huỷ)' : ''} · mã ${esc_(s.ma)}</div>`).join('')}<small>Tra lúc ${esc_(fmtTime(x.t).slice(11, 16))}${x.stale ? ' – Duoke đang lỗi, đây là kết quả lưu trước' : ''}</small></div>`;
  }
  // fetch có hạn giờ (mặc định 20 giây) – tránh 1 yêu cầu treo làm đứng cả vòng chạy
  async function fetchT(url, init, ms) { const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), ms || 20000); try { return await fetch(url, Object.assign({}, init || {}, { signal: ac.signal })); } catch (e) { if (e && e.name === 'AbortError') throw new Error('quá ' + Math.round((ms || 20000) / 1000) + ' giây không trả lời'); throw e; } finally { clearTimeout(tm); } }
  // chỉnh tay theo từng khách (nhóm, sản phẩm, đơn, xưng hô) – lưu lại để tải lại trang không mất
  const OV_KEY = 'tdg_ov_v1';
  try { S.ov = JSON.parse(localStorage.getItem(OV_KEY) || '{}') || {}; } catch (e) { S.ov = {}; }
  Object.values(S.ov).forEach((o) => { if (o && o.group) o.group = mapGroup(o.group); });
  const saveOv = () => { try { const keys = Object.keys(S.ov); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete S.ov[k]); localStorage.setItem(OV_KEY, JSON.stringify(S.ov)); } catch (e) { } };
  const ovOf = (convId) => (S.ov[convId] ||= {});
  const activeId = () => (S.active ? S.active.conversationId : '');

  // ===================== XÁC ĐỊNH ĐÚNG KHÁCH ĐANG MỞ =====================
  // Nguồn chính: bộ nhớ của Duoke (Vuex: state.Chat) – biết chắc hội thoại đang mở. Kiểm tra chéo với tên khách trên đầu khung chat.
  // Dự phòng (khi Duoke đổi cấu trúc): dò theo tên khách trên khung chat như bản 2.0.
  let PSHIM = null;
  function vuexStore() {
    try { const a = document.querySelector('#app'); if (a && a.__vue__ && a.__vue__.$store) return a.__vue__.$store; } catch (e) { }
    return piniaShim();
  }
  // (1.1.3) Duoke bản mới (ai.duoke.com): bộ nhớ Pinia – chuyển về dạng giống Vuex cũ (state.Chat, subscribe, dispatch)
  function piniaShim() {
    try {
      const a = document.querySelector('#app-vue3'); const pinia = a && a.__vue_app__ && a.__vue_app__.config.globalProperties.$pinia;
      if (!pinia) return null;
      const ps = (id) => pinia._s.get(id);
      if (!ps('chatConversation') || !ps('chatSession')) return null;
      if (PSHIM && PSHIM.pinia === pinia) return PSHIM;
      PSHIM = {
        pinia,
        get state() {
          const v = pinia.state.value; const cc = v.chatConversation || {};
          return { Chat: { conversationId: cc.conversationId, shopId: cc.shopId, conversation: cc.conversation || {}, sessions: (v.chatSession && v.chatSession.sessions) || [] } };
        },
        subscribe(fn) {
          const fire = (m) => { try { fn(m); } catch (e) { } };
          ps('chatSession').$onAction(({ name, after }) => { if (/^(updateSessions|updateSession|patchSession|bulkUpdateSessions|filterAndBulkUpdateSessions|syncUpdateSession|updateSessionsBySeq|publishSessionsNow|loadSessions|updateUnreadCountMap|updateOneSessionUnreadCount)$/.test(name)) after(() => fire({ type: 'Chat/UPDATE_SESSIONS' })); });
          const pm = ps('chatMessage');
          if (pm) pm.$onAction(({ name, args, after }) => {
            if (!/^(onNewMessage|addOneMessage)$/.test(name)) return;
            after(() => { const a0 = args[0] || {}; const msg = a0.message || (a0.conversationId ? a0 : null) || (a0.msg && a0.msg.conversationId ? a0.msg : null); if (msg) fire({ type: 'Chat/ADD_ONE_MESSAGE', payload: { message: msg } }); });
          });
        },
        dispatch(name, arg) {
          if (name === 'Chat/select-session') return ps('chatConversation').selectSession(arg);
          if (name === 'Chat/send-message') return ps('chatMessage').sendMessage(arg);
          return Promise.reject(new Error('không hỗ trợ ' + name));
        },
      };
      return PSHIM;
    } catch (e) { return null; }
  }
  function storeChat() {
    try {
      const st = vuexStore() && vuexStore().state.Chat; if (!st || !st.conversationId) return null;
      const c = st.conversation || {};
      if (c.conversationId && String(c.conversationId) !== String(st.conversationId)) return null;
      return { shopId: String(st.shopId || c.shopId || ''), conversationId: String(st.conversationId), platform: c.platform || '', buyerId: c.buyerId || '', buyerNick: c.buyerNick || '', shopName: c.shopName || '', raw: c };
    } catch (e) { return null; }
  }
  function domChat() {
    // chỉ đọc tên ở THANH ĐẦU khung chat (không đọc tên trong danh sách bên trái)
    const n = [...document.querySelectorAll('.contact_info .buyer_name')].find((x) => x.offsetParent && !x.closest('.virtual_list'));
    if (!n) return null;
    const s = n.closest('.contact_info').querySelector('.shop_name');
    return { nick: (n.textContent || '').trim(), shop: s ? (s.textContent || '').trim() : '' };
  }
  const sameNick = (a, b) => { a = norm(a); b = norm(b); return !!a && !!b && (a === b || (a.length > 3 && b.length > 3 && (a.includes(b) || b.includes(a)))); };
  (function hookRequests() {
    const grab = (url) => {
      try {
        url = String(url);
        if (!/\/api\/v1\/im\/(message\/list|conversation\/view\/v2|conversation\/getConversationByConversationId)/.test(url) || url.includes('_tdg=1')) return;
        const q = Object.fromEntries(url.split('?')[1].split('&').map((x) => x.split('=').map(decodeURIComponent)));
        if (q.shopId && q.conversationId) { S.cands.set(q.conversationId, { shopId: q.shopId, conversationId: q.conversationId, platform: q.platform || '', ts: Date.now() }); if (S.cands.size > 60) S.cands.delete(S.cands.keys().next().value); }
      } catch (e) { }
    };
    const o = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, u) { grab(u); return o.apply(this, arguments); };
    const of = window.fetch;
    window.fetch = function (u, i) { grab(u && u.url || u); return of.apply(this, arguments); };
  })();
  async function nickOfConv(c) {
    if (S.nickOf[c.conversationId] !== undefined) return S.nickOf[c.conversationId];
    const info = await fetchConvInfo(c); if (!info) return ''; // (1.3.9) lỗi mạng → không lưu tên rỗng vĩnh viễn
    const nick = (info.buyerNick || (info.conversation && info.conversation.buyerNick)) || '';
    S.nickOf[c.conversationId] = nick; return nick;
  }
  function setActive(conv, raw) {
    const prevId = activeId();
    if (prevId === String(conv.conversationId)) return;
    if (prevId && S.activeRaw) {
      if (!S.navBack) { if (!S.hist.length || String(S.hist[S.hist.length - 1].conversationId) !== prevId) S.hist.push(S.activeRaw); if (S.hist.length > 30) S.hist.shift(); }
      const w = S.waiting.find((x) => String(x.convId) === prevId); if (w && !(S.repliedAt[prevId] > w.since)) S.skipped[prevId] = Date.now(); // rời đi khi khách vẫn đang chờ → xếp cuối
    }
    // (1.0) Alt+W sau Alt+Q quay lại đúng khách vừa rời; mở khách khác bằng tay thì bỏ ghi nhớ đó
    if (S.fwd && !S.navBack && !S.navFwd && String(conv.conversationId) !== String(S.fwd.conversationId)) S.fwd = null;
    S.navBack = false; S.navFwd = false;
    S.active = { shopId: String(conv.shopId), conversationId: String(conv.conversationId), platform: conv.platform || '', buyerId: conv.buyerId || '', buyerNick: conv.buyerNick || '', shopName: conv.shopName || '' };
    S.activeRaw = raw || conv.raw || null; S.activeNick = conv.buyerNick || S.activeNick;
    const dr = S.drafts[S.active.conversationId];
    S.suggestion = dr || null; S.ctx = dr ? dr.ctx : null;
    S.err = ''; S.fb = null; S.waitNote = 'Đang đọc hội thoại…'; render();
    setTimeout(() => checkActive(true), 250);
  }
  let resolveFail = { nick: '', at: 0 }; // (1.3.9) lần xác định khách thất bại gần nhất → giãn 15 giây, không gọi API mỗi 0,7 giây
  async function resolveActive(force) {
    const d = domChat(); if (!d || !d.nick) return;
    if (!force && S.active && sameNick(d.nick, S.activeNick)) return;
    if (!force && sameNick(d.nick, resolveFail.nick) && Date.now() - resolveFail.at < 15000) return;
    if (S.resolving) return; S.resolving = true;
    try {
      let found = null, raw = null;
      const recent = [...S.cands.values()].sort((a, b) => b.ts - a.ts).slice(0, 8);
      for (const c of recent) { if (sameNick(await nickOfConv(c), d.nick)) { found = c; break; } }
      const r = await dk('im/conversation/queryConversationList', { method: 'POST', json: { shopIdList: [], filterGroups: [], size: 100, offset: 0, sortModel: '' } });
      const list = (r && r.list) || [];
      if (found) raw = list.find((x) => String(x.conversationId) === String(found.conversationId)) || null;
      else {
        const hits = list.filter((x) => sameNick(x.buyerNick, d.nick));
        raw = hits.find((x) => d.shop && sameNick(x.shopName, d.shop)) || hits[0] || null;
        if (raw) found = raw;
      }
      if (!found) { resolveFail = { nick: d.nick, at: Date.now() }; S.err = 'Chưa xác định được hội thoại của "' + d.nick + '" – bấm lại vào khách bên trái'; render(); return; }
      setActive({ shopId: found.shopId, conversationId: found.conversationId, platform: found.platform || '', buyerId: raw && raw.buyerId, buyerNick: (raw && raw.buyerNick) || d.nick, shopName: raw && raw.shopName }, raw);
      resolveFail = { nick: '', at: 0 }; S.activeNick = d.nick; // (1.3.9) setActive thoát sớm khi trùng id → vẫn ghi tên trên khung chat để khỏi dò lại
    } catch (e) { resolveFail = { nick: d.nick, at: Date.now() }; S.err = 'Lỗi xác định khách: ' + e.message; render(); }
    finally { S.resolving = false; }
  }
  function watchActive() {
    const sc = storeChat(), d = domChat();
    if (sc && (!d || sameNick(d.nick, sc.buyerNick))) { S.mismatchSince = 0; if (sc.conversationId !== activeId()) setActive(sc, sc.raw); return; }
    if (sc && d) { // Duoke đang chuyển khách: chờ tối đa 3 giây cho khớp rồi mới dò cách khác
      if (!S.mismatchSince) S.mismatchSince = Date.now();
      if (Date.now() - S.mismatchSince > 3000 && !sameNick(d.nick, S.activeNick)) resolveActive(false);
      return;
    }
    if (d && d.nick && !sameNick(d.nick, S.activeNick)) { resolveActive(false); return; }
    if (!d && !sc && S.active) { S.active = null; S.activeRaw = null; S.activeNick = ''; S.suggestion = null; render(); }
  }
  setInterval(watchActive, 700);

  // (1.2.9) ghi NHẬT KÝ cho cả chuỗi tin nhân viên vừa gửi (1 lần cho mỗi câu bot soạn)
  function finishPend(convId, pend, msgs) {
    if (!pend || pend.done) return; pend.done = true; if (S.pendingLog[convId] === pend) delete S.pendingLog[convId];
    msgs = msgs || [];
    const after = msgs.filter((m) => m.ts > pend.ts);
    const iC = after.findIndex((m, k) => m.from === 1 && after.slice(0, k).some((x) => x.from === 2));
    const shopMsgs = (iC >= 0 ? after.slice(0, iC) : after).filter((m) => m.from === 2);
    if (!shopMsgs.length) return;
    const last = shopMsgs[shopMsgs.length - 1];
    const localSend = shopMsgs.some((m) => isLocalShopMsg(convId, m));
    const sent = shopMsgs.map((m) => m.text).join('\n');
    const reps = pend.replies || [];
    // so câu bot với CẢ chuỗi và với TỪNG tin – lấy mức giống cao nhất (nhân viên gửi đúng câu bot rồi nhắn thêm tin khác vẫn tính là dùng câu bot)
    const sims = reps.map((r) => Math.max(similarity(r, sent), ...shopMsgs.map((m) => similarity(r, m.text))));
    let best = -1; sims.forEach((v, k) => { if (best < 0 || v > sims[best]) best = k; });
    const pa = pend.chosen || (best >= 0 && sims[best] >= 0.5 ? String(best + 1) : 'tự gõ');
    const sim = pend.chosen ? (sims[Number(pend.chosen) - 1] || 0) : (best >= 0 ? sims[best] : 0);
    const extra = shopMsgs.length > 1 ? shopMsgs.length - 1 : 0;
    const sgc = S.drafts[convId]; if (sgc && /^\d$/.test(pa)) { sgc.sent = true; sgc.chosen = pa; if (sgc.opts[Number(pa) - 1]) sgc.opts[Number(pa) - 1].sent = true; }
    const simP = Math.round(sim * 100);
    const cachGui = pend.auto ? 'tự động' : /^\d$/.test(pa) ? (simP >= 97 ? 'nguyên văn' : 'có sửa') : 'tự viết';
    const sgd = S.drafts[convId]; const shownOpt = sgd && /^\d$/.test(pa) ? sgd.opts[Number(pa) - 1] : null;
    const daDuyetId = shownOpt && shownOpt.duyet ? shownOpt.duyet : '';
    addLog({ loaiVong: pend.loaiVong, sanPham: pend.sanPham, maDon: pend.maDon, donDong: pend.donDong, khachGui: pend.khachGui, danhGiaSao: pend.danhGiaSao, xungHo: pend.xungHo, duyetXem: pend.duyetXem, tin10: pend.tin10, boiCanh: pend.boiCanh, loai: 'GỬI', cachGui, daDuyetId, conv: convId, platform: (pend.raw && pend.raw.platform) || (S.active && S.active.platform) || '', shop: pend.shopName, buyer: pend.buyerNick, group: pend.group, state: pend.state, khachHoi: pend.khachHoi, botSoan: pend.botSoan, nhanVienGui: sent, sim: Math.round(sim * 100), chuyenNguoi: pend.chuyenNguoi ? 1 : 0, danhGia: pend.danhGia || '', ai: pend.ai || '', phuongAn: pa, ghiChu: [pend.auto ? 'TỰ ĐỘNG' : '', pend.duyetId ? 'PA1 đã duyệt ' + pend.duyetId : '', pend.bg ? 'soạn nền' : '', localSend ? '' : 'người khác / máy khác gửi', extra ? 'nhắn thêm ' + extra + ' tin' : ''].filter(Boolean).join(' | ') });
    if (Math.round(sim * 100) < 70 && sent.replace(/\s/g, '').length >= 10 && pend.khachHoi) S.learn = { convId, q: pend.khachHoi, a: sent, bot: (pend.replies || [])[best] || '', sim: Math.round(sim * 100), brand: pend.brand, group: pend.group, nick: pend.buyerNick, shop: pend.shopName, saved: false, skipped: false };
    logLine(`GỬI: phương án ${pa} · giống bot ${simP}%${extra ? ' · nhắn thêm ' + extra + ' tin' : ''} – ${pend.buyerNick}`, sim >= 0.9 ? 'ok' : '');
    setTimeout(refreshWaiting, 1500);
  }
  // khách đã rời khung chat mà chuỗi tin chưa chốt → kiểm tra nền mỗi ~30 giây
  async function pendSweep() {
    for (const [cid, p] of Object.entries(S.pendingLog || {})) {
      if (!p || p.done || !p.firstShopTs || cid === activeId()) continue;
      if (Date.now() - (p.lastShopTs || p.firstShopTs) < 120000) continue;
      try { finishPend(cid, p, realMsgs(await fetchMessages(p.raw, 30))); }
      catch (e) { if (Date.now() - p.firstShopTs > 15 * 60000) finishPend(cid, p, p.lastMsgs); }
      await sleep(rnd(300, 700));
    }
  }
  setInterval(() => { if (!DEAD_REF.dead) pendSweep().catch(() => { }); }, 30000 + Math.floor(Math.random() * 10000));
  // (1.3.14) TẢI LẠI TRANG KHÔNG MẤT DÒNG "GỬI": cất câu bot đang chờ ghi (chưa ghi xong) khi rời trang, lấy lại khi trang mở (trong 30 phút) → pendSweep / checkActive ghi tiếp
  const PEND_KEY = 'tdg_pend_v1';
  try { window.addEventListener('pagehide', () => { try { const keep = {}; Object.entries(S.pendingLog || {}).forEach(([cid, p]) => { if (p && !p.done && Date.now() - (p.ts || 0) < 30 * 60000) { const { lastMsgs, ...rest } = p; keep[cid] = rest; } }); if (Object.keys(keep).length) localStorage.setItem(PEND_KEY, JSON.stringify({ at: Date.now(), keep })); else localStorage.removeItem(PEND_KEY); } catch (e) { } }); } catch (e) { }
  (function pendRestore() { try { const o = JSON.parse(localStorage.getItem(PEND_KEY) || 'null'); localStorage.removeItem(PEND_KEY); if (!o || !o.keep || Date.now() - (o.at || 0) > 30 * 60000) return; let n = 0; Object.entries(o.keep).forEach(([cid, p]) => { if (!S.pendingLog[cid] && p && Date.now() - (p.ts || 0) < 30 * 60000) { S.pendingLog[cid] = { ...p, restored: true }; n++; } }); if (n) stepLog('ghiGui', 'ok', 'B', { g: 'lấy lại ' + n + ' câu chờ ghi sau khi tải lại trang' }); } catch (e) { } })();

  // ===================== KIỂM TRA HỘI THOẠI ĐANG MỞ =====================
  async function checkActive(justOpened) {
    if (!S.active || !KB.loadedAt) return;
    if (S.busy) return;
    const convId = S.active.conversationId;
    try {
      const raw = await fetchMessages(S.active, 30);
      if (activeId() !== convId) return;
      const msgs = realMsgs(raw).filter((m) => !isOurCardMsg(convId, m)); // thẻ SP bot vừa gửi không tính là nhân viên đã trả lời
      if (!msgs.length) {
        S.waitNote = 'Hội thoại chỉ có tin tự động/hệ thống – chưa có tin khách để trả lời.';
        if (!(S.ctx && S.ctx.conversationId === convId)) { try { S.ctx = applyOverride(await buildContext(S.active, { raw, images: false })); } catch (e) { } }
        render(); return;
      }
      const last = msgs[msgs.length - 1];
      if (last.from === 2) S.repliedAt[convId] = Math.max(S.repliedAt[convId] || 0, last.ts);
      const pend = S.pendingLog[convId];
      // (1.2.9) nhân viên hay chia câu trả lời thành nhiều tin → gom đủ chuỗi tin (tới khi khách nhắn lại hoặc 2 phút không có tin mới) rồi mới ghi
      if (pend && !pend.done && msgs.some((m) => m.from === 2 && m.ts > pend.ts)) {
        if (!pend.firstShopTs) { pend.firstShopTs = Date.now(); pend.raw = { conversationId: convId, shopId: S.active.shopId, platform: S.active.platform, buyerNick: pend.buyerNick, buyerId: S.active.buyerId, shopName: pend.shopName }; }
        pend.lastMsgs = msgs;
        const shopAfter = msgs.filter((m) => m.from === 2 && m.ts > pend.ts); pend.lastShopTs = shopAfter[shopAfter.length - 1].ts;
        if (last.from === 2 && !S.lastSeenShopMsg[last.id]) { S.lastSeenShopMsg[last.id] = true; if (!isLocalShopMsg(convId, last))  { S.otherSeen = S.otherSeen || {}; if (!S.otherSeen[last.id]) { S.otherSeen[last.id] = 1; noteOtherReply(convId, last); } } }
        const custAfter = msgs.some((m) => m.from === 1 && m.ts > shopAfter[0].ts);
        if (custAfter || Date.now() - pend.lastShopTs >= 120000) finishPend(convId, pend, msgs);
      }
      // (1.2.3) Shop chủ động nhắn (không có câu bot soạn, khách không nhắn trong 12 giờ trước) → ghi NHẬT KÝ để tự học
      if (!pend && last.from === 2 && !S.lastSeenShopMsg[last.id] && isLocalShopMsg(convId, last)) {
        S.lastSeenShopMsg[last.id] = true;
        let i = msgs.length - 1; while (i > 0 && msgs[i - 1].from === 2) i--;
        const prevCust = msgs.slice(0, i).filter((m) => m.from === 1).pop();
        if (!prevCust || msgs[i].ts - prevCust.ts > 12 * 3600000) {
          const c = S.ctx && S.ctx.conversationId === convId ? S.ctx : null; const lf = c ? ctxLogFields(c) : {};
          addLog({ ...lf, loai: 'GỬI', cachGui: 'Shop chủ động', conv: convId, platform: S.active.platform, shop: (c && c.shopName) || S.active.shopName || '', buyer: (c && c.buyerNick) || S.active.buyerNick || S.activeNick || '', group: c && c.group, state: c && c.state, khachHoi: prevCust ? '(tin khách cũ) ' + String(prevCust.text).slice(0, 200) : '(Shop nhắn trước)', botSoan: '', nhanVienGui: last.text, phuongAn: 'tự gõ', ghiChu: 'Shop chủ động nhắn khách' });
          logLine('Ghi nhật ký: Shop chủ động nhắn ' + (S.activeNick || ''), 'ok');
        }
      }
      const wi = waitInfo(msgs);
      noteActiveWait(convId, wi); // (2.6) khách đang mở chưa được trả lời → ô chat nháy khi đứng yên
      if (wi) {
        const dr = S.drafts[convId];
        if (dr && dr.forMsgId === wi.lastId) { // đã có câu soạn sẵn (soạn nền hoặc soạn trước đó) cho đúng tin này
          if (S.suggestion !== dr) { S.suggestion = dr; S.ctx = dr.ctx; }
          if (!dr.shown) showDraft(dr);
          S.waitNote = ''; render(); return;
        }
        if (S.lastSuggestedMsgId[convId] !== wi.lastId && (cfg.autoSuggest || justOpened)) { S.waitNote = ''; await suggest(false); return; }
        if (S.lastSuggestedMsgId[convId] === wi.lastId) S.waitNote = 'Đã soạn cho tin này rồi. Khách nhắn tiếp thì bot soạn tiếp.';
        render();
      } else {
        // nhân viên đã trả lời (kể cả tự gõ, không dùng câu bot) → đánh dấu, gỡ câu cũ khỏi ô chat (Duoke hay tự khôi phục bản nháp)
        const sgo = S.drafts[convId];
        if (sgo && !sgo.sent && last.from === 2 && last.ts > sgo.at) { sgo.staffReplied = true; sgo.cur = -1; S.otherSeen = S.otherSeen || {}; if (!S.otherSeen[last.id]) { S.otherSeen[last.id] = 1; noteOtherReply(convId, last); } }
        if (sgo && (sgo.sent || sgo.staffReplied)) clearOurFill(convId);
        S.waitNote = 'Tin cuối là của Shop → đang chờ khách nhắn. Muốn soạn ngay thì bấm "Soạn lại".';
        if (!(S.ctx && S.ctx.conversationId === convId)) { try { S.ctx = applyOverride(await buildContext(S.active, { raw, images: false })); } catch (e) { } }
        render();
      }
    } catch (e) { S.err = e.message; render(); }
  }

  // ===================== DANH SÁCH KHÁCH CHỜ =====================
  // Khách chờ = (1) hội thoại CHƯA ĐỌC, hoặc (2) đã đọc nhưng tin thật cuối cùng vẫn là của khách
  // (tin "Trả lời tự động" của Duoke, tin tự động theo đơn, thẻ sàn KHÔNG tính là đã trả lời). Chỉ xét 12 giờ gần đây.
  // Đọc tin nền KHÔNG làm thay đổi trạng thái chưa đọc (đã thử).
  let firstWaitRound = true;
  async function refreshWaiting() {
    if (S.refreshing) return; S.refreshing = true;
    try {
      const q = (filterGroups, size) => dk('im/conversation/queryConversationList', { method: 'POST', json: { shopIdList: [], filterGroups, size, offset: 0, sortModel: '' } }).then((r) => (r && (r.list || (r.data && r.data.list))) || []);
      const [unreadList, recent] = await Promise.all([q([{ filters: [{ filterType: 'UNREAD', value: [] }] }], 100), q([], 100)]);
      const now = Date.now(), old = now - cfg.waitMaxHours * 3600000;
      const map = new Map();
      unreadList.forEach((c) => map.set(c.conversationId, { c, unread: true }));
      recent.forEach((c) => { if (!map.has(c.conversationId)) map.set(c.conversationId, { c, unread: Number(c.unReadCount) > 0 }); });
      shopsNote(recent); shopsNote(unreadList); // (1.3.15) nhớ các shop để tra khách mua ở shop còn lại
      const items = [...map.values()].filter((x) => Number(x.c.lastMessageTimestamp) > old);
      // hội thoại cần đọc tin: chưa đọc trước, rồi tới hội thoại có tin mới nhất
      items.sort((a, b) => (b.unread - a.unread) || (Number(b.c.lastMessageTimestamp) - Number(a.c.lastMessageTimestamp)));
      let budget = firstWaitRound ? 40 : 15; firstWaitRound = false;
      const out = [];
      for (const x of items) {
        const c = x.c, lmt = Number(c.lastMessageTimestamp), id = c.conversationId;
        let ent = S.wcache.get(id);
        if (!ent || ent.lmt !== lmt) {
          if (!x.unread && c.sellerReplyMessageTime && Number(c.sellerReplyMessageTime) >= lmt - 2000) ent = { lmt, info: null };
          else if (budget > 0) {
            budget--;
            try { const msgs = realMsgs(await fetchMessages(c, 20)); ent = { lmt, info: waitInfo(msgs) }; } catch (e) { ent = null; }
            await sleep(rnd(200, 450));
          } else ent = x.unread ? { lmt, info: { since: lmt, lastId: '', social: false, guess: true }, temp: true } : null;
          if (ent && !ent.temp) S.wcache.set(id, ent);
        }
        if (!ent || !ent.info) continue;
        if (S.repliedAt[id] && S.repliedAt[id] >= ent.info.lastTs) continue;
        out.push(waitEntry(c, x.unread, ent.info, now));
      }
      if (S.wcache.size > 600) { const ks = [...S.wcache.keys()]; ks.slice(0, ks.length - 600).forEach((k) => S.wcache.delete(k)); }
      S.waiting = sortWaiting(out); S.waitingAt = Date.now();
    } catch (e) { if (/Hết phiên/.test(e.message)) S.err = e.message; }
    finally { S.refreshing = false; }
    render();
    setTimeout(bgTick, rnd(1500, 4000));
  }
  function waitEntry(c, unread, info, now) { return { convId: c.conversationId, shopId: String(c.shopId), platform: c.platform || '', nick: c.buyerNick || '', shop: c.shopName || '', unread, since: info.since, lastId: info.lastId, social: info.social, promo: !!info.promo, raw: c, min: Math.max(0, Math.round(((now || Date.now()) - info.since) / 60000)) }; }
  const sortWaiting = (arr) => arr.sort((a, b) => (b.unread - a.unread) || ((S.skipped[a.convId] || 0) - (S.skipped[b.convId] || 0)) || (a.since - b.since));

  // ===================== NGHE TIN MỚI NGAY LẬP TỨC =====================
  // Không đợi vòng kiểm tra 45–75 giây: theo dõi chính danh sách hội thoại Duoke đang giữ (Duoke tự nhận tin mới),
  // hội thoại nào vừa có tin mới → đọc tin của riêng hội thoại đó (1 lần gọi) → nháy panel + soạn nền ngay.
  const hotQ = new Map(); let hotT = null; const lmtSeen = new Map(); let lmtReady = false;
  function scanSessions() {
    const st = vuexStore(); const list = (st && st.state.Chat && st.state.Chat.sessions) || [];
    if (!lmtReady) { list.forEach((c) => lmtSeen.set(c.conversationId, Number(c.lastMessageTimestamp) || 0)); lmtReady = true; return; }
    list.forEach((c) => {
      const lmt = Number(c.lastMessageTimestamp) || 0, prev = lmtSeen.get(c.conversationId);
      if (prev === undefined || lmt > prev) { lmtSeen.set(c.conversationId, lmt); if (Date.now() - lmt < cfg.waitMaxHours * 3600000) hotQ.set(c.conversationId, { ...c }); }
    });
    if (hotQ.size && !hotT) hotT = setTimeout(processHot, 250);
  }
  let hotRun = false; // (1.3.9) chặn 2 processHot chạy song song (trùng mục S.waiting)
  async function processHot() {
    hotT = null; if (hotRun) { hotT = setTimeout(processHot, 400); return; }
    hotRun = true; try {
    const items = [...hotQ.values()].slice(0, 6); items.forEach((c) => hotQ.delete(c.conversationId));
    let changed = false;
    for (const c of items) {
      const id = c.conversationId;
      if (String(id) === activeId()) { setTimeout(() => checkActive(false), 50); }
      try {
        const msgs = realMsgs(await fetchMessages(c, 20));
        const info = waitInfo(msgs); const lmt = Number(c.lastMessageTimestamp) || 0;
        S.wcache.set(id, { lmt, info });
        const idx = S.waiting.findIndex((w) => String(w.convId) === String(id));
        if (idx >= 0) S.waiting.splice(idx, 1);
        if (info && !(S.repliedAt[id] && S.repliedAt[id] >= info.lastTs)) { S.waiting.push(waitEntry(c, Number(c.unReadCount) > 0, info)); if (String(id) !== activeId()) logLine('⏳ Khách vừa nhắn: ' + (c.buyerNick || ''), 'warn'); }
        changed = true;
      } catch (e) { }
    }
    if (changed) { sortWaiting(S.waiting); render(); setTimeout(bgTick, 100); }
    } finally { hotRun = false; }
    if (hotQ.size && !hotT) hotT = setTimeout(processHot, 400);
  }
  // (1.3.9) dọn các bảng nhớ chỉ thêm không bớt – mỗi giờ, mỗi bảng giữ khoảng 500 khoá mới nhất
  function pruneTables() {
    const K = 500;
    const trimObj = (o, byVal) => { if (!o) return; const ks = Object.keys(o); if (ks.length <= K) return; if (byVal) ks.sort((a, b) => (Number(o[a]) || 0) - (Number(o[b]) || 0)); ks.slice(0, ks.length - K).forEach((k) => { delete o[k]; }); };
    ['lastSeenShopMsg', 'otherSeen', 'bgTried', 'nickOf', 'lastSuggestedMsgId'].forEach((k) => trimObj(S[k]));
    trimObj(S.repliedAt, true); // giá trị là thời điểm trả lời → giữ 500 mốc mới nhất
    if (lmtSeen.size > K) [...lmtSeen.entries()].sort((a, b) => a[1] - b[1]).slice(0, lmtSeen.size - K).forEach(([k]) => lmtSeen.delete(k));
  }
  setInterval(() => { if (!DEAD_REF.dead) { try { pruneTables(); } catch (e) { } } }, 3600000);
  (function hookStore() {
    const st = vuexStore(); if (!st || !st.subscribe) return setTimeout(hookStore, 1500);
    st.subscribe((m) => {
      if (DEAD_REF.dead) return;
      const t = m.type || '';
      if (/^Chat\/(UPDATE_SESSIONS|UPDATE_ONE_SESSION|UPDATE_UNREAD_COUNT_MAP)$/.test(t)) { try { scanSessions(); } catch (e) { } }
      else if (t === 'Chat/ADD_ONE_MESSAGE') { const msg = m.payload && m.payload.message; if (msg && String(msg.conversationId) === activeId()) setTimeout(() => checkActive(false), msg.fromAccountType === 1 ? 300 : 1500); setTimeout(() => { try { scanSessions(); } catch (e) { } }, 200); }
    });
    scanSessions();
  })();
  const waitOthers = () => S.waiting.filter((w) => String(w.convId) !== activeId() && !w.promo && !(S.repliedAt[w.convId] && S.repliedAt[w.convId] >= w.since));

  // ===================== CHUYỂN KHÁCH: Alt+W tiếp theo / Alt+Q quay lại =====================
  async function openConv(raw, nick) {
    if (!raw) return false;
    S.navBusy = true; S.err = ''; render();
    try {
      const store = vuexStore();
      if (store && raw.conversationId) {
        try { await store.dispatch('Chat/select-session', { shopId: raw.shopId, conversation: raw }); } catch (e) { }
        for (let i = 0; i < 14; i++) { await sleep(200); const sc = storeChat(); if (sc && sc.conversationId === String(raw.conversationId)) { watchActive(); return true; } }
      }
      await openByScroll(nick || raw.buyerNick); // dự phòng: tìm trong danh sách bên trái
      return true;
    } finally { S.navBusy = false; render(); setTimeout(refreshWaiting, 3000); }
  }
  async function nextWaiting() {
    if (S.navBusy) return;
    if (S.fwd && String(S.fwd.conversationId) !== activeId()) { const raw = S.fwd; S.fwd = null; S.navFwd = true; logLine('→ Quay lại khách ' + (raw.buyerNick || '') + ' (vừa rời bằng Alt+Q)', ''); await openConv(raw, raw.buyerNick); return; } // (1.0) 1 bước tiến sau Alt+Q
    S.fwd = null;
    const list = waitOthers();
    if (!list.length && S.activeWait && S.activeWait.convId === activeId()) { const ta = chatBox(); if (ta) { ta.focus(); flashChatBox(ta); } return; } // khách đang mở đang chờ → đưa con trỏ vào ô chat
    if (!list.length) { S.waitNote = '✓ Hết khách chờ. Bot vẫn đang theo dõi, có khách mới sẽ nháy panel.'; logLine('Hết khách chờ', 'ok'); render(); if (Date.now() - S.waitingAt > 15000) refreshWaiting(); return; }
    const w = list[0]; logLine('→ Khách chờ tiếp theo: ' + w.nick + ' (' + (w.unread ? 'chưa đọc' : 'chưa trả lời') + ', ' + w.min + ' phút)', '');
    await openConv(w.raw, w.nick);
  }
  async function prevConv() {
    if (S.navBusy) return;
    while (S.hist.length && String(S.hist[S.hist.length - 1].conversationId) === activeId()) S.hist.pop();
    const raw = S.hist.pop();
    if (!raw) { S.waitNote = 'Chưa có khách trước để quay lại.'; render(); return; }
    S.fwd = S.activeRaw || null; // (1.0) nhớ khách đang rời để Alt+W quay lại
    S.navBack = true; logLine('← Quay lại khách ' + (raw.buyerNick || ''), '');
    await openConv(raw, raw.buyerNick);
  }
  function findNickEl(box, nick) { return [...box.querySelectorAll('*')].find((el) => el.children.length === 0 && norm(el.textContent) === norm(nick)); }
  function convListBox() {
    const vl = document.querySelector('.virtual_list'); if (vl) return vl;
    return [...document.querySelectorAll('div')].find((d) => d.scrollHeight > d.clientHeight + 50 && d.getBoundingClientRect().left < 400 && /auto|scroll/.test(getComputedStyle(d).overflowY));
  }
  async function openByScroll(nick) {
    const box = convListBox();
    if (!box) { S.err = 'Không thấy danh sách hội thoại bên trái của Duoke'; render(); return; }
    S.waitNote = 'Đang tìm ' + nick + ' trong danh sách…'; render();
    const startTop = box.scrollTop; let el = findNickEl(box, nick);
    if (!el) { box.scrollTop = 0; await sleep(350); el = findNickEl(box, nick); }
    for (let i = 0; !el && i < 40; i++) {
      const before = box.scrollTop; box.scrollTop = before + Math.max(200, box.clientHeight * 0.7); await sleep(400);
      el = findNickEl(box, nick);
      if (!el && box.scrollTop === before) { await sleep(1200); el = findNickEl(box, nick); if (!el && box.scrollTop === before) break; }
    }
    if (!el) {
      box.scrollTop = startTop;
      try { await navigator.clipboard.writeText(nick); } catch (e) { }
      S.waitNote = ''; S.err = 'Không mở được "' + nick + '". Tên đã được chép sẵn – dán vào ô tìm kiếm của Duoke.'; render(); return;
    }
    el.scrollIntoView({ block: 'center' }); await sleep(250);
    let row = el; for (let k = 0; k < 8 && row.parentElement && row.parentElement !== box && !/item|conversation|list_item|session/i.test(String(row.className)); k++) row = row.parentElement;
    row.click(); S.waitNote = ''; render();
  }

  // ===================== CHỈNH TAY / PHẢN HỒI ÁP LÊN NGỮ CẢNH =====================
  function applyOverride(ctx) {
    const ov = S.ov[ctx.conversationId] || {};
    ctx.stateAuto = ctx.state;
    if (ov.productId) {
      const p = KB.products.find((x) => String(x.id) === String(ov.productId));
      if (p) { ctx.products = [p]; if (!ov.group) ctx.group = p.nhom; }
    }
    if (ov.group && norm(ov.group) !== norm(ctx.group)) {
      ctx.group = ov.group;
      if (!ov.productId) {
        ctx.products = matchProducts(ctx.brand, ctx.lastCustomerText || '', 3, ov.group);
        if (!ctx.products.length) ctx.products = KB.products.filter((p) => p.th === ctx.brand && norm(p.nhom) === norm(ov.group)).slice(0, 3);
      }
    }
    // chỉnh tay tình huống đơn chỉ có hiệu lực khi trạng thái THẬT của đơn chưa đổi (vd đang giao → đã giao thì bỏ chỉnh tay)
    if (ov.state && (ov.stateBase === undefined || ov.stateBase !== ctx.state)) { delete ov.state; delete ov.stateBase; saveOv(); }
    if (ov.state) ctx.state = ov.state;
    if (ov.pronoun) ctx.customerPronoun = ov.pronoun;
    return ctx;
  }

  // Sửa đã gửi lên Sheet nhưng Sheet xuất bản cần vài phút mới cập nhật → giữ bản sửa trong máy và áp ngay
  const FIX_KEY = 'tdg_fix_v1';
  const loadFix = () => { try { return JSON.parse(localStorage.getItem(FIX_KEY) || '{"groups":{},"qa":[]}'); } catch (e) { return { groups: {}, qa: [] }; } };
  const saveFix = (f) => { try { localStorage.setItem(FIX_KEY, JSON.stringify(f)); } catch (e) { } };
  function applyLocalFixes() {
    const f = loadFix();
    KB.products.forEach((p) => { if (f.groups[p.id]) p.nhom = mapGroup(f.groups[p.id]); });
    f.qa.forEach((q) => { q.nhom = mapGroup(q.nhom); if (!KB.faq.some((x) => norm(x.hoi) === norm(q.hoi) && norm(x.dap) === norm(q.dap))) KB.faq.unshift(q); });
    IDF = null;
  }

  function splitLines(reply, max) {
    max = max || 2;
    let parts = String(reply || '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (parts.length === 1 && parts[0].length > 110) {
      const sents = parts[0].match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || [parts[0]];
      if (sents.length > 1) { const half = Math.ceil(sents.length / 2); parts = [sents.slice(0, half).join(' ').trim(), sents.slice(half).join(' ').trim()].filter(Boolean); }
    }
    while (parts.length > max) { const l = parts.pop(); parts[parts.length - 1] += ' ' + l; }
    return parts;
  }

  // ===================== SOẠN 2 PHƯƠNG ÁN =====================
  // chạy AI + kiểm tra quy định sàn cho CẢ 2 phương án; trả về đối tượng "câu gợi ý"
  // (1.1) ngữ cảnh ghi kèm nhật ký để trợ lý tự cải tiến (loại vòng, sản phẩm, đơn, khách gửi gì, đánh giá, xưng hô, câu duyệt bot xem, 10 tin gần nhất)
  function ctxLogFields(c) {
    if (!c) return {};
    const p0 = c.products && c.products[0];
    const ords = (c.orders || []).slice(0, 3).map((o) => (o.orderNumber || '') + (o.platformCreateTime ? ' (' + fmtTime(o.platformCreateTime).slice(0, 10) + ', ' + (o.platformOrderStatus || o.dkOrderStatus || '') + ')' : '')).filter(Boolean).join(' | ');
    const who = (m) => m.from === 1 ? 'K' : (m.auto ? 'Sàn' : 'S');
    const tin10 = (c.msgs || []).slice(-10).map((m) => who(m) + ': ' + String(m.img ? '[ảnh]' : m.text || '').replace(/\s+/g, ' ').slice(0, 90)).join('\n');
    return {
      loaiVong: (c.loai || []).join(', '),
      sanPham: p0 ? (p0.tenngan || p0.ten || '') + (p0._variant ? ' · đã mua: ' + p0._variant : '') : '',
      maDon: ords, donDong: c.modifyCancel ? 'có' : '',
      khachGui: c.att ? Object.entries(c.att).map(([k, n]) => n + ' ' + k).join(' · ') : '',
      danhGiaSao: c.rating && c.rating.rated ? c.rating.label : '',
      xungHo: c.customerPronoun || '',
      duyetXem: (c._approved || []).join(', '),
      tin10,
      boiCanh: boiCanhText(boiCanhOf(c)),
    };
  }
  async function draftFor(ctx, convId, opt) {
    const ov = ovOf(convId);
    if (!isPromo(ctx.lastCustomerText)) await enrichTracking(ctx); // (1.2.1)
    try { ctx.liveSize = await liveSizeBlock(ctx); } catch (e) { ctx.liveSize = ''; } // (1.2.9)
    const { sys, user: user0 } = buildPrompt(ctx);
    const engQ = /^[\x20-\x7E]+$/.test(String(ctx.lastCustomerText || '').trim()) && /\b(the|you|do|does|can|is|are|how|what|ship|price|have|want|please|hello|hi)\b/i.test(ctx.lastCustomerText || ''); // (1.3.5) khách nhắn tiếng Anh
    const user = user0 + (ov.note ? `\n\nGÓP Ý CỦA NHÂN VIÊN CHO LẦN SOẠN NÀY (bắt buộc làm theo): ${ov.note}` : '') + danBlock(ctx) + (engQ ? '\n\nKHÁCH NHẮN TIẾNG ANH: viết MỌI phương án bằng tiếng Anh (lịch sự, ngắn gọn), không dùng tiếng Việt.' : '');
    if (!opt.bg) S.lastPrompt = { sys, user };
    const t0 = Date.now();
    const gopt = { images: ctx.images, onModel: opt.bg ? null : (m) => { S.aiModel = m; render(); } };
    const promo = isPromo(ctx.lastCustomerText), ws0 = !promo && isWholesale(ctx.lastCustomerText);
    let out;
    if (promo) out = { reply_1: PROMO_REPLY, kieu_1: 'từ chối chào mời dịch vụ', tu_suy_1: false, gui_the_sp: false, chuyen_nguoi: false, tu_dong_duoc: false, nhom_san_pham: '', _model: 'câu sẵn (tin chào mời)' };
    else { try { out = await callAI(sys, user, gopt); } catch (e) { out = kbOnlyOut(ctx, e); stepLog('ai', 'ok', 'C', { loi: e, g: 'câu trong kho, không tự gửi' }); } } // (1.3.12) Gemini + Claude cùng lỗi → câu trong kho
    // (2.6) tự đổi "mình" (gọi khách) → "bạn"/"anh"/"chị" trước khi kiểm tra
    const R = (o, k) => finishText(fixNightShip(noWristForIncense(fixReview(fixNatural(fixWords(fixMinh(String(o['reply_' + k] || '').replace(/\s*\n+\s*/g, ' ').trim(), ctx.customerPronoun)), ctx), ctx), ctx), ctx));
    // (2.7.1) lỗi nhỏ (mình, dấu cuối, bach xanh, thẻ bảo hành) đã tự sửa ở R(); phương án vi phạm quy định sàn / để mộc cho bach xanh / "tự nhiên" cho trầm chuẩn thì BỎ phương án đó;
    // chỉ gọi AI soạn lại khi còn dưới 2 phương án sạch (trước: lỗi nào cũng soạn lại → tốn gấp đôi)
    const bad = (o, k) => { const t = R(o, k); if (!t) return []; return checkSafety(t, ctx.lastCustomerText).concat(styleIssues(t, ctx).filter((x) => !/quá dài|dấu chấm/.test(x))); };
    const chk = (o) => [...new Set([1, 2, 3].flatMap((k) => bad(o, k)))];
    const dropBad = (o) => [1, 2, 3].forEach((k) => { if (bad(o, k).length) o['reply_' + k] = ''; });
    const cleanN = (o) => [1, 2, 3].filter((k) => R(o, k) && !bad(o, k).length).length;
    let issues = chk(out);
    if (out._noAI) issues = []; // (1.3.12) câu trong kho: không gọi AI soạn lại
    if (issues.length && cleanN(out) >= 2) { addLog({ loai: 'LỖI', platform: ctx.platform, shop: ctx.shopName, buyer: ctx.buyerNick, botSoan: [1, 2, 3].map((k) => k + ': ' + R(out, k)).join('\n'), ghiChu: 'Bỏ phương án chưa đạt (không soạn lại): ' + issues.join(', ') }); dropBad(out); issues = []; }
    if (issues.length) {
      logLine('Câu soạn chưa đạt (' + issues.join(', ') + ') → soạn lại', issues.some((x) => !/mình|tự nhiên|để mộc|quá dài|dấu chấm/.test(x)) ? 'err' : 'warn');
      addLog({ loai: 'LỖI', platform: ctx.platform, shop: ctx.shopName, buyer: ctx.buyerNick, botSoan: [1, 2, 3].map((k) => k + ': ' + R(out, k)).join('\n'), ghiChu: 'Bot soạn chưa đạt (quy định sàn / giọng điệu): ' + issues.join(', ') });
      try { out = await callAI(sys, user + `\n\nLẦN TRƯỚC BỊ TỪ CHỐI vì: ${issues.join(', ')}. Soạn lại cả 3 phương án, tuyệt đối không mắc lỗi đó.`, gopt); }
      catch (e) { logLine('Soạn lại lỗi (' + String(e.message || e).slice(0, 80) + ') → giữ phương án lần 1', 'warn'); } // (1.3.9) lỗi soạn lại không làm mất lần 1, bên dưới vẫn bỏ câu lỗi / về câu dự phòng
      if (ctx.modifyCancel) out.gui_the_sp = true;
      dropBad(out);
      if (!R(out, 1) && !R(out, 2) && !R(out, 3)) { out.reply_1 = SAFE_FALLBACK; out.chuyen_nguoi = true; out.ly_do = 'Bot soạn vi phạm quy định sàn 2 lần'; }
    }
    // Tối đa 1 phương án là câu "ghi nhận / chuyển bộ phận": nếu ít hơn 2 phương án cụ thể thì xin AI soạn thêm câu cụ thể bot tự nghĩ
    const r1AI = R(out, 1); // (1.3.9) câu reply_1 mà cờ chac_chan của AI nói tới
    const concrete = () => [1, 2, 3].filter((k) => R(out, k) && !isFallbackText(R(out, k)));
    if (concrete().length < 2 && !ctx.social && !promo && !ws0 && !out._noAI) {
      try {
        const o2 = await callAI(sys, user + `\n\nCác phương án đang là câu ghi nhận/chuyển bộ phận. Hãy soạn reply_1, reply_2, reply_3 đều là CÂU TRẢ LỜI CỤ THỂ do bạn tự suy nghĩ (đúng quy tắc, không bịa giá/tồn kho/chính sách), mỗi câu 1 tin, để nhân viên tham khảo nhắn khách. Đánh dấu tu_suy.`, gopt);
        const extra = [1, 2, 3].map((k) => ({ t: R(o2, k), ts: o2['tu_suy_' + k] !== false })).filter((x) => x.t && !isFallbackText(x.t) && !checkSafety(x.t, ctx.lastCustomerText).length);
        // giữ 1 câu ghi nhận (nếu có) ở cuối, các ô còn lại thay bằng câu cụ thể
        const fb = [1, 2, 3].map((k) => R(out, k)).find((t) => t && isFallbackText(t));
        const keep = [1, 2, 3].map((k) => ({ t: R(out, k), ts: !!out['tu_suy_' + k], kieu: out['kieu_' + k] })).filter((x) => x.t && !isFallbackText(x.t));
        const merged = [...keep, ...extra.map((x) => ({ ...x, kieu: 'bot tự nghĩ' }))].slice(0, fb ? 2 : 3);
        if (fb) merged.push({ t: fb, ts: false, kieu: 'ghi nhận' });
        if (merged.length) [1, 2, 3].forEach((k) => { out['reply_' + k] = ''; });
        merged.forEach((x, n) => { out['reply_' + (n + 1)] = x.t; out['tu_suy_' + (n + 1)] = x.ts; out['kieu_' + (n + 1)] = x.kieu; });
        ['km_cau_hoi', 'km_tra_loi', 'km_mo_ta'].forEach((k) => { if (!String(out[k] || '').trim() && o2[k]) out[k] = o2[k]; });
      } catch (e) { }
    }
    const secs = Math.round((Date.now() - t0) / 1000);
    let opts = [1, 2, 3].map((k) => ({ kieu: String(out['kieu_' + k] || ('phương án ' + k)).trim(), tuSuy: !!out['tu_suy_' + k], text: R(out, k), sent: false })).filter((o) => o.text);
    // (2.7) PHƯƠNG ÁN 1 = NGUYÊN VĂN câu đã duyệt khi AI xác nhận khớp ý + thương hiệu + dòng + loại vòng + giai đoạn (mã phải nằm trong danh sách đã đưa cho AI)
    const did = String(out.duyet_id || '').replace(/[\[\]\s]/g, '');
    const ap = did && (ctx._approved || []).includes(did) ? (KB.approved || []).find((a) => a.id === did) : null;
    const apText = ap ? finishText(pron(fixReview(approvedText(ap, ctx.platform), ctx), ctx)) : ''; // (1.2.3) đổi xưng hô theo khách
    if (apText) opts = [{ kieu: 'đã duyệt', duyet: ap.id, tuSuy: false, fixed: true, text: apText, sent: false }, ...opts.filter((o) => similarity(o.text, apText) < 0.85)].slice(0, 3);
    if (ws0) { const ws = pron(WHOLESALE_REPLY, ctx); opts = [{ kieu: 'giá sỉ', tuSuy: false, fixed: true, text: ws, sent: false }, ...opts.filter((o) => !WS_BAD.test(o.text) && !isFallbackText(o.text) && similarity(o.text, ws) < 0.85)].slice(0, 3); } // (1.2)
    const ra = !promo && !ws0 ? returnAnswer(ctx) : null; // (1.2.6) khách đã bấm trả hàng/hoàn tiền
    const BAD_RV = /đã giao thành công|giao hàng thành công|giao thành công rồi|đã nhận (được )?hàng|đánh giá/i;
    if (ra) { opts = opts.filter((o) => !BAD_RV.test(o.text)); if (ra.text) { const t = /^(anh|chị)$/.test(ctx.customerPronoun || '') ? pron(ra.text, ctx) : ra.text; opts = [{ kieu: 'trả hàng/hoàn tiền', tuSuy: false, fixed: true, text: t, sent: false }, ...opts.filter((o) => similarity(o.text, t) < 0.85)].slice(0, 3); } }
    const sa = !promo && !ws0 && !ra ? shipAnswer(ctx) : null;
    if (/chưa giao/.test(ctx.state || '')) { const DONE_PACK = /(đóng gói|chuẩn bị|soạn)( hàng| đơn)? (xong|sẵn sàng|hoàn tất)|đã (đóng gói|đóng đơn|chuẩn bị (xong|hàng))/i; const k = opts.filter((o) => o.fixed || !DONE_PACK.test(o.text)); if (k.length < opts.length) { logLine('Bỏ phương án nói đã đóng gói/chuẩn bị xong (đơn chờ lấy hàng)', 'warn'); opts = k; } } // (1.2.8) // (1.2.1) khách hỏi đơn ở đâu → phương án 1 = câu Cao chốt
    const f5 = !promo && !ws0 && !ra && !sa ? fixed135(ctx) : null; // (1.3.5)
    if (f5) { const t = /^(anh|chị)$/.test(ctx.customerPronoun || '') ? pron(f5.text, ctx) : f5.text; opts = [{ kieu: f5.kieu, tuSuy: false, fixed: true, text: t, sent: false }, ...opts.filter((o) => similarity(o.text, t) < 0.85)].slice(0, 3); }
    const fa = !promo && !ws0 && !ra && !sa && !f5 ? fitAnswer(ctx) : null; // (1.3)
    if (fa) { const t = /^(anh|chị)$/.test(ctx.customerPronoun || '') ? pron(fa.text, ctx) : fa.text; opts = [{ kieu: 'đã nhận – rộng/chật', tuSuy: false, fixed: true, text: t, sent: false }, ...opts.filter((o) => similarity(o.text, t) < 0.85 && !/\d\s*(li|ly)\b|dự phòng|tháo|size/i.test(o.text))].slice(0, 3); }
    if (sa) opts = [{ kieu: 'hành trình đơn', tuSuy: false, fixed: true, text: pron(sa.text, ctx), sent: false }, ...opts.filter((o) => similarity(o.text, sa.text) < 0.85 && !(ctx.ship.st === 'cho' && /đóng gói xong|đã đóng gói|đóng đơn rồi|đã đóng đơn/i.test(o.text)))].slice(0, 3);
    // (1.2.3) khách chỉ dạ/ok/cảm ơn SAU khi đặt → câu ngắn như nhân viên
    const socialAfter = !promo && !ws0 && !sa && !ctx.followUp && !ctx.shopInit && ctx.state && !/chưa đặt/.test(ctx.state) && (ctx.wait ? ctx.wait.social : isSocial(ctx.lastCustomerText));
    if (socialAfter) { const ty = /cảm ơn|cám ơn|camon|thank|tks/i.test(norm(ctx.lastCustomerText)) ? 'Dạ vâng, Shop cảm ơn nhiều ạ' : 'Dạ vâng, Shop cảm ơn ạ'; /* (1.3.5) khách chỉ dạ/ok/sticker */ opts = [{ kieu: 'xã giao ngắn', tuSuy: false, fixed: true, text: ty, sent: false }, ...opts.filter((o) => similarity(o.text, ty) < 0.85 && !/đánh giá/i.test(o.text))].slice(0, 3); }
    // (1.2.3) bỏ phương án AI có con số không có trong dữ liệu đưa cho AI (bot hay tự đoán gram, số viên, size, năm…)
    { const srcNums = new Set(((sys || '') + ' ' + (user || '')).match(/\d+(?:[.,]\d+)?/g) || []);
      const badNum = (t) => (String(t).match(/\d+(?:[.,]\d+)?/g) || []).some((x) => !srcNums.has(x) && !srcNums.has(x.replace(',', '.')) && !srcNums.has(x.replace('.', ',')));
      const drop = opts.filter((o) => (!o.fixed && !o.duyet && (badNum(o.text) || spareIssue(o.text, ctx))) || sensHits(o.text).length); // (1.2.9) + bỏ phương án có từ nhạy cảm · (1.3.1) + câu dây/hạt dự phòng sai
      // (1.3.1) khách hỏi dây/hạt dự phòng của vòng bách xanh → phương án 1 = câu Cao chốt
      if (/b[aá]ch xanh/.test(loaiText(ctx)) && /dây|dự phòng/.test(norm(ctx.lastCustomerText || '')) && !/mua dây|bán dây|dây (dù|chun) (bao|giá|bán)/.test(norm(ctx.lastCustomerText || ''))) { const bx = 'Dạ vòng bach xanh sẽ không kèm dây dự phòng ạ'; opts = [{ kieu: 'dây dự phòng', tuSuy: false, fixed: true, text: bx, sent: false }, ...opts.filter((o) => !drop.includes(o) && similarity(o.text, bx) < 0.85 && !/dự phòng/i.test(o.text))].slice(0, 3); }
      if (drop.length) { opts = opts.filter((o) => !drop.includes(o)); logLine('Bỏ ' + drop.length + ' phương án có con số không có trong dữ liệu', 'warn'); }
      if (!opts.length) opts = [{ kieu: 'kiểm tra', tuSuy: false, fixed: true, text: pron('Dạ để Shop kiểm tra rồi báo mình ngay nha', ctx), sent: false }]; }
    const kmQ = String(out.km_cau_hoi || '').trim(), kmA = finishText(fixWords(out.km_tra_loi)), kmM = String(out.km_mo_ta || '').replace(/nguyên mộc/gi, 'để mộc').trim();
    const km = (kmQ && kmA && !ctx.social && opts.some((o) => o.tuSuy) && !checkSafety(kmA, '').length) ? { q: kmQ, a: kmA, mota: checkSafety(kmM, '').length ? '' : kmM, saved: false, skipped: false, logged: false } : null;
    const nhomAI = mapGroup(out.nhom_san_pham || '');
    const nhom = ov.group || ctx.group || (NEW_GROUPS.includes(nhomAI) ? nhomAI : '') || '';
    if (ctx.modifyCancel) out.gui_the_sp = true; // khách muốn sửa đơn → gửi thẻ đúng SP để đặt lại
    const card = makeCard(ctx, out); // 2.5: chuẩn bị thẻ sản phẩm (chưa gọi mạng – chỉ gọi khi khung thẻ hiện ra)
    const { images, msgs, orders, ...ctxLite } = ctx; // không giữ ảnh/tin trong bộ nhớ nháp
    ctxLite._log = ctxLogFields(ctx); // (1.1) nhưng giữ bản rút gọn để ghi nhật ký
    return {
      opts, cur: -1, chosen: null, sent: false, chuyenNguoi: !!out.chuyen_nguoi, lyDo: out.ly_do || '', moTaAnh: String(out.mo_ta_anh || '').trim(),
      nhom, tinhHuong: ov.state || ctx.state || out.tinh_huong_don, at: Date.now(), convId, nick: ctx.buyerNick, model: out._model || '', secs,
      forMsgId: ctx.wait ? ctx.wait.lastId : (ctx.lastCustomer ? ctx.lastCustomer.id : 'manual'), social: ctx.social, bg: !!opt.bg, shown: false, flash: true,
      ctx: { ...ctxLite, orders: orders.slice(0, 4), images: [] }, note: ov.note || '', km, card, followUp: ctx.followUp || null, shipFlag: (ra && ra.flag) || (sa && sa.flag) || (ctx.ship && ctx.ship.hoan ? 'Hành trình báo đơn đang hoàn – kiểm tra đơn' : ''),
      noAI: !!out._noAI, duyetId: apText ? ap.id : '', chacChan: !!apText || (out.chac_chan === true && opts[0] && !opts[0].tuSuy && (opts[0].fixed || opts[0].text === r1AI)), tuDongDuoc: out.tu_dong_duoc !== false, // (1.3.9) cờ chỉ áp khi phương án 1 đúng là reply_1 (hoặc câu cố định) · (1.3.14) trước đây dòng này nằm trong chú thích nên AI báo không tự gửi cũng không chặn
    };
  }
  // hoàn thiện câu: "nguyên mộc" → "để mộc"; bỏ dấu . ? ! ở cuối câu (Cao 13/10)
  // (1.1.6) khách đang hỏi nhang/nụ/trầm xông → bỏ vế hỏi cổ tay, size li, số hạt (chỉ dành cho vòng tay)
  function noWristForIncense(t, ctx) {
    const s0 = String(t || ''); const g = norm((ctx && ctx.group) || '');
    if (!/nhang|nụ|nu |bột|bot |xông|xong|lư|lu xong/.test(g + ' ') || /vòng|vong/.test(g)) return s0;
    const seen = norm(String((ctx && ctx.lastCustomerText) || '') + ' ' + ((ctx && ctx.products) || []).map((p) => (p.ten || p.tenngan || '') + ' ' + (p._variant || '')).join(' '));
    if (/vòng|vong|chuỗi|chuoi|108 hạt|lu thống|lu thong/.test(seen)) return s0; // khách đang xem vòng (nhóm nhận nhầm) → không cắt
    const BAD = /cổ tay|co tay|size\s*\d|\d+\s*li\b|số hạt|so hat|đeo vừa|deo vua/i;
    if (!BAD.test(s0)) return s0;
    const parts = s0.split(/(,\s*|\.\s+|;\s*)/); const keep = [];
    for (let i = 0; i < parts.length; i += 2) { const c = parts[i], sep = parts[i + 1] || ''; if (BAD.test(c)) { if (keep.length) keep[keep.length - 1] = sep || keep[keep.length - 1]; continue; } keep.push(c, sep); }
    const out = keep.join('').replace(/[,;\s]+$/, '').trim();
    return out.length >= 6 ? out : s0;
  }
  // (1.3.12) DỰ PHÒNG KHI CẢ 2 ĐƯỜNG AI LỖI: lấy câu đã duyệt + hỏi–đáp khớp nhất trong kho; không bao giờ tự gửi
  function kbOnlyOut(ctx, err) {
    S.noAI = (S.noAI || 0) + 1;
    const out = { tu_dong_duoc: false, chuyen_nguoi: false, gui_the_sp: false, nhom_san_pham: ctx.group || '', _noAI: true, _model: 'KHO (AI lỗi)' };
    const seen = []; const add = (t, kieu) => { t = String(t || '').replace(/\s*\n+\s*/g, ' ').trim(); if (!t || seen.some((x) => similarity(x, t) >= 0.85) || seen.length >= 3) return; seen.push(t); out['reply_' + seen.length] = t; out['kieu_' + seen.length] = kieu; out['tu_suy_' + seen.length] = false; };
    const q0 = String(ctx.lastCustomerText || ''); const kq = new Set(keyTokens(q0)); const need = kq.size <= 2 ? 1 : 2; // chỉ lấy câu có chung ít nhất 2 từ khoá với câu khách hỏi
    const sc = (t) => { const ks = [...new Set(keyTokens(t))]; const ov = ks.filter((x) => kq.has(x)).length; return ov >= need ? ov + similarity(q0, t) : 0; };
    try { pickApproved(ctx, 30).map((a) => ({ a, s: Math.max(sc(a.hoi), sc(a.vidu || '')) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, 3).forEach((x) => add(pron(approvedText(x.a, ctx.platform), ctx), 'câu đã duyệt (AI lỗi)')); } catch (e) { }
    try { pickQA([...(KB.faq || []), ...(KB.realqa || [])], ctx.brand, ctx.group, ctx.state, ctx.lastCustomerText, 10, ctx.loai).map((q) => ({ q, s: sc(q.hoi) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, 3).forEach((x) => add(pron(fixWords(x.q.dap), ctx), 'hỏi–đáp trong kho (AI lỗi)')); } catch (e) { }
    if (!seen.length) add(pron('Dạ để Shop kiểm tra rồi báo mình ngay nha', ctx), 'chờ kiểm tra (AI lỗi)');
    logLine('Cả 2 đường AI lỗi (' + String((err && err.message) || err || '').slice(0, 100) + ') → đưa câu có sẵn trong kho, KHÔNG tự gửi – đọc kỹ trước khi gửi', 'err');
    try { addLog({ loai: 'LỖI', platform: ctx.platform, shop: ctx.shopName, buyer: ctx.buyerNick, khachHoi: ctx.lastCustomerText, ghiChu: 'Cả 2 đường AI lỗi → dùng câu trong kho: ' + String((err && err.message) || err || '').slice(0, 200) }); } catch (e) { }
    return out;
  }
  function finishText(t) {
    return String(t || '').replace(/Nguyên mộc/g, 'Để mộc').replace(/NGUYÊN MỘC/g, 'ĐỂ MỘC').replace(/nguyên mộc/gi, 'để mộc').replace(/[\s.?!…。]+$/u, '').trim();
  }
  const isFallbackText = (t) => { const n = norm(t); return !!n && (/bộ phận phụ trách|chuyển thông tin cho bộ phận|phản hồi lại bạn sớm/.test(n) || similarity(n, SAFE_FALLBACK) > 0.6); };

  // ===================== CÂU HỎI MỚI → BỘ NÃO (hệ thống học dần) =====================
  // Mỗi câu hỏi bộ não chưa có: luôn ghi NHẬT KÝ "CÂU HỎI MỚI"; lưu vào HỎI–ĐÁP + ĐỀ XUẤT MÔ TẢ khi bấm "Lưu vào bộ não" (hoặc tự lưu nếu bật ở ⚙)
  function noteNewKnowledge(sg) {
    const km = sg && sg.km; if (!km || km.logged) return;
    km.logged = true; const c = sg.ctx || {}; const p = c.products && c.products[0];
    addLog({ loai: 'CÂU HỎI MỚI', platform: c.platform, shop: c.shopName, buyer: sg.nick, group: sg.nhom, khachHoi: km.q, botSoan: km.a, ghiChu: [km.mota ? 'đề xuất mô tả: ' + km.mota : '', p ? 'SP: ' + (p.tenngan || p.ten) : '', 'khách nhắn: ' + String(c.lastCustomerText || '').slice(0, 150)].filter(Boolean).join(' | ') });
    if (cfg.autoSaveKB && !IS_CHAT) saveKnowledge(sg, true);
  }
  function saveKnowledge(sg, auto) {
    const km = sg && sg.km; if (!km || km.saved) return;
    const c = sg.ctx || {}; const p = c.products && c.products[0];
    const q = { th: c.brand, nhom: sg.nhom || c.group || '', don: '', hoi: km.q, dap: km.a, duyet: 'từ bot tự suy', loai: '' };
    const f = loadFix(); f.qa.unshift(q); f.qa = f.qa.slice(0, 300); saveFix(f); KB.faq.unshift(q);
    const ok = postHook({ kind: 'feedback', nguoi: userLabel(), buyer: sg.nick, shop: c.shopName, khachHoi: c.lastCustomerText, loaiPhanHoi: auto ? 'Câu hỏi mới (tự lưu)' : 'Câu hỏi mới (bấm lưu)', botNoi: '', dung: km.a, ghiChu: km.mota ? 'Đề xuất mô tả: ' + km.mota : '', action: 'addQA', brand: c.brand, group: sg.nhom || c.group || '', state: '', question: km.q, answer: km.a,
      moTa: km.mota, sp: p && !p._pseudo ? { id: p.id, ten: p.ten, shop: p.shop || c.shopName, nhom: p.nhom } : (p ? { id: '', ten: p.ten, shop: c.shopName, nhom: p.nhom } : null), platform: c.platform });
    km.saved = true; km.savedAt = Date.now();
    logLine((auto ? 'Tự lưu' : 'Đã lưu') + ' câu hỏi mới vào bộ não' + (ok ? (km.mota ? ' + đề xuất mô tả SP' : '') : ' (CHƯA có webhook – mới lưu trong máy)') + ': ' + km.q.slice(0, 60), 'ok');
    render();
  }
  const botSoanText = (sg) => sg.opts.map((o, k) => (k + 1) + ' (' + o.kieu + (o.duyet ? ' ' + o.duyet : '') + (o.tuSuy ? ', tự suy' : '') + '): ' + o.text).join('\n');
  function setPending(sg) {
    const c = sg.ctx || {};
    { const old = S.pendingLog[sg.convId]; if (old && old.firstShopTs && !old.done) finishPend(sg.convId, old, old.lastMsgs); } // (1.2.9)
    S.pendingLog[sg.convId] = { ...(c._log || ctxLogFields(c)), brand: c.brand, ts: Date.now(), replies: sg.opts.map((o) => o.text), botSoan: botSoanText(sg), chosen: '', shopName: c.shopName, buyerNick: sg.nick, group: sg.nhom, state: sg.tinhHuong, khachHoi: c.lastCustomerText, chuyenNguoi: sg.chuyenNguoi, ai: `${sg.model} · ${sg.secs}s`, bg: sg.bg, duyetId: sg.duyetId || '', auto: false };
  }
  // điền phương án vào ô chat Duoke (CHƯA gửi – người dùng bấm Enter mới gửi). force = người dùng chủ động chọn (Alt+số / bấm ô) → được thay chữ đang có
  // chữ trong ô chat Duoke có phải do bot điền không (kể cả Duoke tự khôi phục bản nháp cũ khi quay lại khách)
  function isBotText(convId, t) {
    t = norm(t); if (!t) return false;
    if (S.lastFilled && norm(S.lastFilled) === t) return true;
    const dr = S.drafts[convId]; return !!(dr && dr.opts.some((o) => norm(o.text) === t));
  }
  function flashChatBox(ta) { try { ta.classList.remove('tdg-flashbox'); void ta.offsetWidth; ta.classList.add('tdg-flashbox'); setTimeout(() => ta.classList.remove('tdg-flashbox'), 1300); } catch (e) { } }
  // điền phương án vào ô chat Duoke (CHƯA gửi – người dùng bấm Enter mới gửi).
  // force = người dùng chủ động chọn (Alt+số / bấm vào ô) → được thay chữ đang có. keepFocus = đang bấm vào chữ trong ô để sửa → không kéo con trỏ sang ô chat
  function pickOpt(i, force, keepFocus) {
    const sg = S.suggestion; if (!sg || !sg.opts[i]) return false;
    if (force && aiBusyHere()) return false;
    if (!S.active || S.active.conversationId !== sg.convId) { S.err = 'Câu này soạn cho khách khác – không điền.'; render(); return false; }
    const d = domChat(); if (d && !sameNick(d.nick, sg.nick)) { S.err = 'Khung chat đang là "' + d.nick + '", không phải "' + sg.nick + '" – không điền.'; render(); return false; }
    const ta = chatBox(); if (!ta) { S.err = 'Không tìm thấy ô chat'; render(); return false; }
    const text = ((els.opt && els.opt[i]) ? els.opt[i].value : sg.opts[i].text).trim(); if (!text) return false;
    const cur = (ta.value || '').trim();
    if (!force && cur && !isBotText(sg.convId, cur)) { logLine('Ô chat đang có chữ nhân viên gõ dở → không ghi đè', 'warn'); return false; }
    if (sg.cur === i && cur === text) { render(); return true; } // đã đúng câu này rồi
    setChat(ta, text); sg.cur = i; S.err = ''; flashChatBox(ta);
    if (force && !keepFocus) { try { ta.focus(); ta.setSelectionRange(text.length, text.length); } catch (e) { } }
    render(); return true;
  }
  // xoá câu bot đã điền trong ô chat (không đụng chữ nhân viên tự gõ)
  function clearOurFill(convId) {
    const ta = chatBox(); if (!ta) return;
    if ((ta.value || '').trim() && isBotText(convId || activeId(), ta.value)) { setChat(ta, ''); S.lastFilled = null; }
    if (S.suggestion) S.suggestion.cur = -1;
  }
  // HỌC TỪ CÂU NHÂN VIÊN SỬA: lưu câu nhân viên đã gửi (khác nhiều so với bot) làm câu chuẩn
  function saveLearn() {
    const L = S.learn; if (!L || L.saved) return;
    const q = { th: L.brand || '', nhom: L.group || '', don: '', hoi: L.q, dap: L.a, duyet: 'từ nhân viên sửa', loai: '' };
    const f = loadFix(); f.qa.unshift(q); f.qa = f.qa.slice(0, 300); saveFix(f); KB.faq.unshift(q);
    const ok = postHook({ kind: 'feedback', nguoi: userLabel(), buyer: L.nick, shop: L.shop, khachHoi: L.q, loaiPhanHoi: 'Câu nhân viên sửa (bấm lưu)', botNoi: L.bot, dung: L.a, ghiChu: 'giống bot ' + L.sim + '%', action: 'addQA', brand: L.brand || '', group: L.group || '', state: '', question: L.q, answer: L.a });
    L.saved = true; logLine('Đã lưu câu nhân viên sửa làm câu chuẩn' + (ok ? '' : ' (CHƯA có webhook – mới lưu trong máy)'), 'ok'); render();
  }
  // hiện câu soạn sẵn (soạn nền) khi nhân viên mở đúng khách
  function showDraft(sg) {
    sg.shown = true; sg.flash = true; S.suggestion = sg; S.ctx = sg.ctx; setPending(sg);
    if (cfg.autoFill) pickOpt(0, false);
    logLine(`Dùng câu SOẠN NỀN sẵn cho ${sg.nick} (soạn lúc ${fmtTime(sg.at).slice(11)})`, 'ok');
    render();
  }

  async function suggest(manual) {
    if (!S.active) { S.err = 'Chưa mở hội thoại nào'; render(); return; }
    if (S.busy && Date.now() - S.busyAt < 90000) { if (manual) { S.redoAfter = S.active.conversationId; logLine('AI đang soạn – xong sẽ soạn lại', ''); } return; }
    const convId = S.active.conversationId, nickAtStart = S.activeNick, activeAtStart = { ...S.active };
    const tok = S.busyTok = (S.busyTok || 0) + 1, noteAtStart = ovOf(convId).note;
    S.busy = true; S.busyAt = Date.now(); S.err = ''; S.fb = null; S.stage = 'read'; S.aiModel = ''; render();
    S.busyConv = convId;
    clearOurFill(convId); // khách nhắn thêm → xoá câu cũ bot đã điền trong ô chat (không đụng chữ nhân viên tự gõ)
    try {
      if (S.bgConv === convId && S.bgPromise) { S.stage = 'bg'; render(); try { await Promise.race([S.bgPromise, sleep(70000)]); } catch (e) { } if (activeId() !== convId) return; const dr = S.drafts[convId];
        if (!manual && dr && !dr.shown) { let wi = null; try { wi = waitInfo(realMsgs(await fetchMessages(activeAtStart, 20))); } catch (e) { } if (wi && wi.lastId === dr.forMsgId) { if (S.busyTok === tok) S.busy = false; showDraft(dr); return; } } }
      S.stage = 'read'; render();
      const ctx = applyOverride(await buildContext(activeAtStart));
      if (!ctx.lastCustomer && !manual) return;
      if (ctx.buyerNick && nickAtStart && !sameNick(ctx.buyerNick, nickAtStart)) {
        addLog({ loai: 'LỖI', buyer: nickAtStart, ghiChu: 'Nhầm khách: khung chat là "' + nickAtStart + '" nhưng dữ liệu là "' + ctx.buyerNick + '" → bỏ, xác định lại' });
        logLine('LỖI nhầm khách → đang xác định lại', 'err'); resolveActive(true); return;
      }
      S.lastSuggestedMsgId[convId] = ctx.wait ? ctx.wait.lastId : (ctx.lastCustomer ? ctx.lastCustomer.id : 'manual');
      const fu = S.fuNext[convId]; delete S.fuNext[convId]; if (fu && !ctx.wait) ctx.followUp = fu; // (2.6) soạn câu NHẮC LẠI khách chưa mua
      if (activeId() === convId) S.ctx = ctx;
      S.stage = 'ai'; render();
      const sg = await draftFor(ctx, convId, { bg: false });
      { const o = ovOf(convId); if (o.note === noteAtStart) o.note = ''; } saveOv();
      S.drafts[convId] = sg; trimDrafts();
      noteNewKnowledge(sg);
      addLog({ loai: 'SOẠN', platform: ctx.platform, shop: ctx.shopName, buyer: ctx.buyerNick, group: sg.nhom, state: sg.tinhHuong, khachHoi: ctx.lastCustomerText, botSoan: botSoanText(sg), ai: `${sg.model} · ${sg.secs}s`, chuyenNguoi: sg.chuyenNguoi ? 1 : 0, ghiChu: [sg.duyetId ? 'PA1 = câu đã duyệt ' + sg.duyetId : '', ctx.followUp ? 'NHẮC LẠI khách (' + ctx.followUp.label + ', lần ' + ctx.followUp.n + ')' : '', sg.note ? 'theo góp ý: ' + sg.note : '', sg.chuyenNguoi ? 'đề nghị chuyển người: ' + sg.lyDo : '', ctx.products[0] ? 'SP: ' + (ctx.products[0].tenngan || ctx.products[0].ten) : '', ctx.imageCount ? 'ảnh: ' + (sg.moTaAnh || ctx.imageCount + ' ảnh') : '', sg.social ? 'tin xã giao' : ''].filter(Boolean).join(' | ') });
      if (activeId() !== convId) { logLine('Đã soạn xong cho ' + ctx.buyerNick + ' (bạn đã chuyển khách – câu soạn được giữ lại, quay lại Alt+Q)', 'warn'); return; }
      sg.shown = true; S.suggestion = sg; S.ctx = sg.ctx; setPending(sg);
      if (cfg.autoFill) pickOpt(0, false);
      logLine(`SOẠN 3 phương án · ${sg.secs}s · ${sg.model} · ${ctx.buyerNick} · ${sg.nhom || 'chưa rõ nhóm'} · ${sg.tinhHuong}${sg.chuyenNguoi ? ' · NÊN CHUYỂN NGƯỜI' : ''}`, sg.chuyenNguoi ? 'warn' : 'ok');
    } catch (e) { S.err = e.message; logLine('Lỗi: ' + e.message, 'err'); addLog({ loai: 'LỖI', buyer: nickAtStart, ghiChu: e.message.slice(0, 300) }); }
    finally {
      const mine = S.busyTok === tok; if (mine) S.busy = false; render(); // (C9) lượt cũ quá hạn không tắt cờ bận của lượt mới
      const ra = mine ? S.redoAfter : null; if (mine) S.redoAfter = null;
      if (ra && ra === activeId()) setTimeout(resuggest, 50); // bấm soạn lại lúc đang bận → soạn lại ngay khi xong, nếu vẫn đúng khách
      else if (activeId() && activeId() !== convId) setTimeout(() => checkActive(true), 200); // đã chuyển khách trong lúc soạn → kiểm tra khách mới
    }
  }
  function resuggest() { if (!S.active) return; const id = S.active.conversationId; S.lastSuggestedMsgId[id] = null; delete S.drafts[id]; S.suggestion = null; suggest(true); }
  function trimDrafts() { const ks = Object.keys(S.drafts); if (ks.length > 80) ks.sort((a, b) => S.drafts[a].at - S.drafts[b].at).slice(0, ks.length - 80).forEach((k) => delete S.drafts[k]); }

  // ===================== SOẠN NỀN (máy này) =====================
  // Chỉ soạn trước cho khách CHƯA ĐỌC (chưa ai mở). Mỗi lần 1 khách, chờ lâu nhất trước, mỗi tin khách chỉ soạn 1 lần.
  // Đọc tin/đơn ở chế độ nền KHÔNG làm mất trạng thái "chưa đọc" (đã thử) → người khác vẫn thấy khách này chưa ai mở.
  async function bgTick() {
    if (!cfg.bgDraft || S.bgBusy || S.busy || !KB.loadedAt || !(cfg.geminiKey || cfg.claudeKey)) return;
    const cand = S.waiting.filter((w) => w.unread && w.lastId && w.convId !== activeId() && !(S.drafts[w.convId] && S.drafts[w.convId].forMsgId === w.lastId) && !S.bgTried[w.convId + ':' + w.lastId]).sort((a, b) => a.since - b.since)[0];
    if (!cand) return;
    S.bgBusy = true; S.bgAt = Date.now(); S.bgConv = cand.convId; S.bgTried[cand.convId + ':' + cand.lastId] = 1; render();
    const job = (async () => {
      const c = cand.raw;
      const ctx = applyOverride(await buildContext({ shopId: String(c.shopId), conversationId: c.conversationId, platform: c.platform || '', buyerId: c.buyerId, buyerNick: c.buyerNick, shopName: c.shopName }));
      if (!ctx.wait) return; // khách đã được trả lời trong lúc chờ
      const sg = await draftFor(ctx, cand.convId, { bg: true });
      S.drafts[cand.convId] = sg; trimDrafts();
      noteNewKnowledge(sg);
      addLog({ loai: 'SOẠN', platform: ctx.platform, shop: ctx.shopName, buyer: ctx.buyerNick, group: sg.nhom, state: sg.tinhHuong, khachHoi: ctx.lastCustomerText, botSoan: botSoanText(sg), ai: `${sg.model} · ${sg.secs}s`, chuyenNguoi: sg.chuyenNguoi ? 1 : 0, ghiChu: ['soạn nền', ctx.imageCount ? 'ảnh: ' + (sg.moTaAnh || ctx.imageCount + ' ảnh') : '', sg.social ? 'tin xã giao' : ''].filter(Boolean).join(' | ') });
      logLine(`Soạn nền xong: ${ctx.buyerNick} · ${sg.secs}s`, 'ok');
      if (activeId() === cand.convId && !S.busy) { const raw = await fetchMessages(S.active, 20); const wi = waitInfo(realMsgs(raw)); if (wi && wi.lastId === sg.forMsgId) showDraft(sg); }
    })();
    S.bgPromise = job;
    try { await Promise.race([job, sleep(120000).then(() => { throw new Error('quá 120 giây'); })]); } catch (e) { logLine('Soạn nền lỗi (' + cand.nick + '): ' + e.message, 'err'); }
    finally { S.bgBusy = false; S.bgConv = null; S.bgPromise = null; render(); setTimeout(bgTick, rnd(3000, 8000)); }
  }

  // ===================== Ô CHAT DUOKE + GỬI =====================
  function chatBox() { return [...document.querySelectorAll('textarea.el-textarea__inner, textarea.dk-textarea__inner')].find((t) => t.offsetParent && /trả lời nhanh|thao tác nhanh|nhập|enter|kích hoạt/i.test(t.placeholder || 'x') && !t.closest('#tdg')) || [...document.querySelectorAll('textarea.el-textarea__inner, textarea.dk-textarea__inner')].find((t) => t.offsetParent && !t.closest('#tdg')); }
  function setChat(ta, text) { S.fillAt = Date.now(); const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, text); ta.dispatchEvent(new Event('input', { bubbles: true })); S.lastFilled = text; }
  function fillChat(text) {
    const ta = chatBox(); if (!ta) { S.err = 'Không tìm thấy ô chat'; return false; }
    const cur = (ta.value || '').trim();
    if (cur && !(S.lastFilled && cur === S.lastFilled.trim())) { logLine('Ô chat đang có chữ nhân viên gõ dở → không ghi đè', 'warn'); return false; }
    setChat(ta, text); return true;
  }
  function sendButton() { const ic = document.querySelector('.icon_send_chatbox'); const b = ic && ic.closest('button'); if (b && b.offsetParent) return b; return [...document.querySelectorAll('.el-button--primary, .dk-button--primary, .composer_send_translate_control__primary')].find((x) => x.offsetParent && x.querySelector('.icon_send_chatbox')); }
  // (1.2.9) TỪ NHẠY CẢM – đúng danh sách "Từ nhạy cảm" trên Duoke (Cao chốt 07/12); có chữ này trong tin thì KHÔNG cho gửi
  const SENS_WORDS = ['huỷ', 'hủy', 'chó', 'link', 'thể loại', 'con lạy mẹ', 'liên hệ', 'sdt', 'địa chỉ', 'thông tin nhận hàng', 'xin thông tin', 'chuyển khoản', 'dép lào', 'Zalo', 'Sđt', 'số điện thoại', 'web', 'website', 'Số đt', 'Tiktok', 'Shopee', 'Tiki', 'Lazada'];
  const SENS_LC = SENS_WORDS.map((w) => w.normalize('NFC').toLowerCase());
  function sensHits(t) { const s = String(t || '').normalize('NFC').toLowerCase(); if (!s) return []; const out = []; SENS_LC.forEach((w, k) => { if (s.includes(w) && !out.includes(SENS_WORDS[k])) out.push(SENS_WORDS[k]); }); return out; }
  function sensWarn(hits, where) {
    const msg = 'Chưa gửi: tin có từ nhạy cảm «' + hits.join('», «') + '» – sửa lại rồi gửi';
    if (where === 'panel') { S.err = msg; render(); return; }
    const ta = chatBox(); if (!ta) return;
    let box = document.getElementById('tdg-sens');
    if (!box) { box = document.createElement('div'); box.id = 'tdg-sens'; box.style.cssText = 'position:fixed;z-index:999999;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;border-radius:8px;padding:6px 10px;font:600 13px/1.4 -apple-system,Segoe UI,Roboto,Arial,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.12);max-width:560px;pointer-events:none'; document.body.appendChild(box); }
    box.textContent = '⚠ ' + msg;
    const r = ta.getBoundingClientRect(); box.style.left = Math.max(8, r.left) + 'px'; box.style.top = Math.max(8, r.top - 42) + 'px'; box.style.display = 'block';
    ta.style.outline = '2px solid #dc2626';
    clearTimeout(sensWarn.t); sensWarn.t = setTimeout(() => { box.style.display = 'none'; ta.style.outline = ''; }, 10000);
    const off = () => { box.style.display = 'none'; ta.style.outline = ''; ta.removeEventListener('input', off); }; ta.addEventListener('input', off);
  }
  function sensGuard(e) { // chỉ chạy lúc bấm Enter / nút gửi → không làm chậm lúc gõ
    if (e.type === 'keydown' && (e.key !== 'Enter' || e.shiftKey || e.isComposing)) return;
    if (DEAD_REF.dead) return;
    const ta = chatBox(); if (!ta) return;
    if (e.type === 'keydown') { if (e.target !== ta) return; }
    else { const b = sendButton(); if (!b || !(e.target === b || b.contains(e.target))) return; }
    const hits = sensHits(ta.value); if (!hits.length) return;
    e.preventDefault(); e.stopImmediatePropagation(); e.stopPropagation(); sensWarn(hits, 'chat');
    try { addLog({ loai: 'LỖI', buyer: S.activeNick || '', ghiChu: 'Chặn gửi tin có từ nhạy cảm: ' + hits.join(', ') }); } catch (er) { }
  }
  document.addEventListener('keydown', sensGuard, true); document.addEventListener('click', sensGuard, true);
  // nút "Gửi ▸" trong panel: điền phương án rồi bấm gửi của Duoke (dành cho ai quen dùng chuột)
  async function sendOpt(i, auto, overrideText) {
    const sg = S.suggestion; if (!sg || !sg.opts[i] || S.sending) return false;
    // KHOÁ AN TOÀN: chỉ gửi khi khách đang mở trên Duoke đúng là khách bot đã soạn cho
    const d = domChat(); const sc = storeChat();
    if (!S.active || S.active.conversationId !== sg.convId || (sc && sc.conversationId !== sg.convId) || (d && !sameNick(d.nick, sg.nick)) || (!d && !sc)) {
      S.err = 'KHÔNG GỬI: khung chat đang là "' + (d ? d.nick : '?') + '" nhưng câu này soạn cho "' + sg.nick + '". Bot sẽ soạn lại cho đúng khách.';
      addLog({ loai: 'LỖI', buyer: d ? d.nick : '', ghiChu: 'Chặn gửi nhầm khách (câu soạn cho ' + sg.nick + ')' });
      S.suggestion = null; render(); resolveActive(true); return false;
    }
    const text = (overrideText || ((els.opt && els.opt[i]) ? els.opt[i].value : sg.opts[i].text)).trim(); if (!text) return false;
    { const hits = sensHits(text); if (hits.length) { sensWarn(hits, 'panel'); return false; } } // (1.2.9)
    const ta = chatBox(); const btn = sendButton();
    if (!ta || !btn) { S.err = 'Không tìm thấy ô chat / nút gửi của Duoke'; render(); return false; }
    S.sending = true; render();
    try {
      if (!overrideText) sg.opts[i].text = text; setChat(ta, text); sg.cur = i; await sleep(rnd(250, 500));
      markLocalSend(); const t0s = Date.now(); let pa = 'A';
      btn.click(); await sleep(450);
      if ((ta.value || '').trim() === text) { await sleep(900); } // (1.3.14) Duoke xoá ô chậm → chờ thêm trước khi dùng phương án B
      if ((ta.value || '').trim() === text) {
        let da = false; try { da = await sentInConv(S.active, text, t0s); } catch (e) { }
        if (da) { setChat(ta, ''); pa = 'A'; } // tin đã đi, chỉ ô chat chưa xoá → không bấm Enter nữa
        else { pa = 'B'; ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true })); await sleep(700); }
      }
      if ((ta.value || '').trim() === text) { S.err = 'Duoke chưa gửi được – bấm nút gửi của Duoke'; stepLog('gui', 'loi', 'C', { ms: Date.now() - t0s, g: auto ? 'tự động' : 'bấm Gửi' }); return false; }
      stepLog('gui', 'ok', pa, { ms: Date.now() - t0s, g: auto ? 'tự động' : 'bấm Gửi' });
      markSent(sg, i); if (auto) { const pe = S.pendingLog[sg.convId]; if (pe) pe.auto = true; } logLine((auto ? 'TỰ ĐỘNG gửi' : 'Đã gửi') + ' phương án ' + (i + 1) + ' cho ' + sg.nick, 'ok');
      sendCheck({ ...S.active }, sg.nick, text, Date.now(), auto); // (1.3.12) đọc lại hội thoại xác nhận tin đã tới
      return true;
    } finally { S.sending = false; render(); }
  }
  // (1.3.12) KIỂM SAU KHI GỬI: đọc lại hội thoại sau 4 / 10 / 20 giây, phải thấy tin Shop vừa gửi. Không thấy → báo đỏ, ghi LỖI, khách đó thôi tự gửi
  const tsMs = (t) => (t && t < 1e12 ? t * 1000 : t);
  async function sentInConv(raw, text, t0) {
    const msgs = realMsgs(await fetchMessages(raw, 15));
    return msgs.some((m) => m.from === 2 && tsMs(m.ts) >= t0 - 120000 && (similarity(m.text || '', text) >= 0.8 || norm(m.text || '').includes(norm(text).slice(0, 40))));
  }
  async function sendCheck(raw, nick, text, t0, auto, tay) {
    let seen = false, err = '';
    for (const w of [4000, 6000, 10000]) {
      await sleep(w);
      try { if (await sentInConv(raw, text, t0)) { seen = true; break; } err = ''; } catch (e) { err = String(e.message || e).slice(0, 80); }
    }
    S.sendCk = S.sendCk || { ok: 0, fail: 0 };
    if (seen) { S.sendCk.ok++; if (tay) S.sendCk.tay = (S.sendCk.tay || 0) + 1; stepLog('kiemgui', 'ok', 'A', { ms: Date.now() - t0, g: tay ? 'nhân viên tự gửi' : auto ? 'tự động' : 'bot gửi' }); return true; }
    if (err) { stepLog('kiemgui', 'loi', 'B', { ms: Date.now() - t0, loi: err, g: 'không đọc được hội thoại – chưa kết luận' }); logLine('Không kiểm lại được tin đã gửi cho ' + nick + ' (' + err + ')', 'warn'); return null; } // đọc hội thoại lỗi → không kết luận
    S.sendCk.fail++; S.autoNo[raw.conversationId] = true; stepLog('kiemgui', 'loi', 'C', { ms: Date.now() - t0, g: (tay ? 'nhân viên tự gửi' : auto ? 'tự động' : 'bot gửi') + ' – không thấy tin' });
    S.err = 'Tin gửi cho ' + nick + ' CHƯA THẤY trong hội thoại sau 20 giây – mở khách này kiểm tra, gửi lại nếu cần (đã tắt tự gửi cho khách này)';
    addLog({ loai: 'LỖI', platform: raw.platform, buyer: nick, botSoan: text, ghiChu: (auto ? 'TỰ ĐỘNG ' : tay ? 'Nhân viên bấm gửi Duoke – ' : '') + 'Đã bấm gửi nhưng 20 giây sau không thấy tin trong hội thoại' });
    logLine('Gửi cho ' + nick + ' nhưng chưa thấy tin trong hội thoại – cần kiểm tra', 'err'); try { flashChatBox(); } catch (e) { } render();
    return false;
  }
  function markSent(sg, i) {
    sg.opts[i].sent = true; sg.sent = true; sg.chosen = sg.chosen || String(i + 1); S.lastFilled = null;
    S.repliedAt[sg.convId] = Date.now();
    const pend = S.pendingLog[sg.convId]; if (pend) { pend.chosen = String(i + 1); pend.replies = sg.opts.map((o) => o.text); }
  }

  // ===================== CHUYỂN NGƯỜI =====================
  let TAGS = null;
  async function escalate() {
    if (!S.active || S.escalating) return;
    const act = { ...S.active }, nick = S.activeNick, ctx = S.ctx && S.ctx.conversationId === act.conversationId ? S.ctx : null, sgE = S.suggestion && S.suggestion.convId === act.conversationId ? S.suggestion : null;
    S.escalating = true; render();
    try {
      if (!TAGS || !TAGS.length) { const r = await dk('user/tag/getTagList', { method: 'POST', json: {} }); TAGS = Array.isArray(r) ? r : (r && (r.list || r.data)) || []; }
      const tag = TAGS.find((t) => norm(t.tagName || t.name) === norm(cfg.escalateTag));
      if (!tag) throw new Error('Không có thẻ "' + cfg.escalateTag + '" trong Duoke (sửa tên thẻ ở ⚙)');
      await dk('user/tag/updateConversationTag', { method: 'POST', json: { conversationId: act.conversationId, shopId: act.shopId, tagIdList: [tag.tagId || tag.id] } });
      try { await dk('im/conversation/markUnreadConversation/v2', { method: 'POST', json: { conversationId: act.conversationId, shopId: act.shopId, platform: act.platform } }); } catch (e) { }
      const pend = S.pendingLog[act.conversationId]; if (pend) pend.chuyenNguoi = true;
      addLog({ loai: 'CHUYỂN NGƯỜI', platform: act.platform, shop: ctx && ctx.shopName, buyer: nick, khachHoi: ctx && ctx.lastCustomerText, botSoan: sgE && botSoanText(sgE), ghiChu: 'gắn thẻ ' + cfg.escalateTag });
      logLine('CHUYỂN NGƯỜI: gắn thẻ "' + cfg.escalateTag + '" + đánh chưa đọc – ' + nick, 'warn');
    } catch (e) { S.err = e.message; logLine('Chuyển người lỗi: ' + e.message, 'err'); }
    finally { S.escalating = false; render(); }
  }
  // ===================== PHẢN HỒI =====================
  // (1.3.12) mỗi dòng có mã riêng (rid) → gửi lại bao nhiêu lần Apps Script cũng chỉ ghi 1 lần
  const newRid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  S.hook = { ok: 0, loi: 0, chan: 0, lastErr: '', lastErrAt: 0 };
  function postHook(obj) {
    if (!cfg.logWebhook) return false;
    obj = { ...obj, rid: obj.rid || newRid() };
    if (!IS_CHAT) { const q = qtGet(); if (q) obj = { ...obj, qt: q }; } // (1.3.10) máy Cao kèm mã quản trị – Apps Script chặn lệnh quan trọng không có mã
    const body = JSON.stringify(obj);
    hookSend(body).then((r) => { if (r === 'ok') hookFlush(); else if (r === 'retry') hookQ(body); }).catch(() => hookQ(body));
    return true;
  }
  // (1.3.12) GỬI RỒI ĐỌC KẾT QUẢ (trước chỉ gửi mù): Apps Script trả ok → xong · cổng gác chặn → bỏ (gửi lại cũng bị chặn) · lỗi khác / không đọc được → giữ lại gửi lại
  async function hookSend(body) {
    let txt = '';
    try {
      const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 30000);
      try { const r = await fetch(cfg.logWebhook, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); txt = await r.text(); }
      finally { clearTimeout(tm); }
    } catch (e) { S.hook.loi++; S.hook.lastErr = e.name === 'AbortError' ? 'quá 30 giây' : String(e.message || e).slice(0, 80); S.hook.lastErrAt = Date.now(); return 'retry'; }
    let j = null; try { j = JSON.parse(txt); } catch (e) { j = null; }
    if (j && j.ok === false && /^Chặn/.test(String(j.error || ''))) { S.hook.chan++; S.hook.lastErr = String(j.error).slice(0, 80); S.hook.lastErrAt = Date.now(); logLine('Sheet không nhận 1 dòng: ' + S.hook.lastErr, 'warn'); return 'drop'; }
    if (!j || j.ok !== true) { S.hook.loi++; S.hook.lastErr = j ? String(j.error || 'lỗi ghi').slice(0, 80) : 'Apps Script trả về không đọc được'; S.hook.lastErrAt = Date.now(); return 'retry'; }
    S.hook.ok++; return 'ok';
  }
  // (1.3.10) MÃ QUẢN TRỊ MÁY CAO: Apps Script chỉ nhận lệnh quan trọng (mật khẩu nhân sự, đường chính, giới hạn, mở/thu hồi Claude) khi kèm mã này.
  // Máy Cao tự tạo mã, chỉ cất trên máy (localStorage tdg_qt); Apps Script chỉ cất dấu băm. Mã chỉ đăng ký được khi Apps Script chưa có mã nào.
  const QT_KEY = 'tdg_qt'; S.qt = null;
  function qtGet() { try { return localStorage.getItem(QT_KEY) || ''; } catch (e) { return ''; } }
  async function qtCall(kind, t) { const r = await fetchT(cfg.logWebhook, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ kind, qt: t }) }); return await r.json(); }
  async function qtStart() {
    if (IS_CHAT || !cfg.logWebhook) return;
    let t = qtGet();
    try {
      let j = await qtCall('qtCheck', t);
      if (!j || j.ok !== true || !('coQt' in j)) throw new Error('Apps Script chưa có cổng gác'); // Apps Script cũ → không gửi mã đi đâu cả
      if (!j.coQt) { if (!t) { const b = crypto.getRandomValues(new Uint8Array(24)); t = 'qt_' + [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(QT_KEY, t); } catch (e) { } } j = await qtCall('qtReg', t); if (j.moi) logLine('Đã đăng ký mã quản trị cho máy Cao này', 'ok'); }
      S.qt = { coQt: !!j.coQt, cuaMay: !!j.cuaMay };
      if (!S.qt.cuaMay) logLine('Máy này chưa có mã quản trị: đổi mật khẩu/cài đặt chung sẽ không lên Sheet. Vào ⚙ Cấu hình, dán mã từ máy Cao đã có quyền.', 'warn');
    } catch (e) { S.qt = null; } // Apps Script cũ hoặc lỗi mạng → không biết, vẫn gửi như cũ
    qtRender();
  }
  function qtRender() { const el = document.getElementById('tdg-qtst'); if (!el) return; el.textContent = !S.qt ? (qtGet() ? '(chưa kiểm tra được)' : '(chưa có)') : S.qt.cuaMay ? '✓ máy này có quyền' : ('✗ máy này chưa có quyền' + (location.hostname === 'web.duoke.com' ? ' – web.duoke.com tính là máy khác, mở ai.duoke.com' : '')); el.style.color = S.qt && S.qt.cuaMay ? '#15803d' : '#b91c1c'; }
  setTimeout(() => { qtStart().catch(() => { }); }, 4000);
  // hàng chờ webhook: gửi lỗi mạng → giữ lại (tối đa 200), gửi lại khi mạng có lại / mỗi 2 phút
  function hookQGet() { try { const q = JSON.parse(localStorage.getItem('tdg_hookq') || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; } }
  function hookQ(body) { try { const q = hookQGet(); if (q.includes(body)) return; q.push(body); if (q.length > 500) { S.hook.drop = (S.hook.drop || 0) + q.length - 500; stepLog('sheet', 'loi', 'C', { g: 'hàng chờ quá 500, bỏ dòng cũ nhất' }); } localStorage.setItem('tdg_hookq', JSON.stringify(q.slice(-500))); } catch (e) { stepLog('sheet', 'loi', 'C', { loi: e, g: 'không cất được hàng chờ' }); } }
  async function hookFlush() {
    if (hookFlush.on || !cfg.logWebhook) return; const q = hookQGet(); if (!q.length) return;
    hookFlush.on = true;
    try {
      for (const body of q) {
        let old = false; try { const t = parseInt(String(JSON.parse(body).rid || '').slice(1, 9), 36); old = !!t && Date.now() - t > 3 * DAY; } catch (e) { }
        const r = old ? 'drop' : await hookSend(body); // (1.3.12) đọc kết quả từng dòng
        if (r === 'retry') break; // vẫn lỗi → giữ lại, lần sau gửi tiếp
        if (old) logLine('Bỏ 1 dòng nhật ký chờ quá 3 ngày chưa lên được Sheet', 'warn');
        const cur = hookQGet(); const k = cur.indexOf(body); if (k >= 0) { cur.splice(k, 1); try { localStorage.setItem('tdg_hookq', JSON.stringify(cur)); } catch (e) { } }
      }
    } finally { hookFlush.on = false; }
  }
  setInterval(hookFlush, 120000);
  function rateGood() {
    const sg = S.suggestion; if (!sg) return;
    S.rated[sg.at] = 'tốt'; const pend = S.pendingLog[sg.convId]; if (pend) pend.danhGia = 'tốt' + (sg.chosen ? ' (' + sg.chosen.toUpperCase() + ')' : '');
    addLog({ loai: 'PHẢN HỒI', platform: S.active && S.active.platform, shop: S.ctx && S.ctx.shopName, buyer: sg.nick, group: sg.nhom, state: sg.tinhHuong, khachHoi: S.ctx && S.ctx.lastCustomerText, botSoan: botSoanText(sg), danhGia: 'tốt', phuongAn: sg.chosen ? sg.chosen.toUpperCase() : '' });
    logLine('PHẢN HỒI: 👍 câu này tốt', 'ok');
  }
  const STATES = ['chưa đặt', 'đã đặt chưa giao', 'đang giao', 'đã giao', 'huỷ-hoàn'];
  const REASONS = ['Sai kiến thức', 'Sai sản phẩm', 'Sai giọng', 'Dài quá', 'Không đúng ý khách', 'Vi phạm sàn', 'Khác'];
  function prodSearch(brand, q) {
    const ps = KB.products.filter((p) => p.th === brand);
    const kt = keyTokens(q);
    if (!kt.length) { const g = S.ctx && S.ctx.group; return (g ? ps.filter((p) => norm(p.nhom) === norm(g)) : ps).slice(0, 6); }
    return ps.map((p) => { const t = new Set(keyTokens((p.tenngan || '') + ' ' + p.ten + ' ' + p.nhom + ' ' + p.phanloai)); let s = 0; kt.forEach((k) => { if (t.has(k)) s += 1; else if ([...t].some((x) => x.startsWith(k))) s += 0.5; }); return { p, s }; })
      .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.p);
  }
  function openFb(type) { S.fb = { type, pick: '', reasons: [], scope: 'conv', note: '', saveQA: true }; render(); setTimeout(() => { const el = panel.querySelector('.fbx'); if (el) el.scrollIntoView({ block: 'nearest' }); }, 120); }
  async function submitFb(alsoRedo) {
    const fb = S.fb; const c = S.ctx && S.active && S.ctx.conversationId === S.active.conversationId ? S.ctx : null; if (!fb || !S.active) return; // S.ctx của khách khác → không dùng (tránh setGroup nhầm SP)
    const convId = S.active.conversationId, ov = ovOf(convId), sg = S.suggestion;
    const base = { kind: 'feedback', nguoi: userLabel(), buyer: S.activeNick, shop: c && c.shopName, khachHoi: c && c.lastCustomerText, ghiChu: fb.note };
    const prod = c && c.products && c.products[0];
    let sheetMsg = '', redo = alsoRedo;
    if (fb.type === 'khach') {
      addLog({ loai: 'LỖI', buyer: S.activeNick, ghiChu: 'Nhân viên báo nhầm khách. ' + fb.note });
      postHook({ ...base, loaiPhanHoi: 'Nhầm khách', botNoi: c ? c.buyerNick : '' });
      S.fb = null; S.suggestion = null; S.nickOf = {}; render(); resolveActive(true); logLine('PHẢN HỒI: nhầm khách → xác định lại', 'warn'); return;
    }
    if (fb.type === 'nhom') {
      if (!fb.pick) { S.err = 'Chọn nhóm đúng trước đã'; render(); return; }
      ov.group = fb.pick; redo = true;
      const fix = fb.scope === 'product' && prod && prod.id;
      if (fix) {
        const f = loadFix(); f.groups[prod.id] = fb.pick; saveFix(f); KB.products.forEach((p) => { if (String(p.id) === String(prod.id)) p.nhom = fb.pick; });
        sheetMsg = postHook({ ...base, loaiPhanHoi: 'Nhóm sai', botNoi: (c && c.group) || '', dung: fb.pick, action: 'setGroup', productId: prod.id, productName: prod.ten, newGroup: fb.pick }) ? ' → đã sửa Sheet (SẢN PHẨM)' : ' → CHƯA có webhook nên chưa sửa Sheet';
      } else postHook({ ...base, loaiPhanHoi: 'Nhóm sai (chỉ khách này)', botNoi: (c && c.group) || '', dung: fb.pick });
      addLog({ loai: 'ĐỔI NHÓM', buyer: S.activeNick, group: fb.pick, ghiChu: ((c && c.group) || '?') + ' → ' + fb.pick + (fix ? ' (sửa luôn SP ' + (prod.tenngan || prod.ten) + ')' : ' (chỉ khách này)') + (fb.note ? ' | ' + fb.note : '') });
      logLine('PHẢN HỒI nhóm: ' + ((c && c.group) || '?') + ' → ' + fb.pick + sheetMsg, 'warn');
    } else if (fb.type === 'sanpham') {
      const p = KB.products.find((x) => String(x.id) === String(fb.pickId));
      if (!p) { S.err = 'Bấm chọn 1 sản phẩm trong danh sách gợi ý'; render(); return; }
      ov.productId = p.id; delete ov.group; redo = true;
      postHook({ ...base, loaiPhanHoi: 'Sản phẩm sai', botNoi: prod ? (prod.tenngan || prod.ten) : 'chưa rõ', dung: p.tenngan || p.ten });
      addLog({ loai: 'PHẢN HỒI', buyer: S.activeNick, ghiChu: 'Sản phẩm sai → ' + (p.tenngan || p.ten) + (fb.note ? ' | ' + fb.note : '') });
      logLine('PHẢN HỒI sản phẩm → ' + (p.tenngan || p.ten), 'warn');
    } else if (fb.type === 'don') {
      if (!fb.pick) { S.err = 'Chọn tình huống đúng'; render(); return; }
      ov.state = fb.pick; ov.stateBase = (c && c.stateAuto) || (c && c.state) || ''; redo = true;
      postHook({ ...base, loaiPhanHoi: 'Tình huống đơn sai', botNoi: (sg && sg.tinhHuong) || (c && c.state) || '', dung: fb.pick });
      addLog({ loai: 'PHẢN HỒI', buyer: S.activeNick, state: fb.pick, ghiChu: 'Tình huống đơn sai → ' + fb.pick + (fb.note ? ' | ' + fb.note : '') });
      logLine('PHẢN HỒI đơn hàng → ' + fb.pick, 'warn');
    } else if (fb.type === 'xung') {
      if (!fb.pick) { S.err = 'Chọn cách xưng hô'; render(); return; }
      ov.pronoun = fb.pick; redo = true;
      postHook({ ...base, loaiPhanHoi: 'Xưng hô sai', botNoi: c && c.customerPronoun, dung: fb.pick });
      addLog({ loai: 'PHẢN HỒI', buyer: S.activeNick, ghiChu: 'Xưng hô → ' + fb.pick });
      logLine('PHẢN HỒI xưng hô → ' + fb.pick, 'warn');
    } else if (fb.type === 'cau') {
      if (!fb.reasons.length && !fb.note.trim()) { S.err = 'Chọn lý do hoặc ghi câu đúng'; render(); return; }
      if (sg) { S.rated[sg.at] = 'sai'; const pend = S.pendingLog[sg.convId]; if (pend) pend.danhGia = 'sai: ' + fb.reasons.join(', '); }
      const answer = fb.note.trim(); const saveQA = fb.saveQA && answer.length > 5 && c && c.lastCustomerText;
      if (saveQA) {
        const q = { th: c.brand, nhom: (sg && sg.nhom) || c.group || '', don: '', hoi: c.lastCustomerText, dap: answer, duyet: 'từ phản hồi', loai: '' };
        const f = loadFix(); f.qa.unshift(q); f.qa = f.qa.slice(0, 300); saveFix(f); KB.faq.unshift(q);
      }
      sheetMsg = postHook({ ...base, loaiPhanHoi: 'Câu trả lời sai: ' + fb.reasons.join(', '), botNoi: sg ? botSoanText(sg) : '', dung: answer, action: saveQA ? 'addQA' : '', brand: c && c.brand, group: (sg && sg.nhom) || (c && c.group) || '', state: '', question: c && c.lastCustomerText, answer }) && saveQA ? ' → đã thêm vào HỎI–ĐÁP' : '';
      addLog({ loai: 'PHẢN HỒI', platform: S.active.platform, shop: c && c.shopName, buyer: S.activeNick, group: sg && sg.nhom, state: sg && sg.tinhHuong, khachHoi: c && c.lastCustomerText, botSoan: sg && botSoanText(sg), danhGia: 'sai: ' + fb.reasons.join(', '), ghiChu: answer ? 'Câu đúng: ' + answer : '' });
      if (alsoRedo) ov.note = [fb.reasons.length ? 'câu trước bị chê: ' + fb.reasons.join(', ') : '', answer ? 'ý đúng: ' + answer : ''].filter(Boolean).join('; ');
      logLine('PHẢN HỒI câu trả lời: ' + (fb.reasons.join(', ') || 'có câu đúng') + sheetMsg, 'warn');
    }
    saveOv(); S.fb = null; S.err = ''; render();
    if (redo) resuggest();
  }

  // ===================== NHẬT KÝ =====================
  // (1.0) bản nhân sự: tên người dùng = tài khoản Duoke đang đăng nhập
  function userLabel() { return IS_CHAT ? (myAccount() || cfg.userName || '') : (cfg.userName || ''); }
  function addLog(row) {
    row = { time: fmtTime(Date.now()), nguoi: userLabel(), account: myAccount(), ...row };
    if (window.__TDG_TEST) row.ghiChu = '[THỬ NGHIỆM] ' + (row.ghiChu || '');
    try { const arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); arr.push(row); if (arr.length > 3000) arr.splice(0, arr.length - 3000); localStorage.setItem(LOG_KEY, JSON.stringify(arr)); } catch (e) { try { const arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); arr.push(row); localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(Math.floor(arr.length / 2)))); } catch (e2) { } } // bộ nhớ đầy → bỏ nửa cũ rồi ghi lại
    postHook(row);
  }
  // (2.7) tài khoản Duoke đang đăng nhập (để báo cáo tách theo tài khoản)
  function myAccount() {
    if (S.myAccount) return S.myAccount;
    try { const st = vuexStore() && vuexStore().state; const cands = [st && st.User, st && st.user, st && st.Login, st && st.userInfo, st && st.Account].filter(Boolean); for (const u of cands) { const v = u.account || u.email || (u.userInfo && (u.userInfo.account || u.userInfo.email)) || (u.info && (u.info.account || u.info.email)); if (v) return String(v); } } catch (e) { }
    try { const u = document.querySelector('.user_info .user_name'); const v = u && (u.getAttribute('title') || u.textContent || '').trim(); if (v) return v; } catch (e) { }
    return cfg.myAccount || '';
  }
  function exportLog() {
    let arr = []; try { arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch (e) { } if (!Array.isArray(arr)) arr = [];
    const head = ['Thời gian', 'Loại', 'Người dùng', 'Sàn', 'Shop', 'Khách', 'Nhóm SP', 'Tình huống đơn', 'Câu khách hỏi', 'Bot soạn', 'Nhân viên gửi thật', '% giống', 'Phương án', 'Đánh giá', 'AI', 'Ghi chú'];
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; // chặn Excel chạy ô như công thức
    const rows = [head.join(',')].concat(arr.map((r) => [r.time, r.loai || 'GỬI', r.nguoi, r.platform, r.shop, r.buyer, r.group, r.state, r.khachHoi, r.botSoan, r.nhanVienGui, r.sim, r.phuongAn, r.danhGia, r.ai, r.ghiChu].map(cell).join(',')));
    const blob = new Blob(['﻿' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tdg-duoke-nhat-ky-' + fmtTime(Date.now()).replace(/[^0-9]/g, '').slice(0, 12) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 1500);
  }

  // ===================== GỘP NHÓM (Claude dùng để lập kế hoạch, Cao duyệt trong chat rồi mới gửi lên Sheet) =====================
  function regroupPlan() {
    return KB.products.map((p) => ({ id: p.id, th: p.th, ten: p.ten, daban: p.daban, old: p.nhom0, nhom: p.nhom, loai: p.loai, unsure: !!p.unsure, changed: norm(p.nhom0) !== norm(p.nhom) || !!p.loai }));
  }
  function applyRegroup(items, groupRows) {
    return postHook({ kind: 'regroup', nguoi: userLabel(), items, groupRows: groupRows || KB.groups.map((g) => ({ th: g.th, nhom: g.nhom, nhomGop: g.loai ? 'LOẠI TRẦM: ' + g.loai : mapGroup(g.nhom) })) });
  }

  // ===================== GIAO DIỆN (Demo D) =====================
  // Bố cục 2.4 (Demo A): mắt chỉ nhìn vùng câu trả lời – chuyển khách, trạng thái AI, 3 phương án, nút Gửi nằm sát nhau.
  // MÀU = TRẠNG THÁI: tím = AI đang soạn · xanh = đã có câu · cam = có khách chờ · đỏ = chờ quá lâu/lỗi · xám = đang khoá · vàng nhạt = cần chú ý
  const css = `
#tdg{--ai:#7c3aed;--ai2:#c4b5fd;--ok:#14b8a6;--okd:#0f766e;--wait:#f97316;--late:#dc2626;--off:#cbd5e1;--att:#fef3c7;
position:fixed;right:14px;bottom:10px;z-index:999998;width:470px;max-width:calc(100vw - 28px);max-height:70vh;display:flex;flex-direction:column;background:#fff;border:2px solid var(--ok);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);font:14px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1f2937;box-sizing:border-box}
#tdg *{box-sizing:border-box}

#tdg #tdg-yd{margin:6px 0 2px;padding:6px;border:1.5px dashed #7c3aed;border-radius:8px;background:#faf5ff}
#tdg #tdg-zone.idle #tdg-yd{display:none}
#tdg #tdg-yd .ydr{display:flex;gap:6px;align-items:center}
#tdg #tdg-yd .ydr input{flex:1;min-width:0;border:1px solid #c4b5fd;border-radius:6px;padding:5px 7px;font-size:12px}
#tdg #tdg-danbtn{flex:none;border:1px solid #0f766e;background:#fff;color:#0f766e;border-radius:6px;padding:4px 7px;font-weight:600;font-size:11px;cursor:pointer}
#tdg #tdg-ydgo{flex:none;border:0;background:#7c3aed;color:#fff;border-radius:6px;padding:5px 9px;font-weight:600;font-size:12px;cursor:pointer}
#tdg #tdg-yd .ydk{display:flex;gap:5px;align-items:center;margin-top:5px;color:#5b21b6;font-size:11.5px}
#tdg #tdg-danbox{margin-top:6px;border:2px solid #0f766e;border-radius:10px;padding:8px;background:#fff}
#tdg #tdg-danbox .dh{display:flex;justify-content:space-between;color:#0f766e;font-size:13px}#tdg #tdg-danbox .dh a{cursor:pointer;color:#6b7280}
#tdg #tdg-danbox .dl{margin-top:6px;font-weight:600}
#tdg #tdg-danbox .dg{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:4px}
#tdg #tdg-danbox .dg label{display:flex;gap:4px;align-items:center;padding:4px 6px;border:1px solid #d1d5db;border-radius:6px;cursor:pointer}
#tdg #tdg-danbox .dg label:has(input:checked){border-color:#0f766e;background:#ecfdf5;font-weight:700}
#tdg #tdg-danbox .ds{color:#6b7280;font-size:11px;margin-top:4px}
#tdg #tdg-danbox textarea{width:100%;box-sizing:border-box;height:66px;margin-top:5px;border:1px solid #99f6e4;border-radius:7px;padding:5px;font-size:12px}
#tdg #tdg-danbox .db{display:flex;gap:6px;margin-top:6px}#tdg #tdg-danbox .db button{border:1px solid #d1d5db;background:#fff;border-radius:7px;padding:6px 10px;cursor:pointer}#tdg #tdg-danbox .db button:first-child{flex:1;border:0;background:#0f766e;color:#fff;font-weight:700}
#tdg .dnl .dr{border:1px solid #e5e7eb;border-radius:8px;padding:6px;margin-top:5px}#tdg .dnl .dr.off{opacity:.55}#tdg .dnl .tg{background:#0f766e;color:#fff;border-radius:5px;padding:1px 6px;font-size:10.5px;font-weight:700}#tdg .dnl .bt{display:flex;gap:6px;margin-top:4px}#tdg .dnl .bt a{border:1px solid #d1d5db;border-radius:5px;padding:1px 6px;cursor:pointer;font-size:11px}

#tdg.gon #tdg-alr,#tdg.gon .ctx,#tdg.gon .more,#tdg.gon .det,#tdg.gon #tdg-zst,#tdg.gon #tdg-fu,#tdg.gon #tdg-card,#tdg.gon #tdg-flag,#tdg.gon #tdg-km,#tdg.gon #tdg-fb,#tdg.gon .ft2,#tdg.gon .ft,#tdg.gon #tdg-ap,#tdg.gon #tdg-apd,#tdg.gon #tdg-acd{display:none !important}
#tdg.gon .wb{font-size:11px;padding:1px 8px}
#tdg.gon .nav{margin:4px 0} /* (1.3.2) chế độ gọn vẫn có hàng nút Trước + Khách chờ tiếp / Hết khách chờ */ /* (1.2.9) chế độ gọn vẫn nhấp nháy + hiện số khách chờ */
#tdg .adv{font-size:10px;font-weight:600;color:#cdeee4;border:1px solid rgba(255,255,255,.35);border-radius:6px;padding:1px 6px;cursor:pointer;white-space:nowrap;flex:0 0 auto}#tdg .adv:hover{background:rgba(255,255,255,.15);color:#fff}
#tdg.min .adv{display:none}
#tdg.min{width:auto;min-width:330px}
#tdg.s-wait{border-color:var(--wait)} /* (1.3.4) không nháy cả bảng nữa */
#tdg.s-late{border-color:var(--late)}
#tdg .nav .nx.tdg-nxb{animation:tdgNx 1s ease-in-out infinite,tdgNxR 3s ease-in-out infinite;background:#f97316 !important;color:#fff !important;border-color:#ea580c !important}
#tdg .nav .nx.tdg-nxb.late{animation:tdgNx .5s ease-in-out infinite,tdgNxR 3s ease-in-out infinite}
#tdg .nav .nx.tdg-nxb small{color:#fff !important}
@keyframes tdgNx{0%,100%{background:#f97316;box-shadow:0 0 0 0 rgba(249,115,22,.7)}50%{background:#fdba74;box-shadow:0 0 0 6px rgba(249,115,22,0)}}
@keyframes tdgNxR{0%,88%,100%{transform:translateX(0)}90%{transform:translateX(-3px)}92%{transform:translateX(3px)}94%{transform:translateX(-3px)}96%{transform:translateX(3px)}98%{transform:translateX(0)}}
#tdg.s-ai{animation:tdgA .5s ease-in-out infinite}
@keyframes tdgW{50%{border-color:var(--wait);box-shadow:0 0 0 5px #fdba74,0 10px 30px rgba(0,0,0,.18)}}
@keyframes tdgL{50%{border-color:var(--late);box-shadow:0 0 0 6px #fca5a5,0 10px 30px rgba(0,0,0,.18)}}
@keyframes tdgA{50%{border-color:var(--ai);box-shadow:0 0 0 5px var(--ai2),0 10px 30px rgba(0,0,0,.18)}}
#tdg .hd{display:flex;align-items:center;gap:8px;padding:6px 7px 6px 12px;background:var(--okd);color:#fff;border-radius:11px 11px 0 0;cursor:default;user-select:none;flex:0 0 auto}
#tdg.min .hd{border-radius:11px;cursor:pointer}
#tdg .hd b{font-size:14px;flex:1;white-space:nowrap}
#tdg .wb{display:none;font-size:12.5px;font-weight:800;background:var(--wait);color:#fff;padding:3px 10px;border-radius:999px;white-space:nowrap;cursor:pointer}
#tdg .wb.on{display:inline-block}#tdg .wb.red{background:var(--late)}
#tdg .aib{display:none;font-size:12px;font-weight:800;background:var(--ai);color:#fff;padding:3px 9px;border-radius:999px}
#tdg.min .aib.on{display:inline-block}
#tdg .mn{width:32px;height:32px;flex:0 0 32px;border-radius:8px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;cursor:pointer;border:0;color:#fff}
#tdg .bd{padding:6px 10px 8px;overflow:auto;flex:1 1 auto}
#tdg.min .bd{display:none}
#tdg .ctx{display:flex;flex-wrap:wrap;gap:5px}
#tdg .chip.xs{background:#ea580c;border-color:#ea580c;color:#fff;font-weight:700}#tdg .chip.xs.huy{background:#fdba74;border-color:#fdba74;color:#7c2d12}#tdg .xsd{flex-basis:100%;margin-top:4px;padding:6px 8px;border:1px solid #fed7aa;background:#fff7ed;border-radius:8px;font-size:12px;color:#7c2d12;line-height:1.5}#tdg .xsd small{color:#c2410c}
#tdg .chip{border:1px solid #e2e8f0;background:#f8fafc;border-radius:999px;padding:2px 9px;font-size:12px;color:#334155;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
#tdg .chip:hover{border-color:#be123c;background:#fff1f2}
#tdg .chip b{color:#0f172a}#tdg .chip.bad{border-color:var(--late);color:var(--late);font-weight:700}
#tdg .chip.att{background:var(--att);border-color:#f59e0b;color:#92400e;cursor:default}
#tdg .chip.fix{border-color:#f59e0b}
#tdg .upd{display:none;margin:4px 2px 2px;padding:6px 8px;border-radius:8px;background:#dbeafe;color:#1e3a8a;font-size:12px;font-weight:600;line-height:1.35}#tdg .upd.show{display:block}#tdg .mayw{display:none;margin:2px 2px;padding:5px 8px;border-radius:8px;background:#fee2e2;color:#991b1b;font-size:11.5px;font-weight:600;line-height:1.35}#tdg .mayw.show{display:block}#tdg .cfg .may{font-size:11.5px;margin-top:8px;padding:6px;border:1px solid #cbd5e1;border-radius:8px;line-height:1.5}#tdg .cfg .may .cu{color:#b91c1c;font-weight:600}#tdg .cfg .may .lau{color:#94a3b8}
#tdg .more{display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin:3px 2px 6px}
#tdg .more a{color:var(--okd);cursor:pointer;text-decoration:none;font-weight:600}
#tdg .det{display:none;border:1px solid #e2e8f0;border-radius:10px;padding:6px 9px;font-size:12px;color:#475569;margin-bottom:6px;line-height:1.6}
#tdg .det.show{display:block}#tdg .det b{color:#0f172a}
#tdg .det a.w{display:inline-block;background:#fff7ed;border:1px solid #fdba74;border-radius:999px;padding:0 8px;margin:1px 3px 1px 0;cursor:pointer;color:#7c2d12}
#tdg .nav{display:flex;gap:6px}
#tdg .nav button{border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:8px 10px;font-weight:700;font-size:13px;cursor:pointer;color:#1f2937}
#tdg .nav button{min-height:58px}
#tdg .nav .nx{font-size:19.5px;flex:1;background:#ea580c;border-color:#ea580c;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:8px}
#tdg .nav .nx small{font-size:16px;font-weight:600;opacity:.92;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .nav .nx.none{background:#f0fdf4;border-color:#86efac;color:#166534}
#tdg .nav button:disabled{opacity:.5;cursor:default}
#tdg .zone{margin:7px 0 6px;border-radius:12px;padding:6px;border:2.5px solid var(--ok)}
#tdg .zone.ai{border-color:var(--ai);animation:tdgZ .5s ease-in-out infinite}
@keyframes tdgZ{50%{box-shadow:0 0 0 4px var(--ai2)}}
#tdg .zone.idle{border-color:#e2e8f0}
#tdg .zst{display:flex;align-items:center;gap:8px;border-radius:8px;padding:6px 10px;font-weight:800;font-size:13px;background:#f1f5f9;color:#475569}
#tdg .zst.ai{background:#ede9fe;color:#5b21b6;font-size:14.5px}
#tdg .zst.ai .sec{margin-left:auto;font-size:22px;font-weight:900}
#tdg .zst.ai .dt{width:10px;height:10px;border-radius:50%;background:var(--ai);box-shadow:0 0 0 4px var(--ai2);animation:tdgD .5s infinite}
@keyframes tdgD{50%{opacity:.25}}
#tdg .zst.ok{background:#ccfbf1;color:#115e59}
#tdg .zst.sent{background:#e2e8f0;color:#334155}
#tdg .zst.err{background:#fee2e2;color:#991b1b}
#tdg .zst .h{margin-left:auto;font-weight:600;font-size:11.5px;opacity:.85;text-align:right}
#tdg .o{display:flex;gap:6px;margin-top:6px;align-items:stretch;border:1.5px solid #e2e8f0;border-radius:10px;padding:5px;cursor:pointer;background:#fff}
#tdg .o.cur{border-color:var(--okd);border-width:2.5px;background:#f0fdfa}
#tdg .o.dim{opacity:.45}#tdg .o.dim:hover{opacity:.85}
#tdg .o.sent{background:#f8fafc}
#tdg .o .k{width:32px;flex:0 0 32px;border-radius:8px;background:var(--okd);color:#fff;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;line-height:1.05;border:0;cursor:pointer}
#tdg .o .k small{font-size:9px;font-weight:600;opacity:.8}
#tdg .o .t{flex:1;min-width:0;display:flex;flex-direction:column}
#tdg .o .tg{font-size:11px;color:#64748b;font-weight:600;display:flex;gap:6px;align-items:center}
#tdg .o .tg .ts{color:#9a3412;background:#ffedd5;border-radius:999px;padding:0 6px}
#tdg .o .tg .inb{margin-left:auto;color:var(--okd);font-weight:800;display:none}#tdg .o.cur .tg .inb{display:inline}
#tdg .o textarea{border:0;outline:0;resize:none;background:transparent;font-family:inherit;font-size:14px;line-height:1.4;color:#1f2937;padding:1px 0;min-height:38px;overflow:hidden;cursor:text}
#tdg .o .s{width:60px;flex:0 0 60px;border:0;border-radius:8px;background:var(--okd);color:#fff;font-weight:800;font-size:13.5px;cursor:pointer}
#tdg .o .s:disabled{background:var(--off);color:#64748b;cursor:not-allowed}
#tdg .o.sk{cursor:default}#tdg .o.sk .k{background:var(--off)}
#tdg .o.sk .t{height:44px;border-radius:8px;background:linear-gradient(90deg,#f8fafc,#ede9fe,#f8fafc);background-size:200% 100%;animation:tdgS 1.2s linear infinite}
@keyframes tdgS{to{background-position:-200% 0}}
#tdg .o textarea.flash{animation:tdgF 1.6s ease-out 1}
@keyframes tdgF{0%{background:#ccfbf1}100%{background:transparent}}
#tdg .kmx{margin:0 0 6px;background:var(--att);border:1px solid #f59e0b;border-radius:10px;padding:5px 9px;font-size:12.5px;color:#78350f}
#tdg .kmx .ln{display:flex;gap:6px;align-items:center}
#tdg .kmx .ln span.q{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .kmx a{font-weight:800;color:var(--okd);cursor:pointer;white-space:nowrap}
#tdg .kmx a.x{color:#94a3b8;font-weight:600}
#tdg .kmx label{display:block;font-weight:600;margin:5px 0 2px;color:#92400e}
#tdg .kmx textarea{width:100%;border:1px solid #fcd34d;border-radius:8px;padding:5px 7px;font-family:inherit;font-size:13px;min-height:40px;resize:vertical;background:#fff}
#tdg .kmx .done{color:#166534;font-weight:700}
#tdg .flag{background:var(--att);border:1px solid #f59e0b;color:#92400e;border-radius:10px;padding:5px 9px;font-size:12.5px;margin:0 0 6px}
#tdg .ft{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px}
#tdg .ft .i{border:1px solid #e2e8f0;border-radius:8px;padding:4px 8px;font-size:12px;color:#475569;background:#fff;cursor:pointer}
#tdg .ft .i:hover{background:#f1f5f9}#tdg .ft .i:disabled{opacity:.45;cursor:default}
#tdg .ft .i.on{background:#ecfeff;border-color:var(--okd)}
#tdg .ft .sp{flex:1}#tdg .ft .hint{font-size:10.5px;color:#94a3b8;text-align:right;line-height:1.3}
#tdg .err{color:#b91c1c;font-size:12px;margin-top:4px;word-break:break-word;font-weight:600}
#tdg .fbx{margin:6px 0;border:1.5px solid #be123c;border-radius:12px;padding:9px 11px;background:#fff7f8}
#tdg .fbx h4{margin:0 0 7px;color:#9f1239;font-size:13.5px;display:flex;justify-content:space-between}
#tdg .opt{display:inline-block;border:1px solid #cbd5e1;border-radius:999px;padding:4px 11px;margin:0 5px 6px 0;font-size:12.5px;background:#fff;cursor:pointer}
#tdg .opt.on{background:var(--okd);color:#fff;border-color:var(--okd)}#tdg .opt.dis{opacity:.45;cursor:not-allowed}
#tdg .fbx select,#tdg .fbx input[type=text],#tdg .fbx textarea{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font-size:13px;margin:2px 0 8px;background:#fff;font-family:inherit}
#tdg .fbx textarea{min-height:54px;resize:vertical}
#tdg .fbx .hint{font-size:11.5px;color:#64748b;margin:-2px 0 8px}
#tdg .fbx label.ck{display:flex;gap:6px;align-items:center;font-size:12.5px;color:#334155;margin-bottom:8px}
#tdg .row{display:flex;gap:8px;margin-top:8px;align-items:center}
#tdg .b{flex:1;border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:9px 8px;font-size:13.5px;font-weight:700;text-align:center;cursor:pointer;color:#1f2937;white-space:nowrap}
#tdg .b.p{background:var(--okd);color:#fff;border-color:var(--okd)}
#tdg .cfg{display:none;position:fixed;right:14px;bottom:10px;z-index:999999;width:440px;max-width:calc(100vw - 28px);max-height:88vh;background:#fff;border:2px solid var(--okd);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.28);flex-direction:column;overflow:hidden}
#tdg .cfg.show{display:flex}
#tdg .cfg .ch2{display:flex;align-items:center;gap:8px;padding:9px 10px 9px 14px;background:var(--okd);color:#fff;font-weight:800;font-size:14px}
#tdg .cfg .ch2 span{flex:1}#tdg .cfg .ch2 .x{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;width:32px;height:30px;font-size:17px;font-weight:800;cursor:pointer}
#tdg .cfg .cb2{padding:9px 12px;overflow:auto;flex:1 1 auto;background:#f8fafc}
#tdg .cfg .cf2{padding:8px 12px;border-top:1px solid #e2e8f0;background:#fff;flex:0 0 auto}
#tdg .cfg .dirty{display:none;color:#b45309;font-size:12.5px;font-weight:700;margin-bottom:6px}#tdg .cfg.isdirty .dirty{display:block}
#tdg .cfg .ask{display:none;background:#fff7ed;border:1px solid #fdba74;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:13px;color:#7c2d12;font-weight:700}#tdg .cfg.asking .ask{display:block}
#tdg .cfg .lock{padding:16px 14px;text-align:center}#tdg .cfg .lock input{width:180px;text-align:center;font-size:18px;letter-spacing:4px;margin:8px auto}
#tdg .cfg .lock .no{color:#b91c1c;font-weight:700;font-size:12.5px;min-height:16px}
#tdg .cfg .sst{font-size:11.5px;color:#0f766e;font-weight:600;margin:-3px 0 6px 22px}
#tdg .rz{position:absolute;left:-5px;top:0;bottom:0;width:10px;cursor:ew-resize;z-index:3}
#tdg .rz:hover,#tdg .rz.on{background:linear-gradient(90deg,transparent 2px,var(--ok) 2px,var(--ok) 6px,transparent 6px)}
#tdg.min .rz{display:none}
#tdg .redo{display:block;width:100%;margin:6px 0 0;border:0;border-radius:10px;background:#7c3aed;color:#fff;font-weight:800;font-size:15px;padding:10px 8px;cursor:pointer;box-shadow:0 2px 6px rgba(124,58,237,.35)}
#tdg .redo:hover{background:#6d28d9}#tdg .redo:disabled{background:#c4b5fd;cursor:default;box-shadow:none}
#tdg.still{animation:none !important}#tdg.still.s-wait{border-color:var(--wait)}#tdg.still.s-late{border-color:var(--late)}#tdg.still.s-ai{border-color:var(--ai)}
[data-tdg-wait]{outline:2px solid rgba(220,38,38,.75) !important;outline-offset:-2px;border-radius:8px;background:rgba(254,226,226,.35) !important}[data-tdg-wait="late"]{outline-color:rgba(185,28,28,1) !important;outline-width:2.5px !important;background:rgba(254,202,202,.5) !important}
#tdg .ft2{display:flex;gap:8px;margin-top:8px}
#tdg .ft2 #tdg-fubtn{display:none}
#tdg .ft2 .i{flex:1;text-align:center;padding:9px 6px;font-size:14px;font-weight:700;border-radius:10px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#334155;cursor:pointer}
#tdg .ft2 .i.fu0{color:#64748b;font-weight:600}#tdg .ft2 .i.fuy{background:#fef3c7;border-color:#f59e0b;color:#92400e;font-weight:800}
#tdg .ft2 .i.on{background:#ecfeff;border-color:var(--okd)}#tdg .ft2 .i:disabled{opacity:.45;cursor:default}
#tdg .flag.red{background:#fee2e2;border-color:#dc2626;color:#991b1b;font-weight:700}
#tdg button,#tdg input,#tdg select,#tdg textarea{font-family:inherit}
#tdg .cfg label{font-size:12px;color:#475569;display:block}
#tdg .cfg input{width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:5px 6px;font-size:12.5px;margin:2px 0 6px}
#tdg .cfg label.ck{display:flex;gap:6px;align-items:center;margin-bottom:5px}#tdg .cfg label.ck input{width:auto;margin:0}
#tdg .cfg .kb{font-size:11.5px;color:#64748b;margin-top:6px;line-height:1.5}
#tdg .cfg .foot{font-size:11px;color:#94a3b8;margin-top:4px}#tdg .cfg .foot .who{color:var(--okd);cursor:pointer}
#tdg .lg{margin-top:6px;background:#0f172a;color:#cbd5e1;border-radius:8px;padding:4px 8px;font-size:10px;line-height:1.5;max-height:110px;overflow:auto}
#tdg .lg div{border-bottom:1px dashed #1e293b}
.tdg-flashbox{animation:tdgBox 1.2s ease-out 1 !important}
.tdg-blinkbox{animation:tdgBlink 1s ease-in-out infinite !important}
@keyframes tdgBlink{0%,100%{box-shadow:0 0 0 2px #14b8a6 inset}50%{background:#ccfbf1 !important;box-shadow:0 0 0 4px #0f766e inset}}
#tdg .nav .nx.me{background:#fff7ed;border-color:#fdba74;color:#9a3412}
@keyframes tdgBox{0%{background:#ccfbf1 !important;box-shadow:0 0 0 3px #14b8a6 inset}100%{background:transparent;box-shadow:none}}
#tdg .lg .err{color:#fca5a5;font-size:10px;margin:0;font-weight:400}#tdg .lg .ok{color:#86efac}#tdg .lg .warn{color:#fcd34d}
#tdg .cd{margin:0 0 6px;border:2px solid #f59e0b;border-radius:12px;background:#fffbeb;padding:6px 8px}
#tdg .cd .ch{display:flex;align-items:center;gap:6px;font-weight:800;color:#92400e;font-size:12.5px;margin-bottom:5px}
#tdg .cd .ch span{flex:1;min-width:0}#tdg .cd .ch i{font-style:normal;font-weight:600;font-size:11px;color:#b45309;white-space:nowrap}#tdg .cd .ch i.u{color:#c2410c}
#tdg .cd .cx{cursor:pointer;color:#94a3b8;font-weight:700;padding:0 4px}
#tdg .ci{display:flex;gap:7px;align-items:center;background:#fff;border:1px solid #fde68a;border-radius:10px;padding:5px;margin-bottom:5px}
#tdg .ci.best{border:2px solid var(--okd);background:#f0fdfa}#tdg .ci.sent{opacity:.6}
#tdg .ci img,#tdg .ci .ni{width:40px;height:40px;flex:0 0 40px;border-radius:7px;object-fit:cover;background:#f5efe6;display:flex;align-items:center;justify-content:center}
#tdg .ci .tx{flex:1;min-width:0;font-size:12px;line-height:1.35}
#tdg .ci .tx b{display:block;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px}
#tdg .ci .tx s{text-decoration:none;color:#64748b}
#tdg .ci .pr{color:#be123c;font-weight:700}
#tdg .ci .why{display:inline-block;margin-top:1px;font-size:10.5px;border-radius:999px;padding:0 7px;background:#dcfce7;color:#166534;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .ci .why.g{background:#f1f5f9;color:#475569}
#tdg .gb{flex:0 0 auto;border:0;border-radius:8px;background:var(--okd);color:#fff;font-weight:800;font-size:12.5px;padding:7px 9px;cursor:pointer;white-space:nowrap;line-height:1.15}
#tdg .gb small{display:block;font-size:9.5px;font-weight:600;opacity:.85}
#tdg .gb.o{background:#fff;color:var(--okd);border:1.5px solid var(--okd)}
#tdg .gb.done{background:#e2e8f0;color:#475569;cursor:default}#tdg .gb:disabled{cursor:default}
#tdg .cd .ce{font-size:12px;color:#92400e;padding:2px 2px 5px}#tdg .cd .ce.e{color:#b91c1c;font-weight:600}
#tdg .cd .cs{display:flex;gap:5px}
#tdg .cd .cs input{flex:1;min-width:0;border:1px solid #fcd34d;border-radius:8px;padding:5px 8px;font-size:12.5px;background:#fff;font-family:inherit}
#tdg .cd .cs button{border:1px solid #f59e0b;background:#fff;color:#92400e;border-radius:8px;font-weight:700;font-size:12px;padding:0 10px;cursor:pointer}
#tdg .tfu{display:block;margin-top:8px;border:1.5px solid #f59e0b;border-radius:12px;background:#fffbeb;padding:8px;font-size:12.5px}
#tdg .tfu .tfh{display:flex;gap:6px;align-items:center;margin-bottom:6px}#tdg .tfu .tfh b{color:#92400e;font-size:13.5px}#tdg .tfu .tfh span{flex:1;color:#a16207;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .tfu .tfh a{cursor:pointer;color:var(--okd);font-weight:700;white-space:nowrap}#tdg .tfu .tfh a.cx{color:#94a3b8;font-size:16px;padding:0 4px}
#tdg .tfu .tfr{display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #fde68a;border-radius:9px;padding:6px 8px;margin-bottom:5px}
#tdg .tfu .tfr .tx{flex:1;min-width:0;line-height:1.4;color:#475569;display:block}#tdg .tfu .tfr b{color:#0f172a;font-size:13px}#tdg .tfu .tfr s{text-decoration:none;color:#64748b}#tdg .tfu .tfr i{color:#64748b;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tdg .tfu .tfr .gb{background:#f59e0b}
#tdg .tfu .tfe{display:block;color:#a16207;font-size:11px;padding:3px 2px 0;line-height:1.4}
#tdg{position:fixed}
#tdg.min .hd{padding:9px 8px 9px 14px}
#tdg .mn{width:auto;flex:0 0 auto;height:34px;padding:0 10px;font-size:14px;white-space:nowrap}
#tdg .hd b{min-width:0;overflow:hidden;text-overflow:ellipsis}#tdg .hd{gap:6px}
#tdg .ap{flex:0 0 auto;font-size:12px;font-weight:800;padding:4px 10px;border-radius:999px;cursor:pointer;white-space:nowrap;border:1.5px solid rgba(255,255,255,.55);background:#94a3b8;color:#fff;display:inline-flex;align-items:center;gap:5px}
#tdg .ap i{font-style:normal;width:8px;height:8px;border-radius:50%;background:#fff;opacity:.85}
#tdg .ap.on{background:#16a34a;border-color:#bbf7d0}#tdg .ap.on i{animation:tdgD 1s infinite}
#tdg .ap.wait{background:#facc15;color:#422006;border-color:#fef08a}#tdg .ap.wait i{background:#422006}
#tdg .apd{display:none;position:absolute;right:8px;top:46px;z-index:5;width:300px;background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.22);padding:10px 12px;color:#1f2937;cursor:default}
#tdg .apd.show{display:block}#tdg .apd.up{top:auto;bottom:calc(100% + 6px)}
#tdg .apd h5{margin:0 0 8px;font-size:13px;display:flex;justify-content:space-between;align-items:center}
#tdg .apd h5 span{font-size:11.5px;font-weight:700;padding:1px 8px;border-radius:999px;background:#e2e8f0;color:#475569}
#tdg .apd h5 span.on{background:#dcfce7;color:#166534}#tdg .apd h5 span.wait{background:#fef9c3;color:#854d0e}
#tdg .apd .bb{display:flex;gap:8px;margin-bottom:9px}
#tdg .apd .bb button{flex:1;border:0;border-radius:10px;padding:11px 6px;font-size:15px;font-weight:800;cursor:pointer;background:#f1f5f9;color:#334155}
#tdg .apd .bb .o1.cur{background:#16a34a;color:#fff}#tdg .apd .bb .o0.cur{background:#475569;color:#fff}
#tdg .apd .rw{display:flex;align-items:center;gap:6px;font-size:12.5px;margin-bottom:6px;color:#334155}
#tdg .apd .rw input{width:62px;border:1px solid #cbd5e1;border-radius:7px;padding:4px 6px;font-size:13px;text-align:center;font-family:inherit}
#tdg .apd .rw input.bad{border-color:#dc2626;background:#fef2f2}
#tdg .apd .sv{font-size:12px;font-weight:700;color:#15803d;min-height:16px;opacity:0;transition:opacity .2s}#tdg .apd .sv.show{opacity:1}
#tdg .apd .nt{font-size:11px;color:#64748b;line-height:1.45;margin-top:4px;border-top:1px dashed #e2e8f0;padding-top:6px}
#tdg .acd{font-size:12px;font-weight:700;color:#166534;padding:3px 8px 1px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#tdg .acd.wait{color:#854d0e}#tdg .acd.no{color:#64748b;font-weight:600}#tdg .acd.go{color:#b91c1c}
#tdg .acd a{color:#64748b;font-weight:600;text-decoration:underline;cursor:pointer}
#tdg .alr{background:#dc2626;color:#fff;border-radius:10px;padding:7px 10px;margin-bottom:6px;font-size:13px;font-weight:700;display:flex;gap:8px;align-items:flex-start}
#tdg .alr span{flex:1}#tdg .alr a{cursor:pointer;opacity:.85;font-weight:800;padding:0 3px}
#tdg .o .tg .dy{color:#fff;background:#15803d;border-radius:999px;padding:0 7px;font-weight:800}`;
  let panel, els = {};
  function buildUi() {
    const st = document.createElement('style'); st.id = 'tdg-style'; st.textContent = css; document.head.appendChild(st);
    // bản 2.4 đổi bố cục → đưa panel về góc dưới bên phải (vùng Cao chọn) 1 lần
    if (cfg.layout !== 24) { cfg.layout = 24; saveCfg(); }
    if (cfg.pos) { delete cfg.pos; saveCfg(); } // (1.0) panel luôn cố định góc phải dưới, không kéo thả nữa
    panel = document.createElement('div'); panel.id = 'tdg';
    if (cfg.minimized) panel.classList.add('min');
    if (!cfg.adv) panel.classList.add('gon'); // (1.2.8) mặc định chế độ gọn; "Bản nâng cao" nhớ theo từng máy
    const PW_MIN = 360, pwMax = () => Math.min(980, window.innerWidth - 28);
    panel.style.width = Math.max(PW_MIN, Math.min(pwMax(), Number(cfg.panelW) || 470)) + 'px';
    panel.innerHTML = `<div class="rz" id="tdg-rz" title="Kéo để co giãn độ rộng panel"></div>
      <div class="hd"><b>${TITLE}</b><span class="aib" id="tdg-aib">AI…</span><span class="wb" id="tdg-wb" title="Bấm để mở khách chờ tiếp theo (Alt+W)"></span><span class="ap" id="tdg-ap" title="Tự động trả lời – bấm để bật/tắt, chỉnh giờ"${IS_CHAT ? ' style="display:none"' : ''}><i></i><em style="font-style:normal" id="tdg-apt">Tự động</em></span><span class="adv" id="tdg-adv" title="Bấm để hiện/ẩn đầy đủ các phần của bot">Bản nâng cao ▸</span><button class="mn" id="tdg-min" title="Thu gọn / mở rộng">▾ Thu gọn</button>
        <div class="apd" id="tdg-apd">
          <h5>Tự động trả lời <span id="tdg-apst">Đang tắt</span></h5>
          <div class="bb"><button class="o1" id="tdg-apon">▶ Mở</button><button class="o0" id="tdg-apoff">■ Tắt</button></div>
          <div class="rw">Giờ tự động: từ <input id="tdg-apfrom" placeholder="19:00"> đến <input id="tdg-apto" placeholder="24:00"></div>
          <div class="rw">Tự gửi sau: <input id="tdg-apsure" type="number" min="1" max="120"> phút (câu chắc chắn)</div>
          <div class="rw">và <input id="tdg-apguess" type="number" min="1" max="240"> phút (câu tự suy)</div>
          <div class="sv" id="tdg-apsv">✓ Đã lưu</div>
          <div class="nt">Bạn vẫn gửi tay như cũ. Bot chỉ tự gửi phương án 1 khi hết giờ đếm mà chưa ai gửi. Không bao giờ tự gửi khi khách hỏi về giá, khuyến mãi, còn hàng, đơn hàng, giao hàng, đổi trả, bảo hành, khiếu nại, hoặc cần chuyển người. 5 giờ không ai đụng máy thì tự tắt.</div>
        </div></div>
      <div class="bd">
        <div id="tdg-alr"></div>
        <div class="ctx" id="tdg-ctx"></div>
        ${IS_CHAT ? '' : '<div class="more"><span>bấm vào ô để sửa nếu bot hiểu sai</span><a id="tdg-detbtn">chi tiết ▾</a></div>'}
        <div class="det" id="tdg-det"></div>
        <div class="nav"><button id="tdg-prev" title="Quay lại khách vừa xem (Alt+Q)">◂ Trước</button><button class="nx" id="tdg-next" title="Mở khách đang chờ tiếp theo (Alt+W)"></button></div>
        <div class="zone idle" id="tdg-zone"><div class="zst" id="tdg-zst"></div><button class="redo" id="tdg-redo" title="Bot soạn lại 3 câu khác (Alt+R)">↻ Soạn lại 3 câu khác</button><div class="acd" id="tdg-acd" style="display:none"></div><div id="tdg-lines"></div>${IS_CHAT ? '' : '<div id="tdg-yd"><div class="ydr"><button type="button" id="tdg-danbtn" title="Dặn bot cho lần sau">✎ Dặn</button><input id="tdg-ydin" placeholder="Bot hiểu sai? Gõ ý đúng rồi Enter để soạn lại 3 câu"><button type="button" id="tdg-ydgo">↻ Soạn lại</button></div><label class="ydk"><input type="checkbox" id="tdg-ydmem"> Nhớ cho lần sau (lưu thành lời dặn)</label></div><div id="tdg-danbox" style="display:none"><div class="dh"><b>✎ Dặn bot cho lần sau</b><a id="tdg-danx">✕</a></div><div class="dl">Áp dụng cho:</div><div class="dg"><label><input type="radio" name="tdg-dpv" value="tinhhuong" checked> Tình huống này</label><label><input type="radio" name="tdg-dpv" value="sanpham"> Sản phẩm này</label><label><input type="radio" name="tdg-dpv" value="khach"> Chỉ khách này</label><label><input type="radio" name="tdg-dpv" value="moi"> Mọi tin nhắn</label></div><div class="ds" id="tdg-dansc"></div><textarea id="tdg-dantx" placeholder="Viết lời dặn, VD: khách hỏi … thì trả lời …"></textarea><div class="db"><button type="button" id="tdg-dansave">Lưu dặn + soạn lại</button><button type="button" id="tdg-danclose">Đóng</button></div></div>'}</div>
        <div id="tdg-fu"></div>
        <div id="tdg-card"></div>
        <div id="tdg-flag"></div>
        <div id="tdg-km"></div>
        <div id="tdg-fb"></div>
        <div class="ft2"><button class="i fu0" id="tdg-fubtn" title="Khách chưa mua, im lặng sau tin của Shop – bấm để xem danh sách">🕓 Chăm sóc lại (0)</button><button class="i" id="tdg-cardbtn" title="Mở/đóng khung gửi thẻ sản phẩm (Alt+5 gửi thẻ số 1)">📦 Thẻ SP</button></div>
        <div class="ft">${IS_CHAT ? '' : '<button class="i" id="tdg-up" title="Bot soạn tốt">👍 Tốt</button><button class="i" id="tdg-down" title="Báo câu trả lời sai">👎 Sai</button>'}<span class="sp"></span><span class="hint" title="Alt+1/2/3 điền phương án · Enter gửi · Alt+4 mở & soạn khách chăm sóc lại · Alt+5 gửi thẻ SP số 1 · Alt+R soạn lại · Alt+W/Q chuyển khách · Alt+K cấu hình">Alt+R · Alt+W/Q · Alt+K</span>${IS_CHAT ? '' : '<button class="i" id="tdg-cfgbtn" title="Cấu hình, bật/tắt, nhật ký (Alt+K)">⚙</button>'}</div>
        <div class="err" id="tdg-err"></div>
        <div class="upd" id="tdg-upd"></div>
        ${IS_CHAT ? '' : '<div class="mayw" id="tdg-mayw" title="Máy Cao: máy nào chưa lên bản mới (đọc tab DUOKE – MÁY)"></div>'}
      </div>
      <div class="cfg" id="tdg-cfg">
        <div class="ch2"><span>⚙ Cấu hình ${TITLE}</span><button class="x" id="tdg-cfgx" title="Đóng (Alt+K)">✕</button></div>
        <div class="lock" id="tdg-lock" style="display:none"><div>Nhập mật khẩu để mở cấu hình</div><input type="password" id="tdg-pw" autocomplete="off" inputmode="numeric" maxlength="6" placeholder="6 số"><div class="no" id="tdg-pwno"></div><div class="row" style="justify-content:center"><button class="b p" id="tdg-pwok" style="flex:0 0 140px">Mở</button></div></div>
        <div class="cb2" id="tdg-cb2">
          <label class="ck"><input type="checkbox" id="tdg-auto"> Tự soạn tiếp khi khách đang mở nhắn thêm (mở khách lần đầu và soạn nền vẫn soạn)</label>
          <label class="ck"><input type="checkbox" id="tdg-autofill"> Tự điền phương án 1 vào ô chat</label>
          <label class="ck"><input type="checkbox" id="tdg-bg"> Soạn nền cho khách chưa đọc (trên máy này)</label>
          <label class="ck"><input type="checkbox" id="tdg-blink"> Panel nhấp nháy theo trạng thái</label>
          <label class="ck"><input type="checkbox" id="tdg-img"> Đọc ảnh khách gửi</label>
          <div class="adm">
          <label class="ck"><input type="checkbox" id="tdg-scan"> Máy này là MÁY QUÉT khách cần chăm sóc lại + thống kê chốt đơn (CHỈ bật trên 1 máy)</label>
          <div class="sst" id="tdg-scanst"></div>
          <label class="ck"><input type="checkbox" id="tdg-autokb"> Tự lưu câu hỏi mới vào bộ não (khi chạy tự động; tắt = bấm tay)</label>
          <label>Tên người dùng (ghi vào nhật ký)</label><input id="tdg-user" placeholder="vd: Cao, Mỹ Ty…">
          </div>
          <label>API key Gemini</label><input type="password" id="tdg-key" placeholder="dán key vào đây">
          <label>Model</label><input id="tdg-model">
          <label>Link Sheet đã xuất bản (pubhtml)</label><input id="tdg-sheet">
          <label>Webhook Apps Script (nhật ký + phản hồi)</label><input id="tdg-hook" placeholder="để trống nếu chưa có">
          <div class="adm"><label>Tên thẻ Duoke khi chuyển người</label><input id="tdg-tag"></div>
          <label>Khách chờ quá (phút) thì nút Khách chờ tiếp nháy nhanh</label><input id="tdg-waitmin" type="number" min="1">
          <div class="rtb" style="margin-top:8px;padding:6px;border:1px solid #f59e0b;border-radius:8px;background:#fffbeb"><b>Đường truyền AI</b>
          ${IS_CHAT ? '<div style="font-size:11px;color:#6b7280">Đường chính/dự phòng do máy Cao chọn.</div>' : '<label>Chọn đường truyền</label><select id="tdg-rtmain"><option value="gemini">Chính: Gemini – Dự phòng: Claude</option><option value="claude">Chính: Claude – Dự phòng: Gemini</option></select>'}
          <label>Khoá Claude (dán riêng trên máy này)</label><input type="password" id="tdg-ckey" placeholder="sk-ant-…">
          <label>Mô hình Claude</label><input id="tdg-cmodel">
          ${IS_CHAT ? '' : '<label>Giới hạn Claude: mỗi máy / cả hệ thống (lượt/ngày)</label><div style="display:flex;gap:6px"><input id="tdg-clim1" type="number" min="1"><input id="tdg-clim2" type="number" min="1"></div>'}
          <div id="tdg-cstat" style="font-size:11.5px;margin-top:5px"></div></div>
          ${IS_CHAT ? '' : '<div class="npw" id="tdg-npw" style="margin-top:8px;padding:6px;border:1px solid #6366f1;border-radius:8px;background:#eef2ff"><b>Mật khẩu cấu hình máy nhân sự (1.3.10)</b><div style="font-size:11px;color:#6b7280">Gõ mật khẩu mới 2 lần (đúng 6 số). Bot chỉ gửi MÃ KHOÁ lên Sheet tab ĐƯỜNG TRUYỀN, không gửi mật khẩu.</div><input type="password" id="tdg-npw1" autocomplete="new-password" inputmode="numeric" maxlength="6" placeholder="6 số"><input type="password" id="tdg-npw2" autocomplete="new-password" inputmode="numeric" maxlength="6" placeholder="gõ lại 6 số" style="margin-top:4px"><div class="row" style="margin-top:4px"><button type="button" class="b" id="tdg-npwok">Đặt mật khẩu mới</button></div><div id="tdg-npwst" style="font-size:11.5px;margin-top:4px"></div><div style="margin-top:6px;border-top:1px dashed #a5b4fc;padding-top:4px"><b>Mã quản trị máy Cao</b> <span id="tdg-qtst" style="font-size:11.5px"></span><div style="font-size:11px;color:#6b7280">Chỉ máy có mã này mới đổi được mật khẩu và cài đặt chung trên Sheet. Máy Cao thứ 2: bấm Chép mã ở máy Cao đã có quyền, dán vào đây.</div><input type="password" id="tdg-qtin" autocomplete="off" placeholder="dán mã quản trị"><div class="row" style="margin-top:4px"><button type="button" class="b" id="tdg-qtok">Dùng mã này</button><button type="button" class="b" id="tdg-qtcp">Chép mã máy này</button></div></div></div>'}
          ${IS_CHAT ? '' : '<div style="margin-top:8px"><b>Lời dặn của Cao</b><div style="font-size:11px;color:#6b7280">Ưu tiên hơn mọi thứ bot tự học. Lưu trên máy này + Sheet tab LỜI DẶN.</div><div class="dnl" id="tdg-danlist"></div></div>'}
          <label>Cỡ bảng popup (50%–120%)</label><div style="display:flex;align-items:center;gap:8px"><button type="button" id="tdg-szm" style="width:34px">−</button><b id="tdg-szv" style="min-width:48px;text-align:center"></b><button type="button" id="tdg-szp" style="width:34px">+</button></div>
          <div class="adm">
          ${IS_CHAT ? '' : '<div class="may" id="tdg-may"></div>'}
          <div class="kb" id="tdg-kb"></div>
          <div class="foot" id="tdg-foot"></div>
          <div class="lg" id="tdg-log"></div>
          </div>
        </div>
        <div class="cf2" id="tdg-cf2">
          <div class="ask">Bạn có thay đổi chưa lưu. Lưu trước khi đóng?<div class="row" style="margin-top:6px"><button class="b p" id="tdg-askok">✓ Lưu rồi đóng</button><button class="b" id="tdg-askno">Bỏ thay đổi</button></div></div>
          <div class="dirty">● Bạn vừa thay đổi – nhớ bấm Lưu cấu hình</div>
          <div class="row" style="margin-top:0"><button class="b p" id="tdg-save">✓ Lưu cấu hình</button><button class="b" id="tdg-reload">⟳ Tải lại kho</button>${IS_CHAT ? '' : '<button class="b" id="tdg-export">⬇ Xuất nhật ký</button>'}</div>
        </div>
      </div>`;
    document.body.appendChild(panel);
    window.addEventListener('resize', () => { if (!panel.classList.contains('min')) panel.style.width = Math.max(PW_MIN, Math.min(pwMax(), Number(cfg.panelW) || 470)) + 'px'; });
    const $ = (id) => panel.querySelector('#' + id);
    els = { mayw: $('tdg-mayw'), may: $('tdg-may'), aib: $('tdg-aib'), wb: $('tdg-wb'), ctx: $('tdg-ctx'), det: $('tdg-det'), detbtn: $('tdg-detbtn'), zone: $('tdg-zone'), zst: $('tdg-zst'), flag: $('tdg-flag'), linesBox: $('tdg-lines'), km: $('tdg-km'), opt: [], fb: $('tdg-fb'), err: $('tdg-err'), log: $('tdg-log'), kb: $('tdg-kb'), foot: $('tdg-foot'), auto: $('tdg-auto'), autofill: $('tdg-autofill'), bg: $('tdg-bg'), blink: $('tdg-blink'), img: $('tdg-img'), autokb: $('tdg-autokb'), cfg: $('tdg-cfg'), user: $('tdg-user'), key: $('tdg-key'), model: $('tdg-model'), sheet: $('tdg-sheet'), hook: $('tdg-hook'), tag: $('tdg-tag'), waitmin: $('tdg-waitmin'), up: $('tdg-up'), down: $('tdg-down'), redo: $('tdg-redo'), min: $('tdg-min'), prev: $('tdg-prev'), next: $('tdg-next'), card: $('tdg-card'), cardbtn: $('tdg-cardbtn'), fu: $('tdg-fu'), fubtn: $('tdg-fubtn'), scan: $('tdg-scan'), scanst: $('tdg-scanst'), cfgx: $('tdg-cfgx'), lock: $('tdg-lock'), cb2: $('tdg-cb2'), cf2: $('tdg-cf2'), ap: $('tdg-ap'), apt: $('tdg-apt'), apd: $('tdg-apd'), acd: $('tdg-acd'), alr: $('tdg-alr'), upd: $('tdg-upd') };
    setupAutoUi($);
    // ---- (1.0) CẤU HÌNH: cửa sổ nổi riêng, ô tích luôn đúng trạng thái thật, nút Lưu đọc lại MỌI ô, nhắc khi chưa lưu ----
    if (IS_CHAT) panel.querySelectorAll('.cfg .adm').forEach((d) => { d.style.display = 'none'; });
    const fillCfg = () => {
      els.auto.checked = !!cfg.autoSuggest; els.autofill.checked = !!cfg.autoFill; els.bg.checked = !!cfg.bgDraft; els.blink.checked = !!cfg.blink; els.img.checked = !!cfg.readImages; els.autokb.checked = !!cfg.autoSaveKB; els.scan.checked = !!cfg.scanFollow;
      rtFill(); els.user.value = cfg.userName || ''; els.key.value = cfg.geminiKey; els.model.value = cfg.model; els.sheet.value = cfg.sheetPub; els.hook.value = cfg.logWebhook; els.tag.value = cfg.escalateTag; els.waitmin.value = cfg.waitMin;
      els.cfg.classList.remove('isdirty', 'asking');
    };
    fillCfg();
    const cfgOpen = () => els.cfg.classList.contains('show');
    const cfgShow = (on) => { if (!on && IS_CHAT) S.cfgUnlocked = false; if (on && !IS_CHAT) { const st = $('tdg-npwst'); if (st && !st.dataset.busy) st.textContent = 'Máy nhân sự đang dùng: ' + (pwCode() ? 'mật khẩu mới (mã khoá trên Sheet)' : 'mật khẩu cũ'); } els.cfg.classList.toggle('show', on); const b = $('tdg-cfgbtn'); if (b) b.classList.toggle('on', on); if (on) { fillCfg(); els.lock.style.display = IS_CHAT && !S.cfgUnlocked ? '' : 'none'; els.cb2.style.display = els.cf2.style.display = IS_CHAT && !S.cfgUnlocked ? 'none' : ''; if (IS_CHAT && !S.cfgUnlocked) { $('tdg-pw').value = ''; $('tdg-pwno').textContent = ''; setTimeout(() => $('tdg-pw').focus(), 50); } } };
    const applyCfg = () => {
      rtApply();
      const was = { scan: !!cfg.scanFollow, bg: !!cfg.bgDraft, kb: !!cfg.autoSaveKB };
      cfg.autoSuggest = els.auto.checked; cfg.autoFill = els.autofill.checked; cfg.bgDraft = els.bg.checked; cfg.blink = els.blink.checked; cfg.readImages = els.img.checked;
      if (!IS_CHAT) { cfg.autoSaveKB = els.autokb.checked; cfg.scanFollow = els.scan.checked; cfg.userName = els.user.value.trim(); cfg.escalateTag = els.tag.value.trim() || DEFAULTS.escalateTag; }
      cfg.geminiKey = els.key.value.trim(); cfg.model = els.model.value.trim() || DEFAULTS.model; cfg.sheetPub = els.sheet.value.trim() || DEFAULTS.sheetPub; cfg.logWebhook = els.hook.value.trim(); cfg.waitMin = Number(els.waitmin.value) || DEFAULTS.waitMin;
      saveCfg(); TAGS = null; els.cfg.classList.remove('isdirty', 'asking');
      logLine('Đã lưu cấu hình (' + ['tự soạn ' + (cfg.autoSuggest ? 'bật' : 'tắt'), 'soạn nền ' + (cfg.bgDraft ? 'bật' : 'tắt'), IS_CHAT ? '' : 'máy quét ' + (cfg.scanFollow ? 'BẬT' : 'tắt'), IS_CHAT ? '' : 'tự lưu bộ não ' + (cfg.autoSaveKB ? 'bật' : 'tắt')].filter(Boolean).join(' · ') + ')', 'ok');
      if (!was.scan && cfg.scanFollow) setTimeout(() => fuScan(true), 3000);
      if (!was.bg && cfg.bgDraft) bgTick();
      if (!KB.loadedAt) reloadKB(); render();
    };
    const cfgClose = () => { if (els.cfg.classList.contains('isdirty')) { els.cfg.classList.add('asking'); return; } cfgShow(false); render(); };
    const toggleCfg = () => { if (cfgOpen()) cfgClose(); else cfgShow(true); };
    els.cb2.addEventListener('input', () => els.cfg.classList.add('isdirty')); els.cb2.addEventListener('change', () => els.cfg.classList.add('isdirty'));
    els.cfgx.onclick = cfgClose;
    $('tdg-askok').onclick = () => { applyCfg(); cfgShow(false); render(); };
    $('tdg-askno').onclick = () => { fillCfg(); cfgShow(false); render(); };
    $('tdg-save').onclick = () => { applyCfg(); cfgShow(false); };
    $('tdg-reload').onclick = () => reloadKB(true);
    if ($('tdg-export')) $('tdg-export').onclick = exportLog;
    const cfgBtn = $('tdg-cfgbtn'); if (cfgBtn) cfgBtn.onclick = toggleCfg;
    const tryPw = async () => { const now = Date.now(); if ((S.pwWait || 0) > now) { $('tdg-pwno').textContent = 'Nhập sai nhiều lần, chờ ' + Math.ceil((S.pwWait - now) / 1000) + ' giây rồi thử lại'; return; } const v = $('tdg-pw').value.trim(); let ok = false; try { ok = await pwOk(v); } catch (e) { ok = false; } if (ok) { S.pwBad = 0; S.cfgUnlocked = true; logLine('Đã mở cấu hình (có mật khẩu)', ''); cfgShow(true); } else { S.pwBad = (S.pwBad || 0) + 1; if (S.pwBad >= 5) { S.pwBad = 0; S.pwWait = Date.now() + 60000; } $('tdg-pwno').textContent = S.pwWait > Date.now() ? 'Nhập sai 5 lần, chờ 60 giây rồi thử lại' : 'Mật khẩu chưa đúng'; $('tdg-pw').value = ''; $('tdg-pw').focus(); } }; // (1.3.9) mã khoá PBKDF2 từ Sheet; sai 5 lần thì chờ 60 giây
    if (!IS_CHAT) { const npw = $('tdg-npw'); ['input', 'change'].forEach((ev) => npw.addEventListener(ev, (e) => e.stopPropagation())); $('tdg-npwok').onclick = async () => { const st = $('tdg-npwst'), a = $('tdg-npw1').value.trim(), b = $('tdg-npw2').value.trim(); if (!/^\d{6}$/.test(a)) { st.textContent = 'Mật khẩu cần đúng 6 số'; return; } if (S.qt && S.qt.cuaMay === false) { st.textContent = 'Máy này chưa có mã quản trị nên Sheet sẽ không nhận. Dán mã quản trị của máy Cao vào ô bên dưới trước.'; return; } if (a !== b) { st.textContent = 'Hai lần gõ chưa giống nhau'; return; } if (!cfg.logWebhook) { st.textContent = 'Chưa có Webhook Apps Script nên chưa ghi lên Sheet được'; return; } st.dataset.busy = '1'; st.textContent = 'Đang tạo mã khoá…'; try { const code = await pwMake(a); if (!(await pwOkWith(a, code))) throw new Error('mã khoá tạo ra không khớp'); sheetSet(PW_ROW, code); KB.route = { ...(KB.route || {}), pw: code }; try { localStorage.setItem(PW2_KEY, code); } catch (e) { } $('tdg-npw1').value = $('tdg-npw2').value = ''; st.textContent = '✓ Đã gửi mã khoá lên Sheet (tab ĐƯỜNG TRUYỀN, dòng "' + PW_ROW + '"). Máy nhân sự đổi sang mật khẩu mới khi tải lại trang hoặc tự tải lại kho (tối đa 30 phút).'; logLine('Đã đặt mật khẩu cấu hình mới cho máy nhân sự (mã khoá gửi lên Sheet)', 'ok'); } catch (e) { st.textContent = 'Lỗi tạo mã khoá: ' + e.message; } delete st.dataset.busy; }; }
    if (!IS_CHAT) { $('tdg-qtok').onclick = async () => { const v = $('tdg-qtin').value.trim(); if (v.length < 20) { $('tdg-qtst').textContent = 'mã chưa đúng'; return; } try { localStorage.setItem(QT_KEY, v); } catch (e) { } $('tdg-qtin').value = ''; await qtStart(); }; $('tdg-qtcp').onclick = async () => { const t = qtGet(); if (!t) { $('tdg-qtst').textContent = 'máy này chưa có mã'; return; } try { await navigator.clipboard.writeText(t); $('tdg-qtst').textContent = '✓ đã chép, dán vào máy Cao kia'; } catch (e) { $('tdg-qtst').textContent = 'không chép được'; } }; qtRender(); } // (1.3.10)
    $('tdg-pwok').onclick = tryPw; $('tdg-pw').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tryPw(); } });
    S.toggleCfg = toggleCfg;
    // thu gọn: bấm nút hoặc bấm vào cả thanh để mở lại; panel luôn ở góc phải dưới
    const applyW = () => { panel.style.width = panel.classList.contains('min') ? '' : Math.max(PW_MIN, Math.min(pwMax(), Number(cfg.panelW) || 470)) + 'px'; };
    const toggleMin = () => { panel.classList.toggle('min'); cfg.minimized = panel.classList.contains('min'); els.min.textContent = cfg.minimized ? '▴ Mở rộng' : '▾ Thu gọn'; applyW(); saveCfg(); render(); };
    applyW();
    els.min.textContent = cfg.minimized ? '▴ Mở rộng' : '▾ Thu gọn';
    els.min.onclick = (e) => { e.stopPropagation(); toggleMin(); };
    { const adv = $('tdg-adv'); const setAdv = () => { panel.classList.toggle('gon', !cfg.adv); adv.textContent = cfg.adv ? '◂ Bản gọn' : 'Bản nâng cao ▸'; };
      setAdv(); adv.onclick = (e) => { e.stopPropagation(); cfg.adv = !cfg.adv; saveCfg(); setAdv(); render(); }; } // (1.2.8)
    els.wb.onclick = (e) => { e.stopPropagation(); nextWaiting(); };
    const hd = panel.querySelector('.hd');
    hd.addEventListener('click', (e) => { if (panel.classList.contains('min') && e.target !== els.min && e.target !== els.wb && !e.target.closest('#tdg-ap') && !e.target.closest('#tdg-apd')) toggleMin(); });
    // (1.0) kéo mép trái để co giãn độ rộng
    const rz = $('tdg-rz'); let rs = null;
    const zf = () => Number(panel.style.zoom) || 1; // (applyScale) panel có zoom = cfg.panelScale → đổi px màn hình sang px CSS của panel
    rz.addEventListener('mousedown', (e) => { rs = { x: e.clientX, z: zf(), w: parseFloat(panel.style.width) || panel.getBoundingClientRect().width / zf() }; rz.classList.add('on'); document.body.style.userSelect = 'none'; e.preventDefault(); });
    window.addEventListener('mousemove', (e) => { if (!rs) return; const w = Math.max(PW_MIN, Math.min(pwMax(), rs.w + (rs.x - e.clientX) / rs.z)); panel.style.width = w + 'px'; });
    window.addEventListener('mouseup', () => { if (!rs) return; rs = null; rz.classList.remove('on'); document.body.style.userSelect = ''; cfg.panelW = Math.round(parseFloat(panel.style.width) || panel.getBoundingClientRect().width / zf()); saveCfg(); });
    if (els.detbtn) els.detbtn.onclick = () => { els.det.classList.toggle('show'); els.detbtn.textContent = els.det.classList.contains('show') ? 'thu gọn ▴' : 'chi tiết ▾'; render(); };
    els.redo.onclick = () => { if (S.active) resuggest(); else { S.err = 'Chưa mở hội thoại nào'; render(); } };
    els.cardbtn.onclick = toggleCard;
    els.fubtn.onclick = () => { return; S.fuOpen = !S.fuOpen; if (S.fuOpen) { fuLoadShared(); setTimeout(() => els.fu.scrollIntoView({ block: 'nearest' }), 80); } render(); };
    els.prev.onclick = prevConv; els.next.onclick = nextWaiting;
    // (1.3.4) cỡ bảng popup – mỗi lần bấm ±5%, nhớ theo máy
    const applyScale = () => { const v = Math.min(1.2, Math.max(0.5, Math.round((Number(cfg.panelScale) || 0.9) * 20) / 20)); cfg.panelScale = v; panel.style.zoom = String(v); const sv = document.getElementById('tdg-szv'); if (sv) sv.textContent = Math.round(v * 100) + '%'; };
    const stepScale = (d) => { cfg.panelScale = Math.round(((Number(cfg.panelScale) || 0.9) + d) * 20) / 20; applyScale(); saveCfg(); };
    try { wireDan(); } catch (e) { } // (1.3.6)
    { const m = document.getElementById('tdg-szm'), p = document.getElementById('tdg-szp'); if (m) m.onclick = (e) => { e.preventDefault(); stepScale(-0.05); }; if (p) p.onclick = (e) => { e.preventDefault(); stepScale(0.05); }; }
    applyScale();
    if (els.up) { els.up.onclick = rateGood; els.down.onclick = () => openFb('cau'); }
    els.foot.onclick = (e) => { if (e.target.classList.contains('who')) els.user.focus(); };
    S.syncCfgBoxes = () => { if (!cfgOpen()) fillCfg(); };
    window.addEventListener('keydown', onKey, true);
    // (1.1) đang gõ trong ô chat Duoke → panel không nhấp nháy (30 giây sau khi ngừng gõ mới nháy lại)
    window.addEventListener('keydown', (e) => { const t = e.target; if (t && /TEXTAREA|INPUT/.test(t.tagName) && !t.closest('#tdg')) { S.typingAt = Date.now(); if (!S._typingRender) S._typingRender = setTimeout(() => { S._typingRender = null; render(); }, 300); } }, true);
    panel.addEventListener('click', (e) => {
      const t = e.target.closest('[data-act]'); if (!t) return; S.fbForce = true;
      const act = t.dataset.act, val = t.dataset.val;
      if (act === 'sai') openFb(val);
      else if (act === 'xshop') { S.xshopOpen = !S.xshopOpen; render(); } // (1.3.15)
      else if (act === 'fbclose') { S.fb = null; render(); }
      else if (act === 'pick' && S.fb) { S.fb.pick = val; render(); }
      else if (act === 'pickprod' && S.fb) { S.fb.pickId = val; render(); }
      else if (act === 'scope' && S.fb && !t.classList.contains('dis')) { S.fb.scope = val; render(); }
      else if (act === 'reason' && S.fb) { const r = S.fb.reasons; const i = r.indexOf(val); if (i >= 0) r.splice(i, 1); else r.push(val); render(); }
      else if (act === 'fbsend') submitFb(false);
      else if (act === 'fbredo') submitFb(true);
      else if (act === 'wait') { const w = S.waiting.find((x) => x.convId === val); if (w) openConv(w.raw, w.nick); }
      else if (act === 'pickopt') pickOpt(Number(val), true);
      else if (act === 'sendopt1') sendOpt(Number(val));
      else if (act === 'kmsave' && S.suggestion) saveKnowledge(S.suggestion, false);
      else if (act === 'kmskip' && S.suggestion && S.suggestion.km) { S.suggestion.km.skipped = true; logLine('Bỏ qua câu hỏi mới (vẫn có trong NHẬT KÝ)', ''); render(); }
      else if (act === 'kmopen' && S.suggestion && S.suggestion.km) { S.suggestion.km.skipped = false; S.suggestion.km.open = !S.suggestion.km.open; render(); }
      else if (act === 'fuopen') fuOpen(val);
      else if (act === 'fuclose') { }
      else if (act === 'fuscan') { fuScan(true); }
      else if (act === 'cardsend') sendCard(Number(val));
      else if (act === 'cardclose') { const cd = cardOf(); if (cd) { cd.want = false; cd.open = false; } render(); }
      else if (act === 'cardfind') { const cd = cardOf(); const q = els.card.querySelector('#tdg-cq'); if (cd && q) searchCards(cd, q.value); }
      else if (act === 'lsave') saveLearn();
      else if (act === 'lskip' && S.learn) { S.learn.skipped = true; render(); }
    });
    render();
  }
  function onKey(e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.code || '';
    const map = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };
    if (map[c] !== undefined) { e.preventDefault(); e.stopPropagation(); if (!aiBusyHere()) pickOpt(map[c], true); }
    else if (c === 'Digit4' || c === 'Numpad4') { const d0 = fuDue()[0]; if (d0 && !S.navBusy) { e.preventDefault(); e.stopPropagation(); fuOpen(d0.conv); } }
    else if (c === 'Digit5' || c === 'Numpad5') { const cd = cardOf(); if (cardShown(cd) && cd.list && cd.list[0] && !aiBusyHere()) { e.preventDefault(); e.stopPropagation(); sendCard(0); } }
    else if (c === 'KeyR') { e.preventDefault(); els.redo.onclick(); }
    else if (c === 'KeyW') { e.preventDefault(); e.stopPropagation(); nextWaiting(); }
    else if (c === 'KeyQ') { e.preventDefault(); e.stopPropagation(); prevConv(); }
    else if (c === 'KeyK' || c === 'KeyJ') { e.preventDefault(); e.stopPropagation(); if (S.toggleCfg) S.toggleCfg(); }
  }
  function autosize(ta) { ta.style.height = 'auto'; ta.style.height = Math.max(38, ta.scrollHeight + 2) + 'px'; }

  // (1.3.6) giao diện ô soạn lại theo ý + khung dặn + cấu hình đường truyền/lời dặn
  const pq = (id) => panel && panel.querySelector('#' + id);
  function rtFill() {
    const set = (id, v) => { const e = pq(id); if (e) e.value = v; };
    set('tdg-rtmain', cfg.routeMain || 'gemini'); set('tdg-ckey', cfg.claudeKey || ''); set('tdg-cmodel', cfg.claudeModel || 'claude-haiku-4-5'); set('tdg-clim1', cfg.claudeLim1 || 300); set('tdg-clim2', cfg.claudeLim2 || 1500);
    renderCStat(); renderDanList();
  }
  function rtApply() {
    const v = (id) => { const e = pq(id); return e ? e.value.trim() : null; };
    const k = v('tdg-ckey'); if (k !== null && k !== (cfg.claudeKey || '')) { cfg.claudeKey = k; cfg.claudeKeyAt = Date.now(); const u = cuGet(); if (k) { u.lock = false; u.lockWhy = ''; cuSet(u); } }
    const m = v('tdg-cmodel'); if (m) cfg.claudeModel = m;
    if (!IS_CHAT) {
      const rm = v('tdg-rtmain'); if (rm && rm !== cfg.routeMain) { cfg.routeMain = rm; rtSet({}); sheetSet('Đường chính', rm === 'claude' ? 'Claude' : 'Gemini'); }
      const l1 = Number(v('tdg-clim1')), l2 = Number(v('tdg-clim2'));
      if (l1 > 0 && l1 !== Number(cfg.claudeLim1)) { cfg.claudeLim1 = l1; sheetSet('Giới hạn mỗi máy/ngày', l1); }
      if (l2 > 0 && l2 !== Number(cfg.claudeLim2)) { cfg.claudeLim2 = l2; sheetSet('Giới hạn hệ thống/ngày', l2); }
    }
  }
  function renderCStat() {
    const el = pq('tdg-cstat'); if (!el) return; const ri = routeInfo(), u = cuGet(), r = rtGet();
    const locked = ri.sheetLock || u.lock;
    el.innerHTML = `Đang chạy: chính <b>${RT_NAME[ri.main]}</b>, dự phòng <b>${RT_NAME[ri.backup]}</b>${r.until > Date.now() ? ' · <span style="color:#b45309">tạm đổi chiều đến ' + fmtTime(r.until).slice(11, 16) + '</span>' : ''}<br>Khoá Claude máy này: ${cfg.claudeKey ? 'đã có' : '<b style="color:#b91c1c">chưa có</b>'} · Claude: ${locked ? '<b style="color:#b91c1c">ĐANG KHOÁ</b>' + (u.lockWhy ? ' (' + esc_(u.lockWhy) + ')' : '') : 'mở'}<br>Hôm nay máy này: ${u.n || 0}/${ri.lim1} lượt · ~${(u.cost || 0).toLocaleString('vi-VN')}đ · cả hệ thống ~${(KB.claudeToday || 0) + Math.max(0, (u.n || 0) - (u.nAtLoad || 0))}/${ri.lim2} lượt<br>Tháng này máy này: ${u.mn || 0} lượt · ~${(u.mcost || 0).toLocaleString('vi-VN')}đ` + (IS_CHAT ? '' : `<div style="display:flex;gap:6px;margin-top:5px"><button type="button" class="b" id="tdg-cunlock">Mở lại Claude</button><button type="button" class="b" id="tdg-crevoke" style="color:#b91c1c;border-color:#fca5a5">Khoá bị lộ – thu hồi</button></div>`);
    const ul = pq('tdg-cunlock'); if (ul) ul.onclick = (e) => { e.preventDefault(); const uu = cuGet(); uu.lock = false; uu.lockWhy = ''; uu.rec = []; cuSet(uu); sheetSet('Claude trạng thái', 'mở'); if (KB.route) KB.route.claudeTT = 'mở'; logLine('Đã mở lại Claude cho mọi máy (máy khác áp dụng khi tải lại kho, ≤30 phút)', 'ok'); renderCStat(); renderAlert(); };
    const rv = pq('tdg-crevoke'); if (rv) rv.onclick = (e) => { e.preventDefault(); if (!confirm('Thu hồi khoá Claude trên MỌI máy?\nCác máy sẽ xoá khoá cũ và ngừng dùng Claude đến khi dán khoá mới.\nNhớ xoá khoá cũ trên trang console.anthropic.com.')) return; const t = Date.now(); sheetSet('Thu hồi khoá lúc', t); if (KB.route) KB.route.thuHoi = t; cfg.claudeKey = ''; cfg.claudeKeyAt = 0; saveCfg(); const k = pq('tdg-ckey'); if (k) k.value = ''; logLine('Đã thu hồi khoá Claude trên mọi máy – dán khoá mới vào ô Khoá Claude', 'warn'); renderCStat(); };
  }
  function renderDanList() {
    const el = pq('tdg-danlist'); if (!el) return; const a = danAll().slice().reverse();
    el.innerHTML = a.length ? a.map((d) => `<div class="dr ${d.on ? '' : 'off'}"><div style="display:flex;justify-content:space-between"><span class="tg">${esc_(PV_LABEL[d.pv] || d.pv)}${d.pv === 'moi' ? '' : ': ' + esc_(danScopeText(d.pv, d).replace(/^[^:]+:\s*/, ''))}</span><span style="color:#6b7280;font-size:10.5px">${esc_(String(d.at || '').slice(5, 16))}</span></div><div style="margin:4px 0">${esc_(d.nd)}</div><div class="bt"><a data-dn="tog" data-id="${esc_(d.id)}">${d.on ? '● Đang bật' : '○ Đang tắt'}</a><a data-dn="edit" data-id="${esc_(d.id)}">Sửa</a><a data-dn="del" data-id="${esc_(d.id)}" style="color:#b91c1c;border-color:#fca5a5">Xoá</a></div></div>`).join('') : '<div style="font-size:11.5px;color:#6b7280;margin-top:4px">Chưa có lời dặn nào.</div>';
    el.onclick = (e) => { const b = e.target.closest('[data-dn]'); if (!b) return; e.preventDefault(); const id = b.dataset.id, act = b.dataset.dn;
      if (act === 'tog') danUpd(id, (d) => { d.on = !d.on; });
      else if (act === 'edit') { const cur = danAll().find((x) => x.id === id); const t = cur && prompt('Sửa lời dặn:', cur.nd); if (t && t.trim()) danUpd(id, (d) => { d.nd = t.trim(); }); else return; }
      else if (act === 'del') { if (!confirm('Xoá lời dặn này?')) return; danUpd(id, () => 'del'); }
      renderDanList(); };
  }
  function danOpen(text) {
    const box = pq('tdg-danbox'); if (!box) return; box.style.display = '';
    const tx = pq('tdg-dantx'); if (text != null) tx.value = text; danScopeShow(); setTimeout(() => tx.focus(), 50);
  }
  function danScopeShow() { const pv = (panel.querySelector('input[name="tdg-dpv"]:checked') || {}).value || 'tinhhuong'; const s = pq('tdg-dansc'); if (s) s.textContent = danScopeText(pv, danScope()); }
  function ydRedo() {
    const inp = pq('tdg-ydin'); const t = inp ? inp.value.trim() : ''; if (!t) { if (inp) inp.focus(); return; } if (!S.active) return;
    const ov = ovOf(S.active.conversationId);
    ov.note = 'Ý của Cao (chủ shop) cho lần soạn này: ' + t + '. Soạn lại CẢ 3 phương án bám sát đúng ý này, câu gọn như nhân viên, mỗi phương án khác cách diễn đạt, KHÔNG thêm kiến thức ngoài ý này';
    saveOv(); logLine('Soạn lại theo ý: ' + t.slice(0, 80), 'ok');
    const mem = pq('tdg-ydmem'); if (mem && mem.checked) { danOpen(t); S.danNoRedo = true; }
    inp.value = ''; resuggest();
  }
  function wireDan() {
    const go = pq('tdg-ydgo'), inp = pq('tdg-ydin'), db = pq('tdg-danbtn'); if (!go) return;
    go.onclick = (e) => { e.preventDefault(); ydRedo(); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); ydRedo(); } else e.stopPropagation(); }, true);
    db.onclick = (e) => { e.preventDefault(); const b = pq('tdg-danbox'); if (b.style.display === '') { b.style.display = 'none'; return; } danOpen((pq('tdg-ydin').value || '').trim()); };
    panel.querySelectorAll('input[name="tdg-dpv"]').forEach((r) => { r.onchange = danScopeShow; });
    pq('tdg-danx').onclick = pq('tdg-danclose').onclick = (e) => { e.preventDefault(); pq('tdg-danbox').style.display = 'none'; S.danNoRedo = false; };
    pq('tdg-dantx').addEventListener('keydown', (e) => e.stopPropagation(), true);
    pq('tdg-dansave').onclick = (e) => { e.preventDefault(); const t = pq('tdg-dantx').value.trim(); if (!t) { pq('tdg-dantx').focus(); return; } const pv = (panel.querySelector('input[name="tdg-dpv"]:checked') || {}).value || 'tinhhuong';
      danAdd(pv, t); pq('tdg-dantx').value = ''; pq('tdg-danbox').style.display = 'none'; renderDanList(); const skip = S.danNoRedo; S.danNoRedo = false; if (!skip && S.active) resuggest(); };
  }

  function esc_(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  // AI đang soạn cho ĐÚNG khách đang mở (soạn tay hoặc soạn nền) → khoá 3 nút Gửi, hiện khung chờ
  const aiBusyHere = () => !!S.active && ((S.busy && S.busyConv === activeId()) || (S.bgBusy && S.bgConv === activeId()));
  const curSg = () => (S.suggestion && S.active && S.suggestion.convId === S.active.conversationId ? S.suggestion : null);

  function renderZone() {
    if (IS_CHAT) return renderZoneChat();
    const sg = curSg(); const busy = aiBusyHere();
    const secs = Math.round((Date.now() - (S.busy ? S.busyAt : (S.bgAt || Date.now()))) / 1000);
    els.zone.className = 'zone ' + (busy ? 'ai' : sg ? '' : 'idle');
    if (busy) els.zst.className = 'zst ai', els.zst.innerHTML = `<span class="dt"></span>${S.stage === 'read' ? 'ĐANG ĐỌC HỘI THOẠI' : S.bgBusy && !S.busy ? 'AI ĐANG SOẠN NỀN' : 'AI ĐANG SOẠN 3 PHƯƠNG ÁN'}${S.aiModel && S.aiModel !== cfg.model && S.busy ? ' (dự phòng)' : ''}<span class="sec" id="tdg-sec">${secs}s</span>`;
    else if (!S.active) els.zst.className = 'zst', els.zst.innerHTML = 'Mở một khách bên trái (hoặc bấm "Khách chờ tiếp") để bắt đầu';
    else if (sg && sg.staffReplied && !sg.sent && S.otherReply[sg.convId]) els.zst.className = 'zst err', els.zst.innerHTML = `⚠ NGƯỜI KHÁC VỪA TRẢ LỜI KHÁCH NÀY${S.otherReply[sg.convId].who ? ' (' + esc_(S.otherReply[sg.convId].who) + ')' : ''}<span class="h">đọc lại khung chat trước khi nhắn thêm</span>`;
    else if (sg && sg.staffReplied && !sg.sent) els.zst.className = 'zst sent', els.zst.innerHTML = `✓ NHÂN VIÊN ĐÃ TỰ TRẢ LỜI<span class="h">khách nhắn tiếp bot sẽ soạn tiếp · ↻ để soạn lại</span>`;
    else if (sg && sg.sent) els.zst.className = 'zst sent', els.zst.innerHTML = `✓ ĐÃ GỬI phương án ${esc_(sg.chosen || '')}<span class="h">chờ khách nhắn tiếp</span>`;
    else if (sg && sg.followUp) els.zst.className = 'zst ok', els.zst.innerHTML = `🕓 ĐÃ SOẠN CÂU NHẮC LẠI · lần ${sg.followUp.n}<span class="h">đọc kỹ rồi mới gửi · Alt+1/2/3 đổi câu</span>`;
    else if (sg) els.zst.className = 'zst ok', els.zst.innerHTML = `✓ ${sg.bg ? 'SOẠN SẴN lúc ' + fmtTime(sg.at).slice(11) : 'ĐÃ SOẠN XONG · ' + sg.secs + 's'}<span class="h">Alt+1/2/3 đổi câu · Enter gửi</span>`;
    else if (S.err) els.zst.className = 'zst err', els.zst.textContent = '⚠ ' + S.err.slice(0, 120);
    else els.zst.className = 'zst', els.zst.textContent = S.waitNote || 'Chưa có câu gợi ý – bấm ↻ Soạn lại nếu cần';
    renderLines(busy, sg);
  }
  // (1.1.2) bản nhân sự: dòng trạng thái ngắn gọn, không giờ/giây, không câu kỹ thuật
  function renderZoneChat() {
    const sg = curSg(); const busy = aiBusyHere();
    els.zone.className = 'zone ' + (busy ? 'ai' : sg ? '' : 'idle');
    if (busy) els.zst.className = 'zst ai', els.zst.innerHTML = '<span class="dt"></span>Đang soạn…';
    else if (!S.active) els.zst.className = 'zst', els.zst.textContent = 'Mở một khách bên trái để bắt đầu';
    else if (sg && sg.staffReplied && !sg.sent && S.otherReply[sg.convId]) els.zst.className = 'zst err', els.zst.innerHTML = `⚠ Người khác vừa trả lời khách này<span class="h">đọc lại khung chat trước khi nhắn thêm</span>`;
    else if (sg && sg.staffReplied && !sg.sent) els.zst.className = 'zst sent', els.zst.textContent = '✓ Đã trả lời';
    else if (sg && sg.sent) els.zst.className = 'zst sent', els.zst.textContent = '✓ Đã gửi';
    else if (sg && sg.followUp) els.zst.className = 'zst ok', els.zst.innerHTML = `🕓 Câu nhắc lại<span class="h">đọc kỹ rồi mới gửi</span>`;
    else if (sg) els.zst.className = 'zst ok', els.zst.innerHTML = `✓ Đã soạn xong<span class="h">Alt+1/2/3 đổi câu · Enter gửi</span>`;
    else if (S.err && CHAT_ERR_RX.test(S.err)) els.zst.className = 'zst err', els.zst.textContent = '⚠ ' + S.err.slice(0, 120);
    else els.zst.className = 'zst', els.zst.textContent = S.waitNote || 'Chưa có câu gợi ý – bấm ↻ Soạn lại nếu cần';
    renderLines(busy, sg);
  }
  // lỗi nào ảnh hưởng việc gửi thì bản nhân sự mới hiện
  const CHAT_ERR_RX = /khung chat|không phải|API key|Không mở được|Chưa mở hội thoại|không gửi|chưa gửi|không điền/i;
  function renderLines(busy, sg) {
    if (busy) {
      if (els.linesBox.dataset.at !== 'busy') { els.linesBox.dataset.at = 'busy'; els.linesBox.innerHTML = [1, 2, 3].map((i) => `<div class="o sk"><div class="k">${i}<small>Alt</small></div><div class="t"></div><button class="s" disabled>Gửi</button></div>`).join(''); els.opt = []; }
      return;
    }
    if (!sg) { if (els.linesBox.dataset.at !== 'none') { els.linesBox.dataset.at = 'none'; els.linesBox.innerHTML = ''; els.opt = []; } return; }
    if (els.linesBox.dataset.at !== String(sg.at)) {
      els.linesBox.dataset.at = String(sg.at);
      els.linesBox.innerHTML = sg.opts.map((o, i) => `<div class="o" data-i="${i}">
        <button class="k" data-act="pickopt" data-val="${i}" title="Điền phương án ${i + 1} vào ô chat (Alt+${i + 1}) – chưa gửi">${i + 1}<small>Alt</small></button>
        <div class="t"><div class="tg">${o.duyet ? (IS_CHAT ? '<span></span>' : '<span class="dy" title="Nguyên văn câu chủ shop đã duyệt (mã ' + esc_(o.duyet) + ')">✓ ĐÃ DUYỆT</span>') : '<span>' + esc_(o.kieu) + '</span>'}${o.tuSuy ? '<span class="ts" title="Bộ não chưa có câu này – bot tự nghĩ ra, đọc kỹ trước khi gửi">🧠 tự suy</span>' : ''}<span class="inb">● đang trong ô chat</span></div><textarea title="Sửa tuỳ ý. Alt+${i + 1} = điền vào ô chat, Enter ở ô chat Duoke để gửi">${esc_(o.text)}</textarea></div>
        <button class="s" data-act="sendopt1" data-val="${i}" title="Gửi luôn phương án ${i + 1}">Gửi</button></div>`).join('');
      els.opt = [...els.linesBox.querySelectorAll('textarea')];
      els.opt.forEach((ta, i) => {
        autosize(ta);
        ta.oninput = () => { autosize(ta); sg.opts[i].text = ta.value; const p = S.pendingLog[sg.convId]; if (p) { p.replies = sg.opts.map((o) => o.text); p.botSoan = botSoanText(sg); } if (sg.cur === i) { const cb = chatBox(); if (cb && S.lastFilled && (cb.value || '').trim() === S.lastFilled.trim()) setChat(cb, ta.value); } };
        ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); pickOpt(i, true); } };
        ta.onfocus = () => { if (sg.cur !== i && !sg.sent) pickOpt(i, true, true); }; // bấm vào chữ ô nào = chọn ô đó (vẫn sửa được chữ)
      });
      els.linesBox.querySelectorAll('.o').forEach((b) => { b.addEventListener('click', (e) => { if (e.target.closest('button')) return; if (e.target.closest('textarea')) { if (sg.cur !== Number(b.dataset.i) && !sg.sent) pickOpt(Number(b.dataset.i), true, true); return; } pickOpt(Number(b.dataset.i), true); }); });
      if (sg.flash) { sg.flash = false; els.opt.forEach((ta) => { ta.classList.remove('flash'); void ta.offsetWidth; ta.classList.add('flash'); }); }
    }
    els.linesBox.querySelectorAll('.o').forEach((box, i) => {
      const o = sg.opts[i]; if (!o) return;
      box.classList.toggle('cur', sg.cur === i && !sg.sent && !sg.staffReplied);
      box.classList.toggle('dim', (!!sg.sent && !o.sent) || !!sg.staffReplied);
      box.classList.toggle('sent', !!o.sent);
      const b = box.querySelector('.s'); b.textContent = o.sent ? '✓' : 'Gửi'; b.disabled = !!o.sent || S.sending;
    });
  }
  function renderKm() {
    if (aiBusyHere()) { if (els.km.dataset.k !== 'busy') { els.km.dataset.k = 'busy'; els.km.innerHTML = ''; } return; }
    const sg = curSg(); const km = IS_CHAT ? null : sg && sg.km; const L = !IS_CHAT && S.learn && S.learn.convId === activeId() && !S.learn.skipped ? S.learn : null;
    let html = '';
    if (L) html += L.saved ? `<div class="kmx"><span class="done">✓ Đã lưu câu bạn sửa làm câu chuẩn</span></div>` : `<div class="kmx"><div class="ln"><span class="q">✍ Bạn vừa sửa câu bot (giống ${L.sim}%) – lưu câu đã gửi làm câu chuẩn?</span><a data-act="lsave">Lưu ▸</a><a class="x" data-act="lskip">Bỏ qua</a></div></div>`;
    if (km && !km.skipped) {
      if (km.saved) html += `<div class="kmx"><span class="done">✓ Đã lưu vào bộ não</span>: "${esc_(km.q)}"${km.mota ? ' · đề xuất mô tả đã vào tab ĐỀ XUẤT MÔ TẢ' : ''}</div>`;
      else if (!km.open) html += `<div class="kmx"><div class="ln"><span class="q">🧠 <b>Câu hỏi mới</b>: "${esc_(km.q)}"</span><a data-act="kmsave">Lưu vào bộ não ▸</a><a class="x" data-act="kmopen">sửa ▾</a></div></div>`;
      else html += `<div class="kmx"><div class="ln"><span class="q">🧠 <b>Câu hỏi mới</b>: "${esc_(km.q)}"</span><a class="x" data-act="kmopen">thu gọn ▴</a></div>
        <label>Câu thêm vào bộ não (sửa được)</label><textarea data-k="a">${esc_(km.a)}</textarea>
        <label>Thêm vào mô tả sản phẩm (để trống nếu không cần)</label><textarea data-k="mota">${esc_(km.mota)}</textarea>
        <div class="row" style="margin-top:4px"><button class="b p" data-act="kmsave">✓ Lưu vào bộ não</button><button class="b" style="flex:0 0 90px" data-act="kmskip">Bỏ qua</button></div></div>`;
    }
    const key = (sg ? sg.at : '') + ':' + (km ? km.saved + ':' + km.open + ':' + km.skipped : '') + ':' + (L ? L.sim + ':' + L.saved : '');
    if (els.km.dataset.k === key && document.activeElement && els.km.contains(document.activeElement)) return;
    if (els.km.dataset.k !== key) { els.km.dataset.k = key; els.km.innerHTML = html; els.km.querySelectorAll('textarea').forEach((ta) => { ta.oninput = () => { km[ta.dataset.k] = ta.value.trim(); }; }); }
  }
  function renderCtx() {
    const c = S.ctx && S.active && S.ctx.conversationId === S.active.conversationId ? S.ctx : null;
    const d = domChat(); const sg = curSg();
    const ov = S.active ? (S.ov[S.active.conversationId] || {}) : {};
    if (!S.active && !d) { els.ctx.innerHTML = '<span class="chip" style="cursor:default">Chưa mở hội thoại nào</span>'; els.det.innerHTML = ''; return; }
    const nick = (c && c.buyerNick) || S.activeNick || (d && d.nick) || '';
    const okNick = !d || !nick || sameNick(d.nick, nick);
    const prod = c && c.products && c.products[0];
    const chip = (act, html, extra, title) => `<span class="chip${extra || ''}" ${act ? `data-act="sai" data-val="${act}"` : ''} title="${esc_(title || 'Bấm nếu bot hiểu sai')}">${html}</span>`;
    const att = c && c.att && ((c.pendingList || []).length > 1 || Object.keys(c.att).some((k) => k !== 'chữ')) ? Object.entries(c.att).map(([k, n]) => n + ' ' + k).join(' · ') : '';
    els.ctx.innerHTML = [
      chip('khach', `<b>${esc_(nick || '…')}</b> ${okNick ? '✓' : '✗ khung chat là ' + esc_(d.nick)}`, okNick ? '' : ' bad'),
      c ? chip('', esc_(brandShort(c.brand)) + ' · ' + esc_(c.platform), '', c.shopName) : '',
      c ? chip('nhom', esc_((sg && sg.nhom) || ov.group || c.group || 'chưa rõ nhóm') + (c.loai && c.loai.length ? ' · ' + esc_(c.loai.join(', ')) : ''), ov.group ? ' fix' : '') : '',
      c ? chip('sanpham', esc_(prod ? (prod.tenngan || prod.ten).slice(0, 34) : 'chưa rõ SP') + (c.orderCount > 1 ? ' · đơn ' + c.orderCount + ' món' : ''), ov.productId ? ' fix' : '', prod ? prod.ten + (prod._variant ? ' · đã mua: ' + prod._variant : '') : '') : '',
      c ? chip('don', esc_(c.state || '') + ' · ' + c.orders.length + ' đơn', ov.state ? ' fix' : '') : '',
      c ? chip('xung', 'gọi: ' + esc_(c.customerPronoun || 'bạn'), ov.pronoun ? ' fix' : '') : '',
      c && c.rating && c.rating.rated ? chip('', esc_(c.rating.label), c.rating.min <= 3 ? ' bad' : '', c.rating.text) : '',
      att ? `<span class="chip att" title="${esc_((c.pendingList || []).map((x) => '[' + x.kind + '] ' + x.text).join('\n'))}">📎 Khách gửi: ${esc_(att)}</span>` : '',
      xshopChip(S.active && S.active.conversationId),
    ].filter(Boolean).join('') + xshopDetail(S.active && S.active.conversationId);
    if (els.det.classList.contains('show')) {
      const W = waitStats();
      els.det.innerHTML = [
        prod ? `<div><b>Sản phẩm:</b> ${esc_(prod.ten)}${prod._variant ? ' · đã mua: ' + esc_(prod._variant) : prod.gia ? ' · ' + esc_(prod.gia) : ''}</div>` : '',
        c && c.rating ? `<div><b>Đánh giá:</b> ${esc_(c.rating.label)}${c.rating.text ? ' – "' + esc_(c.rating.text.slice(0, 120)) + '"' : ''}</div>` : '',
        c && c.imageCount ? `<div><b>Ảnh khách gửi:</b> ${esc_(sg && sg.moTaAnh ? sg.moTaAnh : c.imageCount + ' ảnh' + (cfg.readImages ? '' : ' (đang tắt đọc ảnh)'))}</div>` : '',
        sg ? `<div><b>AI:</b> ${esc_(sg.model)} · ${sg.secs} giây${sg.bg ? ' · soạn nền' : ''}</div>` : '',
        sg && sg.chuyenNguoi ? `<div><b>Bot đề nghị chuyển người:</b> ${esc_(sg.lyDo)}</div>` : '',
        W.n ? `<div><b>Đang chờ:</b> ${W.list.slice(0, 8).map((w) => `<a class="w" data-act="wait" data-val="${esc_(w.convId)}" title="${esc_(w.shop)}">${w.unread ? '● ' : ''}${esc_(w.nick)} ${w.min}p${S.drafts[w.convId] && S.drafts[w.convId].forMsgId === w.lastId ? ' ✓' : ''}</a>`).join('')}${W.n > 8 ? ' +' + (W.n - 8) : ''} <small>(● chưa đọc · ✓ đã soạn sẵn)</small></div>` : '',
      ].filter(Boolean).join('') || 'Chưa có thêm thông tin';
    }
  }
  const brandShort = (b) => /sơn mộc/i.test(b || '') ? 'SMH' : /hà xá/i.test(b || '') ? 'THHX' : (b || '');
  function renderFb() {
    const fb = S.fb; const c = S.ctx;
    if (!fb || !c) { els.fb.innerHTML = ''; return; }
    if (!S.fbForce && document.activeElement && els.fb.contains(document.activeElement) && els.fb.dataset.t === fb.type) { return; } // đang gõ → không vẽ lại
    S.fbForce = false;
    els.fb.dataset.t = fb.type;
    const opt = (v, on, act = 'pick', dis) => `<span class="opt${on ? ' on' : ''}${dis ? ' dis' : ''}" data-act="${act}" data-val="${esc_(v)}">${esc_(v)}</span>`;
    const prod = c.products && c.products[0];
    let title = '', body = '', btns = `<div class="row" style="margin-top:2px"><button class="b p" style="padding:9px" data-act="fbsend">Gửi phản hồi${fb.type === 'cau' ? '' : ' + soạn lại'}</button>${fb.type === 'cau' ? '<button class="b" style="padding:9px" data-act="fbredo">Gửi + soạn lại theo góp ý</button>' : ''}<button class="b" style="padding:9px;flex:0 0 70px" data-act="fbclose">Huỷ</button></div>`;
    if (fb.type === 'khach') {
      title = 'Bot đang nhầm khách?';
      body = `<div class="hint">Bot sẽ bỏ câu đang soạn, đọc lại tên khách trên khung chat và tìm đúng hội thoại. Lỗi được ghi vào nhật ký.</div>`;
      btns = `<div class="row"><button class="b p" style="padding:9px" data-act="fbsend">Đúng, lấy lại khách</button><button class="b" style="padding:9px;flex:0 0 70px" data-act="fbclose">Huỷ</button></div>`;
    } else if (fb.type === 'nhom') {
      title = 'Nhóm sản phẩm bị sai';
      const groups = [...new Set([...NEW_GROUPS.filter((g) => g !== 'chung'), ...KB.products.filter((p) => p.th === c.brand).map((p) => p.nhom).filter(Boolean)])];
      body = `Nhóm đúng là:<select id="tdg-fb-sel"><option value="">— chọn nhóm —</option>${groups.map((g) => `<option ${norm(g) === norm(fb.pick) ? 'selected' : ''}>${esc_(g)}</option>`).join('')}</select>`
        + opt('Chỉ khách này', fb.scope === 'conv', 'scope') .replace('data-val="Chỉ khách này"', 'data-val="conv"')
        + opt('Sửa luôn cho sản phẩm này', fb.scope === 'product', 'scope', !(prod && prod.id)).replace('data-val="Sửa luôn cho sản phẩm này"', 'data-val="product"')
        + `<div class="hint">${prod && prod.id ? 'Sản phẩm: ' + esc_(prod.tenngan || prod.ten) + '. "Sửa luôn" = sửa ngay cột Nhóm trong Sheet, Cao duyệt sau. (Loại trầm như tốc, tốc kiến, sánh chìm… KHÔNG phải nhóm.)' : 'Bot chưa nhận ra sản phẩm cụ thể nên chỉ sửa được cho khách này. Muốn sửa luôn: báo "Sai?" ở dòng Sản phẩm trước.'}</div>`
        + `<input type="text" id="tdg-fb-note" placeholder="Ghi chú (không bắt buộc)" value="${esc_(fb.note)}">`;
    } else if (fb.type === 'sanpham') {
      title = 'Sản phẩm bị sai';
      const ps = KB.products.filter((p) => p.th === c.brand);
      body = `Sản phẩm khách đang hỏi là (gõ vài chữ rồi bấm chọn bên dưới):<input type="text" id="tdg-fb-prod" value="${esc_(fb.q || '')}" placeholder="vd: nhang cây 1kg, vòng 108 tốc…"><div id="tdg-fb-sugg" style="margin:-2px 0 6px"></div>`
        + `<div class="hint">Áp dụng cho khách này, bot soạn lại theo sản phẩm đúng.</div><input type="text" id="tdg-fb-note" placeholder="Ghi chú (không bắt buộc)" value="${esc_(fb.note)}">`;
    } else if (fb.type === 'don') {
      title = 'Tình huống đơn hàng bị sai';
      body = `Đúng phải là:<br>${STATES.map((s) => opt(s, fb.pick === s)).join('')}<input type="text" id="tdg-fb-note" placeholder="Ghi chú (không bắt buộc)" value="${esc_(fb.note)}">`;
    } else if (fb.type === 'xung') {
      title = 'Xưng hô bị sai';
      body = `Gọi khách là:<br>${['mình', 'anh', 'chị', 'bạn'].map((s) => opt(s, fb.pick === s)).join('')}`;
    } else if (fb.type === 'cau') {
      title = 'Câu trả lời bị sai';
      body = `Sai ở đâu (chọn được nhiều):<br>${REASONS.map((r) => opt(r, fb.reasons.includes(r), 'reason')).join('')}`
        + `<textarea id="tdg-fb-note" placeholder="Câu đúng phải là… (không bắt buộc, nhưng nên ghi để bot học)">${esc_(fb.note)}</textarea>`
        + `<label class="ck"><input type="checkbox" id="tdg-fb-qa" ${fb.saveQA ? 'checked' : ''}> Lưu câu đúng vào HỎI–ĐÁP để lần sau bot dùng (Cao duyệt sau)</label>`;
    }
    els.fb.innerHTML = `<div class="fbx"><h4><span>⚑ Phản hồi: ${title}</span><span style="cursor:pointer;color:#94a3b8" data-act="fbclose">✕</span></h4>${body}${btns}</div>`;
    const sel = els.fb.querySelector('#tdg-fb-sel'); if (sel) sel.onchange = () => { fb.pick = sel.value; };
    const note = els.fb.querySelector('#tdg-fb-note'); if (note) note.oninput = () => { fb.note = note.value; };
    const prodI = els.fb.querySelector('#tdg-fb-prod');
    if (prodI) {
      const box = els.fb.querySelector('#tdg-fb-sugg');
      const draw = () => {
        const list = prodSearch(c.brand, fb.q || '');
        box.innerHTML = list.length ? list.map((p) => `<span class="opt${fb.pickId === String(p.id) ? ' on' : ''}" data-act="pickprod" data-val="${esc_(p.id)}" title="${esc_(p.ten)}">${esc_(p.tenngan || p.ten)} <small style="opacity:.7">· ${esc_(p.nhom)}</small></span>`).join('') : '<div class="hint">Không thấy sản phẩm hợp – gõ chữ khác</div>';
      };
      prodI.oninput = () => { fb.q = prodI.value; draw(); };
      draw();
    }
    const qa = els.fb.querySelector('#tdg-fb-qa'); if (qa) qa.onchange = () => { fb.saveQA = qa.checked; };
  }

  // ===================== THẺ SẢN PHẨM (2.5, sửa cách chọn 2.6) =====================
  // Gửi thẻ sản phẩm của sàn giống hệt nút "Gửi" ở tab Sản phẩm của Duoke (cùng lệnh Chat/send-message, loại "product").
  // Chọn SP theo thứ tự: thẻ khách vừa gửi → SP trong đơn của khách → bot tìm theo câu khách (sp_tim) → SP cùng nhóm trong bộ não.
  // KHÔNG tự gửi: chỉ gửi khi nhân viên bấm "Gửi thẻ" hoặc Alt+5.
  const PCACHE = {};
  S.cards = S.cards || {};      // khung thẻ mở tay khi chưa có câu soạn: convId → card
  S.cardsSent = S.cardsSent || {}; // convId → [{id, ts}] thẻ bot đã gửi (để không hiểu nhầm là nhân viên đã trả lời)
  // (2.6) ngày giờ ngắn: hôm nay "17:22", ngày khác "13/10 17:22"
  const whenStr = (ts) => { const f = fmtTime(ts); return f.slice(0, 10) === fmtTime(Date.now()).slice(0, 10) ? f.slice(11) : f.slice(8, 10) + '/' + f.slice(5, 7) + ' ' + f.slice(11); };
  const orderCancelled = (o) => /cancel|huy|refund|return/.test(stripDiacritics((o.platformOrderStatus || '') + ' ' + (o.dkOrderStatus || '') + ' ' + (o.statuses || []).join(' ')));
  function makeCard(ctx, out) {
    out = out || {};
    const msgs = ctx.msgs || [];
    const recentFrom = Math.min(ctx.wait ? ctx.wait.since : Infinity, Date.now() - 24 * 3600000);
    const idOf = (m) => (m.text.match(/#(\d{5,})/) || [])[1];
    const cards = [], oldCards = [], shopCards = [];
    msgs.filter((m) => /^\[Sản phẩm\]/.test(m.text)).slice().reverse().forEach((m) => {
      const id = idOf(m); if (!id || [...cards, ...oldCards, ...shopCards].some((x) => x.id === id)) return;
      const title = m.text.replace(/^\[Sản phẩm\]\s*/, '').replace(/#\d+/, '').trim();
      if (m.from === 1) (m.ts >= recentFrom ? cards : oldCards).push({ id, ts: m.ts, title });
      else shopCards.push({ id, ts: m.ts, title });
    });
    const orders = [];
    (ctx.orders || []).slice().sort((a, b) => (b.platformCreateTime || 0) - (a.platformCreateTime || 0)).forEach((o) => (o.productList || []).forEach((p) => {
      if (isGift(p) || !p.productId || orders.some((x) => x.id === String(p.productId))) return;
      orders.push({ id: String(p.productId), name: p.productName || '', img: p.productImage || '', url: p.productUrl || '', sku: p.variation || p.productSku || '', price: p.price, order: o.orderNumber || '', cancelled: orderCancelled(o) });
    }));
    const sheet = (ctx.products || []).filter((p) => !p._pseudo).slice(0, 3).map((p) => ({ id: String(p.id || ''), name: p.tenngan || p.ten || '' }));
    const hist = String(ctx.history || '').split('\n').slice(-12).join('\n');
    return { want: !!out.gui_the_sp, open: false, kw: String(out.sp_tim || '').trim(), group: ctx.group || '', loai: ctx.loai || [], hist, cards: cards.slice(0, 2), oldCards: oldCards.slice(0, 1), shopCards: shopCards.slice(0, 2), orders: orders.slice(0, 4), sheet, shopId: String(ctx.shopId || ''), platform: ctx.platform || '', list: null, loading: false, err: '', q: '', sending: -1 };
  }
  async function dkProducts(card, field, value, size) {
    const d = await dk('dk/unity/product/list', { method: 'POST', json: { platform: card.platform, shopId: card.shopId, searchField: field, searchValue: value, pageSize: size || 10, pageNo: 1 } });
    const list = (d && d.list) || [];
    list.forEach((p) => { PCACHE[card.shopId + '|' + p.productId] = p; });
    return list;
  }
  async function productById(card, id) {
    const k = card.shopId + '|' + id; if (PCACHE[k]) return PCACHE[k];
    try { const l = await dkProducts(card, 'platform_product_id', String(id), 3); return l.find((p) => String(p.productId) === String(id)) || null; } catch (e) { return null; }
  }
  // tìm theo tên: Duoke chỉ tìm đúng cụm liền nhau → thử cả cụm, rồi từng cặp 2 chữ; xếp hạng theo số chữ khớp
  async function searchByName(card, kw, max, maxQ) {
    const words = String(kw || '').trim().split(/\s+/).filter(Boolean); if (!words.length) return [];
    const qs = [words.join(' ')]; for (let i = 0; i + 1 < words.length && qs.length < (maxQ || 4); i++) qs.push(words[i] + ' ' + words[i + 1]); if (words.length === 1) qs.length = 1;
    const kt = keyTokens(kw); const got = new Map();
    for (const q of qs) {
      try { (await dkProducts(card, 'platform_product_name', q, 20)).forEach((p) => got.set(String(p.productId), p)); } catch (e) { }
      if (got.size >= 6) break;
    }
    const score = (p) => { const t = stripDiacritics(p.productName + ' ' + (p.productSku || '')); return kt.filter((w) => t.includes(w)).length; };
    return [...got.values()].map((p) => ({ p, s: score(p) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || (Number(b.p.productStock) || 0) - (Number(a.p.productStock) || 0)).slice(0, max || 3).map((x) => x.p);
  }
  const fromOrder = (o) => ({ productId: o.id, productName: o.name, productImage: o.img, productUrl: o.url, productSku: o.sku, productMinPrice: o.price, productMaxPrice: o.price, productCurrency: 'VND', _lite: true });
  // (2.6) AI chọn lại: đưa hội thoại + tối đa 10 SP ứng viên, AI chọn 3 SP đúng nhất khách đang muốn
  async function aiPickCards(card, pool) {
    if (!cfg.geminiKey || pool.length < 2) return null;
    const schema = { type: 'OBJECT', properties: { chon: { type: 'ARRAY', items: { type: 'INTEGER' } }, ly_do: { type: 'ARRAY', items: { type: 'STRING' } }, chac_chan: { type: 'BOOLEAN' } }, required: ['chon', 'chac_chan'] };
    const list = pool.map((x, i) => `${i + 1}. ${x.p.productName} | phân loại: ${x.p.productSku || '-'} | giá: ${money(x.p.productMinPrice || x.p.productMaxPrice)} | nguồn: ${x.why}`).join('\n');
    const prompt = `Bạn giúp nhân viên shop chọn THẺ SẢN PHẨM để gửi cho khách.\n\nHỘI THOẠI GẦN NHẤT (mới nhất ở cuối):\n${card.hist}\n${card.kw ? '\nBot đoán khách đang muốn: ' + card.kw : ''}\n\nCÁC SẢN PHẨM CÓ THỂ GỬI:\n${list}\n\nChọn tối đa 3 số thứ tự, sản phẩm KHÁCH ĐANG MUỐN XEM/MUA BÂY GIỜ đứng đầu. Ưu tiên đúng điều khách vừa nói bằng chữ (dạng vòng: tròn đơn / 108 hạt…; chất liệu: trầm / bách xanh / mix đá…) hơn thẻ cũ hay đơn cũ. Đơn đã đóng thì chỉ dùng nếu đúng mẫu khách muốn đặt lại. ly_do: mỗi SP 1 lý do rất ngắn (dưới 10 chữ). chac_chan = true nếu SP số 1 chắc chắn đúng.`;
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.geminiKey }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 300, responseMimeType: 'application/json', responseSchema: schema, thinkingConfig: { thinkingBudget: 0 } } }) });
      const j = await r.json(); const t = j.candidates && j.candidates[0] && (j.candidates[0].content.parts || []).map((x) => x.text || '').join('');
      const o = JSON.parse(t); const idx = (o.chon || []).map((n) => Number(n) - 1).filter((n, k, a) => n >= 0 && n < pool.length && a.indexOf(n) === k).slice(0, 3);
      if (!idx.length) return null;
      return { list: idx.map((n, k) => ({ ...pool[n], why: '🤖 ' + String((o.ly_do || [])[k] || pool[n].why).slice(0, 60) + (pool[n].src === 'card' || pool[n].src === 'order' ? '' : '') })), sure: !!o.chac_chan };
    } catch (e) { return null; } finally { clearTimeout(to); }
  }
  async function prepCards(card) {
    if (card.loading) return; card.loading = true; card.err = ''; render();
    try {
      const A = [], A2 = [], B = [], C = [];
      for (const c of card.cards) { const p = await productById(card, c.id); if (p) A.push({ p, src: 'card', why: '✓ khách vừa gửi thẻ này lúc ' + whenStr(c.ts) }); }
      for (const o of card.orders.filter((x) => !x.cancelled)) { if (A.some((x) => String(x.p.productId) === o.id)) continue; const p = (await productById(card, o.id)) || (o.url ? fromOrder(o) : null); if (p) A.push({ p, src: 'order', why: '✓ có trong đơn khách đã đặt' }); }
      for (const c of card.shopCards) { const p = await productById(card, c.id); if (p) A2.push({ p, src: 'shop', why: 'Shop đã gửi thẻ này lúc ' + whenStr(c.ts) }); }
      for (const c of card.oldCards) { const p = await productById(card, c.id); if (p) A2.push({ p, src: 'old', why: 'thẻ khách gửi lúc ' + whenStr(c.ts) }); }
      for (const o of card.orders.filter((x) => x.cancelled)) { const p = (await productById(card, o.id)) || (o.url ? fromOrder(o) : null); if (p) A2.push({ p, src: 'oldorder', why: 'trong đơn cũ đã đóng' }); }
      if (card.kw) (await searchByName(card, card.kw, 5)).forEach((p) => B.push({ p, src: 'search', why: 'bot tìm theo: "' + card.kw + '"' }));
      if (A.length + B.length < 3) for (const s of card.sheet) {
        let ps = [];
        if (s.id && /shopee/i.test(card.platform)) { const p = await productById(card, s.id); if (p) ps = [p]; }
        if (!ps.length && s.name) ps = await searchByName(card, s.name, 1, 2);
        ps.forEach((p) => C.push({ p, src: 'sheet', why: card.group ? 'cùng nhóm ' + card.group : 'bot đoán theo hội thoại' }));
        if (A.length + B.length + C.length >= 3) break;
      }
      // xếp tạm (khi AI chọn lỗi): khách nói tên SP khác thẻ/đơn → kết quả tìm lên trước; thẻ/đơn khớp lời khách giữ đầu
      let order;
      const kt = keyTokens(card.kw); const hit = (x) => { const t = stripDiacritics(x.p.productName + ' ' + (x.p.productSku || '')); return kt.length && kt.filter((w) => t.includes(w)).length / kt.length >= 0.6; };
      if (card.kw && B.length) order = [...A.filter(hit), ...B, ...A.filter((x) => !hit(x)), ...A2, ...C];
      else order = [...A, ...B, ...A2, ...C];
      const seen = new Set(); const pool = order.filter((x) => { const k = String(x.p.productId); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 10);
      card.list = pool.slice(0, 3).map((x) => ({ ...x, sent: false }));
      card.sure = !!(card.list[0] && (card.list[0].src === 'card' || card.list[0].src === 'order') && (!card.kw || hit(card.list[0])));
      // AI chọn lại theo đúng hội thoại (chạy sau, khung đã hiện danh sách tạm)
      if (pool.length >= 2) {
        card.aiBusy = true; card.loading = false; render();
        const pick = await aiPickCards(card, pool);
        card.aiBusy = false;
        if (pick && !card.list.some((x) => x.sent) && !card.q) { card.list = pick.list.map((x) => ({ ...x, sent: false })); card.sure = pick.sure; }
      }
    } catch (e) { card.err = 'Không tải được sản phẩm: ' + e.message; card.list = card.list || []; }
    card.loading = false; card.aiBusy = false; render();
  }
  async function searchCards(card, q) {
    q = String(q || '').trim(); if (!q || card.loading) return;
    card.loading = true; card.err = ''; card.q = q; render();
    try {
      let ps = /^\d{6,}$/.test(q) ? [await productById(card, q)].filter(Boolean) : await searchByName(card, q, 5);
      if (!ps.length && !/^\d{6,}$/.test(q)) ps = (await dkProducts(card, 'platform_product_name', q, 5));
      card.list = ps.slice(0, 5).map((p) => ({ p, src: 'find', why: 'kết quả tìm: "' + q + '"', sent: false })); card.sure = false;
      if (!card.list.length) card.err = 'Không thấy SP nào khớp "' + q + '" trong shop này';
    } catch (e) { card.err = 'Tìm lỗi: ' + e.message; }
    card.loading = false; render();
  }
  const cardOf = () => { const sg = curSg(); return (sg && sg.card) || (S.active && S.cards[activeId()]) || null; };
  const cardShown = (card) => !!card && (card.want || card.open);
  function toggleCard() {
    if (!S.active) { S.err = 'Chưa mở hội thoại nào'; render(); return; }
    let card = cardOf();
    if (!card) { const c = S.ctx && S.ctx.conversationId === activeId() ? S.ctx : null; if (!c) { S.err = 'Đang đọc hội thoại – bấm lại sau vài giây'; render(); return; } card = S.cards[activeId()] = makeCard(c, {}); }
    if (cardShown(card)) { card.want = false; card.open = false; } else card.open = true;
    render();
  }
  const isOurCardMsg = (convId, m) => m.from === 2 && /item|goods|product/.test(m.type || '') && (S.cardsSent[convId] || []).some((x) => { const c = parseContent(m.raw && m.raw.messageContent); return String(c.itemId || '') === String(x.id) && m.ts >= x.ts - 120000; });
  async function sendCard(i) {
    const card = cardOf(); const it = card && card.list && card.list[i];
    if (!it || (it.sent && !it.unsure) || card.sending >= 0) return false; // (D4) thẻ chưa xác nhận được bấm "Gửi lại"
    const sg = curSg(); const convId = activeId();
    // KHOÁ AN TOÀN: chỉ gửi khi khách đang mở trên Duoke đúng là khách của khung thẻ này
    const sc = storeChat(); const d = domChat(); const st = vuexStore();
    const nick = (sg && sg.nick) || (S.ctx && S.ctx.buyerNick) || S.activeNick;
    if (!st || !sc || sc.conversationId !== convId || String(sc.shopId) !== String(card.shopId) || (d && nick && !sameNick(d.nick, nick))) {
      S.err = 'KHÔNG GỬI THẺ: khung chat đang mở không phải khách "' + (nick || '?') + '". Mở lại đúng khách rồi bấm lại.'; render(); return false;
    }
    const conv = sc.raw || {}; const p = it.p;
    card.sending = i; S.err = ''; render();
    const t0 = Date.now(); const rec = { id: String(p.productId), ts: t0 }; (S.cardsSent[convId] = S.cardsSent[convId] || []).push(rec);
    try {
      await st.dispatch('Chat/send-message', { msg: { conversationId: sc.conversationId, shopId: sc.shopId, groupId: conv.groupId, platform: conv.platform || card.platform, content: { itemId: p.productId, iconUrl: p.productImage, title: p.productName, price: p.productMinPrice || p.productMaxPrice, skuValue: p.productSku, quantity: p.productStock, currency: p.productCurrency || 'VND', actionUrl: p.productUrl, isPreOrder: p.preSale }, contentType: 'product' } });
      // kiểm tra lại trên Duoke: thẻ đã thật sự nằm trong hội thoại chưa (2 lần)
      let ok = false;
      for (const w of [2500, 4000]) {
        await sleep(w);
        try { const raw = await fetchMessages({ shopId: sc.shopId, conversationId: sc.conversationId, platform: conv.platform || card.platform }, 10); ok = raw.map(normMsg).some((m) => m.from === 2 && /item|goods|product/.test(m.type || '') && String(parseContent(m.raw.messageContent).itemId || '') === String(p.productId) && m.ts >= t0 - 60000); } catch (e) { }
        if (ok) break;
      }
      if (ok) { it.sent = true; it.unsure = false; logLine('Đã gửi thẻ SP cho ' + nick + ': ' + String(p.productName).slice(0, 50), 'ok'); }
      else { it.sent = true; it.unsure = true; S.err = 'Đã bấm gửi thẻ nhưng chưa thấy thẻ trên Duoke – nhìn khung chat, nếu chưa có thì bấm "Gửi lại"'; logLine('Gửi thẻ SP: chưa xác nhận được trên Duoke – ' + nick, 'warn'); }
      addLog({ loai: 'GỬI THẺ SP', platform: card.platform, shop: (S.ctx && S.ctx.shopName) || '', buyer: nick, group: card.group, khachHoi: (S.ctx && S.ctx.lastCustomerText) || '', nhanVienGui: '[Thẻ SP] ' + p.productName, ghiChu: '#' + p.productId + ' · ' + it.why + (ok ? '' : ' · CHƯA XÁC NHẬN') });
      return ok;
    } catch (e) { const a = S.cardsSent[convId] || []; if (a.indexOf(rec) >= 0) a.splice(a.indexOf(rec), 1); S.err = 'Gửi thẻ lỗi: ' + e.message; logLine('Gửi thẻ lỗi: ' + e.message, 'err'); return false; } // (D9) gửi lỗi → bỏ mục đã ghi để không che cảnh báo "người khác vừa trả lời"
    finally { card.sending = -1; render(); }
  }
  const money = (v) => { const n = Math.round(Number(v)); return n > 0 ? n.toLocaleString('vi-VN') + 'đ' : ''; };
  function renderCard() {
    const busy = aiBusyHere(); const card = cardOf();
    const show = !busy && cardShown(card);
    if (show && card.list === null && !card.loading) prepCards(card);
    let html = '';
    if (show) {
      const L = card.list || [];
      const head = card.want ? '📦 KHÁCH ĐANG HỎI SẢN PHẨM – GỬI THẺ' : '📦 GỬI THẺ SẢN PHẨM';
      const right = card.loading ? 'đang tìm…' : card.aiBusy ? '🤖 AI đang chọn lại…' : !L.length ? '' : card.sure ? 'Alt+5 = gửi thẻ số 1' : 'chưa chắc – xem kỹ trước khi gửi';
      html = `<div class="cd"><div class="ch"><span>${head}</span><i class="${card.sure ? '' : 'u'}">${right}</i><a class="cx" data-act="cardclose" title="Đóng khung thẻ">✕</a></div>`
        + (card.loading && !L.length ? '<div class="ce">⏳ Đang tìm sản phẩm trong shop…</div>' : '')
        + L.map((x, i) => {
          const p = x.p; const mn = Number(p.productMinPrice), mx = Number(p.productMaxPrice);
          const price = mn && mx && mx > mn ? 'từ ' + money(mn) : money(mn || mx);
          const best = i === 0 && card.sure;
          const btn = x.sent ? (x.unsure ? `<button class="gb o" data-act="cardsend" data-val="${i}">Gửi lại</button>` : `<button class="gb done" disabled>✓ Đã gửi</button>`) : card.sending === i ? `<button class="gb" disabled>Đang gửi…</button>` : `<button class="gb${best ? '' : ' o'}" data-act="cardsend" data-val="${i}" ${card.sending >= 0 ? 'disabled' : ''}>Gửi thẻ${i === 0 ? '<small>Alt+5</small>' : ''}</button>`;
          return `<div class="ci${best ? ' best' : ''}${x.sent && !x.unsure ? ' sent' : ''}">${p.productImage ? `<img src="${esc_(p.productImage)}" alt="">` : '<span class="ni">📦</span>'}<div class="tx"><b title="${esc_(p.productName)}">${esc_(p.productName)}</b><s>${esc_(String(p.productSku || '').slice(0, 40))}${p.productSku && price ? ' · ' : ''}</s><span class="pr">${esc_(price)}</span><br><span class="why${/^✓/.test(x.why) ? '' : ' g'}">${esc_(x.why)}</span></div>${btn}</div>`;
        }).join('')
        + (card.err ? `<div class="ce e">${esc_(card.err)}</div>` : (!card.loading && !L.length ? '<div class="ce">Bot chưa tìm ra sản phẩm – gõ tên hoặc mã SP vào ô dưới</div>' : ''))
        + `<div class="cs"><input id="tdg-cq" placeholder="🔍 Tìm SP khác trong shop này (tên hoặc mã)… Enter" value="${esc_(card.q)}"><button data-act="cardfind">Tìm</button></div></div>`;
    }
    const key = show ? JSON.stringify([card.loading, card.aiBusy, card.err, card.sure, card.sending, card.want, (card.list || []).map((x) => [x.p.productId, x.sent, x.unsure])]) : 'none';
    if (els.card.dataset.k === key) return;
    const q = els.card.querySelector('#tdg-cq'); const had = q && document.activeElement === q; const qv = q ? q.value : '';
    els.card.dataset.k = key; els.card.innerHTML = html;
    const q2 = els.card.querySelector('#tdg-cq');
    if (q2) { if (had) { q2.value = qv; q2.focus(); } q2.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); searchCards(card, q2.value); } }; q2.oninput = () => { card.q = q2.value; }; }
  }

  // ===================== NHẮC GỬI + TRẢ LỜI TRÙNG (2.6) =====================
  // 1) Khách đang mở mà CHƯA được trả lời: ô chat Duoke nháy liên tục khi đứng yên ≥10 giây (không nháy panel).
  //    Không nháy khi: đang gõ/sửa (ô chat hoặc ô phương án trong panel), AI đang soạn. Gõ xong lại đếm từ đầu.
  // 2) Biết tin Shop vừa gửi là của MÁY NÀY hay người khác/máy khác → cảnh báo "người khác vừa trả lời".
  S.typeAt = 0; S.fillAt = 0; S.activeWait = null; S.localSendAt = {}; S.otherReply = {}; S.myAccount = '';
  const IDLE_MS = 10000;
  // chỉ tính thao tác THẬT của người dùng (bot tự điền chữ thì không tính là "đang gõ")
  document.addEventListener('input', (e) => { const t = e.target; if (e.isTrusted && t && t.tagName === 'TEXTAREA' && (t.closest('#tdg') || (t.classList.contains('el-textarea__inner') || t.classList.contains('dk-textarea__inner')))) S.typeAt = Date.now(); }, true);
  document.addEventListener('keydown', (e) => {
    const t = e.target; if (!e.isTrusted || !t || t.tagName !== 'TEXTAREA' || !(t.classList.contains('el-textarea__inner') || t.classList.contains('dk-textarea__inner')) || t.closest('#tdg')) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey && (t.value || '').trim()) { markLocalSend(); if (!e.isComposing) tayCheck(t.value); }
    else if (!e.altKey) S.typeAt = Date.now();
  }, true);
  document.addEventListener('click', (e) => { if (!e.isTrusted) return; const b = e.target && e.target.closest && e.target.closest('button'); if (b && b.querySelector('.icon_send_chatbox')) { markLocalSend(); const ta = chatBox(); if (ta) tayCheck(ta.value); } }, true);
  // (1.3.13) nhân viên tự bấm gửi của Duoke (Enter / nút gửi) cũng được đọc lại hội thoại như khi bot gửi
  function tayCheck(v) {
    const text = (v || '').trim(); if (text.length < 2 || text[0] === '/' || !S.active) return;
    const k = S.active.conversationId + '|' + text; if (S._tayLast && S._tayLast.k === k && Date.now() - S._tayLast.t < 5000) return;
    S._tayLast = { k, t: Date.now() };
    const raw = { ...S.active }, nick = S.activeNick || ''; const t0 = Date.now();
    setTimeout(() => { sendCheck(raw, nick, text, t0, false, true).catch(() => { }); }, 0);
  }
  function markLocalSend() { const id = activeId(); if (!id) return; S.localSendAt[id] = Date.now(); if ((S.fuItems || []).some((x) => x.conv === id)) S.fuDone[id] = Date.now(); }
  // checkActive gọi: khách đang mở có đang chờ không
  function noteActiveWait(convId, wi) {
    if (!wi) { if (S.activeWait && S.activeWait.convId === convId) S.activeWait = null; return; }
    if (!S.activeWait || S.activeWait.convId !== convId || S.activeWait.lastId !== wi.lastId) S.activeWait = { convId, lastId: wi.lastId, since: wi.since, seenAt: Date.now() };
  }
  function shouldBlink() {
    const w = S.activeWait; if (!S.active || !w || w.convId !== activeId()) return false;
    if (aiBusyHere() || S.sending) return false;
    const ae = document.activeElement; if (ae && ae.closest && ae.closest('#tdg-cfg')) return false;
    return Date.now() - Math.max(S.typeAt || 0, w.seenAt || 0, S.fillAt || 0) >= IDLE_MS;
  }
  function blinkTick() {
    if (DEAD) return;
    const ta = chatBox(); const on = shouldBlink();
    document.querySelectorAll('.tdg-blinkbox').forEach((x) => { if (x !== ta || !on) x.classList.remove('tdg-blinkbox'); });
    if (ta && on && !ta.classList.contains('tdg-blinkbox')) ta.classList.add('tdg-blinkbox');
  }
  setInterval(blinkTick, 1000);
  // tin Shop mới nhất là của máy này hay không (gửi trong vòng 40 giây sau khi máy này bấm gửi)
  function isLocalShopMsg(convId, m) {
    const t = S.localSendAt[convId] || 0; const acc = m.raw && m.raw.account;
    if (t && m.ts >= t - 5000 && m.ts <= t + 40000) { if (acc) { S.myAccount = acc; if (cfg.myAccount !== acc) { cfg.myAccount = acc; saveCfg(); } } return true; }
    if ((S.cardsSent[convId] || []).some((x) => m.ts >= x.ts - 5000 && m.ts <= x.ts + 40000)) return true;
    return false;
  }
  function noteOtherReply(convId, m) {
    if (isLocalShopMsg(convId, m)) { delete S.otherReply[convId]; return; }
    const acc = (m.raw && m.raw.account) || '';
    S.otherReply[convId] = { at: m.ts, who: acc && acc !== S.myAccount ? acc.replace(/@.*$/, '') : '' };
    logLine('⚠ Có người khác vừa trả lời ' + (S.activeNick || 'khách này') + (S.otherReply[convId].who ? ' (' + S.otherReply[convId].who + ')' : ''), 'warn');
  }

  // ===================== KHÁCH CẦN CHĂM SÓC LẠI + THỐNG KÊ KHÁCH TRƯỚC MUA (2.6) =====================
  // MÁY QUÉT (bật "Máy này là máy quét" trong ⚙ – chỉ bật 1 máy): 8h–22h, khoảng 30–50 phút/lần, quét hội thoại 3 ngày gần đây của cả 13 shop.
  //  - Khách CHƯA mua, Shop nhắn cuối rồi khách im → xếp lịch nhắc (khách có hẹn: tối đa 2 lần; không hẹn: 1 lần). KHÔNG BAO GIỜ tự gửi.
  //  - Gửi danh sách lên Sheet (tab CHĂM SÓC LẠI) để MỌI máy thấy nút 🕓; gửi KHÁCH TRƯỚC MUA để tính tỉ lệ chốt đơn.
  // Máy thường: chỉ đọc tab CHĂM SÓC LẠI (1 lần tải ~5–8 phút) → nút nhỏ 🕓 ở chân panel.
  const FU_KEY = 'tdg_follow_v1';
  const FU = (() => { try { return Object.assign({ cache: {}, items: [], scanAt: 0, posted: {} }, JSON.parse(localStorage.getItem(FU_KEY) || '{}')); } catch (e) { return { cache: {}, items: [], scanAt: 0, posted: {} }; } })();
  const saveFU = () => { try { const ks = Object.keys(FU.cache); if (ks.length > 1500) ks.sort((a, b) => (FU.cache[a].lmt || 0) - (FU.cache[b].lmt || 0)).slice(0, ks.length - 1500).forEach((k) => delete FU.cache[k]); localStorage.setItem(FU_KEY, JSON.stringify(FU)); } catch (e) { } };
  S.fuItems = []; S.fuOpen = false; S.fuNext = {}; S.fuDone = {}; S.fuStatus = ''; S.fuScanning = false;
  const H = 3600000, DAY = 86400000;
  // dời giờ nhắc ra khỏi ban đêm (22h–8h → 8h sáng)
  function dayTime(ts) { const d = new Date(ts); const h = d.getHours(); if (h >= 22) { d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); } else if (h < 8) d.setHours(8, 0, 0, 0); return d.getTime(); }
  function at(base, addDays, hh, mm) { const d = new Date(base); d.setDate(d.getDate() + addDays); d.setHours(hh, mm || 0, 0, 0); return d.getTime(); }
  // phân loại tình huống + giờ nhắc lần 1 (theo bảng Cao duyệt 15/10)
  function classifyFollow(lastCust, shopAfter) { // c0 còn dấu: "tối" ≠ "tôi"
    const c = stripDiacritics(lastCust.text || ''); const c0 = ' ' + norm(lastCust.text || '').replace(/[^\p{L}\p{N} ]/gu, ' ') + ' '; const sh = stripDiacritics(shopAfter.map((m) => m.text).join(' . ')); const lastShop = shopAfter[shopAfter.length - 1];
    const verb = /(dat|mua|ghe|nhan|lay|chot|order|xem|inbox|ib)/.test(c);
    if (verb) {
      if (/ tuần sau /.test(c0)) return { kase: 'hen_ro', label: 'khách hẹn tuần sau', due: at(lastCust.ts, 7, 9), max: 2, win: 9 * DAY };
      if (/ cuối tuần /.test(c0)) { const g = new Date(lastCust.ts).getDay(); const add = g === 6 ? 1 : g === 0 ? 6 : 6 - g; /* (D10) thứ Bảy → Chủ nhật; Chủ nhật → thứ Bảy tuần sau; còn lại → thứ Bảy này */ return { kase: 'hen_ro', label: 'khách hẹn cuối tuần', due: at(lastCust.ts, add, 9), max: 2, win: 8 * DAY }; }
      if (/ chiều mai /.test(c0)) return { kase: 'hen_ro', label: 'khách hẹn chiều mai', due: at(lastCust.ts, 1, 15), max: 2 };
      if (/ tối mai /.test(c0)) return { kase: 'hen_ro', label: 'khách hẹn tối mai', due: at(lastCust.ts, 1, 19, 30), max: 2 };
      if (/ (ngày mai|sáng mai|mai) /.test(c0)) return { kase: 'hen_ro', label: 'khách hẹn ngày mai', due: at(lastCust.ts, 1, 9), max: 2 };
      if (/ (tối|tối nay|về nhà) /.test(c0)) { const t = at(lastCust.ts, 0, 20); return { kase: 'hen_ro', label: 'khách hẹn tối nay', due: t > lastCust.ts ? t : lastCust.ts + 2 * H, max: 2 }; }
      if (/ chiều /.test(c0)) { const t = at(lastCust.ts, 0, 15); return { kase: 'hen_ro', label: 'khách hẹn chiều nay', due: t > lastCust.ts ? t : lastCust.ts + 2 * H, max: 2 }; }
      if (/ (lát nữa|tí nữa|xíu nữa|lát|chút nữa) /.test(c0)) return { kase: 'hen_ro', label: 'khách hẹn lát nữa', due: lastCust.ts + 2 * H, max: 2 };
    }
    if (/de (em|minh|chi|anh|toi|t|e|c|a|tui|ch) (xem|coi|suy nghi|tinh|do|hoi|ban|nghi|can nhac)|(do|ni) (tay|co tay)|suy nghi|can nhac|nhan (lai )?sau|tinh sau|hoi (lai |them )?(chong|vo|nha|me|ba|ban)|se (dat|mua|nhan|ghe)|khi nao (can|dat|mua)/.test(c)) return { kase: 'hen', label: 'khách hẹn sẽ xem/đo rồi nhắn lại', due: (lastShop || lastCust).ts + 6 * H, max: 2 };
    const ls = stripDiacritics(lastShop ? lastShop.text : '');
    if (/(chua co|het hang|het mau|tam het|khong co (mau|size|mau nay|loai)|het size|chi co 1 (loai|mau))/.test(sh)) return { kase: 'het_mau', label: 'mẫu/màu khách hỏi đang không có → gợi ý mẫu thay thế', due: lastShop.ts + 2 * H, max: 1 };
    if (/(khong a|khong nha|chua a|nao a|bao nhieu|\bhay\b|size nao|may cm|co muon|\?)/.test(ls)) return { kase: 'shop_hoi', label: 'Shop hỏi lại (size/màu/đeo hay tặng) mà khách im', due: lastShop.ts + 3 * H, max: 1 };
    return { kase: 'tu_van', label: 'Shop đã tư vấn / gửi thẻ SP, khách im', due: (lastShop || lastCust).ts + 6 * H, max: 1 };
  }
  // số lần Shop đã nhắc lại = số "đợt" tin Shop sau tin khách cuối, cách nhau ≥ 1 giờ, trừ đợt trả lời đầu
  function nudgeCount(shopAfter) { let g = 0, prev = 0; shopAfter.forEach((m) => { if (!prev || m.ts - prev >= H) g++; prev = m.ts; }); return Math.max(0, g - 1); }
  async function fuListPage(offset) { return dk('im/conversation/queryConversationList', { method: 'POST', json: { shopIdList: [], filterGroups: [], size: 100, offset, sortModel: '' } }).then((r) => (r && (r.list || (r.data && r.data.list))) || []); }
  const fuBusy = () => S.busy || S.bgBusy || S.navBusy || S.sending;
  async function fuScan(manual) {
    if (S.fuScanning || !KB.loadedAt) return; const hr = new Date().getHours();
    if (!manual && (hr < 8 || hr >= 22)) return;
    S.fuScanning = true; S.fuStatus = 'đang quét…'; render();
    let reads = 0; const BUDGET = manual ? 120 : 80; const now = Date.now();
    try {
      const convs = [];
      for (let off = 0; off < 800; off += 100) {
        const page = await fuListPage(off); if (!page.length) break;
        page.forEach((c) => { if (Number(c.lastMessageTimestamp) > now - 10 * DAY) convs.push(c); });
        if (Number(page[page.length - 1].lastMessageTimestamp) < now - 3 * DAY) break;
        await sleep(rnd(400, 900));
      }
      const presaleRows = [];
      for (const c of convs) {
        if (DEAD) return;
        while (fuBusy()) await sleep(3000); // nhường bot soạn câu / chuyển khách
        const id = c.conversationId, lmt = Number(c.lastMessageTimestamp) || 0;
        let e = FU.cache[id];
        const needMsgs = (!e || e.lmt !== lmt) && lmt > now - 3 * DAY;
        const cand = e && e.shopLast && e.cls && !e.converted; // (1.2.1) khách đang trong danh sách → kiểm tra lại đơn mỗi lượt quét (trước: 2 tiếng/lần)
        const needOrders = e && e.presale && !e.converted && (cand || e.firstCust > now - 3 * DAY) && now - (e.ordAt || 0) > (cand ? 20 * 60000 : 2 * H); // khách có thể đặt mà không nhắn
        if (!needMsgs && !needOrders) continue;
        if (reads >= BUDGET) break;
        try {
          if (needMsgs) {
            const msgs = realMsgs(await fetchMessages(c, 40)); reads++;
            const cust = msgs.filter((m) => m.from === 1);
            if (!cust.length) { FU.cache[id] = { lmt, skip: 1 }; continue; }
            const lastCust = cust[cust.length - 1]; const shopAfter = msgs.filter((m) => m.from === 2 && m.ts > lastCust.ts);
            if (cust.slice(-3).some((m) => isPromo(m.text)) || shopAfter.some((m) => SHOP_DECLINE_RX.test(m.text))) { FU.cache[id] = { lmt, skip: 1, promo: 1 }; continue; } // (1.2) người chào mời dịch vụ – không phải khách
            e = FU.cache[id] = Object.assign(e && e.firstCust ? e : {}, { lmt, shopId: String(c.shopId), platform: c.platform || '', nick: c.buyerNick || '', shop: c.shopName || '', buyerId: c.buyerId || '', firstCust: (e && e.firstCust && e.firstCust < cust[0].ts) ? e.firstCust : cust[0].ts, lastCustTs: lastCust.ts, lastCustText: String(lastCust.text).slice(0, 200), shopLast: msgs[msgs.length - 1].from === 2, lastShopTs: shopAfter.length ? shopAfter[shopAfter.length - 1].ts : 0, nudges: nudgeCount(shopAfter), cls: shopAfter.length ? classifyFollow(lastCust, shopAfter) : null, group: groupFromText(cust.slice(-4).map((m) => m.text).join(' ')) || '' });
            await sleep(rnd(350, 800));
          }
          if (e.skip) continue;
          if (needMsgs || needOrders || e.presale === undefined) {
            const ords = e.buyerId ? await fetchOrders({ shopId: e.shopId, platform: e.platform, conversationId: id }, e.buyerId) : []; reads++;
            const live = ords.filter((o) => !orderCancelled(o)); const t0 = e.firstCust;
            e.presale = !ords.some((o) => Number(o.platformCreateTime || 0) && Number(o.platformCreateTime) < t0 - 60000);
            const conv = live.find((o) => Number(o.platformCreateTime || 0) >= t0 - 60000 && Number(o.platformCreateTime) <= t0 + 3 * DAY);
            if (conv && !e.converted) { e.converted = true; e.convertedAt = Number(conv.platformCreateTime); e.afterNudge = e.nudges > 0; }
            e.ordAt = Date.now();
            await sleep(rnd(350, 800));
          }
        } catch (err) { if (/Hết phiên/.test(err.message)) throw err; }
        if (e && e.presale && !e.skip) presaleRows.push(id);
      }
      // danh sách nhắc lại
      const items = [];
      Object.entries(FU.cache).forEach(([id, e]) => {
        if (!e || e.skip || !e.presale || e.converted || !e.shopLast || !e.cls || isPromo(e.lastCustText)) return;
        const win = e.cls.win || 3 * DAY; if (now - Math.max(e.lastShopTs, e.lastCustTs) > win) return;
        if (e.nudges >= e.cls.max) return;
        const due = dayTime(e.nudges >= 1 ? e.lastShopTs + DAY : e.cls.due);
        items.push({ conv: id, shopId: e.shopId, platform: e.platform, nick: e.nick, shop: e.shop, buyerId: e.buyerId, kase: e.cls.kase, label: e.cls.label, due, n: e.nudges + 1, max: e.cls.max, lastShopTs: e.lastShopTs, khach: e.lastCustText });
      });
      items.sort((a, b) => a.due - b.due);
      FU.items = items; FU.scanAt = Date.now(); saveFU();
      S.fuItems = items; S.fuStatus = 'quét lúc ' + nowStr().slice(0, 5) + ' · ' + reads + ' lần đọc';
      // chỉ gửi lên Sheet khi Apps Script đã lên bản 2.4 (bản cũ sẽ ghi nhầm vào NHẬT KÝ)
      let asOk = false; if (cfg.logWebhook) { try { asOk = /Apps Script (2\.([4-9]|\d{2})|[3-9]\.)/.test(await (await fetch(cfg.logWebhook)).text()); } catch (e) { } }
      if (!asOk) { S.fuStatus += ' · CHƯA gửi lên Sheet (cần Apps Script 2.4)'; logLine('Máy quét: Apps Script chưa lên bản 2.4 → danh sách chỉ có trên máy này', 'warn'); }
      if (asOk) postHook({ kind: 'follow', nguoi: userLabel(), test: !!window.__TDG_TEST, items: items.map((x) => ({ ...x, due: fmtTime(x.due), lastShopTs: fmtTime(x.lastShopTs) })) });
      // thống kê khách trước mua: chỉ gửi dòng có thay đổi
      const rows = [];
      presaleRows.forEach((id) => {
        const e = FU.cache[id]; const sig = [e.converted ? 1 : 0, e.nudges, e.group].join('|'); if (FU.posted[id] === sig || !asOk) return; FU.posted[id] = sig;
        rows.push({ conv: id, asked: fmtTime(e.firstCust), platform: e.platform, shop: e.shop, buyer: e.nick, group: e.group, converted: !!e.converted, convertedAt: e.converted ? fmtTime(e.convertedAt) : '', nudges: e.nudges, afterNudge: !!e.afterNudge });
      });
      if (rows.length && asOk) { for (let i = 0; i < rows.length; i += 60) postHook({ kind: 'presale', test: !!window.__TDG_TEST, rows: rows.slice(i, i + 60) }); saveFU(); }
      logLine('Quét khách cần chăm sóc lại: ' + items.filter((x) => x.due <= Date.now()).length + ' đến hạn · ' + items.length + ' trong lịch · ' + reads + ' lần đọc', 'ok');
    } catch (err) { S.fuStatus = 'lỗi quét: ' + err.message; logLine('Quét chăm sóc lại lỗi: ' + err.message, 'err'); }
    finally { S.fuScanning = false; render(); }
  }
  // (D8) đọc ngày giờ từ Sheet (giờ máy): "2026-12-17 9:00[:00]" hoặc "17/12/2026 9:00[:00] [SA/CH]" → ms; không đọc được → NaN
  function sheetTime(s) {
    s = String(s || '').trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*(AM|PM|SA|CH)?/i), y, mo, d;
    if (m) { y = m[1]; mo = m[2]; d = m[3]; } else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*(AM|PM|SA|CH)?/i))) { y = m[3]; mo = m[2]; d = m[1]; } else return NaN;
    let h = +(m[4] || 0); const ap = String(m[7] || '').toUpperCase(); if ((ap === 'PM' || ap === 'CH') && h < 12) h += 12; else if ((ap === 'AM' || ap === 'SA') && h === 12) h = 0;
    return new Date(+y, +mo - 1, +d, h, +(m[5] || 0), +(m[6] || 0)).getTime();
  }
  // máy thường: đọc danh sách từ Sheet (tab CHĂM SÓC LẠI đã xuất bản)
  let fuGid = null;
  async function fuLoadShared() {
    if (cfg.scanFollow) { S.fuItems = FU.items || []; render(); return; }
    try {
      const base = cfg.sheetPub.replace(/\/(pubhtml|pub).*$/, '');
      if (!fuGid) { const html = await (await fetch(base + '/pubhtml')).text(); const m = [...html.matchAll(/\{name: "([^"]+)", pageUrl: "[^"]*?gid=(\d+)/g)].find((x) => norm(x[1]) === norm('CHĂM SÓC LẠI')); if (!m) { S.fuStatus = 'chưa có danh sách (chưa có máy quét)'; render(); return; } fuGid = m[2]; }
      const rows = rowsToObjects(parseCSV(await (await fetch(base + '/pub?output=csv&gid=' + fuGid + '&t=' + Date.now())).text()));
      S.fuItems = rows.map((o) => ({ conv: col(o, 'mã hội thoại'), shopId: col(o, 'shopid'), platform: col(o, 'sàn'), nick: col(o, 'khách'), shop: col(o, 'shop'), buyerId: col(o, 'buyerid'), label: col(o, 'tình huống'), due: sheetTime(col(o, 'đến hạn')), n: Number(col(o, 'lần nhắc')) || 1, max: Number(col(o, 'tối đa')) || 1, lastShopTs: sheetTime(col(o, 'tin shop cuối')), khach: col(o, 'khách nói cuối') })).filter((x) => x.conv && !isNaN(x.due));
      S.fuStatus = 'tải lúc ' + nowStr().slice(0, 5);
    } catch (e) { S.fuStatus = 'không tải được danh sách: ' + e.message; }
    render();
  }
  S.fuOpened = {};
  // (1.2.1) khách đã đặt đơn (sau tin Shop 3 ngày trở lại) → bỏ khỏi Chăm sóc lại; kiểm tra khi khách lên ô, khi bấm Mở & soạn
  S.fuOrd = {};
  async function fuHasOrder(it, force) {
    const c = S.fuOrd[it.conv]; if (!force && c && Date.now() - c.at < 600000) return c.ordered;
    let ordered = false, rv = false;
    if (it.buyerId) { try { const os = await fetchOrders({ shopId: it.shopId, platform: it.platform, conversationId: it.conv }, it.buyerId); const from = (it.lastShopTs || Date.now()) - 3 * DAY; rv = !!lastRev(os); ordered = rv || os.some((o) => !orderCancelled(o) && Number(o.platformCreateTime || 0) >= from); } catch (e) { } }
    S.fuOrd[it.conv] = { at: Date.now(), ordered };
    if (ordered) logLine('Chăm sóc lại: ' + it.nick + (rv ? ' đang trả hàng/hoàn tiền' : ' đã đặt đơn') + ' → bỏ khỏi danh sách', 'ok'); // (1.2.6)
    return ordered;
  }
  const fuDue = () => (S.fuItems || []).filter((x) => x.due <= Date.now() && !isPromo(x.khach) && !(S.fuOrd[x.conv] && S.fuOrd[x.conv].ordered) && !(S.fuDone[x.conv] && S.fuDone[x.conv] >= x.lastShopTs) && !(S.fuOpened[x.conv] && S.fuOpened[x.conv] >= (x.lastShopTs || 0)));
  // bấm "Mở & soạn": mở đúng khách → kiểm tra lại → soạn 3 câu nhắc (nhân viên chọn & bấm gửi)
  async function fuOpen(convId) {
    const it = (S.fuItems || []).find((x) => x.conv === convId); if (!it) return;
    S.fuOpened[convId] = it.lastShopTs || Date.now(); // (1.1.5) rời ô, khách kế tiếp lên thay
    S.fuStatus = 'đang kiểm tra đơn ' + it.nick + '…'; render();
    if (await fuHasOrder(it, true)) { S.fuStatus = it.nick + ': khách đã đặt đơn → bỏ qua'; render(); return; } // (1.2.1)
    S.fuStatus = 'đang mở ' + it.nick + '…'; render();
    const raw = { conversationId: it.conv, shopId: it.shopId, platform: it.platform, buyerNick: it.nick, buyerId: it.buyerId, shopName: it.shop };
    try {
      const msgs = realMsgs(await fetchMessages(raw, 20)); const last = msgs[msgs.length - 1];
      if (last && last.from === 1) { S.fuStatus = it.nick + ': khách đã nhắn lại → trả lời bình thường'; S.fuDone[convId] = Date.now(); }
      else if (last && last.ts > (it.lastShopTs || 0) + 60000) { S.fuStatus = it.nick + ': đã có người nhắc rồi – bỏ qua'; S.fuDone[convId] = last.ts; render(); return; }
      else S.fuNext[convId] = { label: it.label, n: it.n };
    } catch (e) { S.fuNext[convId] = { label: it.label, n: it.n }; }
    S.fuOpen = false; render();
    await openConv(raw, it.nick);
    for (let i = 0; i < 20 && activeId() !== convId; i++) await sleep(200);
    S.fuStatus = ''; render();
    if (activeId() === convId && S.fuNext[convId]) { S.lastSuggestedMsgId[convId] = null; delete S.drafts[convId]; S.suggestion = null; suggest(true); }
  }
  const agoTxt = (ts) => { if (!ts) return ''; const h = Math.round((Date.now() - ts) / 3600000); return h < 1 ? 'vừa xong' : h < 24 ? 'im lặng ' + h + ' giờ' : 'im lặng ' + Math.round(h / 24) + ' ngày'; };
  function renderFollow() {
    const due = fuDue(); const n = due.length;
    els.fubtn.textContent = '🕓 Chăm sóc lại (' + n + ')'; els.fubtn.title = 'Khách chưa mua, im lặng sau tin của Shop · ' + (S.fuStatus || '') + (cfg.scanFollow ? ' · MÁY QUÉT' : '');
    els.fubtn.classList.toggle('on', S.fuOpen); els.fubtn.classList.toggle('fuy', n > 0); els.fubtn.classList.toggle('fu0', n === 0);
    let html = '';
    if (n) { // (1.1.5) luôn hiện 1 khách cần chăm sóc lại, không cần bấm nút
      const x = due[0];
      if (!S.fuOrd[x.conv] && !S.fuChk) { S.fuChk = true; fuHasOrder(x).finally(() => { S.fuChk = false; render(); }); } // (1.2.1) khách lên ô → kiểm tra đơn
      html = `<div class="tfu"><div class="tfh"><b>🕓 Chăm sóc lại · còn ${n} khách</b><span>${esc_(S.fuStatus || '')}</span>${cfg.scanFollow ? '<a data-act="fuscan">⟳ quét ngay</a>' : ''}</div>`
        + `<div class="tfr"><div class="tx"><b>${esc_(x.nick)}</b> <s>· ${esc_(brandShort(brandOf(x.shop)) || x.shop)} · ${esc_(x.platform)} · ${agoTxt(x.lastShopTs)} · lần ${x.n}/${x.max}</s><i title="${esc_(x.khach || x.label)}">${esc_(x.label)}${x.khach ? ' · khách: "' + esc_(String(x.khach).slice(0, 70)) + '"' : ''}</i></div><button class="gb" data-act="fuopen" data-val="${esc_(x.conv)}" title="Alt+4">Mở &amp; soạn ▸ <small>Alt+4</small></button></div></div>`;
    }
    if (false) {
      html = `<div class="tfu"><div class="tfh"><b>🕓 Khách cần chăm sóc lại (${n})</b><span>${esc_(S.fuStatus || '')}</span>${cfg.scanFollow ? '<a data-act="fuscan">⟳ quét ngay</a>' : ''}<a class="cx" data-act="fuclose">✕</a></div>`
        + (n ? due.slice(0, 15).map((x) => `<div class="tfr"><div class="tx"><b>${esc_(x.nick)}</b> <s>· ${esc_(brandShort(brandOf(x.shop)) || x.shop)} · ${esc_(x.platform)} · ${agoTxt(x.lastShopTs)} · lần ${x.n}/${x.max}</s><i title="${esc_(x.khach || x.label)}">${esc_(x.label)}${x.khach ? ' · khách: "' + esc_(String(x.khach).slice(0, 70)) + '"' : ''}</i></div><button class="gb" data-act="fuopen" data-val="${esc_(x.conv)}" title="Alt+4">Mở &amp; soạn ▸ <small>Alt+4</small></button></div>`).join('') : '<div class="tfe">Chưa có khách nào đến hạn nhắc lại</div>')
        + `<div class="tfe">Bot chỉ soạn câu nhắc – nhân viên đọc lại rồi mới gửi. Khách có hẹn: nhắc tối đa 2 lần; không hẹn: 1 lần.</div></div>`;
    }
    if (els.fu.dataset.k !== html) { els.fu.dataset.k = html; els.fu.innerHTML = html; }
  }
  // lịch chạy: máy quét quét 30–50 phút/lần (lần đầu sau 2–4 phút); mọi máy tải danh sách 5–8 phút/lần
  (async () => { await sleep(rnd(20000, 40000)); while (!DEAD) { await fuLoadShared(); await sleep(rnd(300000, 480000)); } })();
  (async () => { await sleep(rnd(120000, 240000)); while (!DEAD) { if (cfg.scanFollow) { await fuScan(false); S.fuItems = FU.items; render(); } await sleep(rnd(1800000, 3000000)); } })();

  // ===================== (2.7) TỰ ĐỘNG TRẢ LỜI – LƯỚI AN TOÀN =====================
  // Nhân viên vẫn gửi tay như cũ. Bot chỉ tự gửi PHƯƠNG ÁN 1 khi: đang trong giờ tự động, khách chờ đủ số phút đếm ngược mà chưa ai gửi,
  // câu hỏi không thuộc nhóm cấm (giá, khuyến mãi, còn hàng, đơn/giao hàng, đổi trả/bảo hành, khiếu nại, chuyển người),
  // đọc lại hội thoại ngay trước khi gửi (Shop/khách có tin mới → không gửi). Mỗi lần 1 khách; người dùng đang thao tác thì bot nhường.
  const AUTO_IDLE_MS = 20000, AUTO_OFF_MS = 5 * 3600000, AUTO_WARN_MS = 10000;
  S.autoNo = {}; S.autoDone = {}; S.autoSwitch = null; S.autoOpened = null; S.autoBusy = false; S.apOpen = false;
  S.userAt = Number(cfg.auto.lastInput) || 0;
  if (cfg.auto.on && Date.now() - S.userAt > AUTO_OFF_MS) { cfg.auto.on = false; saveCfg(); setTimeout(() => logLine('Tự động đã TẮT vì 5 giờ không ai thao tác trên máy này', 'warn'), 1500); }
  let lastInputSave = 0;
  const noteUser = (e) => {
    if (!e.isTrusted) return; const now = Date.now(); S.userAt = now;
    if (S.autoSwitch) { S.autoSwitch = null; logLine('Giữ lại khách đang mở (bạn vừa thao tác) – bot không chuyển khách', ''); renderAutoBits(); }
    if (now - lastInputSave > 60000) { lastInputSave = now; cfg.auto.lastInput = now; saveCfg(); }
  };
  ['mousedown', 'keydown', 'input', 'wheel', 'touchstart'].forEach((t) => document.addEventListener(t, noteUser, true));
  let mmAt = 0; document.addEventListener('mousemove', (e) => { if (Date.now() - mmAt > 3000) { mmAt = Date.now(); noteUser(e); } }, true);
  const userIdle = () => Date.now() - S.userAt >= AUTO_IDLE_MS;

  const parseHM = (s) => { const m = String(s || '').trim().match(/^([01]?\d|2[0-4])(?::([0-5]\d))?$/); if (!m) return null; const v = Number(m[1]) * 60 + Number(m[2] || 0); return v > 1440 ? null : v; };
  function inWindow(now) {
    const f = parseHM(cfg.auto.from), t = parseHM(cfg.auto.to); if (f == null || t == null || f === t) return false;
    const d = new Date(now || Date.now()); const m = d.getHours() * 60 + d.getMinutes();
    return f < t ? (m >= f && m < t) : (m >= f || m < t);
  }
  const autoState = () => (IS_CHAT || !cfg.auto.on ? 'off' : inWindow() ? 'on' : 'wait');

  // ---------- câu nào được tự gửi ----------
  // từ khoá theo chữ CÓ DẤU và KHÔNG DẤU; ranh giới từ theo chữ tiếng Việt ("tròn đơn" là tên sản phẩm, không phải đơn hàng)
  const W = (list) => new RegExp('(?<![\\p{L}\\d])(' + list.join('|') + ')(?![\\p{L}\\d])', 'u');
  const TOPIC = [
    ['khách hỏi về giá / khuyến mãi', W(['giá', 'giá bao nhiêu', 'bao nhiêu tiền', 'bn tiền', 'bao nhiêu k', 'khuyến mãi', 'giảm giá', 'voucher', 'mã giảm', 'sale', 'freeship', 'bớt', 'chiết khấu', 'rẻ hơn', 'giá sỉ']), W(['gia bao nhieu', 'gia sao', 'gia bn', 'bao nhieu tien', 'bn tien', 'khuyen mai', 'giam gia', 'ma giam', 'chiet khau', 're hon', 'gia si'])],
    ['khách hỏi còn hàng', W(['còn hàng', 'hết hàng', 'còn size', 'còn màu', 'còn mẫu', 'còn không', 'còn ko', 'còn k', 'còn hk', 'có sẵn', 'còn hông']), W(['con hang', 'het hang', 'con size', 'con mau', 'con khong', 'con ko', 'con k', 'co san'])],
    ['khách hỏi về đơn hàng / giao hàng', W(['đơn hàng', 'mã đơn', 'đặt đơn', 'lên đơn', 'đơn của', 'đơn đã', 'đơn chưa', 'đơn mình', 'đơn em', 'đơn tôi', 'đơn này', 'giao hàng', 'ship', 'shipper', 'vận chuyển', 'bao giờ nhận', 'khi nào nhận', 'bao lâu nhận', 'mấy ngày', 'vận đơn', 'đã nhận', 'chưa nhận', 'chưa thấy hàng', 'địa chỉ', 'giao tới', 'giao đến', 'khi nào giao', 'bao giờ giao']), W(['don hang', 'ma don', 'giao hang', 'van chuyen', 'bao gio nhan', 'khi nao nhan', 'chua nhan', 'da nhan', 'may ngay', 'dia chi', 'khi nao giao'])],
    ['khách hỏi đổi trả / bảo hành', W(['đổi hàng', 'đổi size', 'đổi mẫu', 'đổi trả', 'đổi lại', 'trả hàng', 'trả lại', 'hoàn tiền', 'hoàn hàng', 'bảo hành', 'bị lỗi', 'lỗi', 'bị hư', 'hư', 'gãy', 'đứt', 'bể', 'vỡ', 'nứt', 'bong', 'tróc', 'thiếu hàng', 'giao thiếu', 'giao nhầm', 'sai mẫu']), W(['doi hang', 'doi size', 'doi tra', 'tra hang', 'tra lai', 'hoan tien', 'bao hanh', 'bi loi', 'bi hu', 'bi gay', 'bi dut', 'bi nut', 'giao nham', 'sai mau'])],
    ['khách đang không hài lòng', W(['tệ', 'kém', 'lừa', 'lừa đảo', 'thất vọng', 'bực', 'không hài lòng', 'ko hài lòng', 'quá đáng', 'chán', 'tức', 'bức xúc']), W(['lua dao', 'that vong', 'khong hai long', 'qua dang', 'buc xuc'])],
  ];
  function topicBlock(text) {
    const t = norm(text), s = stripDiacritics(text);
    for (const [why, rx1, rx2] of TOPIC) if (rx1.test(t) || rx2.test(s)) return why;
    return '';
  }
  const mediaOnly = (c) => { const L = (c && c.pendingList) || []; return L.length > 0 && L.every((x) => x.kind === 'ảnh' || x.kind === 'video'); };
  function askBackText(c) {
    const p = (c && c.customerPronoun) || 'mình'; const vid = ((c && c.pendingList) || []).some((x) => x.kind === 'video');
    return `Dạ Shop đã nhận được ${vid ? 'video' : 'hình'} ${p} gửi rồi ạ, ${p} cần Shop tư vấn thêm gì về mẫu này không ạ`;
  }
  // { ok, why, min, text } – text = câu sẽ tự gửi (mặc định phương án 1)
  function autoPlan(sg) {
    if (!sg || !sg.opts || !sg.opts.length) return { ok: false, why: 'chưa có câu soạn' };
    const c = sg.ctx || {};
    if (S.autoNo[sg.convId]) return { ok: false, why: 'bạn đã chọn không tự gửi khách này' };
    if (sg.followUp) return { ok: false, why: 'câu nhắc lại khách – chỉ gửi tay' };
    if (sg.chuyenNguoi) return { ok: false, why: 'bot đề nghị chuyển người' };
    if (c.rating && c.rating.rated && c.rating.min <= 3) return { ok: false, why: 'khách đánh giá thấp – cần người xử lý' };
    if (mediaOnly(c)) return { ok: true, min: cfg.auto.sureMin, text: askBackText(c), media: true };
    const tb = topicBlock(c.lastCustomerText || ''); if (tb) return { ok: false, why: tb };
    if (sg.noAI) return { ok: false, why: 'AI đang lỗi – câu lấy từ kho, chỉ gửi tay' }; // (1.3.12)
    if (/không rõ/.test(c.state || sg.tinhHuong || '')) return { ok: false, why: 'không đọc được đơn của khách – chỉ gửi tay' }; // (1.3.14)
    if (sg.tuDongDuoc === false) return { ok: false, why: 'câu hỏi thuộc nhóm không tự gửi (giá, hàng, đơn, đổi trả, khiếu nại)' };
    const t = (sg.opts[0].text || '').trim();
    if (!t || isFallbackText(t)) return { ok: false, why: 'phương án 1 là câu ghi nhận – cần người trả lời' };
    if (checkSafety(t, c.lastCustomerText || '').length) return { ok: false, why: 'phương án 1 chưa đạt quy định sàn' };
    const sure = !!(sg.duyetId || sg.chacChan);
    return { ok: true, min: sure ? cfg.auto.sureMin : cfg.auto.guessMin, text: t, sure };
  }
  // khách đang mở: câu soạn đúng tin khách đang chờ chưa
  function activePending() {
    const sg = curSg(); const w = S.activeWait;
    if (!sg || !w || w.convId !== activeId() || sg.forMsgId !== w.lastId || sg.sent || sg.staffReplied) return null;
    return { sg, w, plan: autoPlan(sg), due: w.since + autoPlan(sg).min * 60000 };
  }
  const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  // ---------- gửi ----------
  async function autoSend(P) {
    if (S.autoBusy) return; S.autoBusy = true; renderAutoBits();
    const { sg, plan } = P; const convId = sg.convId; const key = convId + ':' + sg.forMsgId;
    try {
      // đọc lại hội thoại ngay trước khi gửi
      const raw = await fetchMessages(S.active, 20);
      if (activeId() !== convId) return;
      const msgs = realMsgs(raw).filter((m) => !isOurCardMsg(convId, m));
      const wi = waitInfo(msgs);
      if (!wi || wi.lastId !== sg.forMsgId) { logLine('Không tự gửi cho ' + sg.nick + ': hội thoại vừa có tin mới', 'warn'); S.autoDone[key] = 'changed'; setTimeout(() => checkActive(false), 300); return; }
      const ta = chatBox(); if (ta && (ta.value || '').trim() && !isBotText(convId, ta.value)) { logLine('Không tự gửi: ô chat đang có chữ người dùng gõ dở', 'warn'); S.autoDone[key] = 'typing'; return; }
      if (!userIdle()) return; // người dùng vừa quay lại → nhường
      if (!plan.media && (S.suggestion !== sg || (els.opt && els.opt[0] && els.opt[0].value.trim() !== (sg.opts[0].text || '').trim()))) { logLine('Không tự gửi cho ' + sg.nick + ': câu trên bảng đã đổi so với câu đã kiểm', 'warn'); S.autoDone[key] = 'changed'; stepLog('tugui', 'bo', 'C', { g: 'câu đã đổi' }); return; } // (1.3.14)
      const ok = await sendOpt(0, true, plan.media ? plan.text : '');
      S.autoDone[key] = ok ? 'sent' : 'fail';
      if (!ok) { logLine('Tự gửi chưa được cho ' + sg.nick + ' – để người xử lý', 'err'); return; }
      // thẻ sản phẩm: chỉ tự gửi khi là thẻ khách vừa gửi / SP trong đơn của khách
      const card = sg.card;
      if (!plan.media && card && card.want) {
        try { if (card.list === null && !card.loading) await prepCards(card); let n = 0; while (card.loading && n++ < 30) await sleep(500); } catch (e) { }
        const it = card.list && card.list[0];
        if (it && !it.sent && (it.src === 'card' || it.src === 'order') && activeId() === convId) { await sleep(rnd(1200, 2200)); await sendCard(0); }
      }
    } catch (e) { logLine('Tự gửi lỗi: ' + e.message, 'err'); S.autoDone[key] = 'fail'; }
    finally { S.autoBusy = false; renderAutoBits(); }
  }

  // ---------- chọn khách tiếp theo (mỗi lần 1 khách) ----------
  function nextAutoCandidate() {
    const now = Date.now();
    const list = waitOthers().filter((w) => !S.autoNo[w.convId] && !S.autoDone[w.convId + ':' + w.lastId]).map((w) => {
      const dr = S.drafts[w.convId];
      if (dr && dr.forMsgId === w.lastId) { const p = autoPlan(dr); if (!p.ok) { S.autoDone[w.convId + ':' + w.lastId] = 'blocked'; return null; } return { w, due: w.since + p.min * 60000 }; }
      return { w, due: w.since + cfg.auto.sureMin * 60000 };
    }).filter((x) => x && x.due <= now + 15000).sort((a, b) => a.w.since - b.w.since);
    return list[0] ? list[0].w : null;
  }
  async function autoTick() {
    if (IS_CHAT) return; // (1.0) bản nhân sự không có tự động trả lời
    if (DEAD) return;
    const now = Date.now();
    if (cfg.auto.on && now - S.userAt > AUTO_OFF_MS) { cfg.auto.on = false; S.autoSwitch = null; saveCfg(); logLine('Tự động đã TẮT vì 5 giờ không ai thao tác trên máy này', 'warn'); render(); return; }
    renderAutoBits();
    if (autoState() !== 'on') { S.autoSwitch = null; return; }
    if (!KB.loadedAt || !cfg.geminiKey || S.autoBusy || S.sending || S.navBusy || S.busy) return;
    if (!userIdle()) return;
    // 1) khách đang mở
    const P = activePending();
    if (P && P.plan.ok && !S.autoDone[P.sg.convId + ':' + P.sg.forMsgId]) {
      if (now >= P.due) { S.autoSwitch = null; await autoSend(P); }
      else if (P.due - now <= 60000) return; // sắp tới giờ gửi khách này → ở lại
    }
    // khách đang mở đang chờ mà bot chưa soạn xong câu cho tin này → ở lại chờ (tối đa 150 giây)
    const aw = S.activeWait;
    if (!P && aw && aw.convId === activeId() && !S.autoNo[aw.convId] && !S.autoDone[aw.convId + ':' + aw.lastId]) {
      if (now - Math.max(aw.seenAt || 0, (S.autoOpened && S.autoOpened.convId === aw.convId) ? S.autoOpened.at : 0) < 150000) return;
      S.autoDone[aw.convId + ':' + aw.lastId] = 'timeout'; S.autoOpened = null;
    }
    // 2) chuyển sang khách chờ khác (báo trước 10 giây)
    const w = nextAutoCandidate();
    if (!w) { S.autoSwitch = null; return; }
    if (!S.autoSwitch || S.autoSwitch.convId !== w.convId) { S.autoSwitch = { convId: w.convId, nick: w.nick, at: now }; logLine('Tự động: 10 giây nữa chuyển sang ' + w.nick + ' (chạm chuột/bàn phím để giữ lại)', ''); renderAutoBits(); return; }
    if (now - S.autoSwitch.at < AUTO_WARN_MS) return;
    S.autoSwitch = null; S.autoOpened = { convId: w.convId, at: now };
    logLine('Tự động: mở khách ' + w.nick, 'ok');
    await openConv(w.raw, w.nick);
  }
  setInterval(() => { autoTick().catch(() => { }); }, 1000);

  // ---------- giao diện ----------
  function setupAutoUi($) {
    const pill = els.ap, box = els.apd;
    const from = $('tdg-apfrom'), to = $('tdg-apto'), sure = $('tdg-apsure'), guess = $('tdg-apguess'), sv = $('tdg-apsv');
    const fill = () => { from.value = cfg.auto.from; to.value = cfg.auto.to; sure.value = cfg.auto.sureMin; guess.value = cfg.auto.guessMin; };
    const close = () => { S.apOpen = false; box.classList.remove('show'); };
    pill.onclick = (e) => {
      e.stopPropagation();
      if (S.apOpen) return close();
      fill(); S.apOpen = true; box.classList.add('show');
      const r = panel.getBoundingClientRect(); box.classList.toggle('up', r.top + 46 + 330 > window.innerHeight && r.top > 340);
      renderAutoBits();
    };
    box.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('mousedown', (e) => { if (S.apOpen && !box.contains(e.target) && !pill.contains(e.target)) close(); }, true);
    const setOn = (on) => {
      cfg.auto.on = on; S.userAt = Date.now(); cfg.auto.lastInput = S.userAt; S.autoSwitch = null; saveCfg(); close();
      logLine('Tự động trả lời: ' + (on ? 'MỞ (' + cfg.auto.from + '–' + cfg.auto.to + ', tự gửi sau ' + cfg.auto.sureMin + '/' + cfg.auto.guessMin + ' phút)' : 'TẮT'), on ? 'ok' : '');
      render(); renderAutoBits();
    };
    $('tdg-apon').onclick = () => setOn(true);
    $('tdg-apoff').onclick = () => setOn(false);
    let svT = null;
    const save = (inp, k, kind) => {
      const v = inp.value.trim(); let ok = false, val = v;
      if (kind === 't') { const m = parseHM(v); ok = m != null; if (ok) val = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
      else { const n = Math.round(Number(v)); ok = n >= 1 && n <= 240; val = n; }
      inp.classList.toggle('bad', !ok); if (!ok) return;
      cfg.auto[k] = val; saveCfg(); renderAutoBits();
      sv.classList.add('show'); clearTimeout(svT); svT = setTimeout(() => sv.classList.remove('show'), 1000);
    };
    from.oninput = () => save(from, 'from', 't'); to.oninput = () => save(to, 'to', 't');
    sure.oninput = () => save(sure, 'sureMin', 'n'); guess.oninput = () => save(guess, 'guessMin', 'n');
    [from, to, sure, guess].forEach((x) => x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); close(); } }));
    els.acd.addEventListener('click', (e) => {
      const a = e.target.closest('[data-auto]'); if (!a) return;
      if (a.dataset.auto === 'no') { S.autoNo[activeId()] = true; logLine('Không tự gửi khách ' + (S.activeNick || 'này'), ''); }
      else if (a.dataset.auto === 'yes') { delete S.autoNo[activeId()]; logLine('Cho phép tự gửi lại khách ' + (S.activeNick || 'này'), ''); }
      renderAutoBits();
    });
    els.alr.addEventListener('click', (e) => { if (e.target.closest('[data-rtx]')) { const r = rtGet(); r.hide = true; rtSet(r); renderAlert(); return; } const a = e.target.closest('[data-alr]'); if (!a) return; try { localStorage.setItem('tdg_alert_hide', a.dataset.alr); } catch (er) { } renderAlert(); });
  }
  function renderAutoPill() {
    if (!els.ap) return;
    const st = autoState();
    els.ap.className = 'ap' + (st === 'on' ? ' on' : st === 'wait' ? ' wait' : '');
    const sw = S.autoSwitch ? Math.max(0, Math.ceil((AUTO_WARN_MS - (Date.now() - S.autoSwitch.at)) / 1000)) : 0;
    els.apt.textContent = st === 'off' ? 'Tự động: tắt' : st === 'wait' ? 'chờ ' + cfg.auto.from : S.autoSwitch ? 'Tự động ↪ ' + sw + 's' : 'Tự động';
    els.ap.title = st === 'off' ? 'Tự động trả lời đang TẮT – bấm để mở' : st === 'wait' ? 'Đã mở, sẽ chạy từ ' + cfg.auto.from + ' đến ' + cfg.auto.to : 'Đang tự động (' + cfg.auto.from + '–' + cfg.auto.to + ') – bấm để chỉnh hoặc tắt';
    if (S.apOpen) {
      const s = panel.querySelector('#tdg-apst'); s.className = st === 'on' ? 'on' : st === 'wait' ? 'wait' : ''; s.textContent = st === 'on' ? 'Đang chạy' : st === 'wait' ? 'Chờ tới ' + cfg.auto.from : 'Đang tắt';
      panel.querySelector('#tdg-apon').classList.toggle('cur', !!cfg.auto.on); panel.querySelector('#tdg-apoff').classList.toggle('cur', !cfg.auto.on);
    }
  }
  function renderAutoLine() {
    const el = els.acd; if (!el) return;
    let cls = '', html = '';
    if (autoState() === 'on' && S.active && !aiBusyHere()) {
      if (S.autoSwitch) { cls = 'go'; html = `↪ Bot chuyển sang khách ${esc_(S.autoSwitch.nick)} sau ${Math.max(0, Math.ceil((AUTO_WARN_MS - (Date.now() - S.autoSwitch.at)) / 1000))}s để tự trả lời · chạm chuột hoặc bàn phím để giữ lại`; }
      else {
        const P = activePending();
        if (P) {
          const done = S.autoDone[P.sg.convId + ':' + P.sg.forMsgId];
          if (S.autoNo[P.sg.convId]) { cls = 'no'; html = `⏸ Không tự gửi khách này · <a data-auto="yes">cho tự gửi lại</a>`; }
          else if (!P.plan.ok) { cls = 'no'; html = `⏸ Không tự gửi khách này: ${esc_(P.plan.why)}`; }
          else if (S.autoBusy) html = '⏱ Đang tự gửi…';
          else if (done && done !== 'sent') { cls = 'no'; html = '⏸ Không tự gửi tin này – để người xử lý'; }
          else if (Date.now() < P.due) html = `⏱ Tự gửi ${P.plan.media ? 'câu hỏi lại khách (khách chỉ gửi ảnh)' : 'PA1'} sau ${mmss(P.due - Date.now())} nếu chưa ai gửi · <a data-auto="no">không tự gửi khách này</a>`;
          else { cls = 'wait'; html = '⏱ Đến giờ tự gửi – chờ bạn rảnh tay 20 giây · <a data-auto="no">không tự gửi khách này</a>'; }
        }
      }
    }
    if (el.dataset.h !== cls + html) { el.dataset.h = cls + html; el.className = 'acd ' + cls; el.innerHTML = html; el.style.display = html ? '' : 'none'; }
  }
  function renderAlert() {
    if (!els.alr || IS_CHAT) return; // (1.1.2) bản nhân sự không hiện cảnh báo đỏ (chỉ dùng, không báo cáo)
    const now = Date.now(); let hide = ''; try { hide = localStorage.getItem('tdg_alert_hide') || ''; } catch (e) { }
    const live = (KB.alerts || []).filter((a) => { const h = Date.parse(String(a.het || '').trim().replace(' ', 'T')); return !a.het || isNaN(h) || h > now; });
    const a = live[live.length - 1];
    const key = a ? String(a.at || '') + '|' + a.nd : '';
    const html = rtBannerHtml() + (a && key !== hide ? `<div class="alr"><span>⚠ ${esc_(a.nd)}</span><a data-alr="${esc_(key)}" title="Ẩn cảnh báo này">✕</a></div>` : ''); // (1.3.6) + dải vàng đường truyền
    if (els.alr.dataset.h !== html) { els.alr.dataset.h = html; els.alr.innerHTML = html; }
  }
  function renderAutoBits() { if (!panel) return; renderAutoPill(); if (!panel.classList.contains('min')) renderAutoLine(); }
  // ===================== (1.1.2) TỰ KIỂM TRA BẢN MỚI =====================
  // Mỗi 10–15 phút hỏi GitHub (1.3.8; GitHub lỗi thì hỏi Sheet – Apps Script 2.7) xem có bản mới hơn VERSION không. Có thì hiện dòng xanh ở chân panel.
  // Tampermonkey tự tải bản mới qua @updateURL khi mở lại trang (Cài đặt → Khoảng thời gian kiểm tra → Luôn luôn).
  const verNum = (v) => String(v || '').split('.').map((x) => parseInt(x, 10) || 0).concat([0, 0, 0]).slice(0, 3).reduce((a, x) => a * 1000 + x, 0);
  S.newVer = '';
  // (1.3.3) tải mã bản mới từ Sheet, lưu vào máy để lần tải trang sau chạy luôn bản mới
  const CODE_KEY = 'tdg_code_' + EDITION;
  // (D2) bản tải sẵn từng chạy hỏng trên máy này (đầu file ghi lại) → không cất mã, không bật khung che ô chat
  const BAD_KEY = 'tdg_code_bad_' + EDITION;
  const isBadVer = (v) => { try { return !!v && localStorage.getItem(BAD_KEY) === v; } catch (e) { return false; } };
  // (D3) cất mã bản mới; đầy bộ nhớ → xoá đệm kho tri thức rồi thử lại; vẫn lỗi → báo
  function saveCode(ver, code) {
    const v = JSON.stringify({ ver, code, at: Date.now() });
    try { localStorage.setItem(CODE_KEY, v); return true; } catch (e) { }
    try { boNhoGon('mã bản ' + ver); localStorage.setItem(CODE_KEY, v); return true; } catch (e) { } // (1.3.15) B: dọn bớt nhật ký cũ trên máy trước, giữ kho tri thức
    try { localStorage.removeItem(KB_KEY); localStorage.setItem(CODE_KEY, v); return true; } catch (e) { logLine('Không cất được mã bản ' + ver + ' (bộ nhớ trình duyệt đầy): ' + e.message, 'err'); return false; }
  }
  async function prefetchCode() {
    if (!S.newVer || isBadVer(S.newVer)) return false;
    try { const c = JSON.parse(localStorage.getItem(CODE_KEY) || 'null'); if (c && c.ver === S.newVer && c.code) return true; } catch (e) { }
    let code = '', src = 'GitHub';
    try { const g = await ghLatest(); if (g.ver === S.newVer) code = g.code; } catch (e) { } // (D1) GitHub trước, lỗi/khác bản thì Sheet
    if (!code) { src = 'Sheet'; const r = await fetchT(UPDATE_URL + '?action=script&ed=' + EDITION + '&t=' + Date.now(), { cache: 'no-store' }, 60000); code = await r.text(); }
    if (!code || code.length < 50000 || !code.includes("const VERSION = '" + S.newVer + "'")) throw new Error('mã tải về không đúng bản ' + S.newVer);
    if (!saveCode(S.newVer, code)) throw new Error('bộ nhớ trình duyệt đầy, không cất được mã');
    stepLog('capnhat', 'ok', src === 'GitHub' ? 'A' : 'B', { g: 'tải sẵn ' + S.newVer }); logLine('Đã tải sẵn bản ' + S.newVer + ' từ ' + src + ' – tải lại trang là chạy bản mới', 'ok'); return true;
  }
  // (1.3.8) NGUỒN CHÍNH LÀ GITHUB (kho tdg-script, thư mục chatbot). GitHub lỗi/chậm → hỏi Sheet như cũ (phương án B).
  const GH_URL = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/' + (IS_CHAT ? 'tdg-duoke-chat' : 'tdg-duoke') + '.user.js';
  S.updSrc = ''; S.ghVer = ''; S.ghErr = '';
  async function ghLatest() {
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 30000);
    try {
      const r = await fetch(GH_URL + '?t=' + Date.now(), { cache: 'no-store', signal: ac.signal });
      if (!r.ok) throw new Error('GitHub trả lỗi ' + r.status);
      const code = await r.text();
      const m = code.match(/\/\/ @version\s+([\d.]+)/);
      if (!m || code.length < 50000 || !code.includes("const VERSION = '" + m[1] + "'")) throw new Error('mã trên GitHub không hợp lệ');
      return { ver: m[1], code };
    } finally { clearTimeout(to); }
  }
  async function checkUpdate() {
    if (DEAD_REF.dead) return; // (D11) bot đã tắt
    let ver = '', src = '';
    try {
      const g = await ghLatest(); src = 'GitHub'; S.ghVer = g.ver;
      if (S.ghErr) logLine('GitHub đã kiểm được bản mới trở lại', 'ok'); S.ghErr = '';
      if (verNum(g.ver) > verNum(VERSION)) {
        ver = g.ver;
        let have = false; try { const c = JSON.parse(localStorage.getItem(CODE_KEY) || 'null'); have = !!(c && c.ver === g.ver && c.code); } catch (e) { }
        if (!have && !isBadVer(g.ver) && saveCode(g.ver, g.code)) logLine('Đã tải sẵn bản ' + g.ver + ' từ GitHub – tải lại trang là chạy bản mới', 'ok'); // (D2) bản hỏng thì không cất · (D3) đầy bộ nhớ thì xoá đệm kho rồi thử lại
      }
    } catch (e) {
      if (!S.ghErr) logLine('Không kiểm được bản mới trên GitHub (' + e.message + ') → dùng Sheet dự phòng', 'warn');
      S.ghErr = e.message || 'lỗi';
      try {
        const r = await fetchT(UPDATE_URL + '?action=scriptver&ed=' + EDITION + '&t=' + Date.now(), { cache: 'no-store' }, 30000);
        const j = await r.json(); src = 'Sheet';
        if (j && j.ok && j.version && verNum(j.version) > verNum(VERSION)) ver = String(j.version);
      } catch (x) { stepLog('kiembanmoi', 'loi', 'C', { loi: x, g: 'GitHub và Sheet đều lỗi – chạy tiếp bản đang có' }); }
    }
    if (src) stepLog('kiembanmoi', 'ok', src === 'GitHub' ? 'A' : 'B', { g: ver ? 'có ' + ver : 'không có bản mới' });
    S.newVer = ver; S.updSrc = src;
    if (!IS_CHAT && src === 'GitHub' && S.ghVer) sheetLagCheck(S.ghVer).catch(() => { }); // (1.3.12)
    if (ver && src === 'Sheet') prefetchCode().catch(() => { }); // (1.3.3) GitHub lỗi thì tải mã từ Sheet
    if (S.renderUpd) S.renderUpd();
    reportMay().catch(() => { });
    if (!IS_CHAT) loadMay().catch(() => { });
  }
  // (1.3.12) DỰ PHÒNG CÓ ĐÚNG BẢN KHÔNG: máy Cao so số bản GitHub với Sheet MÃ BOT (cả 2 bản), lệch quá 30 phút thì báo vàng
  async function sheetLagCheck(gh) {
    const vs = []; for (const ed of ['full', 'chat']) { const r = await fetchT(UPDATE_URL + '?action=scriptver&ed=' + ed + '&t=' + Date.now(), { cache: 'no-store' }, 30000); const j = await r.json(); vs.push(String((j && j.version) || '')); }
    const sh = vs.find((v) => verNum(v) < verNum(gh));
    if (sh === undefined) { S.sheetLag = null; try { localStorage.removeItem('tdg_lag_at'); } catch (e) { } return; }
    let at = 0; try { at = Number(localStorage.getItem('tdg_lag_at')) || 0; if (!at) localStorage.setItem('tdg_lag_at', String(at = Date.now())); } catch (e) { }
    S.sheetLag = Date.now() - at > 30 * 60000 ? { gh, sh } : null; try { renderAlert(); } catch (e) { }
  }
  // (1.3.8) BẢNG MÁY: mỗi máy ghi bản đang chạy vào tab "DUOKE – MÁY" của Sheet bộ não (khi đổi bản, đổi tên, hoặc 6 tiếng/lần).
  // Máy Cao đọc tab đó (Sheet đã xuất bản) và hiện máy nào chưa lên bản mới.
  const MAY_TAB = 'DUOKE – MÁY', MAY_KEY = 'tdg_may_rep_' + EDITION;
  function mayId() { let id = ''; try { id = localStorage.getItem('tdg_mid_' + EDITION) || ''; if (!id) { id = 'm' + Math.random().toString(36).slice(2, 7); localStorage.setItem('tdg_mid_' + EDITION, id); } } catch (e) { id = 'm-loi'; } return id; }
  let mayGid = null; S.mays = null; S.mayErr = ''; S.mayAt = 0;
  async function mayRows() {
    const base = cfg.sheetPub.replace(/\/(pubhtml|pub).*$/, '');
    if (!mayGid) { const html = await (await fetchT(base + '/pubhtml?t=' + Date.now())).text(); const m = [...html.matchAll(/\{name: "([^"]+)", pageUrl: "[^"]*?gid=(\d+)/g)].find((x) => norm(x[1]) === norm(MAY_TAB)); if (!m) throw new Error('Sheet xuất bản chưa có tab ' + MAY_TAB); mayGid = m[2]; }
    return rowsToObjects(parseCSV(await (await fetchT(base + '/pub?output=csv&gid=' + mayGid + '&t=' + Date.now())).text()));
  }
  async function reportMay() {
    if (!cfg.logWebhook) return;
    let st = {}; try { st = JSON.parse(localStorage.getItem(MAY_KEY) || '{}') || {}; } catch (e) { st = {}; }
    const who = userLabel() || '';
    if (st.ver === VERSION && st.who === who && Date.now() - (st.at || 0) < 6 * 3600000) return;
    try { const lk = Number(localStorage.getItem(MAY_KEY + '_lock')) || 0; if (Date.now() - lk < 120000) return; localStorage.setItem(MAY_KEY + '_lock', String(Date.now())); } catch (e) { } // (D7) 2 tab cùng lúc → chỉ 1 tab ghi, tránh dòng trùng
    const id = mayId(), now = fmtTime(Date.now());
    const val = [VERSION, EDITION, now, who || '(chưa đặt tên)', window.__TDG_HOT ? 'mã tải sẵn' : 'Tampermonkey'].join(' | ');
    let has = !!(st.added && Date.now() - st.added < 3 * 3600000); // vừa thêm dòng → Sheet xuất bản chưa kịp hiện
    if (!has) { try { has = (await mayRows()).some((o) => String(col(o, 'mã máy') || '').trim() === id); } catch (e) { has = !!st.added; } }
    const base = { kind: 'feedback', nguoi: who, loaiPhanHoi: 'Máy báo bản (tự ghi)', ghiChu: id + ' → ' + VERSION, tab: MAY_TAB };
    if (has) postHook({ ...base, action: 'editCell', matchCol: 'Mã máy', matchText: id, setCol: 'Trạng thái', value: val });
    else { postHook({ ...base, action: 'addRow', values: { 'Mã máy': id, 'Trạng thái': val, 'Lần đầu thấy': now } }); st.added = Date.now(); }
    try { localStorage.setItem(MAY_KEY, JSON.stringify({ added: st.added || 0, ver: VERSION, who, at: Date.now() })); } catch (e) { }
  }
  async function loadSong() { // (1.3.12) đọc giờ báo sống của các máy (Apps Script giữ)
    try { const r = await fetchT(cfg.logWebhook, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ kind: 'songXem' }) }, 30000); const j = await r.json(); if (j && j.ok && j.song) S.song = j.song; } catch (e) { }
  }
  async function loadMay() {
    if (!IS_CHAT) await loadSong();
    try {
      const rows = await mayRows();
      S.mays = rows.map((o) => { const p = String(col(o, 'trạng thái') || '').split(' | '); return { id: String(col(o, 'mã máy') || '').trim(), ver: p[0] || '', ed: p[1] || '', at: p[2] || '', who: p[3] || '', how: p[4] || '' }; }).filter((m) => m.id && m.ver);
      S.mayErr = ''; S.mayAt = Date.now();
    } catch (e) { S.mayErr = e.message; }
    renderMay();
  }
  function mayLatest() { let v = VERSION; [S.ghVer, S.newVer].forEach((x) => { if (x && verNum(x) > verNum(v)) v = x; }); return v; }
  function renderMay() {
    if (IS_CHAT || !els || !els.may) return;
    const latest = mayLatest(), now = Date.now(), me = mayId();
    const list = (S.mays || []).map((m) => { const t = sheetTime(m.at) || 0; return { ...m, t, cu: verNum(m.ver) < verNum(latest), lau: !t || now - t > 2 * DAY }; })
      .filter((m) => m.t && now - m.t < 14 * DAY).sort((a, b) => (b.cu - a.cu) || (a.lau - b.lau) || (b.t - a.t));
    const cu = list.filter((m) => m.cu && !m.lau);
    const nm = (m) => (m.who || m.id) + (m.ed === 'chat' ? ' (nhân sự)' : ' (máy Cao)');
    const bad = list.filter((m) => { const s = (S.song || {})[m.id]; return s && now - s.t < 3 * H && (!s.dn || (s.kb && now - s.kb > DAY) || s.q >= 20); }); // (1.3.12)
    const w = [cu.length ? `⚠ ${cu.length} máy chưa lên bản ${esc_(latest)}: ${cu.map((m) => esc_(nm(m)) + ' ' + esc_(m.ver)).join(', ')}` : '', bad.length ? `⚠ ${bad.length} máy cần xem (chưa đăng nhập Duoke / kho cũ / nhật ký chưa lên Sheet): ${bad.map((m) => esc_(nm(m))).join(', ')}` : ''].filter(Boolean).join('<br>');
    if (els.mayw && els.mayw.dataset.h !== w) { els.mayw.dataset.h = w; els.mayw.innerHTML = w; els.mayw.classList.toggle('show', !!w); }
    const head = `<b>Máy đang chạy</b> · bản mới nhất ${esc_(latest)}${S.updSrc ? ' (kiểm qua ' + S.updSrc + ')' : ''}${S.mayAt ? ' · tải ' + fmtTime(S.mayAt).slice(11, 16) : ''}`;
    const body = S.mayErr && !list.length ? `<div class="lau">Chưa đọc được bảng máy: ${esc_(S.mayErr)}</div>`
      : !list.length ? '<div class="lau">Chưa có máy nào báo (máy báo khi chạy bản 1.3.8 trở lên)</div>'
      : list.map((m) => { const s = (S.song || {})[m.id]; const sx = !s ? '' : ` · sống ${esc_(fmtTime(s.t).slice(11, 16))}${!s.dn ? ' · <b>CHƯA ĐĂNG NHẬP DUOKE</b>' : ''}${s.kb && now - s.kb > DAY ? ' · <b>kho cũ ' + esc_(fmtTime(s.kb).slice(5, 16)) + '</b>' : ''}${s.q >= 20 ? ' · <b>' + s.q + ' dòng chưa lên Sheet</b>' : ''}`;
        return `<div class="${m.cu && !m.lau ? 'cu' : m.lau ? 'lau' : ''}">${m.cu ? '⚠' : '✓'} ${esc_(nm(m))}${m.id === me ? ' – máy này' : ''} · ${esc_(m.ver)} · ${esc_(String(m.at).slice(5, 16))}${m.lau ? ' · lâu không thấy' : ''}${sx}</div>`; }).join('');
    const h = head + body;
    if (els.may.dataset.h !== h) { els.may.dataset.h = h; els.may.innerHTML = h; }
  }
  S.renderUpd = () => {
    if (!IS_CHAT) renderMay();
    if (!els || !els.upd) return;
    const html = S.newVer ? `Có bản ${esc_(S.newVer)} mới – tải lại trang (F5) để cập nhật` : '';
    if (els.upd.dataset.h !== html) { els.upd.dataset.h = html; els.upd.innerHTML = html; els.upd.classList.toggle('show', !!html); }
    updOverlay();
  };
  // (1.3) CÓ BẢN MỚI → khung nhấp nháy che kín ô soạn tin của Duoke, bấm vào là tải lại trang (bắt buộc cập nhật)
  function updOverlay() {
    let ov = document.getElementById('tdg-updov');
    let updFail = 0; try { updFail = Number(localStorage.getItem('tdg_upd_fail')) || 0; } catch (e) { }
    if (!S.newVer || DEAD_REF.dead || isBadVer(S.newVer) || Date.now() - updFail < 30 * 60000) { if (ov) ov.remove(); return; } // (1.3.14) vừa tải lỗi → 30 phút không che ô chat (vẫn báo ở dải trên) // (D2) bản đã chạy hỏng trên máy này → không che ô chat
    if (!document.getElementById('tdg-updov-css')) { const st = document.createElement('style'); st.id = 'tdg-updov-css'; st.textContent = '#tdg-updov{position:fixed;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#b91c1c;color:#fff;border-radius:10px;cursor:pointer;font:800 22px/1.25 -apple-system,Segoe UI,Roboto,Arial,sans-serif;text-align:center;box-shadow:0 0 0 4px #fecaca,0 10px 30px rgba(0,0,0,.25);animation:tdgUpd 1s ease-in-out infinite;user-select:none}#tdg-updov .t2{font-size:18px;background:#fff;color:#b91c1c;border-radius:8px;padding:6px 18px}@keyframes tdgUpd{50%{background:#f97316;box-shadow:0 0 0 8px #fed7aa,0 10px 30px rgba(0,0,0,.25)}}'; document.head.appendChild(st); }
    if (!ov) { ov = document.createElement('div'); ov.id = 'tdg-updov'; ov.innerHTML = '<div class="t1"></div><div class="t2">BẤM VÀO ĐÂY ĐỂ CẬP NHẬT</div>'; ov.addEventListener('click', async (e) => { e.preventDefault(); e.stopPropagation(); if (ov.dataset.busy) return; ov.dataset.busy = '1'; const t2 = ov.querySelector('.t2'); t2.textContent = 'ĐANG TẢI BẢN MỚI…'; try { const ta0 = chatBox(); const t = ta0 && String(ta0.value || ''); if (t && t.trim()) localStorage.setItem(KEEP_KEY, JSON.stringify({ t, conv: activeId(), at: Date.now() })); } catch (x) { } try { await prefetchCode(); location.reload(); } catch (x) { try { localStorage.setItem('tdg_upd_fail', String(Date.now())); } catch (y) { } stepLog('capnhat', 'loi', 'C', { loi: x, g: 'bấm cập nhật' }); t2.textContent = 'LỖI TẢI – ĐANG TẢI LẠI TRANG…'; logLine('Tải bản mới lỗi: ' + (x && x.message) + ' → tải lại trang để Tampermonkey cập nhật', 'err'); setTimeout(() => location.reload(), 3000); } }, true); /* (1.3.1) lưu chữ đang gõ dở */ document.body.appendChild(ov); }
    const t1 = 'CÓ BẢN MỚI ' + S.newVer; if (ov.firstChild.textContent !== t1) ov.firstChild.textContent = t1;
    const ta = chatBox(); let box = ta;
    if (ta) { const sb = sendButton(); let p = ta; for (let i = 0; i < 8 && p.parentElement; i++) { p = p.parentElement; if (sb && p.contains(sb)) { box = p; break; } } }
    const r = box && box.getBoundingClientRect();
    if (r && r.width > 80 && r.height > 30) Object.assign(ov.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: Math.max(r.height, 90) + 'px', transform: '', bottom: '' });
    else Object.assign(ov.style, { left: '50%', top: '', bottom: '24px', width: '520px', height: '120px', transform: 'translateX(-50%)' });
  }
  setInterval(() => { if (S.newVer) updOverlay(); }, 1500);
  // (1.3.1) sau khi tải lại để cập nhật: điền lại chữ nhân viên đang gõ dở vào đúng hội thoại (trong 10 phút)
  const KEEP_KEY = 'tdg_keep_typing';
  (function restoreTyping() {
    let k = null; try { k = JSON.parse(localStorage.getItem(KEEP_KEY) || 'null'); } catch (e) { k = null; }
    if (!k || !k.t || Date.now() - (k.at || 0) > 10 * 60000) { try { localStorage.removeItem(KEEP_KEY); } catch (e) { } return; }
    const iv = setInterval(() => {
      if (DEAD_REF.dead || Date.now() - k.at > 10 * 60000) { clearInterval(iv); try { localStorage.removeItem(KEEP_KEY); } catch (e) { } return; }
      const ta = chatBox(); if (!ta || (k.conv && activeId() !== k.conv)) return;
      if (!String(ta.value || '').trim()) { setChat(ta, k.t); S.lastFilled = ''; logLine('Đã điền lại chữ đang gõ dở trước khi cập nhật', 'ok'); }
      clearInterval(iv); try { localStorage.removeItem(KEEP_KEY); } catch (e) { }
    }, 2000);
  })();
  setTimeout(checkUpdate, 20000);
  const UPD_IV = setInterval(checkUpdate, (10 + Math.floor(Math.random() * 5)) * 60 * 1000); // (1.3) kiểm bản mới 10–15 phút/lần

  let rt = null, tick = null;
  function waitStats() {
    const list = waitOthers(); const un = list.filter((w) => w.unread).length; const oldest = list.reduce((m, w) => Math.max(m, w.min), 0);
    return { list, n: list.length, un, rd: list.length - un, oldest, red: list.length && oldest >= cfg.waitMin };
  }
  function render() {
    if (!panel || rt) return;
    rt = setTimeout(() => {
      rt = null;
      const W = waitStats(); const busy = aiBusyHere();
      // MÀU VIỀN PANEL theo trạng thái: tím (AI đang soạn) > đỏ (chờ lâu) > cam (có khách chờ) > xanh (bình thường)
      const st = busy ? 's-ai' : !cfg.blink ? '' : W.red ? 's-late' : W.n ? 's-wait' : '';
      panel.classList.remove('s-ai', 's-wait', 's-late'); if (st) panel.classList.add(st);
      const cb0 = chatBox(); const typing = (Date.now() - (S.typingAt || 0) < 30000) || (cb0 && document.activeElement === cb0 && (cb0.value || '').trim());
      panel.classList.toggle('still', !!typing);
      markWaitingRows(W);
      els.aib.classList.toggle('on', busy);
      els.wb.className = 'wb' + (W.n ? ' on' : '') + (W.red ? ' red' : ''); els.wb.textContent = '⏳ ' + W.n + ' khách chờ' + (W.red ? ' · ' + W.oldest + 'p' : '');
      const t = document.title;
      if (!/khách chờ – Duoke$/.test(t)) S.origTitle = t;
      const want = W.n ? `(${W.n}) khách chờ – Duoke` : (S.origTitle || t);
      if (t !== want) document.title = want;
      const nx = W.list[0];
      const meWait = !W.n && S.activeWait && S.activeWait.convId === activeId(); // (2.6) không còn khách khác chờ nhưng khách đang mở chưa được trả lời
      els.next.innerHTML = W.n ? `<span>Khách chờ tiếp ▸</span><small>${esc_(nx.nick)} · ${nx.min}p · (${W.n})</small>` : meWait ? `<span>⏳ Khách này đang chờ trả lời</span><small>${Math.max(0, Math.round((Date.now() - S.activeWait.since) / 60000))}p</small>` : '✓ Hết khách chờ';
      els.next.classList.toggle('tdg-nxb', !!(W.n && cfg.blink)); els.next.classList.toggle('late', !!(W.n && W.red)); // (1.3.4) nút Khách chờ tiếp nháy cam + rung
      els.next.classList.toggle('none', !W.n && !meWait); els.next.classList.toggle('me', !!meWait); els.next.disabled = S.navBusy;
      els.prev.disabled = S.navBusy || !S.hist.some((h) => h.conversationId !== activeId());
      renderAutoPill();
      if (panel.classList.contains('min')) return;
      renderAlert(); renderAutoLine();
      renderCtx(); renderZone(); renderCard(); renderKm(); renderFb(); renderFollow();
      const sg = curSg();
      const done = sg && (sg.sent || sg.staffReplied);
      els.flag.innerHTML = (sg && sg.shipFlag && !busy && !done ? `<div class="flag red">⚠ ${esc_(sg.shipFlag)}</div>` : '') + (sg && sg.chuyenNguoi && !IS_CHAT && !busy && !done ? `<div class="flag red">⚠ Trường hợp khó: ${esc_(sg.lyDo)} – đọc kỹ, báo Cao trước khi gửi</div>` : '') + (sg && sg.social && !busy && !done ? (sg.tinhHuong === 'chưa đặt' ? `<div class="flag">Khách gửi sticker/cảm ơn nhưng chưa đặt → tư vấn tiếp để chốt đơn</div>` : `<div class="flag">Khách chỉ gửi sticker/cảm ơn → câu kết ngắn để Shop nhắn cuối</div>`) : '');
      { const cd = cardOf(); els.cardbtn.classList.toggle('on', cardShown(cd)); els.cardbtn.disabled = !S.active || aiBusyHere(); }
      els.redo.disabled = S.busy || !S.active;
      if (S.syncCfgBoxes) S.syncCfgBoxes();
      if (els.scanst) els.scanst.textContent = cfg.scanFollow ? (S.fuScanning ? 'đang quét…' : (S.fuStatus || 'chờ quét') + ' · ' + (S.fuItems || []).length + ' khách trong lịch') : '';
      if (els.up) { const rv = sg && S.rated[sg.at]; els.up.classList.toggle('on', rv === 'tốt'); els.down.classList.toggle('on', rv === 'sai'); els.up.disabled = els.down.disabled = !sg || busy; }
      els.err.textContent = S.err && (sg || busy) && (!IS_CHAT || CHAT_ERR_RX.test(S.err)) ? S.err : '';
      if (S.renderUpd) S.renderUpd();
      if (els.cfg.classList.contains('show')) {
        els.kb.textContent = 'Kho tri thức: ' + (KB.loadedAt ? kbSummary() : S.kbStatus) + (cfg.logWebhook ? '' : ' · CHƯA có webhook → phản hồi chưa sửa được Sheet');
        let nlog = 0; try { nlog = JSON.parse(localStorage.getItem(LOG_KEY) || '[]').length; } catch (e) { }
        els.foot.innerHTML = `<span class="who" title="Bấm để đổi tên">Người dùng: ${esc_(cfg.userName || '(bấm để đặt tên)')}</span> · Kho tải ${KB.loadedAt ? fmtTime(KB.loadedAt).slice(11) : '-'} · nhật ký ${nlog}${cfg.logWebhook ? '' : ' · <b style="color:#dc2626">chưa nối Sheet</b>'}`;
        els.log.innerHTML = S.log.map((l) => `<div class="${l.cls}">${l.t} ${esc_(l.msg)}</div>`).join('');
      }
      // đồng hồ giây khi AI đang soạn (cập nhật mỗi giây, không vẽ lại cả panel)
      if (busy && !tick) tick = setInterval(() => { if (!aiBusyHere()) { clearInterval(tick); tick = null; render(); return; } const el = panel.querySelector('#tdg-sec'); if (el) el.textContent = Math.round((Date.now() - (S.busy ? S.busyAt : (S.bgAt || Date.now()))) / 1000) + 's'; }, 1000);
    }, 60);
  }
  // (1.1) viền đỏ mỏng quanh ô khách đang chờ trong danh sách hội thoại bên trái của Duoke (chờ lâu → đậm hơn)
  let mwAt = 0, mwEls = [];
  // (1.2.9) danh sách khách bên trái của Duoke là danh sách DÙNG LẠI Ô (khi có tin mới/cuộn, ô cũ ghi tên khách khác)
  // → khung đi theo TÊN KHÁCH trong từng ô, vẽ lại ngay (theo khung hình) mỗi khi danh sách đổi; không còn giới hạn 2 giây
  let MW_TARGET = new Map(), mwObs = null, mwBox = null, mwRaf = 0;
  function mwPaint() {
    mwRaf = 0;
    if (DEAD_REF.dead) { if (mwObs) mwObs.disconnect(); return; }
    try {
      document.querySelectorAll('.tdg-wait-row').forEach((el) => el.classList.remove('tdg-wait-row', 'late')); // dọn dấu bản cũ
      const want = new Map(); const box = convListBox();
      if (box && MW_TARGET.size) {
        for (const el of box.querySelectorAll('*')) {
          if (el.children.length) continue; const v = MW_TARGET.get(norm(el.textContent)); if (!v) continue;
          let row = el; for (let k = 0; k < 8 && row.parentElement && row.parentElement !== box && row.tagName !== 'LI' && !/item|conversation|list_item|session/i.test(String(row.className)); k++) row = row.parentElement;
          if (row === box || row.getBoundingClientRect().height > 160) continue;
          want.set(row, v);
        }
      }
      document.querySelectorAll('[data-tdg-wait]').forEach((el) => { if (!want.has(el)) el.removeAttribute('data-tdg-wait'); });
      want.forEach((v, el) => { if (el.getAttribute('data-tdg-wait') !== v) el.setAttribute('data-tdg-wait', v); });
      mwEls = [...want.keys()];
      if (box && box !== mwBox) { if (mwObs) mwObs.disconnect(); mwBox = box; mwObs = new MutationObserver(() => { if (!mwRaf) mwRaf = requestAnimationFrame(mwPaint); }); mwObs.observe(box, { childList: true, subtree: true, characterData: true }); }
    } catch (e) { }
  }
  function markWaitingRows(W) {
    const t = new Map(); for (const w of ((W && W.list) || []).slice(0, 40)) t.set(norm(w.nick), w.min >= cfg.waitMin ? 'late' : '1');
    const same = t.size === MW_TARGET.size && [...t].every(([k, v]) => MW_TARGET.get(k) === v);
    MW_TARGET = t; mwAt = Date.now();
    if (!same || !mwBox || !document.contains(mwBox)) mwPaint();
  }
  let kbBusy = false, kbErrAt = 0; // (D6) không tải kho song song; tải lỗi → vòng lặp chờ 2 phút mới thử lại
  async function reloadKB(force) {
    if (kbBusy) return; kbBusy = true;
    S.kbStatus = 'đang tải…'; render();
    try { await loadKB(force); applyLocalFixes(); kbErrAt = 0; logLine('Kho tri thức: ' + kbSummary(), 'ok'); if (!KB.groups.length) logLine('Sheet chưa có dữ liệu nhóm sản phẩm – kiểm tra lại link xuất bản', 'err'); }
    catch (e) { kbErrAt = Date.now(); S.kbStatus = 'lỗi: ' + e.message; logLine('Không tải được kho tri thức: ' + e.message, 'err'); }
    finally { kbBusy = false; }
    render();
  }

  // ===================== KHỞI ĐỘNG =====================
  let DEAD = false;
  async function loop() { while (!DEAD) { await sleep(cfg.pollSec * 1000 * (0.6 + Math.random() * 0.8)); if (DEAD) break; try { await checkActive(false); } catch (e) { } if (!kbBusy && Date.now() - kbErrAt > 120000 && Date.now() - KB.loadedAt > cfg.kbRefreshMin * 60000) reloadKB(false); } }
  async function waitLoop() { await sleep(2500); while (!DEAD) { await refreshWaiting(); await sleep(rnd(45000, 75000)); } }
  setInterval(() => { if (!DEAD && panel) render(); }, 30000); // cập nhật số phút chờ
  window.__killTDG = () => { DEAD = true; DEAD_REF.dead = true; try { clearInterval(UPD_IV); if (mwObs) mwObs.disconnect(); panel && panel.remove(); document.getElementById('tdg-style')?.remove(); window.removeEventListener('keydown', onKey, true); } catch (e) { } window.__TDG_LOADED = false; };
  // trạng thái cho TDG-học việc biết để nhường (không tranh gọi Duoke khi bot đang bận / có khách chờ)
  // (1.3.12) MÁY BÁO CÒN SỐNG 15 phút/lần (Apps Script giữ, phần canh máy báo nhóm Lark khi không máy nào chạy) – kèm giờ tải kho, hàng chờ nhật ký, đăng nhập Duoke
  async function songBeat() {
    if (DEAD || !cfg.logWebhook) return;
    let lk = 0; try { lk = Number(localStorage.getItem('tdg_song_lock_' + EDITION)) || 0; if (Date.now() - lk < 10 * 60000) return; localStorage.setItem('tdg_song_lock_' + EDITION, String(Date.now())); } catch (e) { } // nhiều tab → 1 tab báo
    const body = JSON.stringify({ kind: 'song', rid: newRid(), mid: mayId(), who: userLabel() || '', ver: VERSION, ed: EDITION, host: location.hostname, dn: !!getToken(), kb: KB.loadedAt || 0, q: hookQGet().length, cho: (S.waiting || []).length, auto: !!(cfg.auto && cfg.auto.on), gok: (S.sendCk || {}).ok || 0, gloi: (S.sendCk || {}).fail || 0, hok: S.hook.ok, hloi: S.hook.loi, noai: S.noAI || 0, wage: S.waitingAt ? Math.round((Date.now() - S.waitingAt) / 1000) : -1, bz: (S.autoBusy ? 'a' : '') + (S.refreshing ? 'r' : '') + (kbBusy ? 'k' : ''), nb: nkTom(24).B || 0, nc: nkTom(24).C || 0, drop: S.hook.drop || 0 }); // (1.3.14)
    let r = ''; try { r = await hookSend(body); } catch (e) { r = 'loi'; }
    stepLog('baosong', r === 'ok' ? 'ok' : 'loi', r === 'ok' ? 'A' : 'B', { g: r === 'ok' ? '' : 'lỗi gửi, thử lại sau 2,5 phút' });
    if (r !== 'ok') { try { localStorage.setItem('tdg_song_lock_' + EDITION, String(Date.now() - 8 * 60000)); } catch (e) { } if (!songBeat.retry) { songBeat.retry = setTimeout(() => { songBeat.retry = null; songBeat(); }, 150000); } } // lỗi → 2,5 phút sau thử lại, không đợi 15 phút
  }
  setTimeout(() => { songBeat(); setInterval(songBeat, 15 * 60000); }, 30000);
  // (1.3.12) kho tri thức cũ quá 1 ngày → nhắc trên máy này (máy Cao còn thấy qua bảng máy)
  setInterval(() => { if (KB.loadedAt && Date.now() - KB.loadedAt > DAY) logLine('Kho tri thức đang là bản lúc ' + fmtTime(KB.loadedAt) + ' (cũ hơn 1 ngày) – Sheet đang lỗi, bấm tải lại kho', 'err'); }, 3 * 3600000);
  const status = () => ({ busy: !!(S.busy || S.bgBusy), waiting: waitOthers().length, oldestMin: waitStats().oldest, version: VERSION });
  window.TDG = { xshopCheck, otherShops, shopsGet, xsBrand, nk: (n) => nkAll().slice(-(n || 50)), nkTom, stepLog, fetchT, autoPlan, buildContext, reloadKB, sendCheck, checkUpdate, hookSend, hookQ, hookQGet, sentInConv, kbOnlyOut, songBeat, loadSong, sheetLagCheck, hookStat: () => ({ ...S.hook, q: hookQGet().length, sendCk: S.sendCk || null, song: S.song || null, lag: S.sheetLag || null }), prefetchCode, spareIssue, rec108, fitAnswer, updOverlay, draftFor, sensHits, sensGuard, measureBlock, liveSizeBlock, mwPaint, finishPend, revInfo, lastRev, returnAnswer, msTs, sizeBlock, menhBlock, wristCm, khoName, realMsgs: (r) => realMsgs(r), fuHasOrder, shipAnswer, enrichTracking, nuCountBlock, shipStage, isPromo, isWholesale, fixNatural, fixNightShip, fuDue, boiCanhOf, noWristForIncense, vanChuyenText, checkUpdate, autoPlan, autoTick, autoSend, activePending, inWindow, topicBlock, pickApproved, approvedText, myAccount, fixReview, reviewState, userLabel, fixWords, markWaitingRows, EDITION, S, KB, cfg, VERSION, status, suggest, resuggest, buildContext, buildPrompt, loadKB: reloadKB, exportLog, checkSafety, splitLines, sendOpt, pickOpt, refreshWaiting, nextWaiting, prevConv, openConv, escalate, render, resolveActive, domChat, storeChat, openFb, submitFb, bgTick, saveKnowledge, fuScan, fuLoadShared, fuOpen, classifyFollow, fixMinh, styleIssues, sendCard, prepCards, searchCards, makeCard, toggleCard, regroupPlan, applyRegroup, mapGroup, productNewGroup, groupFromText, brandOf, waitInfo, realMsgs, finishText };
  const boot = () => { if (!document.body) return setTimeout(boot, 300); buildUi(); reloadKB(false).then(() => { if (!cfg.geminiKey) logLine('Chưa có API key Gemini → bấm ⚙ để dán key.', 'warn'); if (!cfg.userName && !IS_CHAT) logLine('Chưa đặt tên người dùng → bấm ⚙.', 'warn'); watchActive(); }); loop(); waitLoop(); };
  boot();
})();
