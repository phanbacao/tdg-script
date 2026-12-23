(async () => {
// HỘP CÁT: chạy script canh đơn MỚI trong tab thật; không gửi tin, không ghi dữ liệu sàn, không đụng kho Tampermonkey.
const SAN = 'shopee', COMMIT = '633d56c', KICH_BAN = 'doc'; // KICH_BAN: 'doc' | 'hub_im' | 'hub_ban'
const SHOP = '';          // '' = để script tự nhận shop (Shopee hỏi shop_info); hoặc 'SMH' / 'THHX'
const NHAC_SIZE = false;  // false = tắt phần nhắc size (đọc chi tiết MỌI đơn + đường gửi tin cho khách)
const NHIP = 30;          // tối đa lượt đọc sàn thật / phút; quá thì chặn (ghi 'chan:qua_nhip')
// Danh sách ĐỌC được gọi thật: cùng nguồn + đúng phương thức + đúng đường dẫn. Mọi thứ khác: chặn, ghi lại.
const CHO = { shopee: [
  ['GET', '/api/selleraccount/shop_info/'],          // nhận shop đang đăng nhập
  ['POST', '/api/v3/order/search_order_list_index'], // tìm danh sách đơn (POST nhưng chỉ đọc)
  ['GET', '/api/v3/order/get_one_order'],            // chi tiết 1 đơn: giờ đặt, ĐVVC, món
  ['POST', '/api/v3/order/search_mass_shipment_index'], // danh sách kiện chờ bàn giao (chỉ đọc)
  ['POST', '/api/v3/logistics/can_print_waybill'],   // HỎI kiện đã in nhãn chưa (không in gì)
  ['GET', '/favicon.ico']],                          // thử trang còn trả lời trước khi "tải lại"
 tiktok: [
  ['POST', '/api/fulfillment/order/list'],           // danh sách đơn (tab cần gửi, đã huỷ, quá hạn)
  ['GET', '/favicon.ico']] };
const GHI = /ship|arrange|batch|print|cancel|update|set|create|delete|confirm|accept|reply|send|edit|save|submit/i;
const HOST={shopee:'banhang.shopee.vn',tiktok:'seller-vn.tiktok.com'}[SAN];
const W=window,D=document,L=W.location,RD=W.Date;
if(L.host!==HOST)return'Sai trang: cần mở '+HOST;
if(/nhacsize|xemchat/.test(L.hash)||/^\/(chat|webchat)/.test(L.pathname))return'Không chạy trên trang chat/gửi tin';
if(W.__hopCat&&W.__hopCat.dung)W.__hopCat.dung();
const rST=W.setTimeout.bind(W),rSI=W.setInterval.bind(W),rCT=W.clearTimeout.bind(W),rCI=W.clearInterval.bind(W);
const HUB='https://script.google.com/macros/s/GIA_HOP_CAT/exec',GIA='https://gia.invalid/';
const gio=()=>new RD().toTimeString().slice(0,8);
const LOG=[],HC={mang:[],loi:[],lark:0,hub:0,menu:[],dieuHuong:[],tieuDe:0,ban:'',kb:KICH_BAN};
const ghiM=(r)=>{r.t=gio();HC.mang.push(r);if(HC.mang.length>500)HC.mang.shift();return r;};
const loi=(e)=>{HC.loi.push(gio()+' '+String(e&&(e.stack||e.message)||e).slice(0,400));};
let ma=W.__hopCatMa;
if(!ma){try{const r=await W.fetch('https://raw.githubusercontent.com/phanbacao/tdg-script/'+COMMIT+'/canh-don/'+SAN+'.user.js',{cache:'no-store'});ma=r.ok?await r.text():'';}catch(e){loi(e);}}
const ver=((/@version\s+([\d.]+)/.exec(ma||'')||[])[1])||'';
if(!ver||ma.indexOf("const PHIEN_BAN = '"+ver+"'")<0)return'Không tải được mã '+SAN+' @'+COMMIT+' (gán window.__hopCatMa = mã rồi dán lại)';
HC.ban=ver;
const kho=new Map(),cl=(v)=>(v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v);
kho.set('bi_mat_lark',JSON.stringify({WEBHOOK_URL:GIA+'lark/don',WEBHOOK_URL_HE_THONG:GIA+'lark/he-thong',WEBHOOK_URL_QUA_HAN:GIA+'lark/qua-han',PING_URL:GIA+'ping',HUB_URL:HUB}));
kho.set('may_canh',JSON.stringify({ten:'THU-HOP-CAT',cao:true}));kho.set('hub_token','tok-hop-cat');kho.set('cn_ban_dang_chay',ver);
if(SHOP)kho.set('shop_profile',SHOP);
for(const s of['SMH','THHX']){kho.set('ls:'+SAN+'_hoatoc_state_'+s+'_nghiemthu',ver);kho.set('ls_da_chep_'+s,'1');kho.set('nhacsize_cfg_'+s,JSON.stringify({gui:false,baoLark:false}));}
const kv=()=>{const m=new Map();return{getItem:(k)=>(m.has(k)?m.get(k):null),setItem:(k,v)=>{m.set(k,String(v));},removeItem:(k)=>{m.delete(k);},clear:()=>m.clear(),key:(i)=>[...m.keys()][i]||null,get length(){return m.size;}};};
const LS=kv(),SS=kv();
const vn=new RD(RD.now()+252e5),ph=vn.getUTCHours()*60+vn.getUTCMinutes();
const OFF=ph>=480&&ph<1245?0:RD.UTC(vn.getUTCFullYear(),vn.getUTCMonth(),vn.getUTCDate(),2)-RD.now();
class FD extends RD{constructor(...a){if(a.length)super(...a);else super(RD.now()+OFF);}static now(){return RD.now()+OFF;}}
let gen=0,daDung=false,lanTai=0,moc={},daDay=false;const T=new Set(),OB=new Set(),LIS=[],NODES=new Set();
const sT=(f,ms,...a)=>{const g=gen;const id=rST(()=>{T.delete(id);if(g===gen&&typeof f==='function')try{f(...a);}catch(e){loi(e);}},ms);T.add(id);return id;};
const sI=(f,ms,...a)=>{const g=gen;const id=rSI(()=>{if(g===gen)try{f(...a);}catch(e){loi(e);}},ms);T.add(id);return id;};
const cT=(id)=>{rCT(id);rCI(id);T.delete(id);};
const lis=(o)=>(t,f,op)=>{LIS.push([o,t,f,op]);o.addEventListener(t,f,op);};
const bocOb=(C)=>C&&class extends C{constructor(f){super(f);OB.add(this);}};
function dungPhien(){gen++;T.forEach(cT);OB.forEach((o)=>{try{o.disconnect();}catch(e){}});OB.clear();LIS.splice(0).forEach(([o,t,f,op])=>o.removeEventListener(t,f,op));NODES.forEach((e)=>{try{e.remove();}catch(x){}});NODES.clear();}
const gd=(x)=>HC.dieuHuong.push(gio()+' '+x),dh=(x)=>{gd(x);if(x==='reload'&&!daDung&&lanTai<3){lanTai++;rST(()=>{if(!daDung){dungPhien();chay();}},1500);}};
const loc={reload:()=>dh('reload'),assign:(u)=>dh('assign '+u),replace:(u)=>dh('replace '+u),toString:()=>L.href};
['host','hostname','origin','pathname','search','protocol','port','href','hash'].forEach((k)=>Object.defineProperty(loc,k,{get:()=>L[k],set:(v)=>dh(k+'='+v)}));
const an=(u)=>u.origin+u.pathname+(u.search?'?'+[...u.searchParams.keys()].join('&'):'');
let nhip=[];
const fG=function(u,o){
o=o||{};let url;try{url=new URL(typeof u==='string'?u:(u&&u.url)||String(u),L.href);}catch(e){return Promise.reject(e);}
const m=String(o.method||(u&&u.method)||'GET').toUpperCase(),cung=url.origin===L.origin;
let kq=daDung?'chan:da_dung':!cung?'chan:khac_nguon':CHO[SAN].some(([mm,p])=>mm===m&&url.pathname===p)?'cho':GHI.test(url.pathname)?'chan:ghi':'chan:ngoai_ds';
if(kq==='cho'){const n=RD.now();nhip=nhip.filter((x)=>n-x<6e4);if(nhip.length>=NHIP)kq='chan:qua_nhip';else nhip.push(n);}
const r=ghiM({m,u:an(url),kq});
if(kq!=='cho')return Promise.reject(new TypeError('hộp cát chặn: '+kq));
return W.fetch(u,o).then((x)=>{r.st=x.status;return x;},(e)=>{r.st='lỗi '+(e&&e.message);throw e;});
};
const XR=(r)=>{
const u=String(r.url),m=String(r.method||'GET').toUpperCase();let d={};try{d=JSON.parse(r.data);}catch(e){}
const rec=ghiM({m,u:u.split('?')[0],kq:''});let tra;
if(u.indexOf(HUB)===0){
HC.hub++;rec.loai=d.loai;if(d.text)rec.tin=String(d.text).slice(0,90);
tra=KICH_BAN==='hub_im'?'im':d.loai==='dang_ky'?{ok:true,token:'tok-hop-cat',main:true}:d.loai==='song'?{ok:true,kt:FD.now()}
:d.loai==='tin'&&KICH_BAN==='hub_ban'?{ok:false,loi:'noi_tong_ban'}:{ok:true};
}else if(u.indexOf(GIA+'lark/')===0){HC.lark++;const chu=(o)=>(typeof o==='string'?o:o&&typeof o==='object'?Object.values(o).map(chu).join(' '):'');rec.tin=chu(d).replace(/\s+/g,' ').slice(0,200);tra={code:0,msg:'success'};}
else if(u.indexOf(GIA+'ping')===0)tra='OK';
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
MutationObserver:bocOb(W.MutationObserver),PerformanceObserver:bocOb(W.PerformanceObserver),__TDG_NAP_CHA__:{ban:ver,cai:ver},__HC_MOC:(o)=>{moc=o;}};
let code=ma;const i=code.lastIndexOf('})();');
code=code.slice(0,i)+";try{__HC_MOC({dayHangCho:typeof dayHangCho!=='undefined'?dayHangCho:null})}catch(e){}\n"+code.slice(i);
if(!NHAC_SIZE)code=code.replace(/(const NS = \{\s*BAT: )true/,'$1false');
code+='\n//# sourceURL=hop-cat-'+SAN+'-'+ver+'.js';
const fn=new Function(...Object.keys(TS),code),vals=Object.values(TS);
const bat=(e)=>{const s=String((e.error&&e.error.stack)||(e.reason&&e.reason.stack)||e.filename||'');if(s.indexOf('hop-cat-')>=0)loi(e.error||e.reason);};
W.addEventListener('error',bat);W.addEventListener('unhandledrejection',bat);
function dayTinThu(){
if(daDay||KICH_BAN==='doc')return;const s=kho.get('shop_profile');if(!s)return;daDay=true;
const k='ls:'+SAN+'_hoatoc_hangcho_'+s;let a=[];try{a=JSON.parse(kho.get(k)||'[]');}catch(e){}
a.push({id:FD.now()+'-hopcat',text:'1 đơn hoả tốc '+s+' (THỬ HỘP CÁT): TIN THU HOP CAT',thu:0,dich:'don'});kho.set(k,JSON.stringify(a));
HC.tinThu=gio()+' đã đẩy vào '+k;try{moc.dayHangCho&&moc.dayHangCho();}catch(e){loi(e);}
}
function chay(){moc={};try{fn(...vals);}catch(e){loi(e);}sT(dayTinThu,6e4);}
chay();
const docLog=()=>{const nk=[];kho.forEach((v,k)=>{if(/^nhatky_7ngay/.test(k))try{(JSON.parse(v).ds||[]).forEach((x)=>nk.push('[NK] '+new RD(x[0]).toTimeString().slice(0,8)+' '+x[1]));}catch(e){}});return LOG.concat(nk);};
Object.defineProperty(HC,'log',{get:docLog,enumerable:true});
W.__hopCat=Object.assign(HC,{kho,
tomTat(){const M=HC.mang,dem={},thu=(r)=>/TIN THU HOP CAT/.test(r.tin||'');M.forEach((r)=>{dem[r.kq]=(dem[r.kq]||0)+1;});
return{ban:ver,kb:KICH_BAN,dem,lark:HC.lark,hub:HC.hub,tinThu:HC.tinThu,tinThuQuaHub:M.filter((r)=>r.loai==='tin'&&thu(r)).length,tinThuQuaLark:M.filter((r)=>!r.loai&&thu(r)).length,
loi:HC.loi.slice(-5),chan:M.filter((r)=>/^chan/.test(r.kq)).slice(-10),dieuHuong:HC.dieuHuong.slice(-10),cuoi:docLog().slice(-25)};},
dung(){daDung=true;dungPhien();W.removeEventListener('error',bat);W.removeEventListener('unhandledrejection',bat);return'hộp cát đã dừng';}});
return'Hộp cát chạy '+SAN+' '+ver+' ('+KICH_BAN+(OFF?', giờ dời '+Math.round(OFF/6e4)+' phút':'')+'). Xem window.__hopCat.tomTat() sau 2–7 phút; dừng: window.__hopCat.dung()';
})()
