// Ghép vỏ (vo.js) + 4 script gốc thành tdg-may-ty.user.js. Chạy: node may-ty/build.js <số bản vỏ>
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const BAN = process.argv[2]; if (!/^\d+(\.\d+)*$/.test(BAN || '')) { console.error('thiếu số bản'); process.exit(1); }
const PHAN = [
  { ten: 'canh-shopee', san: 'shopee', duong: 'canh-don/shopee.user.js', note: false },
  { ten: 'note-shopee', san: 'shopee', duong: 'note-fulfillment/shopee.user.js', note: true },
  { ten: 'canh-tiktok', san: 'tiktok', duong: 'canh-don/tiktok.user.js', note: false },
  { ten: 'note-tiktok', san: 'tiktok', duong: 'note-fulfillment/tiktok.user.js', note: true },
];
const the = (src, k) => { const h = /\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(src); const m = new RegExp('^\\s*//\\s*@' + k + '[ \\t]+(.+?)\\s*$', 'm').exec(h[1]); return m ? m[1] : ''; };
let khoi = '';
for (const p of PHAN) {
  const src = fs.readFileSync(path.join(R, p.duong), 'utf8').replace(/^\uFEFF/, '');
  const meta = (/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(src) || ['', ''])[1];
  const name = the(src, 'name'), ban = the(src, 'version');
  new Function(src);   // phải dịch được
  const than = src.replace(/\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/, () => '// (khối ==UserScript== của ' + p.duong + ' ' + ban + ' đã bỏ, xem MOD.meta)');
  const goi = p.note
    ? `return (function (window, self, globalThis, unsafeWindow, XMLHttpRequest, fetch, localStorage) {\n${than}\n})(W, W, W, W, W.XMLHttpRequest, W.fetch.bind(W), W.localStorage);`
    : `const unsafeWindow = W;\n${than}`;
  khoi += `\n  // ======================= PHẦN ${p.ten}: ${p.duong} ${ban} (đóng sẵn) =======================\n`
    + `  MOD[${JSON.stringify(p.ten)}] = { name: ${JSON.stringify(name)}, ban: ${JSON.stringify(ban)}, san: ${JSON.stringify(p.san)}, duong: ${JSON.stringify(p.duong)}, note: ${p.note}, meta: ${JSON.stringify('// ==UserScript==' + meta + '// ==/UserScript==')},\n`
    + `    chay: function (s, W, __TDG_NAP_CHA__) {\n      const GM_getValue = s.GM_getValue, GM_setValue = s.GM_setValue, GM_deleteValue = s.GM_deleteValue, GM_xmlhttpRequest = s.GM_xmlhttpRequest, GM_openInTab = s.GM_openInTab, GM_cookie = s.GM_cookie, GM_registerMenuCommand = s.GM_registerMenuCommand, GM_info = s.GM_info;\n`
    + goi + `\n    } };\n`;
  console.log(p.ten, ban, Math.round(src.length / 1024) + ' KB');
}
let vo = fs.readFileSync(path.join(__dirname, 'vo.js'), 'utf8').split('__BAN__').join(BAN);
vo = vo.replace('  /*__MODULES__*/', () => khoi);
fs.writeFileSync(path.join(__dirname, 'tdg-may-ty.user.js'), vo);
new Function(vo);
console.log('tdg-may-ty.user.js', BAN, Math.round(vo.length / 1024) + ' KB');
