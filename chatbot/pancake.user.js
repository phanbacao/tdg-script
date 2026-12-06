// ==UserScript==
// @name         TDG-pancake
// @namespace    smh.pancake
// @version      1.2.8
// @description  Bot gợi ý trả lời khách Zalo (Sơn Mộc Hương & Trầm Hương Hà Xá) trên Pancake – bộ nạp tự cập nhật: mỗi lần mở Pancake tự lấy bản mới nhất, không cần cài lại
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js
// @match        https://pancake.vn/*
// @run-at       document-idle
// @require      https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js
// @grant        none
// ==/UserScript==

// BỘ NẠP: phần bot thật nằm ở chatbot/pancake-core.js trên GitHub.
// Mỗi lần mở Pancake, bộ nạp tải bản mới nhất; mất mạng/GitHub lỗi thì chạy bản đã lưu trên máy.
(function () {
  'use strict';
  if (window.__TDGP_LOADER) return;
  window.__TDGP_LOADER = '1.2.8';
  const CORE = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake-core.js';
  const KEY = 'tdgp_core_cache', GOOD = 'tdgp_core_good'; // bản mới nhất · bản đã chạy được gần nhất
  if (typeof jsQR !== 'undefined' && !window.jsQR) window.jsQR = jsQR; // eslint-disable-line no-undef
  const ver = (t) => (String(t || '').match(/@version\s+([\d.]+)/) || [])[1] || '0';
  const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const valid = (t) => !!t && /==UserScript==/.test(t) && /TDG-pancake/.test(t) && t.length > 50000;
  const run = (code, from) => {
    try { (0, eval)(code + '\n//# sourceURL=tdg-pancake-core.js'); try { if (localStorage.getItem(GOOD) !== code) localStorage.setItem(GOOD, code); } catch (e) { } console.log('[TDG-pancake] bộ nạp ' + window.__TDGP_LOADER + ': chạy bản ' + ver(code) + ' (' + from + ')'); return true; }
    catch (e) { console.warn('[TDG-pancake] bộ nạp: lỗi chạy bản ' + ver(code) + ' (' + from + ')', e); window.__TDGP_LOADED = false; return false; }
  };
  const banner = (msg) => { const d = document.createElement('div'); d.textContent = msg; d.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#dc2626;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:10px 14px;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:320px;cursor:pointer'; d.title = 'Bấm để tải lại trang'; d.onclick = () => location.reload(); document.body.appendChild(d); };
  let cache = '', good = ''; try { cache = localStorage.getItem(KEY) || ''; good = localStorage.getItem(GOOD) || ''; } catch (e) { }
  const go = (fresh) => {
    let first = valid(cache) ? cache : '', second = '';
    if (valid(fresh)) {
      if (!first || cmp(ver(fresh), ver(first)) >= 0) { second = first; first = fresh; if (fresh !== cache) try { localStorage.setItem(KEY, fresh); } catch (e) { } }
      else second = fresh; // GitHub còn trả bản cũ (bộ đệm) → dùng bản mới hơn đã lưu
    }
    if (first && run(first, first === fresh ? 'vừa tải' : 'bản lưu trên máy')) return;
    if (second && run(second, 'dự phòng')) { try { localStorage.setItem(KEY, second); } catch (e) { } return; } // bản mới lỗi → giữ lại bản chạy được
    if (valid(good) && good !== first && good !== second && run(good, 'bản chạy được gần nhất')) { try { localStorage.setItem(KEY, good); } catch (e) { } return; }
    banner('⚠ TDG-pancake chưa tải được bot (mạng hoặc GitHub lỗi). Bấm vào đây để tải lại trang.');
  };
  const timeout = new Promise((res) => setTimeout(() => res(''), 15000));
  Promise.race([fetch(CORE + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).catch(() => ''), timeout]).then(go);
})();
