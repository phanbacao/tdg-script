// ==UserScript==
// @name         SMH Voice (Lark MKT 10)
// @namespace    tdg-script
// @version      1.0.3
// @description  Tạo MP3/WAV giọng Vbee ngay trên Lark Sheet MKT 10: chọn ô hoặc tự nhập chữ, chọn giọng, tốc độ 0,75–1,5×, nghe và tải ngay. Tự chuyển phương án: máy xử lý (máy ADMIN) → API Vbee → trang Vbee (chỉ máy Cao). Tự cập nhật qua GitHub.
// @match        https://zgml41unmm8.sg.larksuite.com/wiki/G9gOwWa7OiQxuCkYWKJlkHt4g2f*
// @match        https://studio.vbee.vn/*
// @noframes
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        GM_info
// @grant        unsafeWindow
// @connect      trycloudflare.com
// @connect      127.0.0.1
// @connect      api.vbee.vn
// @connect      vbee.vn
// @connect      amazonaws.com
// @connect      raw.githubusercontent.com
// @connect      *
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/lark/smh-voice.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/lark/smh-voice.user.js
// ==/UserScript==

/* ============================================================================
   SMH VOICE — bản Tampermonkey (thay extension SMH Voice 3.2.3)
   Bản 1.0.3 (20/12/2026): máy Giao bỏ qua đường 127.0.0.1, đi thẳng Cloudflare (nhanh hơn 1,5 giây). Bản 1.0.2: phương án C mở trang Vbee ở thẻ đang xem (thẻ nền Vbee không nạp file nên không lấy được), xong tự đóng và quay về Lark. Bản 1.0.1: sửa đọc chữ ô trên trang Lark (ô công thức mới). Bản 1.0: bản đầu. Máy dùng: máy Cao + máy Giao.
   3 phương án, tự chuyển khi phương án trước lỗi / quá giờ / kết quả không đạt:
     A. Máy xử lý trên máy ADMIN (127.0.0.1 nếu đang ở máy đó, rồi 2 đường Cloudflare chính + dự phòng).
        Máy xử lý tự đọc ô Lark bằng API và gọi Vbee. Giống hệt extension cũ.
     B. Gọi thẳng API Vbee (khoá Vbee lưu trong Tampermonkey của từng máy). Chữ trong ô đọc trên trang Lark.
     C. Chỉ máy Cao: tự mở trang studio.vbee.vn (Chrome đang đăng nhập Vbee), dán chữ, bấm Tạo, lấy file về.
   Không có mã bí mật nào trong file này: mã máy xử lý + khoá Vbee nhập 1 lần mỗi máy (ô "Mã cài đặt").
   ========================================================================== */
(function () {
  'use strict';
  const VERSION = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version) || '1.0';
  const RAW = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/lark/smh-voice.user.js';
  const WIKI = 'G9gOwWa7OiQxuCkYWKJlkHt4g2f';
  const DEFAULT_VOICE = 'n_hanoi_male_phancao285_advertise_vc';
  const VBEE_APP = '6c36970f-310f-4ee9-a5b4-633835165683';
  const LOCAL = 'http://127.0.0.1:17863';
  const DEFAULT_SERVERS = ['https://chain-pos-creation-republic.trycloudflare.com', 'https://vice-runner-introductory-intelligence.trycloudflare.com'];
  const SPEED_MIN = 0.75, SPEED_MAX = 1.5;
  const C_JOB = 'smhv_c_job', C_RES = 'smhv_c_res';

  const get = (k, d) => { try { const v = GM_getValue(k); return v === undefined || v === null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { GM_setValue(k, v); } catch (e) {} };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
  const cfg = () => get('smhv_cfg', {}) || {};
  const saveCfg = (c) => set('smhv_cfg', c);

  if (location.hostname === 'studio.vbee.vn') { vbeeStudio(); return; }
  larkPage();

  /* =========================== GỌI MẠNG =========================== */
  function gm(opts) {
    return new Promise((resolve, reject) => {
      try {
        GM_xmlhttpRequest(Object.assign({}, opts, {
          onload: (r) => resolve(r),
          onerror: () => reject(Object.assign(Error('Lỗi mạng khi gọi ' + new URL(opts.url).hostname), { net: true })),
          ontimeout: () => reject(Object.assign(Error('Quá thời gian chờ ' + new URL(opts.url).hostname), { net: true })),
        }));
      } catch (e) { reject(e); }
    });
  }
  const header = (r, name) => { const m = String(r.responseHeaders || '').match(new RegExp('^' + name + ':\\s*(.*)$', 'im')); return m ? m[1].trim() : ''; };
  const okBytes = (bytes, format) => bytes.length >= 1000 && bytes.length <= 30 * 1024 * 1024 && (format === 'wav'
    ? String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.subarray(8, 12)) === 'WAVE'
    : String.fromCharCode(...bytes.subarray(0, 3)) === 'ID3' || (bytes[0] === 255 && (bytes[1] & 224) === 224));

  async function download(url, format) {
    const r = await gm({ method: 'GET', url, responseType: 'arraybuffer', timeout: 120000 });
    if (r.status !== 200) throw Error('Không tải được file âm thanh (HTTP ' + r.status + ').');
    const bytes = new Uint8Array(r.response);
    if (!okBytes(bytes, format)) throw Error('File âm thanh tải về không hợp lệ.');
    return bytes;
  }

  /* ---------- Phương án A: máy xử lý (giống extension cũ) ---------- */
  const validServer = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && /^[a-z0-9-]+\.trycloudflare\.com$/.test(u.hostname) && (u.pathname === '/' || u.pathname === ''); } catch (e) { return false; } };
  let chosen = null, active = 0;
  async function serverConfig() {
    if (chosen) return chosen;
    const c = cfg();
    if (!c.serverToken) throw Error('Chưa nhập mã cài đặt (mã máy xử lý).');
    const learned = (get('smhv_servers', []) || []).filter(validServer).map((s) => s.replace(/\/$/, ''));
    const servers = [...new Set([...learned, ...DEFAULT_SERVERS])];
    // Máy xử lý nằm trên máy Cao (máy ADMIN): chỉ máy Cao thử đường 127.0.0.1, máy khác đi thẳng Cloudflare.
    if (c.may !== 'Giao') try {
      const r = await gm({ method: 'GET', url: LOCAL + '/api/info', headers: { Authorization: 'Bearer ' + c.serverToken }, timeout: 1500 });
      if (r.status === 200 && JSON.parse(r.responseText).version === 2) return (chosen = { servers: [LOCAL, ...servers], token: c.serverToken });
    } catch (e) {}
    return (chosen = { servers, token: c.serverToken });
  }
  function learn(c, r, used) {
    const p = header(r, 'X-SMH-Primary'), b = header(r, 'X-SMH-Backup');
    if (!validServer(p) || !validServer(b) || p === b) return;
    const pp = p.replace(/\/$/, ''), bb = b.replace(/\/$/, '');
    const next = [...(c.servers[0] === LOCAL ? [LOCAL] : []), pp, bb];
    if (JSON.stringify(next) === JSON.stringify(c.servers)) return;
    c.servers = next; active = Math.max(0, next.indexOf(used)); set('smhv_servers', [pp, bb]);
  }
  async function serverReq(route, { method = 'GET', data, binary = false } = {}) {
    const c = await serverConfig();
    const order = [...c.servers.keys()].sort((a, b) => ((a - active + c.servers.length) % c.servers.length) - ((b - active + c.servers.length) % c.servers.length));
    let last = null;
    for (const i of order) {
      try {
        const r = await gm({ method, url: c.servers[i] + route, headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' }, data: data ? JSON.stringify(data) : undefined, timeout: binary ? 120000 : 30000, responseType: binary ? 'arraybuffer' : undefined });
        if ([0, 401, 403, 404, 502, 503, 504, 530].includes(r.status)) { last = Error('Máy xử lý không phản hồi qua đường ' + (i + 1) + ' (HTTP ' + r.status + ').'); continue; }
        if (binary) { if (r.status !== 200) throw Object.assign(Error('Không lấy được file âm thanh từ máy xử lý.'), { definite: true }); active = i; learn(c, r, c.servers[i]); return r; }
        let j; try { j = JSON.parse(r.responseText); } catch (e) { last = Error('Máy xử lý trả kết quả không hợp lệ.'); continue; }
        if (r.status < 200 || r.status >= 300) throw Object.assign(Error(j.error || 'Yêu cầu không thành công.'), { definite: true });
        active = i; learn(c, r, c.servers[i]); return j;
      } catch (e) { if (e.definite) throw e; last = e; }
    }
    throw Error('Không kết nối được máy xử lý (' + (last ? last.message : 'không rõ') + ').');
  }
  async function planA(job, progress) {
    progress('A · đang gửi máy xử lý…');
    let j = await serverReq('/api/v3/create', { method: 'POST', data: { tab: job.tab, cell: job.manualText ? '' : job.cell, manualText: job.manualText, voiceCode: job.voiceCode, speed: job.speed, format: job.format, requestId: job.id } });
    if (j.id !== job.id) throw Error('Mã lượt tạo không khớp.');
    const until = Date.now() + 8 * 60000;
    while (!['completed', 'error'].includes(j.status)) {
      if (Date.now() > until) throw Error('Máy xử lý tạo quá lâu (8 phút).');
      await sleep(3000); progress('A · Vbee đang tạo…');
      j = await serverReq('/api/v3/job/' + job.id);
    }
    if (j.status === 'error') throw Error(j.error || 'Vbee không tạo được âm thanh.');
    progress('A · đang tải file…');
    const r = await serverReq('/api/v3/job/' + job.id + '/audio', { binary: true });
    const bytes = new Uint8Array(r.response);
    if (!okBytes(bytes, job.format)) throw Error('File từ máy xử lý không hợp lệ.');
    serverReq('/api/v3/job/' + job.id + '/release', { method: 'POST' }).catch(() => {});
    return { bytes, row: j.row };
  }

  /* ---------- Phương án B: gọi thẳng API Vbee ---------- */
  async function vbeeApi(method, url, data) {
    const c = cfg();
    if (!c.vbeeToken) throw Error('Máy này chưa có khoá API Vbee.');
    const r = await gm({ method, url, headers: { Authorization: 'Bearer ' + c.vbeeToken, 'App-Id': VBEE_APP, 'Content-Type': 'application/json' }, data: data ? JSON.stringify(data) : undefined, timeout: 30000 });
    let j = {}; try { j = JSON.parse(r.responseText); } catch (e) {}
    if (r.status < 200 || r.status >= 300) throw Error('API Vbee báo lỗi: ' + ((j.error && j.error.message) || j.error_message || ('HTTP ' + r.status)));
    return j;
  }
  async function planB(job, progress) {
    progress('B · đang gửi API Vbee…');
    const payload = { text: job.text, mode: 'async', voiceCode: job.voiceCode, outputFormat: job.format, speed: job.speed, webhookUrl: 'https://example.com/smh-voice-callback' };
    if (job.format === 'mp3') payload.bitrate = 128;
    const r = await vbeeApi('POST', 'https://api.vbee.vn/v1/tts', payload);
    if (!r.requestId) throw Error('API Vbee chưa trả mã yêu cầu.');
    const until = Date.now() + 8 * 60000;
    for (;;) {
      if (Date.now() > until) throw Error('API Vbee tạo quá lâu (8 phút).');
      await sleep(3000); progress('B · Vbee đang tạo…');
      const q = await vbeeApi('GET', 'https://api.vbee.vn/v1/tts/requests/' + encodeURIComponent(r.requestId));
      if (q.status === 'COMPLETED' && q.audioLink) { progress('B · đang tải file…'); return { bytes: await download(q.audioLink, job.format) }; }
      if (['FAILED', 'ERROR'].includes(q.status)) throw Error(q.error_message || 'API Vbee báo tạo thất bại.');
    }
  }
  async function vbeeVoices() {
    const group = async (name) => {
      const items = []; let cursor = '', pages = 0;
      do {
        const u = new URL('https://vbee.vn/api/public/v1/voices');
        u.searchParams.set('voiceOwnership', name); u.searchParams.set('languageCode', 'vi-VN'); u.searchParams.set('limit', '100'); if (cursor) u.searchParams.set('cursor', cursor);
        const d = await vbeeApi('GET', u.toString());
        if (d.status !== 1 || !d.result || !Array.isArray(d.result.voices)) throw Error('Vbee chưa trả danh sách giọng.');
        items.push(...d.result.voices.filter((v) => typeof v.code === 'string' && typeof v.name === 'string').map((v) => ({ code: v.code, name: v.name, gender: v.gender || '' })));
        cursor = d.result.pagination && d.result.pagination.has_next_page ? d.result.pagination.next_cursor || '' : '';
      } while (cursor && ++pages < 10);
      return items;
    };
    const [personal, vbee] = await Promise.all([group('PERSONAL'), group('VBEE')]);
    return { personal, vbee };
  }

  /* ---------- Phương án C: trang studio.vbee.vn (chỉ máy Cao) ---------- */
  function planC(job, progress) {
    return new Promise((resolve, reject) => {
      if (cfg().may !== 'Cao') return reject(Error('Phương án trang Vbee chỉ chạy trên máy Cao.'));
      progress('C · đang mở trang Vbee…');
      const cjob = { id: job.id, text: job.text, voiceCode: job.voiceCode, speed: job.speed, format: job.format, t: Date.now() };
      set(C_RES, null); set(C_JOB, cjob);
      let tab = null, done = false, listener = null;
      const finish = (err, val) => {
        if (done) return; done = true; clearTimeout(timer);
        try { GM_removeValueChangeListener(listener); } catch (e) {}
        set(C_JOB, null);
        try { if (tab && !tab.closed) tab.close(); } catch (e) {}
        err ? reject(err) : resolve(val);
      };
      const timer = setTimeout(() => finish(Error('Trang Vbee không trả kết quả sau 6 phút.')), 6 * 60000);
      listener = GM_addValueChangeListener(C_RES, (k, o, res) => {
        if (!res || res.id !== job.id) return;
        if (res.step) { progress('C · ' + res.step); return; }
        if (res.error) return finish(Error('Trang Vbee: ' + res.error));
        progress('C · đang tải file…');
        download(res.url, job.format).then((bytes) => finish(null, { bytes }), (e) => finish(e));
      });
      tab = GM_openInTab('https://studio.vbee.vn/beta#smh-voice-' + job.id, { active: true, insert: true, setParent: true });
    });
  }

  function vbeeStudio() {
    const tag = (location.hash.match(/smh-voice-([a-f0-9-]{36})/) || [])[1];
    const job = get(C_JOB, null);
    if (!tag || !job || job.id !== tag || Date.now() - job.t > 5 * 60000) return;
    const report = (o) => set(C_RES, Object.assign({ id: job.id, t: Date.now() }, o));
    const W = unsafeWindow;
    (async () => {
      try {
        report({ step: 'đang chờ trang Vbee…' });
        let ed = null, btn = null;
        for (let i = 0; i < 90 && !ed; i++) { ed = document.querySelector('.tiptap.ProseMirror[contenteditable="true"], [contenteditable="true"].ProseMirror'); if (!ed) await sleep(500); }
        if (!ed) throw Error(/login|dang-nhap|accounts/.test(location.href) ? 'Chrome này chưa đăng nhập Vbee.' : 'Không thấy ô nhập chữ trên trang Vbee (Vbee có thể đã đổi giao diện).');
        // Gắn lệnh tạo của mình vào đúng yêu cầu "synthesis" mà trang gửi đi (giọng, tốc độ, định dạng, chữ).
        const proto = W.XMLHttpRequest.prototype, open0 = proto.open, send0 = proto.send;
        let synthId = '', synthErr = '';
        proto.open = function (m, u) { this.__smhv = /\/api\/v1\/synthesis(\?|$)/.test(String(u)) && String(m).toUpperCase() === 'POST'; return open0.apply(this, arguments); };
        proto.send = function (body) {
          if (this.__smhv && typeof body === 'string') {
            try {
              const b = JSON.parse(body);
              b.text = job.text; b.voiceCode = job.voiceCode; b.speed = job.speed; b.audioType = job.format;
              if (job.format === 'mp3') b.bitrate = 128; else delete b.bitrate;
              b.title = job.text.slice(0, 50);
              body = JSON.stringify(b);
              this.addEventListener('load', () => { try { const r = JSON.parse(this.responseText); synthId = (r.result && (r.result.id || r.result.request_id)) || ''; if (!synthId) synthErr = r.error_message || r.message || ('HTTP ' + this.status); } catch (e) { synthErr = 'HTTP ' + this.status; } });
            } catch (e) {}
          }
          return send0.call(this, body);
        };
        ed.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, job.text.slice(0, 5000) + ' #' + job.id.slice(0, 6));
        await sleep(800);
        for (let i = 0; i < 20 && !btn; i++) { btn = [...document.querySelectorAll('button')].find((b) => /^\s*Tạo( audio)?\s*$/.test(b.innerText || '') && !b.disabled); if (!btn) await sleep(500); }
        if (!btn) throw Error('Không bấm được nút Tạo trên trang Vbee.');
        const before = new Set(performance.getEntriesByType('resource').map((e) => e.name));
        btn.click();
        report({ step: 'Vbee đang tạo…' });
        const until = Date.now() + 5 * 60000;
        while (Date.now() < until) {
          await sleep(1500);
          if (synthErr) throw Error('Vbee không nhận lệnh tạo (' + synthErr + ').');
          const hit = performance.getEntriesByType('resource').map((e) => e.name).find((u) => !before.has(u) && /\.(mp3|wav)(\?|$)/i.test(u) && (!synthId || u.includes(synthId)));
          if (hit) { report({ url: hit.split('?')[0] }); return; }
        }
        throw Error('Vbee chưa xong sau 5 phút.');
      } catch (e) { report({ error: e.message }); }
    })();
  }

  /* =========================== TRANG LARK =========================== */
  function larkPage() {
    if (window.__SMHV_TM__) return; window.__SMHV_TM__ = true;
    let bar = null, tab = '', cell = '', catalog = null, voiceCode = DEFAULT_VOICE, group = 'PERSONAL', speed = 1, format = 'mp3', busy = false;
    let manualDraftText = '', manualDraftName = '', blobURL = null, audioName = '';
    const $ = (id) => bar && bar.querySelector('#' + id);

    GM_registerMenuCommand('⚙ Cài đặt SMH Voice (tên máy, mã cài đặt)', () => openSetup());
    GM_registerMenuCommand('🧪 Thử phương án: tự động / chỉ A / chỉ B / chỉ C', () => {
      const order = ['', 'A', 'B', 'C'], cur = get('smhv_force', ''), next = order[(order.indexOf(cur) + 1) % order.length];
      set('smhv_force', next); status('Chế độ thử: ' + (next ? 'chỉ chạy phương án ' + next : 'tự động A → B → C'), !!next);
    });

    const css = `#smhv{box-sizing:border-box;position:absolute;top:14px;left:485px;right:395px;z-index:20000;height:36px;padding:2px 6px;border-top:2px solid #438bd3;border-bottom:2px solid #438bd3;background:#f6faf7;color:#284837;font:11px Arial,sans-serif}#smhv[hidden],#smhv [hidden]{display:none!important}#smhv .smhv-line{height:28px;display:flex;align-items:center;gap:6px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;white-space:nowrap}#smhv .smhv-brand{color:#2e6144;flex:none}#smhv-cell{min-width:43px;color:#3f6550;flex:none}#smhv button,#smhv select{height:25px;border:1px solid #cadbcf;border-radius:5px;background:#fff;color:#294b36;font:600 11px Arial,sans-serif;cursor:pointer;flex:none}#smhv button{padding:0 8px}#smhv button:disabled{opacity:.5;cursor:default}#smhv-voice{max-width:145px;overflow:hidden;text-overflow:ellipsis;text-align:left}#smhv .smhv-speed{display:flex;align-items:center;gap:3px;flex:none}#smhv-speed{width:92px;accent-color:#4e7bb1}#smhv-speed-value{min-width:34px}#smhv-format{width:55px;padding:0 2px}#smhv #smhv-create{background:#247348;border-color:#247348;color:#fff}#smhv-status{max-width:210px;overflow:hidden;text-overflow:ellipsis;flex:0 1 210px;color:#3f6750}#smhv-status.error{color:#ad3030}#smhv #smhv-manual,#smhv #smhv-update{width:27px;padding:0;font-size:16px;line-height:1}#smhv #smhv-manual.active{background:#e8f4ed;border-color:#439b68}#smhv #smhv-update.new{background:#fff1e0;border-color:#e08a1e;color:#b35f00}#smhv-player{display:flex;align-items:center;gap:5px;flex:none}#smhv #smhv-download{background:#7053b7;color:#fff;border-color:#7053b7}#smhv-clock{font-variant-numeric:tabular-nums;min-width:66px}#smhv-seek{width:150px;accent-color:#7053b7}#smhv-name{max-width:120px;overflow:hidden;text-overflow:ellipsis}.smhv-pop{box-sizing:border-box;position:absolute;top:35px;left:80px;z-index:400;width:min(535px,calc(100vw - 120px));max-height:min(530px,78vh);overflow:auto;padding:13px 15px;background:#fff;border:1px solid #b7d2bf;border-radius:10px;box-shadow:0 12px 30px #163b2638;color:#263b2e;font:12px/1.45 Arial,sans-serif;white-space:normal}.smhv-pop header{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:15px}.smhv-pop header button.active{background:#2c7650!important;color:#fff!important}.smhv-pop p{margin:0 0 9px;color:#5d7465}.smhv-pop textarea,.smhv-pop input[type=text],.smhv-pop input[type=search],.smhv-pop select{box-sizing:border-box;width:100%;padding:6px 8px;border:1px solid #abc9b4;border-radius:6px;font:12px Arial,sans-serif}.smhv-pop textarea{height:140px;resize:vertical}#smhv-voice-list{max-height:min(380px,52vh);overflow:auto;display:grid;gap:4px;margin-top:7px}#smhv-voice-list button{height:auto!important;text-align:left;white-space:normal;padding:7px 9px!important}#smhv-voice-list button.selected{border-color:#2c7650;background:#eaf5ed}.smhv-row{display:flex;align-items:center;gap:8px;margin-top:10px}.smhv-row label{font-weight:bold;flex:none}.smhv-row input{flex:1}.smhv-go{margin-left:auto;background:#247348!important;border-color:#247348!important;color:#fff!important}.smhv-err{min-height:17px;margin-top:6px;color:#ae3131}`;

    function status(text, error) { const e = $('smhv-status'); if (e) { e.textContent = text; e.title = text; e.classList.toggle('error', !!error); } }
    function sheet() { try { const u = new URL(location.href); return u.pathname.endsWith('/' + WIKI) ? u.searchParams.get('sheet') || '' : ''; } catch (e) { return ''; } }
    function address() { const el = document.querySelector('.formulabar__map input'); const raw = el && el.value ? el.value.trim().toUpperCase().replace(/\$/g, '') : ''; return /^[A-Z]{1,3}[1-9]\d{0,5}$/.test(raw) ? raw : ''; }
    // Đọc chữ của ô đang chọn trên trang (cho phương án B, C). Ưu tiên ô công thức.
    function cellTextOnPage() {
      // Lark có 2 ô: simple-text-editor (chữ thường) và rich-text-editor (chữ định dạng); lấy ô đang hiện có chữ.
      const areas = [...document.querySelectorAll('.formulabar__inputarea, .formulabar [contenteditable], .formulabar textarea')];
      const pick = areas.filter((e) => e.offsetParent !== null).concat(areas);
      for (const e of pick) { const t = e.tagName === 'TEXTAREA' ? e.value : e.innerText; if (t && t.trim()) return t.replace(/\u200b/g, '').trim(); }
      return '';
    }
    const manualText = () => (($('smhv-manual-text') || {}).value || '').trim();
    function filenameForManual() {
      const raw = $('smhv-manual-name').value.trim().replace(/\.(mp3|wav)$/i, '');
      if (!raw) throw Error('Hãy nhập tên file trước khi tạo.');
      if (raw.length > 80 || /[\\/:*?"<>|\x00-\x1f]/.test(raw) || /[. ]$/.test(raw) || /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(raw)) throw Error('Tên file không hợp lệ. Dùng tên ngắn, không ký tự đặc biệt.');
      return raw + '.' + format;
    }
    function showManualState() {
      if (!bar) return; const n = manualText().length;
      $('smhv-manual-count').textContent = n.toLocaleString('vi-VN') + ' / 100.000 ký tự'; $('smhv-manual-format').textContent = '.' + format;
      $('smhv-manual').classList.toggle('active', !!n); $('smhv-create').disabled = busy || (!cell && !n);
    }
    function positionBar() {
      if (!bar) return; const host = bar.parentElement; if (!host || !host.classList.contains('note-title')) return;
      const bounds = host.getBoundingClientRect(), right = host.querySelector('.right-content'), rb = right && right.getBoundingClientRect();
      const title = [...host.querySelectorAll('.breadcrumb-container-item__value')].reduce((edge, el) => Math.max(edge, el.getBoundingClientRect().right), bounds.left + 320);
      bar.style.left = Math.max(12, Math.ceil(title - bounds.left + 22)) + 'px';
      bar.style.right = Math.max(12, Math.ceil(bounds.right - (rb ? rb.left : bounds.right - 320) + 12)) + 'px';
    }
    const prefKey = (id) => 'smhv_pref_' + id;
    function savePref() { if (tab) set(prefKey(tab), { voiceCode, group, speed, format }); }
    function clampSpeed(v) { v = Number(v) || 1; return Math.min(SPEED_MAX, Math.max(SPEED_MIN, v)); }
    function loadPref(id) {
      const p = get(prefKey(id), {}) || {};
      voiceCode = p.voiceCode || DEFAULT_VOICE; group = p.group === 'VBEE' ? 'VBEE' : 'PERSONAL'; speed = clampSpeed(p.speed); format = p.format === 'wav' ? 'wav' : 'mp3';
      $('smhv-speed').value = String(speed); $('smhv-format').value = format; showSpeed(); showVoice(); renderVoices();
    }
    function showSpeed() { $('smhv-speed-value').textContent = Number(speed).toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',') + '×'; }
    const allVoices = () => [...((catalog && catalog.personal) || []), ...((catalog && catalog.vbee) || [])];
    function showVoice() { const v = allVoices().find((x) => x.code === voiceCode); $('smhv-voice').textContent = v ? '🎙 ' + v.name : '🎙 Chọn giọng'; $('smhv-voice').title = v ? v.name : 'Chọn giọng đọc'; }
    function renderVoices() {
      if (!bar || !catalog) return; const list = $('smhv-voice-list'); list.replaceChildren();
      const term = $('smhv-search').value.trim().toLocaleLowerCase('vi');
      const voices = (group === 'PERSONAL' ? catalog.personal : catalog.vbee).filter((v) => v.name.toLocaleLowerCase('vi').includes(term));
      $('smhv-own').classList.toggle('active', group === 'PERSONAL'); $('smhv-vbee').classList.toggle('active', group === 'VBEE');
      if (!voices.length) { const p = document.createElement('p'); p.textContent = 'Không có giọng phù hợp.'; list.append(p); return; }
      for (const v of voices) {
        const b = document.createElement('button'); b.type = 'button'; b.className = v.code === voiceCode ? 'selected' : '';
        b.textContent = v.name + (v.gender === 'female' ? ' · Nữ' : v.gender === 'male' ? ' · Nam' : ''); b.title = v.code;
        b.addEventListener('click', () => { voiceCode = v.code; showVoice(); $('smhv-panel').hidden = true; savePref(); });
        list.append(b);
      }
    }
    function updateSelection() {
      if (!bar) return; const nextTab = sheet(); bar.hidden = !nextTab; if (!nextTab) return;
      if (nextTab !== tab) { pause(); tab = nextTab; loadPref(tab); }
      const nextCell = address(); if (nextCell !== cell) { cell = nextCell; $('smhv-cell').textContent = cell || 'Chọn 1 ô'; }
      showManualState();
    }
    async function fetchVoices() {
      try { catalog = await serverReq('/api/v3/voices'); }
      catch (e) { try { catalog = await vbeeVoices(); } catch (e2) { catalog = get('smhv_voices', null); if (!catalog) { status('Không tải được danh sách giọng: ' + e.message, true); return; } } }
      if (!catalog || (!(catalog.personal || []).length && !(catalog.vbee || []).length)) { status('Danh sách giọng Vbee đang trống.', true); return; }
      set('smhv_voices', catalog);
      if (!allVoices().some((v) => v.code === voiceCode)) { voiceCode = (catalog.personal && catalog.personal[0] && catalog.personal[0].code) || catalog.vbee[0].code; group = catalog.personal && catalog.personal.length ? 'PERSONAL' : 'VBEE'; savePref(); }
      showVoice(); renderVoices();
    }

    /* ---------- trình phát ngay trên thanh ---------- */
    const audio = new Audio();
    const clock = (n) => { if (!isFinite(n)) return '0:00'; n = Math.floor(Math.max(0, n)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
    function updateClock() { if (!bar) return; const d = isFinite(audio.duration) ? audio.duration : 0; $('smhv-clock').textContent = clock(audio.currentTime) + ' / ' + clock(d); $('smhv-seek').value = d ? String(Math.round(1000 * audio.currentTime / d)) : '0'; }
    function pause() { try { audio.pause(); } catch (e) {} }
    function clearAudio() { pause(); audio.removeAttribute('src'); try { audio.load(); } catch (e) {} if (blobURL) URL.revokeObjectURL(blobURL); blobURL = null; audioName = ''; if (!bar) return; $('smhv-toggle').disabled = true; $('smhv-seek').disabled = true; $('smhv-download').disabled = true; $('smhv-name').textContent = 'Chưa có âm thanh'; updateClock(); }
    function setAudio(bytes, fmt, name) {
      clearAudio(); blobURL = URL.createObjectURL(new Blob([bytes], { type: fmt === 'wav' ? 'audio/wav' : 'audio/mpeg' })); audioName = name; audio.src = blobURL;
      $('smhv-name').textContent = name; $('smhv-name').title = name; $('smhv-toggle').disabled = false; $('smhv-seek').disabled = false; $('smhv-download').disabled = false; $('smhv-download').textContent = '↓ ' + fmt.toUpperCase();
    }
    audio.addEventListener('timeupdate', updateClock); audio.addEventListener('loadedmetadata', updateClock); audio.addEventListener('durationchange', updateClock);
    audio.addEventListener('play', () => { if (bar) $('smhv-toggle').textContent = '⏸ Dừng'; });
    audio.addEventListener('pause', () => { if (bar) $('smhv-toggle').textContent = '▶ Nghe'; });
    window.addEventListener('pagehide', () => clearAudio());

    /* ---------- tạo âm thanh: A → B → C ---------- */
    async function create() {
      updateSelection(); if (busy) return;
      const typed = manualText();
      if (!tab || (!typed && !cell)) { status('Hãy nhập văn bản hoặc chọn một ô có văn bản.', true); return; }
      if (!catalog) { status('Đang lấy danh sách giọng. Thử lại sau.', true); return; }
      if (!allVoices().some((v) => v.code === voiceCode)) { status('Hãy chọn một giọng đọc.', true); return; }
      if (typed.length > 100000) { status('Văn bản vượt quá 100.000 ký tự.', true); return; }
      const c = cfg(); if (!c.serverToken && !c.vbeeToken) { openSetup('Máy này chưa có mã cài đặt.'); return; }
      let filename = '';
      if (typed) { try { filename = filenameForManual(); } catch (e) { status(e.message, true); $('smhv-manual-error').textContent = e.message; $('smhv-manual-box').hidden = false; return; } }
      const job = { id: uuid(), tab, cell: typed ? '' : cell, manualText: typed, voiceCode, speed: clampSpeed(speed), format, text: typed || '' };
      // Chụp chữ trong ô ngay lúc bấm (cho phương án B, C) phòng khi người dùng bấm sang ô khác.
      if (!typed) job.text = cellTextOnPage();
      const rowName = typed ? '' : String(Number(cell.match(/\d+$/)[0]));
      busy = true; $('smhv-create').disabled = true; $('smhv-manual-create').disabled = true; clearAudio();
      const force = get('smhv_force', '');
      const plans = [['A', 'máy xử lý', planA], ['B', 'API Vbee', planB], ['C', 'trang Vbee', planC]].filter((p) => !force || p[0] === force);
      const errors = [];
      try {
        for (const [code, label, fn] of plans) {
          if (code !== 'A' && !job.text) { errors.push(code + ': không đọc được chữ trong ô ' + job.cell + ' trên trang'); continue; }
          if (code === 'B' && !cfg().vbeeToken) { errors.push('B: máy chưa có khoá Vbee'); continue; }
          if (code === 'C' && cfg().may !== 'Cao') continue;
          try {
            const res = await fn(job, (t) => status(t));
            const name = filename || (String(res.row || rowName) + '.' + format);
            setAudio(res.bytes, format, name);
            status('Đã tạo ' + name + ' (' + code + ' · ' + label + ') · bấm Nghe hoặc Tải.');
            set('smhv_last_plan', { code, t: Date.now(), errors });
            return;
          } catch (e) { errors.push(code + ': ' + e.message); status(code + ' lỗi, chuyển phương án sau…', true); }
        }
        const msg = 'Không tạo được. ' + errors.join(' | ');
        status(msg, true); if (typed) $('smhv-manual-error').textContent = msg;
      } finally { busy = false; $('smhv-manual-create').disabled = false; showManualState(); }
    }

    /* ---------- cài đặt máy ---------- */
    function openSetup(note) {
      if (!bar) { alert('Mở trang Lark MKT 10 để cài đặt SMH Voice.'); return; }
      const box = $('smhv-setup'), c = cfg();
      $('smhv-setup-may').value = c.may || '';
      $('smhv-setup-code').value = '';
      $('smhv-setup-state').textContent = (note ? note + ' ' : '') + 'Đang có: ' + (c.serverToken ? 'mã máy xử lý ✓' : 'chưa có mã máy xử lý ✗') + ' · ' + (c.vbeeToken ? 'khoá Vbee ✓' : 'chưa có khoá Vbee ✗') + '.';
      box.hidden = false; $('smhv-panel').hidden = true; $('smhv-manual-box').hidden = true;
    }
    function saveSetup() {
      const c = cfg(), may = $('smhv-setup-may').value, raw = $('smhv-setup-code').value.trim(), err = $('smhv-setup-error');
      err.textContent = '';
      if (!may) { err.textContent = 'Hãy chọn tên máy.'; return; }
      c.may = may;
      if (raw) {
        let d = null;
        try { d = JSON.parse(decodeURIComponent(escape(atob(raw.replace(/^SMHV1:/, ''))))); } catch (e) {}
        if (!d || (!d.s && !d.v)) { err.textContent = 'Mã cài đặt không đúng. Hãy dán nguyên dòng bắt đầu bằng SMHV1:'; return; }
        if (d.s) { if (!/^[a-f0-9]{64}$/.test(d.s)) { err.textContent = 'Mã máy xử lý trong mã cài đặt không đúng.'; return; } c.serverToken = d.s; }
        if (d.v) c.vbeeToken = String(d.v);
      }
      saveCfg(c); chosen = null; $('smhv-setup').hidden = true; status('Đã lưu cài đặt máy ' + may + '.'); fetchVoices();
    }

    /* ---------- kiểm bản mới trên GitHub ---------- */
    const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
    async function checkUpdate(open) {
      try {
        const r = await gm({ method: 'GET', url: RAW + '?t=' + Date.now(), timeout: 15000 });
        const v = (String(r.responseText).match(/@version\s+([\d.]+)/) || [])[1];
        if (!v) throw Error('không đọc được bản trên GitHub');
        const newer = cmp(v, VERSION) > 0; const b = $('smhv-update');
        b.classList.toggle('new', newer); b.title = newer ? 'Có bản mới ' + v + ' (đang chạy ' + VERSION + '). Bấm để cập nhật.' : 'Đang chạy bản mới nhất ' + VERSION + '.';
        if (open) { if (newer) window.open(RAW, '_blank'); else status('Đang chạy bản mới nhất ' + VERSION + '.'); }
      } catch (e) { if (open) status('Không kiểm được bản mới: ' + e.message, true); }
    }

    function mount() {
      const host = document.querySelector('.note-title.note-title_wiki-special');
      if (!host || document.getElementById('smhv')) return;
      if (!document.getElementById('smhv-style')) { const st = document.createElement('style'); st.id = 'smhv-style'; st.textContent = css; document.head.append(st); }
      bar = document.createElement('section'); bar.id = 'smhv'; bar.setAttribute('aria-label', 'SMH Voice');
      bar.innerHTML = `<div class="smhv-line"><b class="smhv-brand" title="SMH Voice ${VERSION} (Tampermonkey)">SMH ${VERSION}</b><span id="smhv-cell">Chọn 1 ô</span><button id="smhv-voice" type="button">🎙 Chọn giọng</button><label class="smhv-speed">Tốc độ <input id="smhv-speed" type="range" min="${SPEED_MIN}" max="${SPEED_MAX}" step="0.05" value="1"><span id="smhv-speed-value">1×</span></label><select id="smhv-format"><option value="mp3">MP3</option><option value="wav">WAV</option></select><button id="smhv-manual" type="button" title="Nhập văn bản trực tiếp">✎</button><button id="smhv-update" type="button" title="Kiểm tra bản mới">↻</button><button id="smhv-setup-btn" type="button" title="Cài đặt máy">⚙</button><button id="smhv-create" type="button">Tạo âm thanh</button><span id="smhv-status" role="status">Chọn một ô có văn bản</span><span id="smhv-player"><button id="smhv-toggle" type="button" disabled>▶ Nghe</button><span id="smhv-clock">0:00 / 0:00</span><button id="smhv-download" type="button" disabled>↓ Tải</button><input id="smhv-seek" type="range" min="0" max="1000" value="0" disabled><span id="smhv-name">Chưa có âm thanh</span></span></div>
<section id="smhv-panel" class="smhv-pop" hidden><header><span><button id="smhv-own" type="button">Giọng của tôi</button> <button id="smhv-vbee" type="button">Giọng Vbee</button></span><button id="smhv-close" type="button">×</button></header><input id="smhv-search" type="search" placeholder="Tìm giọng đọc"><div id="smhv-voice-list"></div></section>
<section id="smhv-manual-box" class="smhv-pop" hidden><header><b>✎ Tạo từ văn bản</b><button id="smhv-manual-close" type="button">×</button></header><p>Văn bản tự nhập được ưu tiên hơn ô Sheet đang chọn.</p><textarea id="smhv-manual-text" placeholder="Nhập hoặc dán văn bản cần đọc…" maxlength="100000"></textarea><div class="smhv-row"><label for="smhv-manual-name">Tên file</label><input id="smhv-manual-name" type="text" placeholder="ví dụ: loi-gioi-thieu" maxlength="90"><span id="smhv-manual-format">.mp3</span></div><div class="smhv-row"><span id="smhv-manual-count">0 / 100.000 ký tự</span><button id="smhv-manual-create" class="smhv-go" type="button">Tạo từ văn bản này</button></div><div id="smhv-manual-error" class="smhv-err"></div></section>
<section id="smhv-setup" class="smhv-pop" hidden><header><b>⚙ Cài đặt SMH Voice cho máy này</b><button id="smhv-setup-close" type="button">×</button></header><p id="smhv-setup-state"></p><div class="smhv-row"><label for="smhv-setup-may">Tên máy</label><select id="smhv-setup-may"><option value="">— chọn —</option><option value="Cao">Máy Cao (có thêm phương án trang Vbee)</option><option value="Giao">Máy Giao</option></select></div><p style="margin-top:10px">Mã cài đặt (dòng bắt đầu bằng <b>SMHV1:</b> do Cao đưa). Để trống nếu chỉ đổi tên máy.</p><textarea id="smhv-setup-code" style="height:70px" autocomplete="off"></textarea><div class="smhv-row"><span>Mã chỉ lưu trong Tampermonkey của máy này.</span><button id="smhv-setup-save" class="smhv-go" type="button">Lưu</button></div><div id="smhv-setup-error" class="smhv-err"></div></section>`;
      host.append(bar); positionBar();
      $('smhv-manual-text').value = manualDraftText; $('smhv-manual-name').value = manualDraftName;
      const stop = (e) => e.stopPropagation();
      for (const id of ['smhv-manual-text', 'smhv-manual-name', 'smhv-search', 'smhv-setup-code']) { $(id).addEventListener('keydown', stop); $(id).addEventListener('keyup', stop); $(id).addEventListener('keypress', stop); $(id).addEventListener('paste', stop); $(id).addEventListener('copy', stop); }
      $('smhv-voice').addEventListener('click', () => { $('smhv-panel').hidden = !$('smhv-panel').hidden; $('smhv-manual-box').hidden = true; $('smhv-setup').hidden = true; renderVoices(); });
      $('smhv-close').addEventListener('click', () => { $('smhv-panel').hidden = true; });
      $('smhv-own').addEventListener('click', () => { group = 'PERSONAL'; renderVoices(); });
      $('smhv-vbee').addEventListener('click', () => { group = 'VBEE'; renderVoices(); });
      $('smhv-search').addEventListener('input', renderVoices);
      $('smhv-manual').addEventListener('click', () => { const b = $('smhv-manual-box'); b.hidden = !b.hidden; $('smhv-panel').hidden = true; $('smhv-setup').hidden = true; if (!b.hidden) $('smhv-manual-text').focus(); });
      $('smhv-manual-close').addEventListener('click', () => { $('smhv-manual-box').hidden = true; });
      $('smhv-manual-text').addEventListener('input', () => { manualDraftText = $('smhv-manual-text').value; $('smhv-manual-error').textContent = ''; showManualState(); });
      $('smhv-manual-name').addEventListener('input', () => { manualDraftName = $('smhv-manual-name').value; $('smhv-manual-error').textContent = ''; });
      $('smhv-manual-text').addEventListener('keydown', (e) => { if (e.ctrlKey && e.key === 'Enter' && manualText()) create(); });
      $('smhv-manual-create').addEventListener('click', () => { if (!manualText()) { $('smhv-manual-error').textContent = 'Hãy nhập văn bản cần tạo âm thanh.'; return; } create(); });
      $('smhv-speed').addEventListener('input', () => { speed = clampSpeed($('smhv-speed').value); showSpeed(); savePref(); });
      $('smhv-format').addEventListener('change', () => { format = $('smhv-format').value; showManualState(); savePref(); });
      $('smhv-create').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      $('smhv-create').addEventListener('click', () => create());
      $('smhv-update').addEventListener('click', () => checkUpdate(true));
      $('smhv-setup-btn').addEventListener('click', () => openSetup());
      $('smhv-setup-close').addEventListener('click', () => { $('smhv-setup').hidden = true; });
      $('smhv-setup-save').addEventListener('click', saveSetup);
      $('smhv-toggle').addEventListener('click', async () => { if (audio.paused) { try { await audio.play(); } catch (e) { $('smhv-name').textContent = 'Không phát được'; } } else audio.pause(); });
      $('smhv-seek').addEventListener('input', () => { if (isFinite(audio.duration) && audio.duration > 0) audio.currentTime = Number($('smhv-seek').value) * audio.duration / 1000; });
      $('smhv-download').addEventListener('click', () => { if (!blobURL) return; const a = document.createElement('a'); a.href = blobURL; a.download = audioName; document.body.append(a); a.click(); a.remove(); });
      tab = ''; updateSelection(); fetchVoices(); checkUpdate(false);
      const c = cfg(); if (!c.may || (!c.serverToken && !c.vbeeToken)) openSetup('Lần đầu dùng trên máy này: chọn tên máy và dán mã cài đặt.');
    }
    new MutationObserver(() => { if (!document.getElementById('smhv')) { bar = null; mount(); } }).observe(document.documentElement, { subtree: true, childList: true });
    mount(); setInterval(updateSelection, 250); setInterval(positionBar, 1000); window.addEventListener('resize', positionBar);
  }
})();
