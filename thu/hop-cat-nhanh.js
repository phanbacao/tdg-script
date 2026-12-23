(async () => {
// HỘP CÁT NHANH.VN: chạy script "Canh đơn hoả tốc - dự phòng Nhanh.vn" (nhanh-hoatoc.user.js) trong tab nhanh.vn thật.
// Chỉ ĐỌC danh sách đơn; không "Tải dữ liệu"; không gửi gì ra ngoài (nơi tổng giả, Lark giả); không đụng kho Tampermonkey.
const SAN = 'nhanh', COMMIT = '633d56c', KICH_BAN = 'doc'; // KICH_BAN: 'doc' | 'hub_im' | 'hub_ban' | 'treo'
const DON_THU = true;  // true = chèn 1 đơn hoả tốc THỬ (chỉ trong bộ nhớ) vào trang 1 kết quả đọc TikTok, để thấy đường gửi nơi tổng giả
const TAI = false;     // cài đặt giả "Tự bấm Tải dữ liệu". false = script không gọi. true = script gọi nhưng hộp cát vẫn CHẶN (chan:tai_du_lieu)
const CK = 2;          // phút/lượt Shopee + TikTok trong cài đặt giả (script cho 2–15; mặc định của script là 5)
const NHIP = 20;       // tối đa lượt đọc Nhanh.vn thật / phút; quá thì chặn (ghi 'chan:qua_nhip')
// Danh sách ĐỌC được gọi thật: cùng nguồn nhanh.vn + POST + đúng đường dẫn + thân form CHỈ có các khoá liệt kê + đủ điều kiện.
// Đối chiếu mã 1.0.7: cùng đường /ecommerce/{sàn}/order được dùng cho 2 việc:
//   - docDon (đọc): thân {page, fromDate, toDate, step:'2', saleChannels?} -> CHO GỌI.
//   - taiDon ("Tải dữ liệu" = kéo đơn từ sàn về Nhanh.vn, có ghi vào Nhanh.vn): thân có shopId + tab/act=get|updatestatus (+ cursor, status) -> CHẶN.
// Lazada chỉ có taiDon (chiTai) -> không có đường đọc Lazada. Chạy ké (GM_xmlhttpRequest tới nhanh.vn) không xảy ra trên nhanh.vn -> chặn.
const CHO = [
  ['POST', '/ecommerce/shopee/order', ['page', 'fromDate', 'toDate', 'step', 'saleChannels', 'businessId'], { step: '2' }], // danh sách đơn Shopee (trang, khoảng ngày)
  ['POST', '/ecommerce/tiktok/order', ['page', 'fromDate', 'toDate', 'step', 'saleChannels', 'businessId'], { step: '2' }], // danh sách đơn TikTok
  ['POST', '/ecommerce/manage/loadseller', ['appIds[0]', 'isAppAds', 'businessId'], {}]];                                 // danh sách gian hàng (ô "Gian hàng"); chỉ gọi khi TAI=true
const TAI_KHOA = ['tab', 'act', 'shopId', 'cursor', 'status'];
const GHI = /ship|arrange|batch|print|cancel|update|set|create|delete|confirm|accept|reply|send|edit|save|submit|sync|import|export|remove|add/i;
const HOST='nhanh.vn';
const W=window,D=document,L=W.location,RD=W.Date;
if(L.host!==HOST)return'Sai trang: cần mở '+HOST;
if(/\/signin/.test(L.pathname))return'Nhanh.vn đang ở trang đăng nhập: không chạy';
if(W.__hopCat&&W.__hopCat.dung)W.__hopCat.dung();
const rST=W.setTimeout.bind(W),rSI=W.setInterval.bind(W),rCT=W.clearTimeout.bind(W),rCI=W.clearInterval.bind(W);
const HUB='https://script.google.com/macros/s/GIA_HOP_CAT/exec',GIA='https://gia.invalid/';
const MA_THU='HOPCATTHU0001';
const gio=()=>new RD().toTimeString().slice(0,8);
const LOG=[],HC={mang:[],loi:[],lark:0,hub:0,menu:[],dieuHuong:[],tieuDe:0,ban:'',kb:KICH_BAN,donThuChen:0,treo:null};
const ghiM=(r)=>{r.t=gio();HC.mang.push(r);if(HC.mang.length>500)HC.mang.shift();return r;};
const loi=(e)=>{HC.loi.push(gio()+' '+String(e&&(e.stack||e.message)||e).slice(0,400));};
let ma=W.__hopCatMa;
if(!ma){try{const r=await W.fetch('https://raw.githubusercontent.com/phanbacao/tdg-script/'+COMMIT+'/canh-don/nhanh-hoatoc.user.js',{cache:'no-store'});ma=r.ok?await r.text():'';}catch(e){loi(e);}}
const ver=((/@version\s+([\d.]+)/.exec(ma||'')||[])[1])||'';
if(!ver||ma.indexOf("const PHIEN_BAN = '"+ver+"'")<0)return'Không tải được mã nhanh-hoatoc @'+COMMIT+' (trang có thể chặn raw.githubusercontent.com: DỪNG, báo luồng chính)';
let code=ma.replace(/(const HUB_URL = ')[^']*(')/,'$1'+HUB+'$2');
if(code===ma||code.indexOf("const HUB_URL = '"+HUB+"'")<0)return'Không thay được HUB_URL trong mã '+ver+': không chạy';
HC.ban=ver;
const kho=new Map(),cl=(v)=>(v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v);
kho.set('nh_may',JSON.stringify({ten:'THU-HOP-CAT',chay:true,tai:TAI,shopee:true,tiktok:true,lazada:false,ck:CK,ckLzd:2,tu:'06:00',den:'21:00'}));
kho.set('nh_token','tok-hop-cat');
const kv=()=>{const m=new Map();return{getItem:(k)=>(m.has(k)?m.get(k):null),setItem:(k,v)=>{m.set(k,String(v));},removeItem:(k)=>{m.delete(k);},clear:()=>m.clear(),key:(i)=>[...m.keys()][i]||null,get length(){return m.size;}};};
const LS=kv(),SS=kv();
const vn=new RD(RD.now()+252e5),ph=vn.getUTCHours()*60+vn.getUTCMinutes();
const OFF=ph>=360&&ph<1245?0:RD.UTC(vn.getUTCFullYear(),vn.getUTCMonth(),vn.getUTCDate(),2)-RD.now();
class FD extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+OFF);}static now(){return RD.now()+OFF;}}
let gen=0,daDung=false;const T=new Set(),OB=new Set(),LIS=[],NODES=new Set();
const sT=(f,ms,...a)=>{const g=gen;const id=rST(()=>{T.delete(id);if(g===gen&&typeof f==='function')try{f(...a);}catch(e){loi(e);}},ms);T.add(id);return id;};
const sI=(f,ms,...a)=>{const g=gen;const id=rSI(()=>{if(g===gen)try{f(...a);}catch(e){loi(e);}},ms);T.add(id);return id;};
const cT=(id)=>{rCT(id);rCI(id);T.delete(id);};
const lis=(o)=>(t,f,op)=>{LIS.push([o,t,f,op]);o.addEventListener(t,f,op);};
const bocOb=(C)=>C&&class extends C{constructor(f){super(f);OB.add(this);}};
function dungPhien(){gen++;T.forEach(cT);OB.forEach((o)=>{try{o.disconnect();}catch(e){}});OB.clear();LIS.splice(0).forEach(([o,t,f,op])=>o.removeEventListener(t,f,op));NODES.forEach((e)=>{try{e.remove();}catch(x){}});NODES.clear();}
const gd=(x)=>HC.dieuHuong.push(gio()+' '+x);
const loc={reload:()=>gd('reload'),assign:(u)=>gd('assign '+u),replace:(u)=>gd('replace '+u),toString:()=>L.href};
['host','hostname','origin','pathname','search','protocol','port','href','hash'].forEach((k)=>Object.defineProperty(loc,k,{get:()=>L[k],set:(v)=>gd(k+'='+v)}));
const an=(u)=>u.origin+u.pathname+(u.search?'?'+[...u.searchParams.keys()].join('&'):'');
const thanForm=(o)=>{const b=o.body;if(b===undefined||b===null)return new W.URLSearchParams('');if(typeof b==='string'||b instanceof W.URLSearchParams)return new W.URLSearchParams(String(b));return null;};
function xet(m,url,q){
if(url.origin!==L.origin)return'chan:khac_nguon';
const luat=CHO.find(([mm,p])=>mm===m&&url.pathname===p);
if(!luat)return GHI.test(url.pathname)?'chan:ghi':'chan:ngoai_ds';
if(!q)return'chan:than_la';
if(TAI_KHOA.some((k)=>q.has(k)))return'chan:tai_du_lieu';
if([...q.keys(),...url.searchParams.keys()].some((k)=>luat[2].indexOf(k)<0))return'chan:ngoai_ds';
for(const k of Object.keys(luat[3]))if(q.get(k)!==luat[3][k])return'chan:ngoai_ds';
return'cho';
}
const vnChu=(t)=>new RD(t+252e5).toISOString().slice(0,19).replace('T',' ');
const lamRes=(x,chu)=>{const y=new W.Response(chu,{status:x.status,statusText:x.statusText,headers:x.headers});try{Object.defineProperty(y,'url',{value:x.url});}catch(e){}return y;};
async function chenDon(x,q){
const chu=await x.text();let j=null;try{j=JSON.parse(chu);}catch(e){}
if(j&&j.code===1&&j.data&&typeof j.data==='object'&&!Array.isArray(j.data)&&q.get('page')==='1'){
const don={channel:{sellerName:'Sơn Mộc Hương',apiOrderId:MA_THU},info:{carrierServiceTypeInfor:{id:5,name:'Hoả tốc'},statusName:'Mới',createdDateTime:vnChu(FD.now()-3e5)},
products:[{name:'TIN THU HOP CAT',quantity:1}],carrier:{shippingCarrier:'HOP CAT'}};
if(Array.isArray(j.data.result))j.data.result.push(don);else j.data.result=Object.assign({},j.data.result||{},{hopcat:don});
HC.donThuChen++;return lamRes(x,JSON.stringify(j));
}
return lamRes(x,chu);
}
let nhip=[],daTreo=false;
const fG=function(u,o){
o=o||{};let url;try{url=new URL(typeof u==='string'?u:(u&&u.url)||String(u),L.href);}catch(e){return Promise.reject(e);}
const m=String(o.method||(u&&u.method)||'GET').toUpperCase(),q=thanForm(o);
let kq=daDung?'chan:da_dung':xet(m,url,q);
if(kq==='cho'){const n=RD.now();nhip=nhip.filter((x)=>n-x<6e4);if(nhip.length>=NHIP)kq='chan:qua_nhip';else nhip.push(n);}
const r=ghiM({m,u:an(url),kq,than:q?[...q.keys()].join(','):'?'});
if(kq!=='cho')return Promise.reject(new TypeError('hộp cát chặn: '+kq));
if(KICH_BAN==='treo'&&!daTreo&&url.pathname==='/ecommerce/shopee/order'){
daTreo=true;nhip.pop();r.kq='gia:treo';const t0=RD.now();HC.treo={luc:gio(),coSignal:!!o.signal};
return new Promise((ok,rej)=>{
const huy=()=>{if(r.st)return;const s=Math.round((RD.now()-t0)/1000);r.st='huỷ sau '+s+' giây';HC.treo.huy=gio();HC.treo.giay=s;
rej((o.signal&&o.signal.reason)||new W.DOMException('The operation was aborted.','AbortError'));};
if(o.signal){if(o.signal.aborted)huy();else o.signal.addEventListener('abort',huy,{once:true});}
sT(()=>{if(!r.st){r.st='script không tự huỷ, hộp cát huỷ sau 90 giây';HC.treo.giay=-1;rej(new TypeError('treo giả: script không tự huỷ'));}},9e4);
});
}
return W.fetch(u,o).then((x)=>{r.st=x.status;
return DON_THU&&url.pathname==='/ecommerce/tiktok/order'&&x.status===200&&!/\/signin/.test(x.url)?chenDon(x,q):x;},(e)=>{r.st='lỗi '+(e&&e.message);throw e;});
};
const XR=(r)=>{
const u=String(r.url),m=String(r.method||'GET').toUpperCase();let d={};try{d=JSON.parse(r.data);}catch(e){}
const rec=ghiM({m,u:u.split('?')[0],kq:''});let tra;
if(u.indexOf(HUB)===0){
HC.hub++;rec.loai=d.loai;if(d.ma)rec.ma=d.ma;if(d.san)rec.san=d.san;if(d.shop)rec.shop=d.shop;if(d.text)rec.tin=String(d.text).slice(0,120);
tra=KICH_BAN==='hub_im'?'im':d.loai==='dang_ky'?{ok:true,token:'tok-hop-cat'}
:KICH_BAN==='hub_ban'&&(d.loai==='don_du_phong'||d.loai==='tin')?{ok:false,loi:'noi_tong_ban'}:{ok:true};
if(tra!=='im')rec.tra=JSON.stringify(tra);
}else if(u.indexOf(GIA)===0){HC.lark++;tra={code:0,msg:'success'};}
else if(/^https:\/\/raw\.githubusercontent\.com\//.test(u))tra=304;
else tra='chan';
const st=tra===304?304:200,tx=st===304?'':typeof tra==='string'?tra:JSON.stringify(tra),x={status:st,responseText:tx,response:tx,responseHeaders:'',finalUrl:u,readyState:4};
rec.kq=tra==='im'?'gia:im':tra==='chan'?'chan':'gia:'+st;
if(tra==='im')sT(()=>(r.ontimeout||r.onerror||(()=>{}))({}),Math.min(r.timeout||3e4,3e4));
else if(tra==='chan')sT(()=>r.onerror&&r.onerror({status:0}),30);
else sT(()=>{r.onload&&r.onload(x);r.onloadend&&r.onloadend(x);},30);
return{abort(){}};
};
const C=Object.create(W.console),chu1=(x)=>{if(typeof x==='string')return x;if(x instanceof Error)return'Lỗi: '+x.message;try{return JSON.stringify(x);}catch(e){return String(x);}};
['log','info','warn','error'].forEach((k)=>{C[k]=(...a)=>{
LOG.push(gio()+' '+a.map(chu1).join(' ').replace(/%c|(color|font-weight|background):[^;]*;?/g,'').slice(0,400));if(LOG.length>800)LOG.shift();
const s=typeof a[0]==='string';W.console[k](s?'🧪 '+a[0]:'🧪',...a.slice(s?1:0));};});
const de={};
const ow={fetch:fG,location:loc,localStorage:LS,sessionStorage:SS,setTimeout:sT,setInterval:sI,clearTimeout:cT,clearInterval:cT,addEventListener:lis(W),console:C,Date:FD,
open:(u)=>{gd('open '+u);return null;},alert:(x)=>{LOG.push('alert '+x);},confirm:()=>false,prompt:()=>null};
const Wp=new Proxy(W,{get(t,p){if(p in de)return de[p];if(p in ow)return ow[p];if(p==='window'||p==='self'||p==='globalThis')return Wp;if(p==='document')return Dp;
const v=Reflect.get(t,p);return typeof v==='function'&&/^[a-z]/.test(String(p))?v.bind(t):v;},set(t,p,v){de[p]=v;return true;},has(t,p){return p in de||p in t;}});
const od={createElement:(...a)=>{const e=D.createElement(...a);NODES.add(e);return e;},addEventListener:lis(D),location:loc,defaultView:Wp,
getElementById:(id)=>{for(const e of NODES){if(!e.isConnected)continue;if(e.id===id)return e;const x=e.querySelector&&e.querySelector('[id="'+id+'"]');if(x)return x;}return/^__/.test(id)?null:D.getElementById(id);}};
const Dp=new Proxy(D,{get(t,p){if(p in od)return od[p];const v=Reflect.get(t,p);return typeof v==='function'?v.bind(t):v;},
set(t,p,v){if(p==='title')HC.tieuDe++;else gd('document.'+String(p)+' (bỏ qua)');return true;}});
const XB=function(){ghiM({m:'?',u:'XMLHttpRequest',kq:'chan'});throw new Error('hộp cát chặn XMLHttpRequest');};
const GMI={script:{name:(/@name\s+(.+)/.exec(ma)||[])[1],version:ver},scriptMetaStr:ma.slice(0,ma.indexOf('==/UserScript==')+15),scriptHandler:'Tampermonkey'};
const GMC={list:(q,cb)=>cb&&cb([],undefined)};
const TS={GM_getValue:(k,d)=>(kho.has(k)?cl(kho.get(k)):d),GM_setValue:(k,v)=>{kho.set(k,cl(v));},GM_deleteValue:(k)=>{kho.delete(k);},GM_listValues:()=>[...kho.keys()],
GM_xmlhttpRequest:XR,GM_registerMenuCommand:(n)=>{HC.menu.push(n);return HC.menu.length;},GM_openInTab:(u)=>{gd('GM_openInTab '+u);return{close(){},closed:true};},GM_cookie:GMC,GM_info:GMI,
unsafeWindow:Wp,window:Wp,self:Wp,globalThis:Wp,document:Dp,location:loc,localStorage:LS,sessionStorage:SS,fetch:fG,XMLHttpRequest:XB,
setTimeout:sT,setInterval:sI,clearTimeout:cT,clearInterval:cT,console:C,Date:FD,alert:ow.alert,confirm:ow.confirm,prompt:ow.prompt,open:ow.open,
MutationObserver:bocOb(W.MutationObserver),PerformanceObserver:bocOb(W.PerformanceObserver),__TDG_NAP_CHA__:{ban:ver,cai:ver}};
code+='\n//# sourceURL=hop-cat-nhanh-'+ver+'.js';
let fn;try{fn=new Function(...Object.keys(TS),code);}catch(e){return'Trang chặn dịch mã ('+(e&&e.name)+': '+(e&&e.message)+'): DỪNG, báo luồng chính, không tìm cách vòng';}
const vals=Object.values(TS);
const bat=(e)=>{const s=String((e.error&&e.error.stack)||(e.reason&&e.reason.stack)||e.filename||'');if(s.indexOf('hop-cat-')>=0)loi(e.error||e.reason);};
W.addEventListener('error',bat);W.addEventListener('unhandledrejection',bat);
try{fn(...vals);}catch(e){loi(e);}
const nkKho=()=>{const a=kho.get('nh_log');return Array.isArray(a)?a:[];};
const docLog=()=>LOG.concat(nkKho().map((x)=>'[NK] '+new RD(x.t).toTimeString().slice(0,8)+' '+x.m));
Object.defineProperty(HC,'log',{get:docLog,enumerable:true});
W.__hopCat=Object.assign(HC,{kho,
tomTat(){const M=HC.mang,dem={},nk=nkKho(),dt=M.filter((r)=>r.ma===MA_THU);M.forEach((r)=>{dem[r.kq]=(dem[r.kq]||0)+1;});
return{ban:ver,kb:KICH_BAN,dem,hub:HC.hub,lark:HC.lark,donThuChen:HC.donThuChen,donThuQuaHub:dt.length,donThuKq:dt.map((r)=>r.t+' '+r.kq+' '+(r.tra||'')),
luot:nk.filter((x)=>/^\[THU-HOP-CAT · /.test(x.m)).length,khoa:kho.get('nh_khoa'),loiLien:kho.get('nh_loi_lien'),treo:HC.treo,
loi:HC.loi.slice(-5),chan:M.filter((r)=>/^chan/.test(r.kq)).slice(-10),dieuHuong:HC.dieuHuong.slice(-10),nhLog:nk.length,
cuoi:nk.slice(-25).map((x)=>new RD(x.t).toTimeString().slice(0,8)+' '+x.m)};},
dung(){daDung=true;dungPhien();W.removeEventListener('error',bat);W.removeEventListener('unhandledrejection',bat);return'hộp cát đã dừng';}});
return'Hộp cát chạy nhanh '+ver+' ('+KICH_BAN+(OFF?', giờ dời '+Math.round(OFF/6e4)+' phút':'')+'). Xem window.__hopCat.tomTat() sau '+(KICH_BAN==='hub_im'?'5':'4')+' phút; dừng: window.__hopCat.dung()';
})()
