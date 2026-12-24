
function zzDoiChieu() {   // TẠM, CHỈ ĐỌC (24/12): gỡ ngay sau khi chạy
  const p = P(), tatCa = p.getProperties(), out = [];
  Object.keys(tatCa).filter(function (k) { return k.indexOf('DON|') === 0; }).sort().forEach(function (k) {
    try { const x = JSON.parse(tatCa[k]); Object.keys(x).forEach(function (m) { const r = x[m];
      const ng = (r.ng || []).map(function (g) { return String(g[0]).replace(/canh đơn |CAOPC /g, '').slice(0, 14) + '@' + Math.round(g[1] / 1000) + g[2]; }).join(';');
      out.push([m, r.s, r.h, Math.round((r.tc || 0) / 1000), Math.round((r.b || 0) / 1000), r.xl === undefined ? '' : r.xl, r.huy ? 1 : '', r.qh ? 1 : '', ng].join('|')); }); } catch (e) { out.push('LOI ' + k); }
  });
  console.log('DON_N ' + out.length);
  for (let i = 0; i < out.length; i += 12) console.log('DON ' + out.slice(i, i + 12).join(' ## '));
  const ky = function (o) { return o ? Object.keys(o).join(',') : ''; };
  [[Date.now() / 1000 - 2 * 86400, Date.now() / 1000], [Date.UTC(2026, 8, 25) / 1000, Date.UTC(2026, 8, 27) / 1000], [Date.UTC(2026, 10, 1) / 1000, Date.UTC(2026, 10, 3) / 1000]].forEach(function (k, idx) {
    try {
      const j = nhanhGoi('/order/list', { filters: { createdAtFrom: Math.floor(k[0]), createdAtTo: Math.floor(k[1]) }, paginator: { size: 100 } });
      const d = j.data || [], ds = Array.isArray(d) ? d : Object.keys(d).map(function (x) { return d[x]; });
      console.log('API' + idx + ' code=' + j.code + ' n=' + ds.length + ' msg=' + JSON.stringify(j.messages || j.errorCode || '').slice(0, 120));
      if (idx === 0) {
        const ht = ds.filter(function (o) { const c = o.carrier || {}; return c.service && [5, 17].indexOf(Number(c.service.type)) >= 0; });
        console.log('API0 hoatoc=' + ht.length + ' carrierKeys=' + ky((ht[0] || ds[0] || {}).carrier) + ' infoKeys=' + ky((ht[0] || ds[0] || {}).info));
        ht.slice(0, 8).forEach(function (o) { const c = o.carrier || {}, f = o.info || {}, ch = o.channel || {};
          console.log('HT ' + (ch.appOrderId || ch.apiOrderId || '') + ' st=' + f.status + ' upd=' + (f.updatedAt || f.updatedDateTime || '') + ' carrier=' + JSON.stringify(c).replace(/"(name|phone|mobile|address)[^,}]*/g, '').slice(0, 330)); });
        if (ht[0]) { try { const h = nhanhGoi('/order/history', { filters: { orderId: (ht[0].info || {}).id } }); console.log('HIST code=' + h.code + ' ' + JSON.stringify(h.data || h.messages || '').replace(/"(phone|mobile|address)[^,}]*/g, '').slice(0, 600)); } catch (e) { console.log('HIST loi ' + e.message); } }
      }
    } catch (e) { console.log('API' + idx + ' loi ' + e.message); }
  });
}
