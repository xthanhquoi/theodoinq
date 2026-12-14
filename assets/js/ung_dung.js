(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
function h(tag,attrs){const e=document.createElement(tag);if(attrs){for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='value')e.value=v;else if(k.slice(0,2)==='on'&&typeof v==='function')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':String(v));}}
  const kids=[].slice.call(arguments,2).flat(Infinity);for(const c of kids){if(c==null||c===false||c==='')continue;e.append(c.nodeType?c:String(c));}return e;}

const NHOM=[{id:'XD',ten:'Xây dựng Đảng và hệ thống chính trị'},{id:'KT',ten:'Kinh tế'},{id:'XH',ten:'Văn hóa - Xã hội'},{id:'QP',ten:'Quốc phòng - An ninh'}];
const TT={dat:{ten:'Đạt, vượt',muc:1},dung:{ten:'Đúng tiến độ',muc:2},cham:{ten:'Chậm tiến độ',muc:3},nguy:{ten:'Nguy cơ không đạt',muc:4},chua_dg:{ten:'Chưa đánh giá',muc:0},chua_cn:{ten:'Chưa cập nhật',muc:0}};
const DS_TT=['dat','dung','cham','nguy','chua_dg','chua_cn'];
/* Ký hiệu trạng thái (✓ đạt, ↗ đúng tiến độ, ! chậm, ✕ nguy cơ, – chưa đánh giá): vẽ bằng nét SVG để giống nhau trên mọi máy */
const KH_TT={dat:'M-4.3 .3l2.8 2.8 5.8-6.1',dung:'M-3.5 3.5l7-7M-1.2-3.6h4.8v4.8',cham:'M0-4.6v5.2M0 4v.3',nguy:'M-3.4-3.4l6.8 6.8M3.4-3.4l-6.8 6.8',chua_dg:'M-3.6 0h7.2',chua_cn:'M-3.6 0h7.2'};
const VIEWS=[['trang-chu','Trang chủ'],['tong-quan','Tổng quan'],['thuong-xuyen','Chỉ tiêu xét thường xuyên'],['dau-moi','Theo đầu mối'],['chi-dao','Chỉ đạo, điều hành'],['nhiem-vu','Nhiệm vụ'],['danh-sach','Danh sách chỉ số'],['cap-nhat','Cập nhật số liệu'],['quan-tri','Quản trị'],['huong-dan','Hướng dẫn']];
const KH_HIEU={'>=':'≥','>':'>','<':'<','<=':'≤'};
const KIEU=[['luyke','Cộng dồn trong năm'],['muc','So với ngưỡng'],['dinhtinh','Định tính']];
const S={db:null,u:null,dl:null,uid:null,tenToi:'',owner:false,ghi:null,nhomct:new Map(),ct:new Map(),dv:new Map(),cfg:{},kq:new Map(),cd:new Map(),
  san:{},cham:false,loi:'',view:'',cuonToi:null,ky:null,kyChon:false,kyNhap:null,dvNhap:null,nhap:{},cdNhap:{},ten:{},loc:{nhom:'',tt:'',dv:'',q:''},mo:{},choVe:false,namQT:'2026',
  ctMo:null,locDS:{q:'',lv:'',tt:'',dv:[]},locDSLai:null,tc:null,tcChay:false,hieuUng:null,lichSu:[],boQuaLS:false,cuon:[]};

function lsGet(k){try{return localStorage.getItem('ctnq_'+k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem('ctnq_'+k,v);}catch(e){}}
const pad=n=>String(n).padStart(2,'0');
const NF=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2});
function so(v){return (typeof v!=='number'||!isFinite(v))?'—':NF.format(v);}
function pt(x){return (typeof x!=='number'||!isFinite(x))?'—':NF.format(Math.round(x*1000)/10)+'%';}
/* Kỳ theo lịch = tháng liền trước (ngày 01/12 mở kỳ tháng 11). Quản trị mở trước được đến kỳ S.cfg.mo_den (nhập sớm, ước thực hiện cả năm).
   kyHH() = kỳ cần nhập: kỳ đầu tiên chưa khóa sổ, tính từ kỳ theo lịch đến kỳ mở xa nhất. */
function kyLich(){const d=new Date();let y=d.getFullYear(),m=d.getMonth();if(m===0){y-=1;m=12;}return y+'-'+pad(m);}
function kySau(k){let y=+k.slice(0,4),m=+k.slice(5)+1;if(m>12){m=1;y+=1;}return y+'-'+pad(m);}
function kyKhoaCuoi(){const k=(S.cfg&&S.cfg.khoa)||{};let c='';for(const x in k)if(k[x]&&/^\d{4}-\d{2}$/.test(x)&&x>c)c=x;return c;}
function kyMoDen(){const l=kyLich(),m=S.cfg&&S.cfg.mo_den,kc=kyKhoaCuoi();let r=l;if(typeof m==='string'&&/^\d{4}-\d{2}$/.test(m)&&m>r)r=m;if(kc>r)r=kc;return r;}
function kyHH(){const l=kyLich(),cuoi=kyMoDen();let k=l;while(k<cuoi&&khoa(k))k=kySau(k);return k;}
const tenKy=k=>'Tháng '+(+k.slice(5))+'/'+k.slice(0,4);
function ngayCuoi(k){const y=+k.slice(0,4),m=+k.slice(5);return pad(new Date(y,m,0).getDate())+'/'+pad(m)+'/'+y;}
function thangSau(k){let y=+k.slice(0,4),m=+k.slice(5)+1;if(m>12){m=1;y+=1;}return pad(m)+'/'+y;}
function dsKy(){const hh=kyMoDen(),out=[];for(let y=2026;y<=2030;y++)for(let m=1;m<=12;m++){const k=y+'-'+pad(m);if(k>hh)return out.length?out:['2026-01'];out.push(k);}return out;}
function thoiGian(iso){if(!iso)return '';const d=new Date(iso);if(isNaN(d))return '';return pad(d.getHours())+':'+pad(d.getMinutes())+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();}
function boDau(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();}
const catNgan=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s;};
function xmlEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

const dsCT=()=>[...S.nhomct.values()].sort((a,b)=>(a.so||0)-(b.so||0));
const csCua=id=>[...S.ct.values()].filter(m=>m.ct===id).sort((a,b)=>(a.tt||0)-(b.tt||0));
function dsCS(){const out=[];dsCT().forEach(c=>out.push(...csCua(c.id)));S.ct.forEach(m=>{if(!S.nhomct.has(m.ct))out.push(m);});return out;}
const dsDV=()=>[...S.dv.values()].sort((a,b)=>(a.tt||0)-(b.tt||0));
function tenDV(id){const d=S.dv.get(id);return d?d.ten:(id?'Đơn vị không còn trong danh sách':'Chưa phân công');}
function khNam(m,nam){const v=m&&m.kh?m.kh[nam]:null;return (typeof v==='number'&&isFinite(v))?v:null;}
const kq=(ma,ky)=>S.kq.get(ky+'__'+ma)||null;
const khoa=ky=>!!(S.cfg.khoa&&S.cfg.khoa[ky]);
const quanTri=()=>S.owner;
const coGhi=()=>S.ghi!==false;
const tatCaSan=()=>['nhomct','chitieu','donvi','ketqua','chidao','cauhinh'].every(k=>S.san[k]);
function dvtSau(m){return m.dvt==='%'?'%':(m.dvt?' '+m.dvt:'');}

/* ---------- Đánh giá ---------- */
function coSo(m,r){return !!r&&(m.kieu==='dinhtinh'?(r.dat==='dat'||r.dat==='chua_dat'):(typeof r.gt==='number'&&isFinite(r.gt)));}
function layGT(m,ky,chiKyNay){const r0=kq(m.id,ky);if(coSo(m,r0))return {r:r0,ky:ky,cu:false,r0:r0};
  if(!chiKyNay){const y=ky.slice(0,4);for(let i=+ky.slice(5)-1;i>=1;i--){const k=y+'-'+pad(i),r=kq(m.id,k);if(coSo(m,r))return {r:r,ky:k,cu:true,r0:r0};}}
  return {r:null,ky:null,cu:false,r0:r0};}
function danhGia(m,ky,chiKyNay){
  const g=layGT(m,ky,chiKyNay);
  if(!g.r)return {st:(g.r0||m.cuoi_nam)?'chua_dg':'chua_cn',g:g,tl:null};
  if(m.kieu==='dinhtinh')return {st:g.r.dat==='dat'?'dat':'nguy',g:g,tl:null};
  const nam=g.ky.slice(0,4),thang=+g.ky.slice(5),kh=khNam(m,nam),v=g.r.gt,ss=m.ss||'>=';
  if(kh==null)return {st:'chua_dg',g:g,tl:null};
  if(m.kieu==='luyke'){const tl=kh>0?v/kh:1;let st;if(v>=kh)st='dat';else if(kh<=3)st=thang<=9?'cham':'nguy';else{const e=thang/12;st=tl>=e?'dung':(tl>=0.8*e?'cham':'nguy');}return {st:st,g:g,tl:tl,mong:thang/12};}
  const dat=ss==='>='?v>=kh:ss==='>'?v>kh:ss==='<='?v<=kh:v<kh;
  const tl=(ss==='<'||ss==='<=')?(v>0?kh/v:1):(kh>0?v/kh:1);
  return {st:dat?'dat':(tl>=0.95?'cham':'nguy'),g:g,tl:tl};
}
function danhGiaCT(c,ky,chiKyNay){const ds=csCua(c.id).map(m=>({m:m,d:danhGia(m,ky,chiKyNay)}));const co=ds.filter(x=>TT[x.d.st].muc>0);let st;
  if(!co.length)st=ds.some(x=>x.d.st==='chua_cn')?'chua_cn':'chua_dg';
  else{st=co.reduce((a,x)=>TT[x.d.st].muc>TT[a].muc?x.d.st:a,'dat');if(st==='dat'&&co.length<ds.length)st='dung';}
  return {st:st,ds:ds};}
function dem(a){const o={};DS_TT.forEach(k=>{o[k]=0;});a.forEach(s=>{o[s]++;});return o;}
function chiTieuChu(m,nam){if(m.kieu==='dinhtinh')return m.mo_ta_kh||'Đạt yêu cầu';const kh=khNam(m,nam);if(kh==null)return 'chưa có chỉ tiêu năm '+nam;
  if(m.kieu==='luyke')return so(kh)+dvtSau(m);return KH_HIEU[m.ss||'>=']+' '+so(kh)+dvtSau(m);}
function giaTriChu(m,r){if(!r)return '';if(m.kieu==='dinhtinh')return r.dat==='dat'?'Đạt':r.dat==='chua_dat'?'Chưa đạt':'Chưa đánh giá';
  return (typeof r.gt==='number')?so(r.gt)+(m.dvt==='%'?'%':''):'Chưa có số liệu';}
function moTaTL(m,d){if(!d.g.r||m.kieu==='dinhtinh'||d.tl==null)return '';const kh=khNam(m,d.g.ky.slice(0,4)),v=d.g.r.gt,ss=m.ss||'>=';
  if(m.kieu==='muc'&&m.dvt==='%'&&ss!=='>='){const c=Math.round((v-kh)*100)/100;return (c>=0?'cao hơn':'thấp hơn')+' ngưỡng '+NF.format(Math.abs(c))+' điểm %';}
  if(ss==='<'||ss==='<=')return '';return 'đạt '+pt(v/kh)+' chỉ tiêu năm';}
function chip(st){return h('span',{class:'tt '+st},TT[st].ten);}
function chiDaoMoi(ctId){let b=null;S.cd.forEach(c=>{if(c.ct===ctId&&(!b||(c.luc||'')>(b.luc||'')))b=c;});return b;}
/* Kỳ mặc định để xem: không vượt quá max(tháng liền trước, kỳ mới nhất đã khóa sổ) – kỳ mở trước chưa khóa sổ (ước thực hiện) không thành mặc định. */
function kyMacDinh(){const l=kyLich(),kc=kyKhoaCuoi(),K=window.KHO_NQ,km=K&&K.khach&&K.congKhaiTT?K.congKhaiTT.kyMo||'':'',hh=km&&km>(kc>l?kc:l)?km:(kc>l?kc:l),coDL=k=>{for(const r of S.kq.values())if(r.ky===k&&(typeof r.gt==='number'||r.dat))return true;return false;};
  if(coDL(hh))return hh;const ks=[...new Set([...S.kq.values()].map(r=>r.ky))].filter(k=>k&&k<=hh).sort();return ks.length?ks[ks.length-1]:hh;}

/* ---------- Tên người ---------- */
async function giaiTen(){if(!S.u)return;const ids=new Set();S.kq.forEach(r=>{if(r.nguoi)ids.add(r.nguoi);(Array.isArray(r.ls)?r.ls:[]).forEach(x=>{if(x&&x.nguoi)ids.add(x.nguoi);});});S.cd.forEach(c=>{if(c.nguoi)ids.add(c.nguoi);});
  const can=[...ids].filter(i=>!(i in S.ten));if(!can.length)return;
  try{const ps=await S.u.profiles(can);let doi=false;can.forEach(id=>{const n=(ps&&ps[id]&&ps[id].name)||'';if(S.ten[id]!==n){S.ten[id]=n;doi=true;}});if(doi)henVe();}catch(e){can.forEach(id=>{S.ten[id]='';});}}
function tenNguoi(id){if(!id)return '';const t=S.tk&&S.tk.get(id);return S.ten[id]||(t&&t.ten)||(id===S.uid?(S.tenToi||'Bạn'):'Thành viên');}

/* ---------- Thông báo ---------- */
let hgToast=null;
function bao(msg,loai){const t=$('#toast');clearTimeout(hgToast);t.className='toast'+(loai?' '+loai:'');t.setAttribute('role',loai==='loi'?'alert':'status');
  t.replaceChildren(...[loai==='xong'?h('span',{class:'toast-kh',html:SV('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}):null,h('span',{class:'toast-chu'},msg),h('button',{class:'toast-dong',type:'button','aria-label':'Đóng thông báo',html:ICON.dong,onclick:()=>{clearTimeout(hgToast);t.hidden=true;}})].filter(Boolean));
  t.hidden=false;const hen=()=>{clearTimeout(hgToast);hgToast=setTimeout(()=>{t.hidden=true;},loai==='loi'?12000:5000);};hen();t.onmouseenter=()=>clearTimeout(hgToast);t.onmouseleave=hen;}
function loiGhi(e){const c=e&&e.code;if(TK()){loiGhiTK(e);return;}
  if(c==='invalid_argument'){if(S.ghi!==true){S.ghi=false;bao('Chế độ xem không lưu số liệu. Bấm nút chế độ trên thanh tiêu đề, chọn Cập nhật số liệu.','loi');henVe();}else bao('Chưa lưu được: mục này chỉ chế độ Quản trị được sửa.','loi');}
  else bao('Chưa lưu được trên máy này. Thử lại; nếu vẫn lỗi, kiểm tra trình duyệt có cho lưu dữ liệu trang web hay không.','loi');}
function thongBao(td,nd,hinh){const a=hinh?anhTT(hinh):null;return h('section',{class:'khoi tb'+(a?' tb-hinh':'')},a,h('h2',null,td),h('p',{class:'phu'},nd));}
/* Khung xương khi đang tải: đúng chỗ thẻ số và vòng chỉ tiêu, tránh xô lệch khi số liệu hiện ra */
function khungXuong(){return h('div',{class:'man xuong',role:'status','aria-live':'polite'},h('span',{class:'an-chu'},'Đang tải danh mục chỉ tiêu và số liệu…'),
  h('div',{class:'the-so-luoi'},[0,1,2,3,4,5].map(()=>h('div',{class:'x-o x-the'}))),h('div',{class:'x-o x-lon'}));}
function thongBaoNho(t){return h('p',{class:'khoi tb-nho'},t);}
function nutXoa(nhan,fn){const b=h('button',{class:'nut-lk nguy-lk',type:'button'},nhan);let cho=false,hg=null;
  b.addEventListener('click',async()=>{if(!cho){cho=true;b.textContent='Bấm lần nữa để xác nhận';hg=setTimeout(()=>{cho=false;b.textContent=nhan;},4000);return;}clearTimeout(hg);b.disabled=true;try{await fn();}finally{b.disabled=false;}});return b;}

/* ---------- Vẽ ---------- */
let hgVe=null;
function henVe(){if(hgVe)return;hgVe=setTimeout(()=>{hgVe=null;ve();},40);}
function dangGo(){const a=document.activeElement;return !!(a&&a.closest&&a.closest('[data-giu]')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}
document.addEventListener('focusout',()=>{if(S.choVe)setTimeout(()=>{if(S.choVe&&!dangGo()){S.choVe=false;ve();}},0);});
function ve(){
  if(document.body.classList.contains('man-tk'))return; // đang hiện màn hình đăng nhập (bản có tài khoản)
  if(dangGo()){S.choVe=true;return;}
  if(!S.kyChon||!S.ky)S.ky=kyMacDinh();
  const moi=S.view!==S.viewVe;
  /* Đổi màn hình: chuyển cảnh mờ chéo 0,2 giây (trình duyệt hỗ trợ View Transitions); không thì đổi ngay như cũ */
  if(moi&&S.viewVe!=null&&document.startViewTransition&&!giamCD()&&!document.hidden){try{let xong=false;const vt=document.startViewTransition(()=>{if(xong)return;xong=true;veNgay(moi);});
    /* Hiệu ứng bị bỏ qua (bấm nhanh, ẩn trang) là bình thường: không báo lỗi ra bảng điều khiển */
    ['ready','finished','updateCallbackDone'].forEach(k=>{try{vt[k]&&vt[k].catch(()=>{});}catch(e){}});
    /* Trang hiện nhưng trình duyệt không vẽ khung hình (cửa sổ bị che, khung nhúng): sau 0,3 giây đổi màn hình ngay, bỏ hiệu ứng */
    setTimeout(()=>{if(xong)return;xong=true;try{vt.skipTransition();}catch(e){}veNgay(moi);},300);return;}catch(e){}}
  veNgay(moi);}
function veNgay(moi){
  veNguoiXem();capNhatTieuDe();veChan();dungCuon();
  const main=$('#noi-dung');S.viewVe=S.view;
  if(S.locMo&&S.view!=='danh-sach'){S.locMo=false;if($('#lop').hidden)document.body.classList.remove('khoa-cuon');}
  const v=veView(),tb=S.db?thanhThayDoi():null;
  main.replaceChildren(...(tb?[tb,v]:[v]));
  main.classList.remove('vao-keo','vao-mo','hieu-ung');
  if(moi){void main.offsetWidth;main.classList.add('hieu-ung');}
  if(S.hieuUng==='keo'||S.hieuUng==='mo'){void main.offsetWidth;main.classList.add(S.hieuUng==='mo'?'vao-mo':'vao-keo');}
  S.hieuUng=null;
  veDieuHuong(moi);veLop();batCuon();theBang(main);if(moi&&!(S.daDem||(S.daDem={}))[S.view]){S.daDem[S.view]=1;demLen(main);}
  giaiTen();if(TK())lamMoiHopTK();
}
/* Chế độ làm việc trên máy (bản GitHub): Xem | Cập nhật số liệu, ghi ý kiến | Quản trị */
const TEN_VAI={xem:'Chế độ xem',capnhat:'Cập nhật số liệu',quantri:'Quản trị'},VAI_NGAN={xem:'Xem',capnhat:'Cập nhật',quantri:'Quản trị'};
function veNguoiXem(){const el=$('#nguoi-xem'),K=window.KHO_NQ;if(!K||!S.db){el.hidden=true;return;}if(K.taiKhoan){veChipTK(el);return;}
  const v=K.vai,t=TEN_VAI[v]||TEN_VAI.xem;el.className='che-do '+v;el.replaceChildren(h('i'),h('span',{class:'cdl-dai'},(K.nguoi.ten&&v!=='xem'?K.nguoi.ten+' · ':'')+t),h('span',{class:'cdl-ngan'},VAI_NGAN[v]||'Xem'));
  el.title=t+' – bấm để đổi chế độ làm việc trên máy này';el.setAttribute('aria-label',el.title);el.hidden=false;}
const NAV=[['trang-chu','Trang chủ','nha'],['tong-quan','Tổng quan','tongquan'],['thuong-xuyen','Thường xuyên','thuongxuyen'],['dau-moi','Đầu mối','daumoi'],['chi-dao','Chỉ đạo','chidao'],['nhiem-vu','Nhiệm vụ','nhiemvu'],['danh-sach','Danh sách','danhsach'],['cap-nhat','Cập nhật','capnhat'],['quan-tri','Quản trị','quantri'],['huong-dan','Hướng dẫn','huongdan']];
function veDieuHuong(moi){const k=$('#dh-nav-k');if(!k)return;const qt=String(quanTri())+String(TK())+String(khach());
  if(!k.childElementCount||k.dataset.qt!==qt){k.dataset.qt=qt;k.replaceChildren(...NAV.filter(x=>(x[0]!=='quan-tri'||quanTri())&&(x[0]!=='nhiem-vu'||(TK()&&!khach()))&&(x[0]!=='cap-nhat'||!khach())).map(x=>h('a',{href:'#'+x[0],'data-v':x[0],html:ICON[x[2]]+'<span>'+x[1]+'</span><i class="gach" aria-hidden="true"></i>'})));}
  let cur=null;k.querySelectorAll('a').forEach(a=>{if(a.dataset.v===S.view){a.setAttribute('aria-current','page');cur=a;}else a.removeAttribute('aria-current');});
  if(moi&&cur&&k.scrollWidth>k.clientWidth+2){const l=cur.offsetLeft,w=cur.offsetWidth;k.scrollLeft=Math.max(0,l-k.clientWidth/2+w/2);}}
function veChan(){const el=$('#chan-dl'),K=window.KHO_NQ;if(!el||!K)return;
  if(K.taiKhoan&&K.khach){const ck=K.congKhaiTT||{};el.textContent='Số liệu công khai'+(ck.kyCuoi?' đến hết '+tenKy(ck.kyCuoi).toLowerCase()+(ck.kyMo?' (đã khóa sổ)':''):'')+(ck.kyMo?(ck.kyCuoi?'; ':': ')+(ck.kyCuoi&&kySau(ck.kyCuoi)!==ck.kyMo?'các tháng sau đến hết ':'')+tenKy(ck.kyMo).toLowerCase()+' đang cập nhật, chưa khóa sổ':'')+(ck.luc?' · công khai lúc '+thoiGian(ck.luc):'');return;}
  if(K.taiKhoan){const lc=lanCapNhat();el.textContent='Dữ liệu trực tuyến'+(lc?' · cập nhật lần cuối '+thoiGian(lc):'');return;}const pb=K.phienBan()||{};
  el.textContent=pb.luc?'Số liệu chung đóng gói lúc '+thoiGian(pb.luc)+(K.daMaHoa()?' · đã mã hóa':''):'Số liệu chung: bản ban đầu';}
function thanhThayDoi(){const K=window.KHO_NQ;if(!K||K.vai==='xem')return null;const n=K.soThayDoi(),luu=K.luuDuoc();
  if(!n&&luu)return null;
  if(!luu)return h('div',{class:'thanh-td'},h('b',null,'Trình duyệt này không cho lưu dữ liệu trên máy.'),h('span',null,'Số liệu vừa nhập sẽ mất khi đóng trang; tải tệp gửi Ban Xây dựng Đảng ngay sau khi nhập.'));
  if(K.vai==='quantri')return h('div',{class:'thanh-td'},h('span',null,'Máy này có ',h('b',null,n+' thay đổi'),' chưa đưa lên trang chung (chỉ máy này thấy).'),h('div',{class:'xuat'},h('a',{class:'nut-nho',href:'#quan-tri'},'Đưa lên trang chung')));
  const g=K.dsThayDoi().filter(x=>/^(ketqua|chidao)\//.test(x.p)).length;if(!g)return null;
  return h('div',{class:'thanh-td'},h('span',null,'Máy này có ',h('b',null,g+' số liệu, ý kiến'),' chưa gửi Ban Xây dựng Đảng (chỉ máy này thấy).'),h('div',{class:'xuat'},h('button',{class:'nut-nho',type:'button',onclick:taiTepGui},'Tải tệp gửi')));}
async function taiTepGui(){const K=window.KHO_NQ,t=K&&K.tepGui();if(!t){bao('Chưa có số liệu nào chờ gửi.');return;}
  try{await K.luuTep(t.blob,t.ten);bao('Đã tải tệp '+t.ten+' ('+t.so+' mục). Gửi tệp này cho Ban Xây dựng Đảng qua Zalo hoặc thư điện tử.');}catch(e){bao('Trình duyệt chưa cho tải tệp.','loi');}}
function demLen(root){let giam=giamCD();if(giam)return;
  root.querySelectorAll('.ts-so').forEach(el=>{const t=el.textContent.trim(),m=/^(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(%?)$/.exec(t);if(!m)return;
    const thap=m[2]?m[2].length-1:0,v=Number(m[1].replace(/\./g,'')+(m[2]?'.'+m[2].slice(1):''));if(!isFinite(v)||v<=0)return;
    const f=new Intl.NumberFormat('vi-VN',{minimumFractionDigits:thap,maximumFractionDigits:thap}),t0=performance.now(),dai=Math.min(600,350+v*8);
    const buoc=now=>{if(!el.isConnected)return;const p=Math.min(1,(now-t0)/dai),e=1-Math.pow(1-p,3);el.textContent=p<1?f.format(v*e)+m[3]:t;if(p<1)requestAnimationFrame(buoc);};
    el.textContent=f.format(0)+m[3];requestAnimationFrame(buoc);setTimeout(()=>{if(el.isConnected)el.textContent=t;},dai+400);});}
function veView(){
  if(S.loi==='khong_vien')return thongBao('Chưa nạp được bộ phận dữ liệu của trang','Thiếu tệp assets/js/kho_du_lieu.js. Kiểm tra lại bộ tệp đã tải lên GitHub (giữ nguyên cấu trúc thư mục).','trang_thai_mat_mang');
  if(S.loi==='khong_db')return thongBao('Chưa đọc được tệp số liệu','Trang chưa đọc được tệp data/du_lieu.js. Kiểm tra tệp đã được tải lên đúng thư mục data của kho GitHub; nếu vừa thay tệp, chờ 1 - 2 phút rồi tải lại trang.','trang_thai_mat_mang');
  if(!S.nhomct.size&&!S.ct.size&&!(TK()&&quanTri()&&S.view==='quan-tri')){if(!tatCaSan())return S.cham?thongBao('Chưa nhận được dữ liệu','Chưa nhận được dữ liệu từ máy chủ. Số liệu sẽ hiện khi kết nối ổn định; kiểm tra mạng rồi tải lại trang.','trang_thai_mat_mang'):khungXuong();
    const tb=thongBao('Chưa có danh mục chỉ tiêu',TK()&&quanTri()?'Cơ sở dữ liệu chưa có danh mục 16 chỉ tiêu. Vào Quản trị → Cơ sở dữ liệu, bấm “Dùng tệp số liệu đi kèm trang” để nạp danh mục và số liệu ban đầu.':'Quản trị trang cần nạp danh mục chỉ tiêu Nghị quyết trước khi các đầu mối cập nhật số liệu.','trang_thai_trong');
    if(TK()&&quanTri())tb.append(h('div',{class:'hang-chon'},h('a',{class:'nut-chinh',href:'#quan-tri',html:ICON.quantri+'<span>Mở Quản trị</span>'})));return tb;}
  const kq0=S.cham&&!tatCaSan()?thongBaoNho('Kết nối chậm: một phần số liệu có thể chưa phải bản mới nhất.'):null;
  if(khach()&&(S.view==='cap-nhat'||S.view==='nhiem-vu'||S.view==='quan-tri')){const tb=thongBao('Mục dành cho cán bộ có tài khoản','Cập nhật số liệu, ghi ý kiến chỉ đạo, giao và báo cáo nhiệm vụ, quản trị trang cần đăng nhập bằng tài khoản do Ban Xây dựng Đảng cấp. Người xem chung theo dõi số liệu công khai ở các mục Trang chủ, Tổng quan, Danh sách chỉ số.','trang_thai_khoa_so');tb.append(h('div',{class:'hang-chon'},nutDangNhap()));return tb;}
  let v;
  switch(S.view){case 'tong-quan':v=veTongQuan();break;case 'thuong-xuyen':v=veThuongXuyen();break;case 'dau-moi':v=veDauMoi();break;
    case 'chi-dao':v=veChiDao();break;case 'nhiem-vu':v=veNhiemVu();break;case 'danh-sach':v=veDanhSach();break;
    case 'cap-nhat':v=h('div',{class:'man'},manDau('Cập nhật số liệu chỉ tiêu Nghị quyết',false),veCapNhat());break;
    case 'quan-tri':v=h('div',{class:'man'},manDau('Quản trị trang',false),quanTri()?veQuanTri():TK()?thongBao('Mục dành cho Ban Xây dựng Đảng','Chỉ tài khoản Quản trị (Ban Xây dựng Đảng) dùng mục này: cấp, khóa tài khoản; sửa danh mục chỉ tiêu, đầu mối; khóa sổ; nạp, sao lưu dữ liệu; xem nhật ký thay đổi.'):thongBao('Mục dành cho Ban Xây dựng Đảng','Nhận tệp số liệu của các đầu mối, sửa danh mục chỉ tiêu, đầu mối phụ trách, khóa sổ kỳ và đóng gói số liệu để đưa lên trang chung. Bấm nút chế độ trên thanh tiêu đề, chọn Quản trị.'));break;
    case 'huong-dan':v=h('div',{class:'man'},manDau('Hướng dẫn sử dụng',false),veHuongDan());break;default:v=veTrangChu();}
  return kq0?h('div',{class:'luoi'},kq0,v):v;
}

/* ---------- Tổng quan ---------- */
/* ---------- Màn hình điều hành (giao diện kiểu màn hình theo dõi trực quan) ---------- */
const NHOM_NGAN={XD:'Xây dựng Đảng, HTCT',KT:'Kinh tế',XH:'Văn hóa - Xã hội',QP:'Quốc phòng - An ninh'};
const MAU_TT={dat:'var(--dat)',dung:'var(--dung)',cham:'var(--cham)',nguy:'var(--nguy)',chua_dg:'var(--chua)',chua_cn:'var(--chua2)'};
const ANH_LV={XD:'linh_vuc_xd',KT:'linh_vuc_kt',XH:'linh_vuc_xh',QP:'linh_vuc_qp'};
/* Ảnh minh họa: assets/img/minh_hoa/<tên>.jpg (ChatGPT vẽ theo bộ câu lệnh); thiếu ảnh thì dùng ảnh mặc định assets/img/mac_dinh/<tên>.svg */
/* Ảnh WebP nhiều cỡ (window.ANH_WEBP do lệnh dựng ghi vào index.html): trình duyệt tự chọn cỡ vừa màn hình */
const KICH_ANH={trang_chu:'(max-width:1440px) 100vw, 1408px',cap_nhat:'(max-width:760px) 100vw, 380px',trinh_chieu:'(max-width:760px) 100vw, 560px'};
const tapWebp=ten=>{const w=window.ANH_WEBP&&window.ANH_WEBP[ten];return w?w.map(x=>'assets/img/minh_hoa/'+ten+'-'+x+'.webp '+x+'w').join(', '):'';};
function anh(ten,alt,lop){const co=!Array.isArray(window.ANH_NQ)||window.ANH_NQ.indexOf(ten)>=0;
  const im=h('img',{src:co?'assets/img/minh_hoa/'+ten+'.jpg':'assets/img/mac_dinh/'+ten+'.svg','data-md':co?null:'1',alt:alt||'',class:lop||null,decoding:'async',loading:ten==='trang_chu'?null:'lazy'});
  im.addEventListener('error',()=>{if(im.dataset.md)return;im.dataset.md='1';const p=im.parentNode;if(p&&p.tagName==='PICTURE')p.querySelectorAll('source').forEach(s=>s.remove());im.src='assets/img/mac_dinh/'+ten+'.svg';});
  if(!co||!tapWebp(ten))return im;
  const kich=KICH_ANH[ten]||(/^linh_vuc_/.test(ten)?'(max-width:560px) 68vw, (max-width:1100px) 50vw, 25vw':'100vw'),dt=ten==='trang_chu'&&tapWebp('trang_chu_dt');
  return h('picture',null,dt?h('source',{media:'(max-width:760px)',type:'image/webp',srcset:dt,sizes:'100vw'}):null,dt?h('source',{media:'(max-width:760px)',srcset:'assets/img/minh_hoa/trang_chu_dt.jpg'}):null,
    h('source',{type:'image/webp',srcset:tapWebp(ten),sizes:kich}),im);}
/* Hình nhỏ cho trạng thái trống, lỗi (nền trong suốt) */
function anhTT(ten,lop){const s=tapWebp(ten);if(!s)return null;
  return h('picture',{class:'tt-anh'+(lop?' '+lop:'')},h('source',{type:'image/webp',srcset:s,sizes:lop==='tt-mini'?'64px':lop==='tt-nho'?'120px':'168px'}),h('img',{src:'assets/img/minh_hoa/'+ten+'.png',alt:'',width:'240',height:'240',decoding:'async',loading:'lazy'}));}
function tbKhoa(t){return h('div',{class:'khoi tb-nho tb-khoa'},anhTT('trang_thai_khoa_so','tt-mini'),h('p',null,t));}
const TRINH_CHIEU=[['tong-quan','Tổng quan'],['thuong-xuyen','Chỉ tiêu xét thường xuyên'],['dau-moi','Theo đầu mối'],['chi-dao','Chỉ đạo, điều hành']];
const SV=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const ICON={
  chay:SV('<path d="M8 5l11 7-11 7z"/>'),dung:SV('<path d="M8 5v14M16 5v14"/>'),dong:SV('<path d="M6 6l12 12M18 6L6 18"/>'),tai:SV('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  tongquan:SV('<path d="M5 20V11M10 20V5M15 20v-7M20 20v-4"/>'),thuongxuyen:SV('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'),
  daumoi:SV('<circle cx="12" cy="6" r="2.5"/><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><path d="M12 8.5v4M12 12.5l-5.4 3M12 12.5l5.4 3"/>'),
  chidao:SV('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),capnhat:SV('<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  danhsach:SV('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  nha:SV('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),quantri:SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  huongdan:SV('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>'),
  sang:SV('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>'),
  toi:SV('<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"/>'),
  gui:SV('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 14v5h14v-5"/>'),khoa:SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')};

function dsKyChon(){const ks=dsKy().slice().reverse();if(S.ky&&ks.indexOf(S.ky)<0)ks.unshift(S.ky);return ks;}
/* Giảm chuyển động: theo cài đặt của máy hoặc công tắc cuối trang (lưu trên máy) */
function giamCD(){if(document.documentElement.dataset.cd==='giam')return true;try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
/* Nhãn kỳ: số liệu chính thức (đã khóa sổ), đang cập nhật, hay ước thực hiện (kỳ mở sớm) */
function nhanKy(ky){const k=khoa(ky),uoc=!k&&ky>kyLich(),loai=k?'chinh':uoc?'uoc':'cn';
  return h('span',{class:'nhan-ky','data-loai':loai,title:k?'Kỳ đã khóa sổ: số liệu chính thức, không sửa nữa':uoc?'Kỳ mở sớm: số ước thực hiện, còn thay đổi trước khi khóa sổ':'Kỳ đang cập nhật: số liệu còn thay đổi trước khi khóa sổ'},k?'Số liệu chính thức · đã khóa sổ':uoc?'Ước thực hiện · chưa khóa sổ':'Đang cập nhật · chưa khóa sổ');}
/* Bảng số liệu: ghi tên cột vào từng ô để trên điện thoại mỗi hàng hiện thành một thẻ */
function theBang(goc){if(!goc)return;(goc.matches&&goc.matches('table.dh')?[goc]:[...goc.querySelectorAll('table.dh')]).forEach(t=>{
  const th=[...t.querySelectorAll('thead th')].map(x=>x.textContent.replace(/\s+/g,' ').trim());if(!th.length)return;t.classList.add('the-dt');
  const tieu=th.findIndex(x=>!/^(STT|TT|Mã)$/.test(x));
  t.querySelectorAll('tbody tr').forEach(tr=>{let c=0;[...tr.children].forEach(o=>{const n=+(o.getAttribute('colspan')||1);if(n>1||o.tagName==='TH')o.classList.add('the-ca');else{if(!o.dataset.nhan)o.dataset.nhan=th[c]||'';if(c===tieu)o.classList.add('the-tieu');else if(/^Tiến độ/.test(th[c]||''))o.classList.add('the-rong');if(o.textContent.trim()==='—'&&(o.classList.contains('mo')||o.querySelector('.mo')))o.classList.add('the-trong');}c+=n;});});});}
function kySelect(){const sel=h('select',{id:'ky-chon','aria-label':'Kỳ số liệu'},dsKyChon().map(k=>h('option',{value:k},tenKy(k))));sel.value=S.ky;
  sel.addEventListener('change',()=>{S.ky=sel.value;S.kyChon=true;ve();});return sel;}
function lanCapNhat(){let b='';S.kq.forEach(r=>{if((r.luc||'')>b)b=r.luc||'';});S.cd.forEach(c=>{if((c.luc||'')>b)b=c.luc||'';});return b;}
function manDau(td,coKy){const phai=h('div',{class:'man-phai'});
  if(coKy){phai.append(h('p',{class:'thoi-diem'},'Số liệu lũy kế từ đầu năm đến hết ngày '+ngayCuoi(S.ky)),h('label',{class:'ky-nho'},h('span',null,'Kỳ số liệu'),kySelect()),nhanKy(S.ky));
    const lc=lanCapNhat();if(lc)phai.append(h('p',{class:'cap-luc'},'Cập nhật lần cuối: '+thoiGian(lc)));}
  return h('div',{class:'man-dau'},h('h2',null,td),phai);}
function theSo(ds){return h('div',{class:'the-so-luoi'},ds.map(x=>h('div',{class:'the-so '+(x.st||'')},h('div',{class:'ts-nhan'},x.nhan),h('div',{class:'ts-so'},x.so),x.phu?h('div',{class:'ts-phu'},x.phu):null)));}
function cung(cx,cy,R,r,a0,a1){const P=(a,rr)=>[cx+rr*Math.cos(a*Math.PI/180),cy+rr*Math.sin(a*Math.PI/180)],l=(a1-a0)>180?1:0,f=v=>v.toFixed(2);
  const p1=P(a0,R),p2=P(a1,R),p3=P(a1,r),p4=P(a0,r);
  return 'M'+f(p1[0])+' '+f(p1[1])+'A'+R+' '+R+' 0 '+l+' 1 '+f(p2[0])+' '+f(p2[1])+'L'+f(p3[0])+' '+f(p3[1])+'A'+r+' '+r+' 0 '+l+' 0 '+f(p4[0])+' '+f(p4[1])+'Z';}
function chuGiai(phan,coTl,kh){const tong=phan.reduce((a,x)=>a+x.n,0);
  const o=x=>kh?h('i',{class:'kh'+(x.st==='chua_cn'?' toi':''),style:'background:'+MAU_TT[x.st],html:'<svg viewBox="-6 -6 12 12" aria-hidden="true"><path d="'+(KH_TT[x.st]||KH_TT.chua_dg)+'"/></svg>'}):h('i',{style:'background:'+MAU_TT[x.st]});
  return h('div',{class:'chu-giai'},phan.map(x=>h('span',null,o(x),x.ten,coTl?h('b',null,(tong?pt(x.n/tong):'—')+' ('+x.n+')'):h('b',null,String(x.n)))));}
function bieuDoTron(phan,dv){
  const tong=phan.reduce((a,x)=>a+x.n,0),cx=140,cy=105,R=80,r=52;let s='<svg viewBox="0 0 280 210">';
  if(!tong)s+='<circle cx="'+cx+'" cy="'+cy+'" r="66" fill="none" style="stroke:var(--chua2)" stroke-width="28"/>';
  let a=-90,i=0;const nhan=[];
  phan.forEach(x=>{if(!x.n)return;const goc=x.n/tong*360;
    if(goc>=359.99)s+='<circle class="ve-cung" style="--i:'+(i++)+';stroke:'+MAU_TT[x.st]+'" cx="'+cx+'" cy="'+cy+'" r="'+((R+r)/2)+'" fill="none" stroke-width="'+(R-r)+'"/>';
    else s+='<path class="ve-cung" style="--i:'+(i++)+';fill:'+MAU_TT[x.st]+';stroke:var(--mat)" d="'+cung(cx,cy,R,r,a,a+goc)+'" stroke-width="2"><title>'+xmlEsc(x.ten)+': '+x.n+'</title></path>';
    const am=(a+goc/2)*Math.PI/180;if(x.n/tong>=0.04)nhan.push({x:cx+(R+12)*Math.cos(am),y:cy+(R+12)*Math.sin(am),t:pt(x.n/tong),trai:Math.cos(am)<-0.1,giua:Math.abs(Math.cos(am))<=0.1});a+=goc;});
  nhan.forEach(l=>{s+='<text x="'+l.x.toFixed(1)+'" y="'+(l.y+4).toFixed(1)+'" text-anchor="'+(l.giua?'middle':l.trai?'end':'start')+'" class="vk-nhan">'+l.t+'</text>';});
  s+='<text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" class="vk-tong">'+tong+'</text><text x="'+cx+'" y="'+(cy+24)+'" text-anchor="middle" class="vk-dv">'+xmlEsc(dv)+'</text></svg>';
  return h('div',{class:'svg-bao vk',role:'img','aria-label':phan.filter(x=>x.n).map(x=>x.ten+': '+x.n).join(', ')||'Chưa có số liệu',html:s});}
function bieuDoThanh(hang){
  const tongHang=x=>DS_TT.reduce((a,s)=>a+(x.dem[s]||0),0),max=Math.max(1,...hang.map(tongHang));
  const hep=window.innerWidth<640,buoc=max<=8?1:max<=16?2:max<=40?5:10,tran=Math.ceil(max/buoc)*buoc,T=hep?12:170,W=hep?360:640,P=hep?12:18,cao=hep?50:34,dy=hep?20:0,H=hang.length*cao+36,sx=(W-T-P)/tran;
  let s='<svg viewBox="0 0 '+W+' '+H+'">';
  for(let v=0;v<=tran;v+=buoc){const x=T+v*sx;s+='<line x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="4" y2="'+(H-24)+'" class="bt-luoi"/><text x="'+x.toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" class="bt-truc">'+v+'</text>';}
  hang.forEach((x,i)=>{const y=8+i*cao+dy;let xx=T;
    s+=hep?'<text x="'+T+'" y="'+(y-6)+'" class="bt-ten">'+xmlEsc(x.ten.toUpperCase())+'</text>':'<text x="'+(T-10)+'" y="'+(y+15)+'" text-anchor="end" class="bt-ten">'+xmlEsc(x.ten.toUpperCase())+'</text>';
    s+='<g class="ve-thanh" style="--i:'+i+'">';
    DS_TT.forEach(st=>{const n=x.dem[st];if(!n)return;const w=n*sx;
      s+='<rect x="'+xx.toFixed(1)+'" y="'+y+'" width="'+w.toFixed(1)+'" height="21" rx="2" style="fill:'+MAU_TT[st]+'"><title>'+xmlEsc(x.ten)+' – '+TT[st].ten+': '+n+'</title></rect>';
      if(w>=16)s+='<text x="'+(xx+w/2).toFixed(1)+'" y="'+(y+15)+'" text-anchor="middle" class="bt-so'+(st==='chua_cn'?' toi':'')+'">'+n+'</text>';xx+=w;});
    s+='</g>';});
  return h('div',{class:'svg-bao',role:'img','aria-label':hang.map(x=>x.ten+': '+DS_TT.filter(s=>x.dem[s]).map(s=>TT[s].ten+' '+x.dem[s]).join(', ')).join('; '),html:s+'</svg>'});}
function tenDVNgan(id){const d=S.dv.get(id);return d?(d.ngan||d.ten):(id?'Đơn vị không còn trong danh sách':'Chưa phân công');}
function dmCua(c){return [...new Set(csCua(c.id).map(m=>m.dm))].map(tenDVNgan).join('; ');}
function chiTieuNgan(m,nam){if(m.kieu==='dinhtinh')return m.mo_ta_kh?catNgan(m.mo_ta_kh,42):'Đạt yêu cầu';const kh=khNam(m,nam);if(kh==null)return '—';return (m.kieu==='luyke'?'':KH_HIEU[m.ss||'>=']+' ')+so(kh);}
function tienDo(m,d){if(d.tl==null||!d.g.r)return h('span',{class:'mo'},'—');const p=Math.max(0,Math.min(1,d.tl));
  return h('span',{class:'tien-o'},h('span',{class:'vach'},h('span',{class:'tf-'+d.st,style:'width:'+(p*100).toFixed(1)+'%'}),d.mong!=null&&d.st!=='dat'?h('i',{class:'moc',style:'left:calc('+(d.mong*100).toFixed(1)+'% - 1px)',title:'Tiến độ phân kỳ '+pt(d.mong)}):null),h('b',null,pt(d.tl)));}
function nutCT(c,ten){return h('button',{class:'lk-ct',type:'button',onclick:()=>moCT(c)},ten);}
function nutXuatNho(ky){if(!S.dl)return [];return [h('button',{class:'nut-nho',type:'button',onclick:e=>xuat('xlsx',ky,e.currentTarget)},'Tải Excel'),h('button',{class:'nut-nho',type:'button',onclick:e=>xuat('docx',ky,e.currentTarget)},'Tải phụ lục Word')];}
function dsThuongXuyen(ky){const nam=ky.slice(0,4);return dsCS().filter(m=>m.kieu!=='dinhtinh'&&!m.cuoi_nam&&khNam(m,nam)!=null);}

/* Trang chủ */
function vongCT(dg,ky){
  const n=dg.length||1,cx=200,cy=200,R=174,r=128;
  let s='<svg viewBox="0 0 400 400"><defs><radialGradient id="vq" cx="50%" cy="50%" r="50%"><stop offset="0%" style="stop-color:var(--vang2);stop-opacity:.28"/><stop offset="100%" style="stop-color:var(--vang2);stop-opacity:0"/></radialGradient></defs>';
  s+='<circle cx="200" cy="200" r="199" fill="url(#vq)"/><g class="quay"><circle class="vong-vien" cx="200" cy="200" r="191"/></g>';
  dg.forEach((x,i)=>{const a0=-90+i*360/n+0.9,a1=-90+(i+1)*360/n-0.9,am=((a0+a1)/2)*Math.PI/180;
    const toi=x.d.st==='chua_cn'?' toi':'',ca=Math.cos(am),sa=Math.sin(am);
    s+='<g class="ve-cung vong-cung" style="--i:'+i+';--dx:'+(ca*4).toFixed(2)+'px;--dy:'+(sa*4).toFixed(2)+'px" data-so="'+x.c.so+'"><path d="'+cung(cx,cy,R,r,a0,a1)+'" style="fill:'+MAU_TT[x.d.st]+'"><title>('+x.c.so+') '+xmlEsc(x.c.ten)+': '+TT[x.d.st].ten+'</title></path>';
    s+='<text x="'+(cx+161*ca).toFixed(1)+'" y="'+(cy+161*sa+4.5).toFixed(1)+'" text-anchor="middle" class="vong-so'+toi+'">'+x.c.so+'</text>';
    s+='<path class="vong-kh'+toi+'" d="'+(KH_TT[x.d.st]||KH_TT.chua_dg)+'" transform="translate('+(cx+139*ca).toFixed(1)+' '+(cy+139*sa).toFixed(1)+')"/></g>';});
  s+='<circle class="vong-giua" cx="200" cy="200" r="110"/><rect x="152" y="132" width="96" height="64" rx="5" fill="#c8102e"/>';
  s+='<use href="#bl-path" transform="translate(173 141) scale(.118)"/>';
  s+='<text x="200" y="232" text-anchor="middle" class="vong-t1">'+dg.length+' chỉ tiêu</text><text x="200" y="254" text-anchor="middle" class="vong-t2">'+xmlEsc(tenKy(ky))+'</text></svg>';
  const el=h('div',{class:'vong-ct',role:'img','aria-label':'Vòng trạng thái '+dg.length+' chỉ tiêu Nghị quyết, '+tenKy(ky)+': '+DS_TT.map(st=>TT[st].ten+' '+dg.filter(x=>x.d.st===st).length).join(', '),html:s});
  el.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-so]');if(!g)return;const c=dsCT().find(y=>String(y.so)===g.getAttribute('data-so'));if(c)moCT(c);});
  return el;}
function veTrangChu(){
  const ky=S.ky,nam=ky.slice(0,4),cts=dsCT(),dg=cts.map(c=>({c:c,d:danhGiaCT(c,ky)})),d=dem(dg.map(x=>x.d.st)),cs=dsCS();
  const dgcs=cs.map(m=>({m:m,d:danhGia(m,ky)})),dvs=dsDV().filter(v=>cs.some(m=>m.dm===v.id)).length,can=dgcs.filter(x=>x.d.st==='cham'||x.d.st==='nguy').length,kyCN=kyHH(),daCN=cs.filter(m=>kq(m.id,kyCN)).length,lc=lanCapNhat();
  const hero=h('section',{class:'hero'},
    h('div',{class:'hero-anh'},anh('trang_chu','')),
    h('div',{class:'hero-noi'},
      h('div',{class:'hero-trai'},
        h('span',{class:'hero-nhan'},'Đảng bộ xã Thạnh Quới'),
        h('h2',{class:'hero-td'},'Theo dõi thực hiện ',h('em',null,cts.length+' chỉ tiêu'),' Nghị quyết Đại hội Đảng bộ xã lần thứ I'),
        h('p',{class:'hero-mo'},'Nhiệm kỳ 2025 - 2030 và Nghị quyết năm '+nam+'. Số liệu lũy kế từ đầu năm đến hết ngày '+ngayCuoi(ky)+'; các đầu mối cập nhật hằng tháng, trang tự tổng hợp và đánh giá tiến độ để Thường trực, Ban Thường vụ Đảng ủy theo dõi, chỉ đạo.'),
        h('div',{class:'hero-nut'},h('a',{class:'nut-chinh',href:'#tong-quan',html:ICON.tongquan+'<span>Xem tổng quan</span>'}),h('a',{class:'nut-phu',href:'#chi-dao',html:ICON.chidao+'<span>Chỉ đạo, điều hành</span>'})),
        h('div',{class:'hero-chip'},h('span',null,'Kỳ số liệu: '+tenKy(ky)),nhanKy(ky),lc?h('span',null,'Cập nhật lần cuối: '+thoiGian(lc)):null)),
      h('div',{class:'hero-phai'},h('div',{class:'vong-the'},vongCT(dg,ky),chuGiai(DS_TT.filter(st=>d[st]).map(st=>({st:st,ten:TT[st].ten,n:d[st]})),false,true)))));
  const kpi=theSo([{nhan:'Chỉ tiêu Nghị quyết',so:String(cts.length),phu:cs.length+' chỉ số theo dõi',st:'tong'},{nhan:'Đạt, vượt',so:String(d.dat),st:'dat'},{nhan:'Đúng tiến độ',so:String(d.dung),st:'dung'},
    {nhan:'Chậm tiến độ',so:String(d.cham),st:'cham'},{nhan:'Nguy cơ không đạt',so:String(d.nguy),st:'nguy'},{nhan:'Chưa đánh giá',so:String(d.chua_dg+d.chua_cn),phu:'đánh giá cuối năm, chưa có số liệu',st:'chua'}]);
  const o=(i,v,ic,ten,phu)=>h('a',{class:'o-cn vao',style:'--i:'+i,href:'#'+v},h('span',{class:'o-icon',html:ICON[ic]}),h('b',null,ten),h('span',{class:'o-phu'},phu));
  const cn=h('div',{class:'cn-luoi'},
    o(0,'tong-quan','tongquan','Tổng quan',cts.length+' chỉ tiêu, '+cs.length+' chỉ số; biểu đồ, bảng kết quả'),
    o(1,'thuong-xuyen','thuongxuyen','Chỉ tiêu xét thường xuyên',dsThuongXuyen(ky).length+' chỉ số đánh giá hằng tháng'),
    o(2,'dau-moi','daumoi','Theo đầu mối',dvs+' đầu mối phụ trách; tình hình cập nhật'),
    o(3,'chi-dao','chidao','Chỉ đạo, điều hành',can?can+' chỉ số cần tập trung chỉ đạo':'Không có chỉ số chậm tiến độ'),
    khach()?h('a',{class:'o-cn vao',style:'--i:4',href:'#trang-chu',onclick:e=>{e.preventDefault();window.KHO_NQ.dangNhap();}},h('span',{class:'o-icon',html:ICON.dangnhap}),h('b',null,'Đăng nhập'),h('span',{class:'o-phu'},'Cán bộ cập nhật số liệu, ghi ý kiến chỉ đạo, báo cáo nhiệm vụ'))
      :o(4,'cap-nhat','capnhat','Cập nhật số liệu','Kỳ '+tenKy(kyCN).toLowerCase()+': '+daCN+'/'+cs.length+' chỉ số đã có số liệu'),
    o(5,'danh-sach','danhsach','Danh sách chỉ số','Tìm, lọc; tải bảng Excel, phụ lục Word'),
    TK()&&!khach()?o(6,'nhiem-vu','nhiemvu','Phân công nhiệm vụ',S.nv.size?[...S.nv.values()].filter(x=>x.tt!=='xong'&&x.tt!=='huy').length+' nhiệm vụ đang thực hiện':'Thường trực giao việc, đơn vị báo cáo'):null,
    TK()&&!khach()?(quanTri()?o(7,'quan-tri','quantri','Quản trị','Tài khoản, cơ sở dữ liệu, nhật ký, khóa sổ'):o(7,'huong-dan','huongdan','Hướng dẫn sử dụng','Đăng nhập, nhập số liệu, giao và báo cáo nhiệm vụ')):null);
  return h('div',{class:'man'},kpi,hero,TK()?khoiTrangChuTK():null,
    h('div',{class:'muc-dau'},h('h3',null,'Kết quả theo lĩnh vực'),h('a',{href:'#danh-sach',onclick:()=>{S.locDS={q:'',lv:'',tt:'',dv:[]};}},'Xem toàn bộ chỉ số')),
    h('div',{class:'lv-luoi'},NHOM.map((g,i)=>theLV(g,dg,dgcs,i))),
    h('div',{class:'muc-dau'},h('h3',null,'Chức năng'),h('a',{href:'#huong-dan'},'Hướng dẫn sử dụng')),cn);}
function theLV(g,dg,dgcs,i){
  const cts=dg.filter(x=>x.c.nhom===g.id),ms=dgcs.filter(x=>{const c=S.nhomct.get(x.m.ct);return c&&c.nhom===g.id;}),dm=dem(ms.map(x=>x.d.st)),co=DS_TT.filter(st=>dm[st]),tot=dm.dat+dm.dung;
  return h('a',{class:'lv-the vao',style:'--i:'+i,href:'#danh-sach',onclick:()=>{S.locDS={q:'',lv:g.id,tt:'',dv:[]};}},
    h('div',{class:'lv-anh'},anh(ANH_LV[g.id],'Minh họa lĩnh vực '+g.ten),h('b',null,cts.length+' chỉ tiêu')),
    h('div',{class:'lv-than'},h('div',{class:'lv-ten'},g.ten),
      h('div',{class:'lv-so'},ms.length+' chỉ số theo dõi · đạt, đúng tiến độ: '+tot+'/'+ms.length),
      h('div',{class:'lv-thanh',role:'img','aria-label':co.map(st=>TT[st].ten+' '+dm[st]).join(', ')},co.map((st,j)=>h('span',{style:'flex:'+dm[st]+';background:'+MAU_TT[st]+';--i:'+j,title:TT[st].ten+': '+dm[st]}))),
      h('div',{class:'lv-chu'},co.map(st=>h('span',null,h('i',{style:'background:'+MAU_TT[st]}),TT[st].ten+' ',h('b',null,String(dm[st])))))));}

/* Tổng quan */
function veTongQuan(){
  const ky=S.ky,nam=ky.slice(0,4),cts=dsCT(),dg=cts.map(c=>({c:c,d:danhGiaCT(c,ky)})),d=dem(dg.map(x=>x.d.st));
  const phan=DS_TT.map(st=>({st:st,ten:TT[st].ten,n:d[st]}));
  const hang=NHOM.map(g=>({ten:NHOM_NGAN[g.id]||g.ten,dem:dem(dg.filter(x=>x.c.nhom===g.id).map(x=>x.d.st))})).filter(x=>DS_TT.some(st=>x.dem[st]));
  return h('div',{class:'man'},
    manDau('Theo dõi kết quả thực hiện chỉ tiêu Nghị quyết năm '+nam,true),
    theSo([{nhan:'Tổng chỉ tiêu',so:String(cts.length),phu:dsCS().length+' chỉ số theo dõi',st:'tong'},{nhan:'Đạt, vượt',so:String(d.dat),st:'dat'},{nhan:'Đúng tiến độ',so:String(d.dung),st:'dung'},
      {nhan:'Chậm tiến độ',so:String(d.cham),st:'cham'},{nhan:'Nguy cơ không đạt',so:String(d.nguy),st:'nguy'},{nhan:'Chưa đánh giá',so:String(d.chua_dg+d.chua_cn),phu:'đánh giá cuối năm, chưa có số liệu',st:'chua'}]),
    h('div',{class:'cot-bd'},
      h('section',{class:'o-bd'},h('h3',null,'Cơ cấu trạng thái chỉ tiêu'),bieuDoTron(phan,'chỉ tiêu'),chuGiai(phan.filter(x=>x.n),true)),
      h('section',{class:'o-bd'},h('h3',null,'Tiến độ theo lĩnh vực'),bieuDoThanh(hang),chuGiai(phan.filter(x=>hang.some(y=>y.dem[x.st])),false))),
    h('section',{class:'o-bd'},h('div',{class:'bang-dau'},h('h3',null,'Kết quả thực hiện các chỉ tiêu – '+tenKy(ky)),h('div',{class:'xuat'},h('a',{class:'nut-nho',href:'#danh-sach'},'Xem danh sách'),...nutXuatNho(ky))),
      h('div',{class:'bang-cuon gioi-han tu-cuon'},bangTongQuan(ky,dg)),
      h('p',{class:'phu nho'},'Bấm tên chỉ tiêu để xem nội dung Nghị quyết, diễn biến 12 tháng, nguồn số liệu và ghi ý kiến chỉ đạo. Vạch vàng trên thanh tiến độ là tiến độ phân kỳ (chỉ tiêu năm × số tháng đã qua / 12).')));}
function bangTongQuan(ky,dg){
  const nam=ky.slice(0,4),tb=h('tbody');
  NHOM.forEach(g=>{const ds=dg.filter(x=>x.c.nhom===g.id);if(!ds.length)return;
    tb.append(h('tr',{class:'nhom-h'},h('th',{colspan:'8',scope:'rowgroup'},g.ten)));
    ds.forEach(x=>{const cs=x.d.ds;
      if(cs.length===1)tb.append(hangDH(x.c,cs[0].m,cs[0].d,nam,'('+x.c.so+')',x.c.ten,false));
      else{tb.append(h('tr',null,h('td',{class:'giua'},'('+x.c.so+')'),h('td',{class:'ten'},nutCT(x.c,x.c.ten)),h('td',{class:'giua mo'},'—'),h('td',{class:'so mo'},'—'),h('td',{class:'so mo'},'—'),h('td',null,h('span',{class:'mo'},'—')),h('td',{class:'dg '+x.d.st},TT[x.d.st].ten),h('td',{class:'phu nho'},dmCua(x.c))));
        cs.forEach(y=>tb.append(hangDH(x.c,y.m,y.d,nam,y.m.so,y.m.ten,true)));}});});
  return h('table',{class:'dh'},h('thead',null,h('tr',null,['TT','Chỉ tiêu','ĐVT','Chỉ tiêu năm '+nam,'Kết quả thực hiện','Tiến độ','Đánh giá','Đầu mối'].map(t=>h('th',{scope:'col'},t)))),tb);}
function hangDH(c,m,d,nam,tt,ten,con){const r=d.g.r;
  return h('tr',{class:con?'con':null},h('td',{class:'giua'},tt),h('td',{class:'ten'},nutCT(c,ten),d.g.cu?h('span',{class:'cu',title:'Chưa có số liệu kỳ đang xem'},'số liệu '+tenKy(d.g.ky)):null),
    h('td',{class:'giua'},m.kieu==='dinhtinh'?'—':(m.dvt||'—')),h('td',{class:'so'},chiTieuNgan(m,nam)),h('td',{class:'so'},r?giaTriChu(m,r):'—'),
    h('td',null,tienDo(m,d)),h('td',{class:'dg '+d.st},TT[d.st].ten),h('td',{class:'phu nho'},tenDVNgan(m.dm)));}

/* Chỉ tiêu xét thường xuyên */
function veThuongXuyen(){
  const ky=S.ky,nam=ky.slice(0,4),ms=dsThuongXuyen(ky),dg=ms.map(m=>({m:m,d:danhGia(m,ky)})),d=dem(dg.map(x=>x.d.st));
  const luoi=h('div',{class:'luoi-ct'},dg.map(x=>theTX(x.m,x.d,nam)));
  if(!dg.length)luoi.append(h('div',{class:'khoi phu tb-hinh'},anhTT('trang_thai_trong','tt-nho'),h('p',null,'Chưa có chỉ số nào có chỉ tiêu năm '+nam+' bằng số.')));
  return h('div',{class:'man'},manDau('Theo dõi các chỉ tiêu xét thường xuyên năm '+nam,true),
    theSo([{nhan:'Tổng chỉ số',so:String(ms.length),phu:'có chỉ tiêu năm bằng số, đánh giá hằng tháng',st:'tong'},{nhan:'Đạt, vượt',so:String(d.dat),st:'dat'},{nhan:'Đúng tiến độ',so:String(d.dung),st:'dung'},{nhan:'Chậm tiến độ',so:String(d.cham),st:'cham'},{nhan:'Nguy cơ không đạt',so:String(d.nguy),st:'nguy'}]),
    luoi,h('p',{class:'phu nho'},'Chỉ số đánh giá cuối năm hoặc đánh giá định tính xem tại màn hình Tổng quan. Bấm vào từng thẻ để xem chi tiết.'));}
function theTX(m,d,nam){
  const c=S.nhomct.get(m.ct),r=d.g.r,kh=khNam(m,nam),p=d.tl==null?0:Math.max(0,Math.min(1,d.tl)),thap=m.kieu==='muc'&&(m.ss==='<'||m.ss==='<=');
  return h('button',{class:'ct-the',type:'button',onclick:()=>{if(c)moCT(c);}},
    h('div',{class:'ct-lv'},c?(NHOM_NGAN[c.nhom]||''):''),h('div',{class:'ct-ten'},(c?'('+c.so+') ':'')+m.ten),
    h('div',{class:'ct-giua'},h('div',null,h('div',{class:'ct-nhan'},'Thực hiện / Chỉ tiêu năm'+(thap?' (càng thấp càng tốt)':'')),
      h('div',{class:'ct-gt'},r?so(r.gt):'—',h('small',null,' / '+(m.kieu==='luyke'?'':KH_HIEU[m.ss||'>=']+' ')+so(kh)))),
      h('div',{class:'ct-pt'},d.tl==null?'—':pt(d.tl))),
    h('div',{class:'ct-vach'},h('span',{class:'tf-'+d.st,style:'width:'+(p*100).toFixed(1)+'%'}),d.mong!=null&&d.st!=='dat'?h('i',{class:'moc',style:'left:calc('+(d.mong*100).toFixed(1)+'% - 1px)',title:'Tiến độ phân kỳ '+pt(d.mong)}):null),
    h('div',{class:'ct-xh'},h('span',null,'Diễn biến các tháng năm '+nam),xuHuong(m,nam,d.st)),
    h('div',{class:'ct-cuoi'},h('span',null,'Đơn vị tính: '+(m.dvt||'—')+(d.g.cu?' · số liệu '+tenKy(d.g.ky):'')),chip(d.st)));}

/* Theo đầu mối */
function veDauMoi(){
  const ky=S.ky,nam=ky.slice(0,4),cs=dsCS(),dvs=dsDV().filter(v=>cs.some(m=>m.dm===v.id));
  const rows=dvs.map(v=>{const ms=cs.filter(m=>m.dm===v.id),sts=ms.map(m=>danhGia(m,ky).st),tot=sts.filter(s=>s==='dat'||s==='dung').length,xau=sts.filter(s=>s==='cham'||s==='nguy').length;
    let cn=0,luc='';ms.forEach(m=>{const rr=kq(m.id,ky);if(rr){cn++;if((rr.luc||'')>luc)luc=rr.luc||'';}});
    return {v:v,n:ms.length,tot:tot,xau:xau,chua:ms.length-tot-xau,tl:(tot+xau)?tot/(tot+xau):null,cn:cn,luc:luc};});
  const T=k=>rows.reduce((a,x)=>a+x[k],0),tong=T('n'),cn=T('cn');
  const p1=[{st:'dat',ten:'Đạt, đúng tiến độ',n:T('tot')},{st:'nguy',ten:'Chậm, nguy cơ',n:T('xau')},{st:'chua_dg',ten:'Chưa đánh giá',n:T('chua')}];
  const p2=[{st:'dung',ten:'Có số liệu kỳ này',n:cn},{st:'nguy',ten:'Chưa có số liệu',n:tong-cn}];
  const lop=x=>x==null?'mo':(x>=0.999?'chu-dat':x>=0.5?'chu-cham':'chu-nguy');
  const x1=rows.slice().sort((a,b)=>((b.tl==null?-1:b.tl)-(a.tl==null?-1:a.tl))||(b.n-a.n));
  const tb1=h('tbody',null,x1.map((x,i)=>h('tr',null,h('td',{class:'giua'},String(i+1)),h('td',{class:'dv'},nutDV(x.v)),h('td',{class:'so'},String(x.n)),h('td',{class:'so'},String(x.tot)),h('td',{class:'so'},String(x.xau)),h('td',{class:'so'},h('b',{class:lop(x.tl)},x.tl==null?'—':pt(x.tl))))));
  const x2=rows.slice().sort((a,b)=>(b.cn/b.n-a.cn/a.n)||(b.n-a.n));
  const tb2=h('tbody',null,x2.map((x,i)=>h('tr',null,h('td',{class:'giua'},String(i+1)),h('td',{class:'dv'},nutDV(x.v)),h('td',{class:'so'},x.cn+'/'+x.n),h('td',{class:'phu nho'},x.luc?thoiGian(x.luc):'—'),h('td',{class:'so'},h('b',{class:lop(x.cn/x.n)},pt(x.cn/x.n))))));
  return h('div',{class:'man'},manDau('Tình hình thực hiện chỉ tiêu theo đầu mối phụ trách năm '+nam,true),
    theSo([{nhan:'Đầu mối theo dõi',so:String(rows.length),st:'tong'},{nhan:'Chỉ số được giao',so:String(tong),st:'vang'},{nhan:'Có số liệu '+tenKy(ky).toLowerCase(),so:cn+'/'+tong,st:'dung'},{nhan:'Tỷ lệ có số liệu',so:tong?pt(cn/tong):'—',st:'cam'}]),
    h('div',{class:'hai-cot'},h('section',{class:'o-bd'},h('h3',null,'Kết quả đánh giá chỉ số của các đầu mối'),bieuDoTron(p1,'chỉ số'),chuGiai(p1,true)),
      h('section',{class:'o-bd'},h('h3',null,'Tình hình cập nhật số liệu '+tenKy(ky).toLowerCase()),bieuDoTron(p2,'chỉ số'),chuGiai(p2,true))),
    h('div',{class:'hai-cot'},khoiBang('Tiến độ theo đầu mối',['TT','Đầu mối','Số chỉ số','Đạt, đúng tiến độ','Chậm, nguy cơ','Tỷ lệ đạt, đúng tiến độ'],tb1),
      khoiBang('Cập nhật số liệu '+tenKy(ky).toLowerCase(),['TT','Đầu mối','Đã có số liệu','Lần cập nhật cuối','Tỷ lệ'],tb2)),
    h('p',{class:'phu nho'},'Tỷ lệ đạt, đúng tiến độ tính trên các chỉ số đã đánh giá được trong kỳ; chỉ số đánh giá cuối năm hoặc chưa có số liệu không tính. Bấm tên đầu mối để xem danh sách chỉ số của đầu mối.'));}
function khoiBang(td,cot,tb){return h('section',{class:'o-bd'},h('div',{class:'bang-dau'},h('h3',null,td),h('a',{class:'nut-nho',href:'#danh-sach'},'Xem danh sách')),
  h('div',{class:'bang-cuon gioi-han-nho tu-cuon'},h('table',{class:'dh'},h('thead',null,h('tr',null,cot.map(t=>h('th',{scope:'col',class:t.length>12?'xuong':null},t)))),tb)));}
function nutDV(v){return h('button',{class:'lk-ct',type:'button',title:v.ten+': xem các chỉ số được giao',onclick:()=>{S.locDS={q:'',lv:'',tt:'',dv:[v.id]};location.hash='#danh-sach';}},v.ngan||v.ten);}

/* Chỉ đạo, điều hành */
function veChiDao(){
  const ky=S.ky,cds=[...S.cd.values()].sort((a,b)=>(b.luc||'').localeCompare(a.luc||'')).slice(0,10);
  const k2=h('section',{class:'khoi'},h('h2',null,'Ý kiến chỉ đạo mới nhất'));
  if(khach())k2.append(h('p',{class:'phu nho'},'Ý kiến chỉ đạo của Thường trực Đảng ủy chỉ hiển thị với cán bộ đã đăng nhập.'),h('div',{class:'hang-chon'},nutDangNhap('nut')));
  else if(!cds.length)k2.append(h('p',{class:'phu nho'},'Chưa có ý kiến chỉ đạo trên trang. Lãnh đạo ghi ý kiến tại phần chi tiết của từng chỉ tiêu (bấm vào tên chỉ tiêu ở màn hình Tổng quan).'));
  else k2.append(h('ul',{class:'cd-ds'},cds.map(x=>{const c=S.nhomct.get(x.ct);return h('li',null,h('div',{class:'nho'},c?nutCT(c,'('+c.so+') '+c.ten):'Chỉ tiêu không còn trong danh mục'),h('p',null,x.nd),h('div',{class:'phu nho'},(tenNguoi(x.nguoi)||'Lãnh đạo')+' · '+thoiGian(x.luc)+(x.ky?' · kỳ '+tenKy(x.ky):'')));})));
  return h('div',{class:'man'},manDau('Chỉ đạo, điều hành: chỉ số cần tập trung, ý kiến chỉ đạo',true),h('div',{class:'luoi luoi-2'},veCanChiDao(ky),h('div',{class:'luoi'},k2,veGanDay())));}

/* Danh sách chỉ số */
function veDanhSach(){
  const ky=S.ky,nam=ky.slice(0,4),L=S.locDS;
  const tim=h('input',{type:'search',id:'ds-tim',placeholder:'Tên chỉ số, chỉ tiêu hoặc đầu mối…',value:L.q,'aria-label':'Tìm kiếm'});
  const lv=h('select',{id:'ds-lv','aria-label':'Lĩnh vực'},h('option',{value:''},'Tất cả lĩnh vực'),NHOM.map(g=>h('option',{value:g.id},g.ten)));lv.value=L.lv;
  const tt=h('select',{id:'ds-tt','aria-label':'Đánh giá'},h('option',{value:''},'Mọi mức đánh giá'),DS_TT.map(st=>h('option',{value:st},TT[st].ten)));tt.value=L.tt;
  const demEl=h('span',{class:'ds-dem'}),tb=h('tbody');
  const loc=()=>{L.q=tim.value;L.lv=lv.value;L.tt=tt.value;veHangDS(tb,demEl,ky);};
  S.locDSLai=loc;tim.addEventListener('input',loc);lv.addEventListener('change',loc);tt.addEventListener('change',loc);
  const soLoc=()=>(L.q.trim()?1:0)+(L.lv?1:0)+(L.tt?1:0)+(L.dv.length?1:0);
  const nutLoc=h('button',{class:'nut-loc',type:'button','aria-expanded':S.locMo?'true':'false','aria-controls':'ds-loc'});
  const veNutLoc=()=>{const n=soLoc();nutLoc.innerHTML=SV('<path d="M4 6h16M7 12h10M10 18h4"/>')+'<span>Tìm và lọc</span>'+(n?'<b>'+n+'</b>':'');};veNutLoc();
  const nen=h('div',{class:'nen-loc',hidden:!S.locMo});
  const dongLoc=()=>{S.locMo=false;goc.classList.remove('mo');nen.hidden=true;nutLoc.setAttribute('aria-expanded','false');document.body.classList.remove('khoa-cuon');veNutLoc();};
  const moLoc=()=>{S.locMo=true;goc.classList.add('mo');nen.hidden=false;nutLoc.setAttribute('aria-expanded','true');document.body.classList.add('khoa-cuon');setTimeout(()=>{try{tim.focus({preventScroll:true});}catch(e){}},60);};
  nutLoc.addEventListener('click',()=>{if(S.locMo)dongLoc();else moLoc();});nen.addEventListener('click',dongLoc);
  const xong=h('button',{class:'nut-chinh loc-xong',type:'button',onclick:()=>{dongLoc();nutLoc.focus();}},'Xem kết quả');
  let goc=null;
  const dong=h('button',{class:'nut-i dong',type:'button',title:'Đóng danh sách','aria-label':'Đóng danh sách',html:ICON.dong,onclick:()=>{location.hash='#'+(S.lichSu.length?S.lichSu[S.lichSu.length-1]:'tong-quan');}});
  veHangDS(tb,demEl,ky);
  return h('div',{class:'man'},
    h('div',{class:'man-dau'},h('h2',null,'Danh sách chỉ số theo dõi chỉ tiêu Nghị quyết – '+tenKy(ky)),h('div',{class:'man-phai'},h('div',{class:'hang'},h('label',{class:'ky-nho'},h('span',null,'Kỳ số liệu'),kySelect()),dong),nhanKy(ky))),
    nutLoc,nen,
    goc=h('div',{class:'ds-loc'+(S.locMo?' mo':''),id:'ds-loc','data-giu':'',role:'group','aria-label':'Tìm và lọc chỉ số',onkeydown:e=>{if(e.key==='Escape'&&S.locMo){e.stopPropagation();dongLoc();nutLoc.focus();}}},h('div',{class:'loc-dau'},h('b',null,'Tìm và lọc chỉ số'),h('button',{class:'nut-i dong',type:'button','aria-label':'Đóng bộ lọc',html:ICON.dong,onclick:()=>{dongLoc();nutLoc.focus();}})),h('label',null,'Tìm kiếm',tim),h('label',null,'Lĩnh vực',lv),h('label',null,'Đánh giá',tt),h('div',{class:'nhan-cn'},h('span',null,'Lọc đầu mối'),chonNhieuDV()),
      h('div',{class:'ds-nut'},demEl,S.dl?h('button',{class:'nut-xanh',type:'button',onclick:e=>xuat('xlsx',ky,e.currentTarget),html:ICON.tai+'<span>TẢI EXCEL</span>'}):null,S.dl?h('button',{class:'nut-xanh phu2',type:'button',onclick:e=>xuat('docx',ky,e.currentTarget),html:ICON.tai+'<span>PHỤ LỤC WORD</span>'}):null),xong),
    h('div',{class:'bang-cuon'},h('table',{class:'dh'},h('thead',null,h('tr',null,['STT','Mã','Chỉ số theo dõi','ĐVT','Chỉ tiêu năm '+nam,'Kết quả','Kỳ số liệu','Tiến độ','Đánh giá','Đầu mối'].map(t=>h('th',{scope:'col'},t)))),tb)));}
function veHangDS(tb,demEl,ky){
  const nam=ky.slice(0,4),L=S.locDS,q=boDau(L.q).trim(),tong=dsCS().length,out=[];
  dsCT().forEach(c=>{if(L.lv&&c.nhom!==L.lv)return;csCua(c.id).forEach(m=>{const d=danhGia(m,ky);
    if(L.tt&&d.st!==L.tt)return;if(L.dv.length&&L.dv.indexOf(m.dm)<0)return;
    if(q&&boDau(m.ten+' '+c.ten+' '+(c.nq_dh||'')+' '+tenDV(m.dm)).indexOf(q)<0)return;
    const r=d.g.r;
    out.push(h('tr',null,h('td',{class:'giua'},String(out.length+1)),h('td',{class:'giua'},m.so||''),h('td',{class:'ten'},nutCT(c,m.ten),h('div',{class:'mo nho'},'Chỉ tiêu ('+c.so+') '+c.ten)),
      h('td',{class:'giua'},m.kieu==='dinhtinh'?'—':(m.dvt||'—')),h('td',{class:'so'},chiTieuNgan(m,nam)),h('td',{class:'so'},r?giaTriChu(m,r):'—'),h('td',{class:'giua nho so'},r?tenKy(d.g.ky):'—'),
      h('td',null,tienDo(m,d)),h('td',{class:'dg '+d.st},TT[d.st].ten),h('td',{class:'phu nho'},tenDVNgan(m.dm))));});});
  tb.replaceChildren(...out);if(!out.length)tb.append(h('tr',null,h('td',{colspan:'10',class:'giua phu ds-trong'},anhTT('trang_thai_khong_thay','tt-nho'),h('div',null,'Không có chỉ số phù hợp bộ lọc.'))));
  demEl.textContent=out.length+' / '+tong+' chỉ số';theBang(tb.closest('table'));}
function chonNhieuDV(){
  const L=S.locDS,dvs=dsDV().filter(v=>dsCS().some(m=>m.dm===v.id));
  const nut=h('button',{type:'button',class:'cn-nut',id:'ds-dv','aria-expanded':'false'}),ds=h('div',{class:'chon-ds',role:'group','aria-label':'Chọn đầu mối',hidden:true});
  const nhan=()=>{nut.textContent=L.dv.length?L.dv.length+' đầu mối đã chọn':'Tất cả đầu mối';},lai=()=>{nhan();if(S.locDSLai)S.locDSLai();};
  dvs.forEach(v=>{const ck=h('input',{type:'checkbox',id:'ds-dv-'+v.id});ck.checked=L.dv.indexOf(v.id)>=0;
    ck.addEventListener('change',()=>{if(ck.checked){if(L.dv.indexOf(v.id)<0)L.dv.push(v.id);}else L.dv=L.dv.filter(x=>x!==v.id);lai();});ds.append(h('label',{for:'ds-dv-'+v.id},ck,v.ten));});
  ds.append(h('button',{type:'button',class:'nut-lk',onclick:()=>{L.dv=[];ds.querySelectorAll('input').forEach(x=>{x.checked=false;});lai();}},'Bỏ chọn tất cả'));
  nut.addEventListener('click',e=>{e.stopPropagation();const mo=ds.hidden;dongChonNhieu();ds.hidden=!mo;nut.setAttribute('aria-expanded',mo?'true':'false');});
  nhan();return h('div',{class:'chon-nhieu'},nut,ds);}
function dongChonNhieu(){document.querySelectorAll('.chon-ds').forEach(x=>{x.hidden=true;});document.querySelectorAll('.cn-nut').forEach(x=>x.setAttribute('aria-expanded','false'));}

/* Lớp chi tiết chỉ tiêu */
function moCT(c){location.hash='#ct'+pad(c.so);}
function dongCT(){location.hash='#'+(S.view||'tong-quan');}
function veLop(){
  const lop=$('#lop'),an=()=>{if(!lop.hidden){lop.hidden=true;lop.replaceChildren();document.body.classList.remove('khoa-cuon');}};
  if(S.ctMo==null||!S.nhomct.size){an();return;}
  const c=dsCT().find(x=>x.so===S.ctMo);if(!c){an();return;}
  const moi=lop.hidden,cuon=moi?0:lop.scrollTop,ky=S.ky;
  const dong=h('button',{class:'nut-i dong',type:'button',title:'Đóng','aria-label':'Đóng chi tiết chỉ tiêu',html:ICON.dong,onclick:dongCT});
  lop.replaceChildren(h('div',{class:'lop-k',role:'dialog','aria-modal':'true','aria-label':'Chi tiết chỉ tiêu ('+c.so+')'},h('div',{class:'lop-dau'},h('h2',null,'Chi tiết chỉ tiêu – số liệu '+tenKy(ky).toLowerCase()),dong),theCT(c,danhGiaCT(c,ky),ky)));
  lop.hidden=false;document.body.classList.add('khoa-cuon');lop.scrollTop=cuon;if(moi)dong.focus();}

/* Tự cuộn bảng, trình chiếu, toàn màn hình */
function dungCuon(){S.cuon.forEach(x=>clearInterval(x));S.cuon=[];}
function batCuon(){let giam=giamCD();if(giam)return;
  document.querySelectorAll('#noi-dung .tu-cuon').forEach(el=>{let nghi=0,cham=0;el.addEventListener('touchstart',()=>{cham=Date.now();},{passive:true});el.addEventListener('wheel',()=>{cham=Date.now();},{passive:true});
    S.cuon.push(setInterval(()=>{const now=Date.now();if(el.scrollHeight<=el.clientHeight+2||now<nghi||now-cham<8000||el.matches(':hover')||el.contains(document.activeElement))return;
      if(el.scrollTop+el.clientHeight>=el.scrollHeight-1){nghi=now+3000;setTimeout(()=>{el.scrollTop=0;},2600);return;}el.scrollTop+=1;},50));});}
const TC_MD={giay:15,hieu:'keo',man:TRINH_CHIEU.map(x=>x[0])};
function tcDoc(){try{const v=JSON.parse(lsGet('tc')||'null');if(v&&typeof v==='object'){const o=Object.assign({},TC_MD,v);if(!Array.isArray(o.man))o.man=TC_MD.man.slice();return o;}}catch(e){}return Object.assign({},TC_MD,{man:TC_MD.man.slice()});}
function tcLuu(){lsSet('tc',JSON.stringify(S.tc));}
let hgTC=null;
function dsTC(){return TRINH_CHIEU.map(x=>x[0]).filter(v=>S.tc.man.indexOf(v)>=0);}
function nutTC(){const b=$('#nut-tc');b.setAttribute('aria-pressed',S.tcChay?'true':'false');b.title=S.tcChay?'Dừng trình chiếu':'Bắt đầu trình chiếu';b.setAttribute('aria-label',b.title);b.innerHTML=S.tcChay?ICON.dung:ICON.chay;}
function henTC(){clearTimeout(hgTC);const tb=$('#tc-tien');if(!S.tcChay||S.tcTam){if(tb&&!S.tcChay)tb.hidden=true;return;}
  if(tb){const i=tb.firstElementChild,g=Math.max(5,Math.min(300,+S.tc.giay||15));tb.hidden=false;tb.classList.remove('tam');i.style.animation='none';void i.offsetWidth;i.style.animation='tc-chay '+g+'s linear forwards';}
  hgTC=setTimeout(()=>{if(!S.tcChay)return;const ds=dsTC();if(!ds.length){batTatTC();return;}if(S.ctMo!=null||dangGo()){henTC();return;}
    const i=ds.indexOf(S.view);S.hieuUng=S.tc.hieu;S.boQuaLS=true;location.hash='#'+ds[(i+1)%ds.length];henTC();},Math.max(5,Math.min(300,+S.tc.giay||15))*1000);}
function batTatTC(){
  if(S.tcChay){S.tcChay=false;S.tcTam=false;clearTimeout(hgTC);const tb=$('#tc-tien');if(tb)tb.hidden=true;nutTC();document.body.classList.remove('trinh-chieu');bao('Đã dừng trình chiếu.');return;}
  const ds=dsTC();if(!ds.length){bao('Chọn ít nhất một màn hình trong Cài đặt trình chiếu.','loi');moCaiDat();return;}
  S.tcChay=true;nutTC();dongCaiDat();document.body.classList.add('trinh-chieu');if(ds.indexOf(S.view)<0||S.ctMo!=null){S.hieuUng=S.tc.hieu;location.hash='#'+ds[0];}
  S.tcTam=false;henTC();bao('Đang trình chiếu: tự chuyển màn hình sau mỗi '+S.tc.giay+' giây. Nhấn phím cách để tạm dừng.');}
function veCaiDat(){
  const giay=h('input',{type:'number',id:'tc-giay',min:'5',max:'300',value:String(S.tc.giay),style:'width:5.5em'});
  giay.addEventListener('change',()=>{const v=Math.round(+giay.value);S.tc.giay=isFinite(v)?Math.max(5,Math.min(300,v)):15;giay.value=S.tc.giay;tcLuu();if(S.tcChay)henTC();});
  const hieu=h('select',{id:'tc-hieu'},[['keo','Kéo trang'],['mo','Mờ dần'],['khong','Không hiệu ứng']].map(x=>h('option',{value:x[0]},x[1])));hieu.value=S.tc.hieu;
  hieu.addEventListener('change',()=>{S.tc.hieu=hieu.value;tcLuu();});
  const fs=h('fieldset',null,h('legend',null,'Màn hình trình chiếu'),TRINH_CHIEU.map(x=>{const ck=h('input',{type:'checkbox',id:'tc-man-'+x[0]});ck.checked=S.tc.man.indexOf(x[0])>=0;
    ck.addEventListener('change',()=>{S.tc.man=TRINH_CHIEU.map(y=>y[0]).filter(v=>v===x[0]?ck.checked:S.tc.man.indexOf(v)>=0);tcLuu();});return h('label',{class:'ck',for:'tc-man-'+x[0]},ck,x[1]);}));
  $('#cd-tc').replaceChildren(h('h3',null,'Cài đặt trình chiếu'),h('div',{class:'cd-hang'},h('label',{for:'tc-giay'},'Số giây mỗi màn hình'),giay),h('div',{class:'cd-hang'},h('label',{for:'tc-hieu'},'Hiệu ứng chuyển trang'),hieu),fs,
    h('p',{class:'phu nho'},'Dùng khi chiếu lên màn hình lớn tại hội nghị, giao ban: bấm nút ▶ để tự chuyển lần lượt các màn hình đã chọn, bảng số liệu tự cuộn. Cài đặt lưu trên trình duyệt của máy này.'));}
function moCaiDat(){veCaiDat();$('#cd-tc').hidden=false;$('#nut-cd').setAttribute('aria-expanded','true');}
function dongCaiDat(){const p=$('#cd-tc');if(p&&!p.hidden){p.hidden=true;$('#nut-cd').setAttribute('aria-expanded','false');}}
async function toanManHinh(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){bao('Trình xem này chưa cho mở toàn màn hình. Dùng phím F11 của trình duyệt.','loi');}}
function ganCuon(){
  const len=$('#len-dau'),dinh=$('#dinh');let truoc=window.scrollY,cho=false;
  const capNhat=()=>{cho=false;const y=window.scrollY;if(len)len.hidden=y<window.innerHeight*1.2;
    const dau=dinh&&dinh.querySelector('.dau');if(dinh&&dau){dinh.style.setProperty('--cao-dau',dau.offsetHeight+'px');
      const duoc=window.innerWidth<=900&&!document.body.classList.contains('khoa-cuon')&&!document.body.classList.contains('trinh-chieu')&&$('#cd-tc').hidden;
      if(duoc&&y>140&&y>truoc+4)dinh.classList.add('an-dau');else if(!duoc||y<truoc-4||y<=140)dinh.classList.remove('an-dau');}
    truoc=y;};
  window.addEventListener('scroll',()=>{if(!cho){cho=true;requestAnimationFrame(capNhat);}},{passive:true});
  if(len)len.addEventListener('click',()=>{window.scrollTo({top:0,behavior:giamCD()?'auto':'smooth'});const td=$('#noi-dung h2');if(td){td.setAttribute('tabindex','-1');try{td.focus({preventScroll:true});}catch(e){}}});
  const nut=$('#nut-giam-cd');if(nut){const veN=()=>{const g=document.documentElement.dataset.cd==='giam';nut.setAttribute('aria-pressed',g?'true':'false');nut.textContent=g?'Bật lại hiệu ứng chuyển động':'Giảm hiệu ứng chuyển động';};veN();
    nut.addEventListener('click',()=>{const g=document.documentElement.dataset.cd!=='giam';if(g)document.documentElement.dataset.cd='giam';else delete document.documentElement.dataset.cd;try{localStorage.setItem('ctnq_giam_cd',g?'1':'0');}catch(e){}veN();bao(g?'Đã giảm hiệu ứng chuyển động trên máy này.':'Đã bật lại hiệu ứng chuyển động.');});}
  document.addEventListener('keydown',e=>{if(e.key!==' '||!S.tcChay)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName))return;e.preventDefault();
    S.tcTam=!S.tcTam;const tb=$('#tc-tien');if(S.tcTam){clearTimeout(hgTC);if(tb)tb.classList.add('tam');bao('Đã tạm dừng trình chiếu. Nhấn phím cách để chạy tiếp.');}else{henTC();bao('Tiếp tục trình chiếu.');}});
}
function ganNut(){
  $('#nut-lui').addEventListener('click',()=>{if(S.ctMo!=null){dongCT();return;}const v=S.lichSu.pop();S.boQuaLS=true;location.hash='#'+(v||'trang-chu');});
  $('#nut-tmh').addEventListener('click',toanManHinh);
  $('#nut-tc').addEventListener('click',batTatTC);
  $('#nut-cd').addEventListener('click',e=>{e.stopPropagation();if($('#cd-tc').hidden)moCaiDat();else dongCaiDat();});
  $('#nut-giao-dien').addEventListener('click',doiMau);
  $('#nguoi-xem').addEventListener('click',moCheDo);
  $('#lop').addEventListener('click',e=>{if(e.target===e.currentTarget)dongCT();});
  $('#hop').addEventListener('click',e=>{if(e.target===e.currentTarget)dongHop();});
  try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',veNutMau);}catch(e){}
  ganCuon();
  document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('.chon-nhieu'))dongChonNhieu();if(!t.closest||(!t.closest('#cd-tc')&&!t.closest('#nut-cd')))dongCaiDat();});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#hop').hidden)dongHop();else if(!$('#cd-tc').hidden){dongCaiDat();$('#nut-cd').focus();}else if(S.ctMo!=null)dongCT();else dongChonNhieu();});
  veNutMau();}
function capNhatTieuDe(){const n=S.ky?S.ky.slice(0,4):'';$('#dau-td').replaceChildren(h('span',{class:'td-dai'},'Theo dõi thực hiện chỉ tiêu Nghị quyết năm '+n),h('span',{class:'td-ngan'},'Chỉ tiêu Nghị quyết '+n));}
/* Giao diện sáng, tối */
function laToi(){const t=document.documentElement.getAttribute('data-theme');if(t)return t==='dark';try{return matchMedia('(prefers-color-scheme: dark)').matches;}catch(e){return false;}}
function veNutMau(){const b=$('#nut-giao-dien');if(!b)return;const toi=laToi();b.innerHTML=toi?ICON.sang:ICON.toi;b.title=toi?'Chuyển giao diện sáng':'Chuyển giao diện tối (hợp chiếu màn hình lớn)';b.setAttribute('aria-label',b.title);
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',toi?'#3f060b':'#a1111a');}
function doiMau(){const moi=laToi()?'light':'dark';document.documentElement.setAttribute('data-theme',moi);try{localStorage.setItem('ctnq_gh_giao_dien',moi);}catch(e){}veNutMau();}
/* Hộp chọn chế độ làm việc */
function moCheDo(){const K=window.KHO_NQ;if(!K)return;if(K.taiKhoan){if(K.khach)K.dangNhap();else moTaiKhoan();return;}const hop=$('#hop');
  const ten=h('input',{type:'text',id:'cdl-ten',value:K.nguoi.ten||'',placeholder:'Ví dụ: Nguyễn Văn A',autocomplete:'name'}),dv=h('input',{type:'text',id:'cdl-dv',value:K.nguoi.dv||'',placeholder:'Ví dụ: Phòng Kinh tế xã'});
  const o=(v,td,mt)=>h('label',{class:'vai-o'},h('input',{type:'radio',name:'vai',value:v,checked:K.vai===v?true:null}),h('b',null,td),h('span',null,mt));
  const loi=h('p',{class:'loi-chu nho',hidden:true});
  const f=h('form',{class:'lop-k hop-k',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td'},
    h('div',{class:'lop-dau'},h('h2',{id:'hop-td'},'Chế độ làm việc trên máy này'),h('button',{class:'nut-i',type:'button','aria-label':'Đóng',html:ICON.dong,onclick:dongHop})),
    h('div',{class:'vai-ds'},
      o('xem','Xem','Lãnh đạo, cán bộ theo dõi số liệu chung; không nhập số liệu.'),
      o('capnhat','Cập nhật số liệu, ghi ý kiến','Đầu mối nhập số liệu hằng tháng; lãnh đạo ghi ý kiến chỉ đạo. Số liệu lưu trên máy này, sau đó tải tệp gửi Ban Xây dựng Đảng.'),
      o('quantri','Quản trị (Ban Xây dựng Đảng)','Nhận tệp của các đầu mối, sửa danh mục, khóa sổ, đóng gói tệp số liệu để đưa lên GitHub.')),
    h('label',{class:'truong'},h('span',null,'Họ và tên (ghi kèm số liệu, ý kiến do đồng chí nhập)'),ten),
    h('label',{class:'truong'},h('span',null,'Đơn vị, chức vụ'),dv),
    K.soThayDoi()?h('p',{class:'phu nho'},'Máy này đang có '+K.soThayDoi()+' thay đổi chưa đưa lên trang chung; đổi chế độ không làm mất các thay đổi này.'):null,
    h('p',{class:'phu nho'},'Chế độ chỉ áp dụng trên trình duyệt của máy này. Số liệu chung chỉ thay đổi khi Ban Xây dựng Đảng đưa tệp số liệu mới lên GitHub.'),
    loi,h('div',{class:'hang-nut'},h('button',{class:'nut',type:'button',onclick:dongHop},'Hủy'),h('button',{class:'nut chinh',type:'submit'},'Áp dụng')));
  f.addEventListener('submit',e=>{e.preventDefault();const v=(f.querySelector('input[name=vai]:checked')||{}).value||'xem';
    if(v!=='xem'&&!ten.value.trim()){loi.hidden=false;loi.textContent='Nhập họ và tên để ghi kèm số liệu, ý kiến.';ten.focus();return;}K.datCheDo(v,ten.value,dv.value);});
  hop.replaceChildren(f);hop.hidden=false;document.body.classList.add('khoa-cuon');setTimeout(()=>{const c=f.querySelector('input[name=vai]:checked');(c||f.querySelector('input')).focus();},30);}
function dongHop(){const hop=$('#hop');if(hop.hidden)return;hop.hidden=true;hop.replaceChildren();hop.dataset.loai='';S.nvMo=null;if(S.ctMo==null)document.body.classList.remove('khoa-cuon');const b=$('#nguoi-xem');if(b)b.focus();}

function veCanChiDao(ky){
  const nam=ky.slice(0,4),ds=[];dsCS().forEach(m=>{const d=danhGia(m,ky);if(d.st==='nguy'||d.st==='cham')ds.push({m:m,d:d});});
  ds.sort((a,b)=>(TT[b.d.st].muc-TT[a.d.st].muc)||((a.d.tl==null?1:a.d.tl)-(b.d.tl==null?1:b.d.tl)));
  const k=h('section',{class:'khoi'},h('h2',null,'Cần tập trung chỉ đạo'),h('p',{class:'phu nho'},ds.length?ds.length+' chỉ số chậm tiến độ hoặc có nguy cơ không đạt chỉ tiêu năm, xếp theo mức độ.':'Không có chỉ số chậm tiến độ trong kỳ này.'));
  if(!ds.length)return k;
  const ol=h('ol',{class:'ccd'});
  ds.forEach(x=>{const m=x.m,d=x.d,c=S.nhomct.get(m.ct),cd=chiDaoMoi(m.ct),tl=moTaTL(m,d);
    ol.append(h('li',{class:'ccd-muc'},h('div',{class:'ccd-dau'},chip(d.st),h('a',{class:'ccd-ten',href:'#ct'+pad(c?c.so:0)},'('+m.so+') '+m.ten)),
      h('div',{class:'ccd-so'},h('b',null,giaTriChu(m,d.g.r)),(m.dvt&&m.dvt!=='%'&&m.kieu!=='dinhtinh')?' '+m.dvt:'',' / chỉ tiêu: '+chiTieuChu(m,nam),tl?' · '+tl:'',d.g.cu?' · số liệu '+tenKy(d.g.ky):''),
      h('div',{class:'phu nho'},'Đầu mối: '+tenDV(m.dm)),
      d.g.r&&d.g.r.gc?h('p',{class:'ccd-gc'},catNgan(d.g.r.gc,220)):null,
      cd?h('p',{class:'ccd-cd'},h('b',null,'Chỉ đạo: '),catNgan(cd.nd,200),h('span',{class:'phu nho'},' — '+(tenNguoi(cd.nguoi)||'Lãnh đạo')+', '+thoiGian(cd.luc))):null));});
  k.append(ol);return k;
}
function veTinhHinhCapNhat(){
  const ky=kyHH(),tb=h('tbody');let du=0,tong=0;
  dsDV().forEach(dv=>{const ms=dsCS().filter(m=>m.dm===dv.id);if(!ms.length)return;tong++;let c=0,luc='';
    ms.forEach(m=>{const r=kq(m.id,ky);if(r){c++;if((r.luc||'')>luc)luc=r.luc||'';}});if(c===ms.length)du++;
    tb.append(h('tr',null,h('td',null,dv.ten),h('td',{class:'so-cot'},h('span',{class:'tien'},h('span',{class:'tien-thanh'},h('span',{style:'width:'+Math.round(100*c/ms.length)+'%'})),c+'/'+ms.length)),h('td',{class:'phu nho'},luc?thoiGian(luc):'Chưa cập nhật')));});
  return h('section',{class:'khoi'},h('h2',null,'Cập nhật kỳ '+tenKy(ky)),
    h('p',{class:'phu nho'},'Số liệu lũy kế đến hết ngày '+ngayCuoi(ky)+(S.cfg.han_ngay?'; hạn cập nhật ngày '+S.cfg.han_ngay+'/'+thangSau(ky):'')+'. ',h('b',null,du+'/'+tong),' đầu mối đã cập nhật đủ.'),
    h('div',{class:'cuon'},h('table',{class:'bang gon'},h('thead',null,h('tr',null,h('th',null,'Đầu mối'),h('th',{class:'so-cot'},'Chỉ số đã cập nhật'),h('th',null,'Lần cuối'))),tb)));
}
function veGanDay(){
  const ds=[...S.kq.values()].filter(r=>r.nguoi||r.cn).sort((a,b)=>(b.luc||'').localeCompare(a.luc||'')).slice(0,8);
  const k=h('section',{class:'khoi'},h('h2',null,'Cập nhật gần đây'));
  if(!ds.length){k.append(h('p',{class:'phu nho'},'Chưa có lượt cập nhật nào của các đầu mối. Số liệu các tháng 6 - 9/2026 được nhập ban đầu từ báo cáo của Đảng ủy xã.'));return k;}
  k.append(h('ul',{class:'gd'},ds.map(r=>{const m=S.ct.get(r.ma);return h('li',null,h('span',{class:'phu nho'},thoiGian(r.luc)+' · '),h('b',null,r.nguoi?tenNguoi(r.nguoi):tenDVNgan(r.dv)),' cập nhật '+(m?'('+m.so+') '+m.ten:r.ma)+', '+tenKy(r.ky)+': ',h('b',null,m?giaTriChu(m,r):''));})));
  return k;
}

/* ---------- Chỉ tiêu ---------- */
function theCT(c,d,ky){
  const nam=ky.slice(0,4),dms=[...new Set(csCua(c.id).map(m=>m.dm))].map(tenDV).join('; ');
  const the=h('article',{class:'khoi the',id:'ct'+pad(c.so)});
  the.append(h('header',{class:'the-dau'},h('span',{class:'the-so'},'('+c.so+')'),h('h3',null,c.ten),chip(d.st)),
    h('p',{class:'phu nho the-dm'},'Đầu mối: '+(dms||'Chưa phân công')),
    h('div',{class:'hai-nq'},h('div',{class:'nq'},h('div',{class:'nq-nhan'},'Nghị quyết Đại hội I (2025 - 2030)'),h('p',null,c.nq_dh||'—'),c.vt_dh?h('p',{class:'phu nho'},c.vt_dh):null),
      h('div',{class:'nq'},h('div',{class:'nq-nhan'},'Nghị quyết năm '+nam),h('p',null,(c.nq_nam&&c.nq_nam[nam])||('Chưa có nội dung chỉ tiêu năm '+nam+'.')))));
  const ds=h('div',{class:'ds-cs'});d.ds.forEach(x=>ds.append(hangCS(x.m,x.d,ky)));
  the.append(ds,khoiChiDao(c));
  return the;
}
function xuHuong(m,nam,st){
  if(m.kieu==='dinhtinh'){const w=h('span',{class:'o12 xh-bao',role:'img','aria-label':'Kết quả 12 tháng năm '+nam});for(let i=1;i<=12;i++){const r=kq(m.id,nam+'-'+pad(i));w.append(h('i',{class:r?(r.dat==='dat'?'dat':r.dat==='chua_dat'?'nguy':'chua_dg'):'',title:'Tháng '+i}));}return w;}
  const pts=[];for(let i=1;i<=12;i++){const r=kq(m.id,nam+'-'+pad(i));if(r&&typeof r.gt==='number')pts.push([i,r.gt]);}
  if(!pts.length)return h('span',{class:'xh-bao xh-trong'},'—');
  const kh=khNam(m,nam),ys=pts.map(p=>p[1]);if(kh!=null)ys.push(kh);let lo=Math.min.apply(null,ys),hi=Math.max.apply(null,ys);if(m.kieu==='luyke')lo=Math.min(0,lo);if(hi-lo<1e-9)hi=lo+1;
  const W=124,H=34,X=i=>4+(i-1)*(W-8)/11,Y=v=>H-4-(v-lo)*(H-8)/(hi-lo);
  let s='<svg class="xh" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><line class="xh-truc" x1="4" x2="'+(W-4)+'" y1="'+(H-4)+'" y2="'+(H-4)+'"/>';
  if(kh!=null)s+='<line class="xh-kh" x1="4" x2="'+(W-4)+'" y1="'+Y(kh).toFixed(1)+'" y2="'+Y(kh).toFixed(1)+'"/>';
  if(pts.length>1)s+='<polyline class="xh-duong" points="'+pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')+'"/>';
  pts.forEach((p,j)=>{const cuoi=j===pts.length-1;s+='<circle class="'+(cuoi?'xh-cuoi '+st:'xh-diem')+'" cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="'+(cuoi?3.4:1.9)+'"/>';});
  return h('span',{class:'xh-bao',html:s+'</svg>',title:'Diễn biến các tháng năm '+nam+'; nét đứt là chỉ tiêu năm'});
}
function hangCS(m,d,ky){
  const nam=ky.slice(0,4),g=d.g,r=g.r,tl=moTaTL(m,d),tien=(m.kieu==='luyke'&&d.mong!=null&&d.st!=='dat')?'tiến độ phân kỳ '+pt(d.mong):'';
  const gt=r?giaTriChu(m,r):(d.st==='chua_dg'?'Chưa đánh giá':'Chưa cập nhật');
  let hang=null;
  const nut=h('button',{class:'nut-lk',type:'button','aria-expanded':S.mo[m.id]?'true':'false',onclick:e=>{S.mo[m.id]=!S.mo[m.id];const b=e.currentTarget;b.setAttribute('aria-expanded',S.mo[m.id]?'true':'false');b.textContent=S.mo[m.id]?'Thu gọn':'Chi tiết, diễn biến 12 tháng';const cu=hang.querySelector('.cs-ct');if(cu)cu.remove();if(S.mo[m.id])hang.append(chiTietCS(m,ky));}},S.mo[m.id]?'Thu gọn':'Chi tiết, diễn biến 12 tháng');
  hang=h('div',{class:'cs'},
    h('div',{class:'cs-trai'},h('div',{class:'cs-ten'},h('span',{class:'ma'},m.so||''),m.ten),
      h('div',{class:'phu nho'},'Chỉ tiêu '+nam+': ',h('b',null,chiTieuChu(m,nam)),m.kieu==='luyke'?' (cộng dồn trong năm)':'',m.kh_nk?' · cả nhiệm kỳ: '+so(m.kh_nk)+dvtSau(m):'',' · '+tenDV(m.dm)),nut),
    h('div',{class:'cs-phai'},h('div',{class:'cs-gt'},h('span',{class:'gt'+(r?'':' gt-trong')},gt),r&&m.kieu!=='dinhtinh'&&m.dvt&&m.dvt!=='%'?h('span',{class:'dvt'},m.dvt):null,g.cu?h('span',{class:'cu',title:'Chưa có số liệu kỳ đang xem'},'số liệu '+tenKy(g.ky)):null),
      h('div',{class:'cs-tl phu nho'},[tl,tien].filter(Boolean).join(' · ')),chip(d.st),xuHuong(m,nam,d.st)));
  if(S.mo[m.id])hang.append(chiTietCS(m,ky));
  return hang;
}
function chiTietCS(m,ky){
  const nam=ky.slice(0,4),box=h('div',{class:'cs-ct'}),r=kq(m.id,ky);
  if(r)box.append(h('dl',{class:'tt-dl'},r.gc?[h('dt',null,'Ghi chú'),h('dd',null,r.gc)]:null,r.nguon?[h('dt',null,'Nguồn, căn cứ'),h('dd',null,r.nguon)]:null,
    h('dt',null,'Cập nhật'),h('dd',null,r.nguoi?tenNguoi(r.nguoi)+', '+thoiGian(r.luc):r.cn?tenDV(r.dv)+', '+thoiGian(r.luc):'Nhập ban đầu từ báo cáo của Đảng ủy xã')));
  else box.append(h('p',{class:'phu nho'},'Chưa có số liệu '+tenKy(ky)+'.'));
  if(m.ghi)box.append(h('p',{class:'phu nho'},m.ghi));
  const t1=h('tr',null,h('th',null,'Tháng')),t2=h('tr',null,h('th',null,'Kết quả')),t3=h('tr',null,h('th',null,'Đánh giá'));
  for(let i=1;i<=12;i++){const k=nam+'-'+pad(i),rr=kq(m.id,k),dd=danhGia(m,k,true);t1.append(h('th',null,String(i)));t2.append(h('td',null,rr?(giaTriChu(m,rr)||'—'):''));t3.append(h('td',null,rr?h('i',{class:'cham-tt '+dd.st,title:TT[dd.st].ten}):''));}
  box.append(h('div',{class:'cuon'},h('table',{class:'bang thang'},h('thead',null,t1),h('tbody',null,t2,t3))));
  if(r&&Array.isArray(r.ls)&&r.ls.length)box.append(h('details',{class:'ls'},h('summary',null,'Lịch sử chỉnh sửa kỳ này ('+r.ls.length+')'),
    h('ul',null,r.ls.slice().reverse().map(x=>h('li',null,(x.luc?thoiGian(x.luc)+' · ':'')+(x.nguoi?tenNguoi(x.nguoi):'Nhập ban đầu')+': '+(m.kieu==='dinhtinh'?(x.dat==='dat'?'Đạt':x.dat==='chua_dat'?'Chưa đạt':'Chưa đánh giá'):(typeof x.gt==='number'?so(x.gt)+dvtSau(m):'(trống)')))))));
  return box;
}
function khoiChiDao(c){
  if(khach())return h('div',{class:'cd'},h('p',{class:'phu nho'},'Ý kiến chỉ đạo chỉ hiển thị với cán bộ đã đăng nhập.'));
  const ds=[...S.cd.values()].filter(x=>x.ct===c.id).sort((a,b)=>(b.luc||'').localeCompare(a.luc||''));
  const box=h('div',{class:'cd'},h('div',null,h('b',null,'Ý kiến chỉ đạo'),h('span',{class:'phu nho'},ds.length?' ('+ds.length+')':' – chưa có ý kiến')));
  if(ds.length){box.append(h('ul',{class:'cd-ds'},ds.slice(0,S.mo['cd'+c.id]?100:3).map(x=>h('li',null,h('p',null,x.nd),
      h('div',{class:'phu nho'},(tenNguoi(x.nguoi)||'Lãnh đạo')+' · '+thoiGian(x.luc)+(x.ky?' · kỳ '+tenKy(x.ky):''),(x.nguoi&&x.nguoi===S.uid)||quanTri()?nutXoa('Xóa',()=>xoaChiDao(x.id)):null)))));
    if(ds.length>3&&!S.mo['cd'+c.id])box.append(h('button',{class:'nut-lk',type:'button',onclick:()=>{S.mo['cd'+c.id]=true;ve();}},'Xem tất cả '+ds.length+' ý kiến'));}
  if(S.db&&(TK()?laTTk():coGhi())){
    const ta=h('textarea',{rows:'2',id:'cd-'+c.id,placeholder:'Ghi ý kiến chỉ đạo đối với chỉ tiêu ('+c.so+')…','aria-label':'Ý kiến chỉ đạo chỉ tiêu '+c.so,oninput:e=>{S.cdNhap[c.id]=e.target.value;}},S.cdNhap[c.id]||'');
    const nut=h('button',{class:'nut',type:'button',onclick:async()=>{const t=ta.value.trim();if(!t){ta.focus();return;}nut.disabled=true;
      try{await S.db.collection('chidao').add({ct:c.id,ky:S.ky,nd:t,nguoi:S.uid||null,luc:new Date().toISOString()});S.cdNhap[c.id]='';ta.value='';bao('Đã ghi ý kiến chỉ đạo.');}catch(e){loiGhi(e);}finally{nut.disabled=false;}}},'Gửi ý kiến');
    box.append(h('div',{class:'cd-viet','data-giu':''},ta,nut));
    if(TK())box.append(h('div',{class:'cd-giao'},h('button',{class:'nut-lk',type:'button',onclick:()=>moGiaoNV(null,{ct:c.id,td:'',nd:(S.cdNhap[c.id]||'').trim()})},'+ Giao nhiệm vụ gắn với chỉ tiêu ('+c.so+')')));}
  return box;
}
async function xoaChiDao(id){try{await S.db.collection('chidao').doc(id).delete();bao('Đã xóa ý kiến.');}catch(e){loiGhi(e);}}

/* ---------- Cập nhật số liệu ---------- */
function docSo(s,dvt){s=String(s==null?'':s).trim().replace(/\s+/g,'');if(!s)return null;
  if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');else if(s.indexOf('.')>=0){const p=s.split('.');if(p.length>2||(p[1].length===3&&dvt!=='%'))s=p.join('');}
  const v=Number(s);return isFinite(v)?v:NaN;}
const nhapKey=(m,ky)=>ky+'__'+m.id;
function draftCua(m,ky){const id=nhapKey(m,ky);if(!S.nhap[id]){const r=kq(m.id,ky);S.nhap[id]={gt:r&&typeof r.gt==='number'?String(r.gt).replace('.',','):'',dat:(r&&r.dat)||'',gc:(r&&r.gc)||'',nguon:(r&&r.nguon)||'',ban:false};}return S.nhap[id];}
function veCapNhat(){
  const goc=h('div',{class:'luoi'}),ks=dsKy().slice().reverse();
  if(!S.kyNhap)S.kyNhap=kyHH();if(S.dvNhap==null)S.dvNhap=laDMk()?dvToi():(lsGet('dv')||'');
  const dvCo=dsDV().filter(d=>dsCS().some(m=>m.dm===d.id));
  const dvSel=h('select',{id:'nhap-dv','aria-label':'Đơn vị'},h('option',{value:''},'— Chọn đơn vị —'),dvCo.map(d=>h('option',{value:d.id},d.ten)),quanTri()?h('option',{value:'*'},'Tất cả chỉ số (quản trị)'):null);dvSel.value=S.dvNhap;
  const kySel=h('select',{id:'nhap-ky','aria-label':'Kỳ'},ks.map(k=>h('option',{value:k},tenKy(k)+(khoa(k)?' (đã khóa sổ)':''))));kySel.value=S.kyNhap;
  dvSel.addEventListener('change',()=>{S.dvNhap=dvSel.value;lsSet('dv',dvSel.value);ve();});kySel.addEventListener('change',()=>{S.kyNhap=kySel.value;ve();});
  const ky=S.kyNhap;
  goc.append(h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Cập nhật số liệu hằng tháng'),
    h('p',{class:'phu nho'},'Nhập số liệu lũy kế từ đầu năm đến hết ngày '+ngayCuoi(ky)+(S.cfg.han_ngay?' (hạn cập nhật ngày '+S.cfg.han_ngay+'/'+thangSau(ky)+')':'')+'. Mỗi chỉ số ghi nguồn, căn cứ số liệu và ghi chú kết quả nổi bật, nguyên nhân chậm, giải pháp.'),
    TK()?h('p',{class:'phu nho',style:'margin-top:6px'},laDMk()?'Bấm Lưu: số liệu vào ngay cơ sở dữ liệu chung, ghi kèm tên tài khoản; Thường trực, lãnh đạo xem được ngay. Tài khoản Đầu mối nhập được các chỉ số do '+tenDV(dvToi())+' phụ trách.':quanTri()?'Tài khoản Quản trị sửa được số liệu mọi đơn vị, kể cả kỳ đã khóa sổ; mỗi lần sửa ghi nhật ký.':'Số liệu do tài khoản Đầu mối của từng đơn vị cập nhật; tài khoản của đồng chí chỉ xem.'):
    h('p',{class:'phu nho',style:'margin-top:6px'},'Số liệu lưu trên máy này; sau khi lưu, bấm ',h('b',null,'Tải tệp gửi Ban Xây dựng Đảng'),' và gửi tệp qua Zalo hoặc thư điện tử. Ban Xây dựng Đảng đưa lên trang chung để mọi người cùng xem.'),
    h('div',{class:'hang-chon'},h('label',null,h('span',null,'Đơn vị'),dvSel),h('label',null,h('span',null,'Kỳ'),kySel))),
    h('div',{class:'mh'},anh('cap_nhat','Minh họa cán bộ cập nhật số liệu'))));
  if(TK()){if(laDMk()&&S.dvNhap&&S.dvNhap!==dvToi())goc.append(thongBaoNho('Đơn vị này do đầu mối khác cập nhật: chỉ xem. Chọn '+tenDV(dvToi())+' để nhập số liệu.'));}
  else if(S.ghi===false)goc.append(h('div',{class:'khoi tb-nho'},h('p',null,'Máy này đang ở chế độ Xem. Để nhập số liệu hoặc ghi ý kiến chỉ đạo, chuyển sang chế độ Cập nhật số liệu.'),h('div',{class:'hang-chon'},h('button',{class:'nut chinh',type:'button',onclick:moCheDo},'Đổi chế độ làm việc'))));
  else if(window.KHO_NQ&&window.KHO_NQ.vai==='capnhat')goc.append(khoiGui());
  if(!S.dvNhap){goc.append(h('p',{class:'khoi phu'},'Chọn đơn vị để hiện các chỉ số đơn vị được giao theo dõi.'));return goc;}
  const ms=dsCS().filter(m=>S.dvNhap==='*'||m.dm===S.dvNhap),biKhoa=(khoa(ky)&&!quanTri())||S.ghi===false||(TK()&&!quanTri()&&!(laDMk()&&S.dvNhap===dvToi()));
  if(khoa(ky))goc.append(tbKhoa(quanTri()?'Kỳ '+tenKy(ky)+' đã khóa sổ; quản trị vẫn sửa được.':'Kỳ '+tenKy(ky)+' đã khóa sổ sau khi tổng hợp báo cáo. Cần điều chỉnh số liệu, đề nghị liên hệ quản trị trang.'));
  const form=h('section',{class:'khoi',id:'form-nhap','data-giu':''},h('div',{class:'form-dau'},h('h2',null,(S.dvNhap==='*'?'Tất cả chỉ số':tenDV(S.dvNhap))+' – '+tenKy(ky)),h('span',{class:'phu nho'},ms.length+' chỉ số')));
  ms.forEach(m=>form.append(hangNhap(m,ky,biKhoa)));
  if(!ms.length)form.append(h('p',{class:'phu'},'Đơn vị chưa được giao chỉ số nào.'));
  const luuHet=h('button',{class:'nut chinh',type:'button',id:'luu-het',disabled:biKhoa,onclick:()=>luuTatCa(ms,ky,luuHet)},'Lưu tất cả thay đổi');
  form.append(h('div',{class:'form-cuoi'},h('span',{class:'phu nho',id:'dem-doi'},''),luuHet));
  goc.append(form);setTimeout(demDoi,0);
  return goc;
}
function hangNhap(m,ky,khoaNhap){
  const nam=ky.slice(0,4),dr=draftCua(m,ky),r=kq(m.id,ky),thang=+ky.slice(5);
  const truoc=thang>1?layGT(m,nam+'-'+pad(thang-1)):{r:null};
  const cd=chiDaoMoi(m.ct);
  const xem=h('span',{class:'phu nho','aria-live':'polite'});
  const nut=h('button',{class:'nut',type:'button',disabled:!dr.ban||khoaNhap,onclick:()=>luuMot(m,ky,nut)},'Lưu');
  let hang=null;
  const danhDau=()=>{dr.ban=true;if(!khoaNhap)nut.disabled=false;if(hang)hang.classList.add('doi');demDoi();};
  const xemTruoc=()=>{if(m.kieu==='dinhtinh'){xem.textContent='';return;}const v=docSo(dr.gt,m.dvt);xem.textContent=dr.gt===''?'':(Number.isNaN(v)?'Số chưa hợp lệ':'= '+so(v)+dvtSau(m));xem.classList.toggle('loi-chu',dr.gt!==''&&Number.isNaN(v));};
  let o;
  if(m.kieu==='dinhtinh'){o=h('select',{id:'gt-'+nhapKey(m,ky),'aria-label':'Kết quả: '+m.ten},h('option',{value:''},'— Chọn kết quả —'),h('option',{value:'dat'},'Đạt'),h('option',{value:'chua_dat'},'Chưa đạt'),h('option',{value:'chua_dg'},'Chưa đánh giá'));o.value=dr.dat;o.addEventListener('change',()=>{dr.dat=o.value;danhDau();});}
  else{o=h('input',{id:'gt-'+nhapKey(m,ky),type:'text',inputmode:'decimal',autocomplete:'off',value:dr.gt,placeholder:m.cuoi_nam?'Có thể để trống':'Nhập số liệu','aria-label':'Kết quả: '+m.ten});o.addEventListener('input',()=>{dr.gt=o.value;xemTruoc();danhDau();});}
  const gc=h('textarea',{id:'gc-'+nhapKey(m,ky),rows:'2',placeholder:'Ghi chú: kết quả nổi bật, nguyên nhân chậm, giải pháp, kiến nghị','aria-label':'Ghi chú: '+m.ten},dr.gc);gc.addEventListener('input',()=>{dr.gc=gc.value;danhDau();});
  const ng=h('input',{id:'ng-'+nhapKey(m,ky),type:'text',value:dr.nguon,placeholder:'Nguồn, căn cứ số liệu','aria-label':'Nguồn, căn cứ: '+m.ten});ng.addEventListener('input',()=>{dr.nguon=ng.value;danhDau();});
  if(khoaNhap){o.disabled=true;gc.disabled=true;ng.disabled=true;}
  xemTruoc();
  hang=h('div',{class:'nh'+(dr.ban?' doi':'')+(S.vuaLuu&&Date.now()-(S.vuaLuu[m.id]||0)<4000?' vua-luu':'')},
    h('div',{class:'nh-trai'},h('div',{class:'cs-ten'},h('span',{class:'ma'},m.so||''),m.ten),
      h('div',{class:'phu nho'},'Chỉ tiêu '+nam+': ',h('b',null,chiTieuChu(m,nam)),m.kieu==='luyke'?' (cộng dồn)':''),
      truoc.r?h('div',{class:'phu nho'},'Kỳ trước ('+tenKy(truoc.ky)+'): '+giaTriChu(m,truoc.r)+(m.kieu!=='dinhtinh'&&m.dvt&&m.dvt!=='%'?' '+m.dvt:'')):null,
      m.ghi?h('div',{class:'phu nho'},m.ghi):null,
      r?h('div',{class:'phu nho'},r.nguoi?'Đã lưu: '+tenNguoi(r.nguoi)+', '+thoiGian(r.luc):'Số liệu nhập ban đầu từ báo cáo'):h('div',{class:'nho chua-luu'},'Chưa có số liệu kỳ này'),
      cd?h('div',{class:'nho cd-ngan'},h('b',null,'Chỉ đạo: '),catNgan(cd.nd,160)):null),
    h('div',{class:'nh-phai'},h('div',{class:'nh-gt'},o,m.kieu!=='dinhtinh'?h('span',{class:'dvt'},m.dvt==='%'?'%':(m.dvt||'')):null,xem),gc,h('div',{class:'nh-cuoi'},ng,nut)));
  return hang;
}
function chuanBi(m,ky){const dr=draftCua(m,ky);let gt=null,dat=null;
  if(m.kieu==='dinhtinh')dat=dr.dat||null;else{gt=docSo(dr.gt,m.dvt);if(Number.isNaN(gt))return {loi:'('+m.so+') số liệu chưa hợp lệ: '+dr.gt};}
  if(gt==null&&!dat&&!dr.gc.trim())return {loi:'('+m.so+') chưa có số liệu hoặc ghi chú để lưu.'};
  return {gt:gt,dat:dat,gc:dr.gc.trim(),nguon:dr.nguon.trim()};}
async function ghiKQ(m,ky,v){const id=nhapKey(m,ky),cu=S.kq.get(id),ls=cu&&Array.isArray(cu.ls)?cu.ls.slice(-19):[];
  if(cu)ls.push({gt:typeof cu.gt==='number'?cu.gt:null,dat:cu.dat||null,luc:cu.luc||null,nguoi:cu.nguoi||null});
  await S.db.collection('ketqua').doc(id).set({ky:ky,ma:m.id,gt:v.gt,dat:v.dat,gc:v.gc,nguon:v.nguon,dv:m.dm||'',nguoi:S.uid||null,luc:new Date().toISOString(),ls:ls});}
async function luuMot(m,ky,nut){const v=chuanBi(m,ky);if(v.loi){bao(v.loi,'loi');return;}nut.disabled=true;nut.textContent='Đang lưu…';
  try{await ghiKQ(m,ky,v);delete S.nhap[nhapKey(m,ky)];(S.vuaLuu||(S.vuaLuu={}))[m.id]=Date.now();bao('Đã lưu ('+m.so+') '+m.ten+'.','xong');henVe();congKhaiLai(ky);}catch(e){nut.disabled=false;nut.textContent='Lưu';loiGhi(e);}}
async function luuTatCa(ms,ky,nut){const can=ms.filter(m=>{const d=S.nhap[nhapKey(m,ky)];return d&&d.ban;});if(!can.length){bao('Chưa có thay đổi nào để lưu.');return;}
  const loi=[],ok=[];can.forEach(m=>{const v=chuanBi(m,ky);if(v.loi)loi.push(v.loi);else ok.push([m,v]);});
  if(loi.length){bao(loi[0]+(loi.length>1?' (và '+(loi.length-1)+' chỉ số khác)':''),'loi');return;}
  nut.disabled=true;let i=0;
  try{for(const x of ok){i++;nut.textContent='Đang lưu '+i+'/'+ok.length+'…';await ghiKQ(x[0],ky,x[1]);delete S.nhap[nhapKey(x[0],ky)];(S.vuaLuu||(S.vuaLuu={}))[x[0].id]=Date.now();}bao('Đã lưu '+ok.length+' chỉ số.','xong');congKhaiLai(ky);}
  catch(e){loiGhi(e);}finally{nut.disabled=false;nut.textContent='Lưu tất cả thay đổi';henVe();}}
/* Quản trị lưu số liệu của kỳ có trong bản công khai (kỳ đã khóa sổ, hoặc kỳ chưa khóa sổ đã chọn công khai): tự công khai lại */
async function congKhaiLai(ky){const ck=S.ck;if(!quanTri()||!ck||!ck.luc||!(khoa(ky)||(ck.kyMo&&ky<=ck.kyMo)))return;
  try{await window.KHO_NQ.congKhai();}catch(e){bao('Đã lưu, nhưng chưa công khai lại được bản số liệu công khai: vào Quản trị, bấm “Công khai lại ngay”.','loi');}}
function demDoi(){const el=$('#dem-doi');if(!el)return;const n=Object.values(S.nhap).filter(d=>d.ban).length;el.textContent=n?n+' chỉ số có thay đổi chưa lưu':'Không có thay đổi chưa lưu';}
function khoiGui(){const K=window.KHO_NQ,ds=K.dsThayDoi().filter(x=>/^(ketqua|chidao)\//.test(x.p)),n=ds.length,cd=ds.filter(x=>x.p.indexOf('chidao/')===0).length;
  return h('section',{class:'khoi'},h('div',{class:'form-dau'},h('h2',null,'Gửi số liệu về Ban Xây dựng Đảng'),h('span',{class:'phu nho'},n?(n-cd)+' số liệu, '+cd+' ý kiến chờ gửi':'Chưa có mục chờ gửi')),
    h('p',{class:'phu nho'},n?'Các mục đã lưu trên máy này nhưng chưa có trên trang chung. Bấm nút để tải tệp, gửi tệp qua Zalo hoặc thư điện tử cho Ban Xây dựng Đảng; khi trang chung đã có, máy này tự xóa các mục đã gửi.':'Sau khi lưu số liệu ở dưới, bấm nút để tải tệp gửi Ban Xây dựng Đảng.'),
    h('div',{class:'hang-chon'},h('button',{class:'nut chinh',type:'button',disabled:!n,onclick:taiTepGui},'Tải tệp gửi Ban Xây dựng Đảng')));}

/* ---------- Quản trị ---------- */
async function luuCfg(p){await S.db.doc('cauhinh/chung').set(JSON.parse(JSON.stringify(Object.assign({},S.cfg,p))));}
function veQuanTri(){if(TK())return h('div',{class:'luoi'},qtTaiKhoan(),qtCongKhai(),qtDuLieuTK(),qtNhatKy(),qtKhoaSo(),qtChiSo(),qtDonVi(),qtNoiDung());return h('div',{class:'luoi'},qtNhanTep(),qtDongGoi(),qtKhoaSo(),qtChiSo(),qtDonVi(),qtNoiDung());}
/* Bước 1: nhận tệp của các đầu mối */
function qtNhanTep(){const K=window.KHO_NQ;
  const inp=h('input',{type:'file',accept:'.json,application/json',multiple:true,class:'an-chu',id:'tep-nhan'});
  const vung=h('div',{class:'nhap-tep'},h('p',null,h('b',null,'Kéo thả tệp cập nhật của các đầu mối vào đây')),
    h('p',{class:'phu nho'},'Tệp có tên dạng cap_nhat_so_lieu_….json do đầu mối gửi qua Zalo, thư điện tử; chọn được nhiều tệp cùng lúc. Trang kiểm tra từng mục: chỉ nhận số liệu, ý kiến hợp lệ, bỏ qua mục thuộc kỳ đã khóa sổ hoặc cũ hơn số liệu đang có.'),
    h('div',null,h('label',{class:'nut',for:'tep-nhan'},'Chọn tệp…')),inp);
  const xuLy=async files=>{const ds=[];for(const f of files){let kq;try{kq=K.nhanTep(await f.text());}catch(e){kq={loi:'Không đọc được tệp.'};}ds.push({ten:f.name,kq:kq});}
    S.kqNhan=ds.concat(S.kqNhan||[]).slice(0,30);const n=ds.reduce((a,x)=>a+(x.kq.moi?x.kq.moi.length:0),0);bao(n?'Đã nhận '+n+' mục từ '+ds.length+' tệp. Kiểm tra rồi đóng gói ở bước 2.':'Không có mục mới trong tệp đã chọn.',n?null:'loi');henVe();};
  inp.addEventListener('change',()=>{if(inp.files.length)xuLy([...inp.files]);inp.value='';});
  vung.addEventListener('dragover',e=>{e.preventDefault();vung.classList.add('keo');});vung.addEventListener('dragleave',()=>vung.classList.remove('keo'));
  vung.addEventListener('drop',e=>{e.preventDefault();vung.classList.remove('keo');if(e.dataTransfer&&e.dataTransfer.files.length)xuLy([...e.dataTransfer.files]);});
  const k=h('section',{class:'khoi'},h('h2',null,'Bước 1. Nhận tệp số liệu của các đầu mối'),vung);
  if(S.kqNhan&&S.kqNhan.length)k.append(h('ul',{class:'ds-ghi kq-nhan'},S.kqNhan.map(x=>veKetQuaNhan(x))));
  return k;}
function veKetQuaNhan(x){const r=x.kq;if(r.loi)return h('li',null,h('b',null,x.ten),': ',h('span',{class:'loi-chu'},r.loi));
  const ng=r.nguoi||{},moi=r.moi||[],bq=r.boQua||[];
  const moTa=v=>{const d=v.doc||{};if(v.loai==='ketqua'){const m=S.ct.get(d.ma);return '('+(m?m.so:d.ma)+') '+(m?m.ten:'')+', '+tenKy(d.ky)+': '+(m?giaTriChu(m,d):'');}
    if(v.loai==='chidao'||v.loai==='xoa_cd'){const c=S.nhomct.get(d.ct);return (v.loai==='xoa_cd'?'Xóa ý kiến':'Ý kiến chỉ đạo')+' chỉ tiêu ('+(c?c.so:'?')+'): '+catNgan(d.nd,80);}return v.p;};
  return h('li',null,h('b',null,x.ten),' – '+(ng.ten||'Không ghi tên')+(ng.dv?' ('+ng.dv+')':'')+(r.tao_luc?', tạo lúc '+thoiGian(r.tao_luc):'')+': ',h('b',{class:'chu-dat'},'nhận '+moi.length),bq.length?', bỏ qua '+bq.length:'',
    moi.length||bq.length?h('details',{class:'ls'},h('summary',null,'Chi tiết'),h('ul',null,moi.map(v=>h('li',null,'Nhận: '+moTa(v))),bq.map(v=>h('li',null,'Bỏ qua: '+(v.doc?moTa(Object.assign({loai:v.p.split('/')[0]},v)):v.p)+' – '+v.ly_do)))):null);}
/* Bước 2: đóng gói tệp du_lieu.js để đưa lên GitHub */
function qtDongGoi(){const K=window.KHO_NQ,pb=K.phienBan()||{},n=K.soThayDoi(),coMK=K.matKhauDangDung();
  const ds=K.dsThayDoi(),dem2={};ds.forEach(x=>{const c=x.p.split('/')[0];dem2[c]=(dem2[c]||0)+1;});
  const TEN_BO={ketqua:'số liệu',chidao:'ý kiến chỉ đạo',chitieu:'chỉ số',nhomct:'chỉ tiêu',donvi:'đơn vị',cauhinh:'cấu hình',nguoi:'người cập nhật'};
  const chon=h('div',{class:'vai-ds'},
    coMK?h('label',{class:'vai-o'},h('input',{type:'radio',name:'mh',value:'cu',checked:true}),h('b',null,'Mã hóa bằng mật khẩu đang dùng'),h('span',null,'Người xem nhập mật khẩu hiện hành để mở số liệu.')):null,
    h('label',{class:'vai-o'},h('input',{type:'radio',name:'mh',value:'moi',checked:!coMK&&K.daMaHoa()?true:null}),h('b',null,'Mã hóa bằng mật khẩu mới'),h('span',null,'Đặt mật khẩu (ít nhất 10 ký tự), báo cho người được xem qua kênh nội bộ; không ghi mật khẩu lên GitHub.')),
    h('label',{class:'vai-o'},h('input',{type:'radio',name:'mh',value:'khong',checked:!coMK&&!K.daMaHoa()?true:null}),h('b',null,'Không mã hóa'),h('span',null,'Ai có đường dẫn trang đều xem được toàn bộ số liệu. Chỉ chọn khi số liệu đã được phép công khai.')));
  const mk1=h('input',{type:'password',autocomplete:'new-password',placeholder:'Mật khẩu mới','aria-label':'Mật khẩu mới'}),mk2=h('input',{type:'password',autocomplete:'new-password',placeholder:'Nhập lại mật khẩu','aria-label':'Nhập lại mật khẩu'});
  const oMK=h('div',{class:'hang-chon'},mk1,mk2);
  const capNhatMK=()=>{const v=(chon.querySelector('input[name=mh]:checked')||{}).value;oMK.hidden=v!=='moi';};chon.addEventListener('change',capNhatMK);
  const ghi=h('input',{type:'text',placeholder:'Ghi chú, ví dụ: Số liệu tháng 10/2026','aria-label':'Ghi chú lần đóng gói',style:'flex:1 1 280px'});
  const nut=h('button',{class:'nut chinh',type:'button',onclick:async()=>{const v=(chon.querySelector('input[name=mh]:checked')||{}).value;let mk=null;
    if(v==='cu')mk=true;else if(v==='moi'){if(mk1.value.length<10){bao('Mật khẩu cần ít nhất 10 ký tự.','loi');mk1.focus();return;}if(mk1.value!==mk2.value){bao('Hai lần nhập mật khẩu chưa khớp.','loi');mk2.focus();return;}mk=mk1.value;}
    else if(!v){bao('Chọn cách bảo vệ số liệu.','loi');return;}
    nut.disabled=true;nut.textContent='Đang đóng gói…';
    try{const t=await K.duLieuJs({matKhau:mk,ghiChu:ghi.value});await K.luuTep(t.blob,t.ten);mk1.value='';mk2.value='';
      bao('Đã tải tệp du_lieu.js ('+t.dem.chitieu+' chỉ số, '+t.dem.ketqua+' số liệu, '+t.dem.chidao+' ý kiến'+(t.maHoa?', đã mã hóa':'')+'). Thay tệp data/du_lieu.js trên GitHub bằng tệp này.');}
    catch(e){bao('Chưa đóng gói được: '+((e&&e.message)||'lỗi không xác định')+'.','loi');}finally{nut.disabled=false;nut.textContent='Tải tệp du_lieu.js';}}},'Tải tệp du_lieu.js');
  capNhatMK();
  return h('section',{class:'khoi','data-giu':''},h('h2',null,'Bước 2. Đóng gói số liệu, đưa lên trang chung (GitHub)'),
    h('p',{class:'phu nho'},'Số liệu chung hiện tại: '+(pb.luc?'đóng gói lúc '+thoiGian(pb.luc)+(pb.nguoi?' ('+pb.nguoi+')':''):'bản ban đầu')+(K.daMaHoa()?'; đã mã hóa bằng mật khẩu.':'; chưa mã hóa.')+' Máy này có '+n+' thay đổi chưa đưa lên'+(n?' ('+Object.keys(dem2).map(c=>dem2[c]+' '+(TEN_BO[c]||c)).join(', ')+')':'')+'.'),
    chon,oMK,h('div',{class:'hang-chon'},ghi,nut),
    h('ol',{class:'buoc'},
      h('li',null,'Mở kho của trang trên GitHub, vào thư mục ',h('b',null,'data'),'.'),
      h('li',null,'Bấm ',h('b',null,'Add file → Upload files'),', kéo tệp ',h('b',null,'du_lieu.js'),' vừa tải vào (nếu trình duyệt đổi tên thành du_lieu (1).js thì đổi lại đúng tên du_lieu.js trước khi tải lên).'),
      h('li',null,'Ghi nội dung, ví dụ “Số liệu tháng 10/2026”, bấm ',h('b',null,'Commit changes'),'. Khoảng 1 - 2 phút sau, mọi người tải lại trang sẽ thấy số liệu mới; thay đổi trên các máy tự xóa khi trang chung đã có.')),
    n?h('div',{class:'hang-chon'},h('span',{class:'phu nho'},'Bỏ các thay đổi chưa đưa lên của máy này:'),nutXoa('Xóa thay đổi trên máy này',async()=>{K.xoaThayDoi();})):null);}
function qtKhoaSo(){const nam=S.namQT;
  const namSel=h('select',{'aria-label':'Năm'},['2026','2027','2028','2029','2030'].map(y=>h('option',{value:y},'Năm '+y)));namSel.value=nam;namSel.addEventListener('change',()=>{S.namQT=namSel.value;ve();});
  const luoi=h('div',{class:'khoa-luoi'});
  for(let i=1;i<=12;i++){const ky=nam+'-'+pad(i),bat=khoa(ky);
    luoi.append(h('button',{type:'button',class:'khoa-o'+(bat?' bat':''),'aria-pressed':bat?'true':'false',onclick:async e=>{const b=e.currentTarget;b.disabled=true;const kk=Object.assign({},S.cfg.khoa||{});if(kk[ky])delete kk[ky];else kk[ky]=true;
      try{await luuCfg({khoa:kk});let them='';
        if(TK()&&S.ck&&S.ck.luc){try{const r=await window.KHO_NQ.congKhai();them=' Đã công khai lại '+r.so+' số liệu'+(r.kyCuoi?' đến hết '+tenKy(r.kyCuoi).toLowerCase():'')+'.';}catch(e2){them=' Chưa công khai lại được số liệu, bấm “Công khai lại ngay”.';}}
        bao((kk[ky]?'Đã khóa sổ ':'Đã mở khóa ')+tenKy(ky)+'.'+them);}catch(er){loiGhi(er);}finally{b.disabled=false;}}},h('b',null,'Tháng '+i),h('span',null,bat?'Đã khóa sổ':'Đang mở')));}
  const han=h('input',{type:'number',min:'1',max:'28',id:'han-ngay','aria-label':'Hạn cập nhật, ngày trong tháng',style:'width:6em',value:S.cfg.han_ngay||''});
  const nutHan=h('button',{class:'nut',type:'button',onclick:async()=>{const v=han.value?Math.max(1,Math.min(28,Math.round(+han.value))):null;try{await luuCfg({han_ngay:v});bao(v?'Hạn cập nhật: ngày '+v+' của tháng liền sau kỳ.':'Đã bỏ hạn cập nhật.');}catch(e){loiGhi(e);}}},'Lưu hạn');
  const lich=kyLich(),moSel=h('select',{'aria-label':'Kỳ mở nhập số liệu'});
  moSel.append(h('option',{value:''},'Theo lịch: đến '+tenKy(lich)+' (tháng liền trước)'));
  let kk=lich;for(let i=0;i<3;i++){kk=kySau(kk);moSel.append(h('option',{value:kk},'Mở trước đến '+tenKy(kk)));}
  const moCo=(typeof S.cfg.mo_den==='string'&&S.cfg.mo_den>lich)?S.cfg.mo_den:'';
  if(moCo&&moCo>kk)moSel.append(h('option',{value:moCo},'Mở trước đến '+tenKy(moCo)));
  moSel.value=moCo;
  const nutMo=h('button',{class:'nut',type:'button',onclick:async()=>{const v=moSel.value||null;try{await luuCfg({mo_den:v});bao(v?'Đã mở trước đến '+tenKy(v)+': đầu mối nhập được số liệu các kỳ này ngay.':'Kỳ số liệu mở theo lịch (tháng liền trước).');}catch(e){loiGhi(e);}}},'Lưu kỳ mở');
  return h('section',{class:'khoi','data-giu':''},h('h2',null,'Khóa sổ kỳ, hạn cập nhật'),h('p',{class:'phu nho'},'Kỳ đã khóa sổ thì đầu mối không sửa được số liệu; quản trị vẫn sửa được. Chọn năm để khóa sổ và nhập chỉ tiêu năm ở các mục dưới.'),
    h('div',{class:'hang-chon'},namSel),luoi,h('div',{class:'hang-chon'},h('label',null,h('span',null,'Hạn cập nhật: ngày'),han),h('span',{class:'phu nho'},'của tháng liền sau kỳ số liệu'),nutHan),
    h('div',{class:'hang-chon'},h('label',null,h('span',null,'Kỳ mở nhập'),moSel),nutMo),
    h('p',{class:'phu nho'},'Kỳ số liệu tự mở theo lịch: mỗi tháng mở kỳ của tháng liền trước (ngày 01/12 mở kỳ tháng 11, ngày 01/01 mở kỳ tháng 12). Khi cần nhập sớm (số liệu đến giữa tháng, ước thực hiện cả năm phục vụ tổng kết), chọn kỳ mở trước; đầu mối nhập được ngay, màn hình Cập nhật mặc định kỳ đầu tiên chưa khóa sổ.'));}
function qtChiSo(){const nam=S.namQT,tb=h('tbody');
  dsCS().forEach(m=>{const ten=h('textarea',{rows:'2','aria-label':'Tên chỉ số '+m.so},m.ten),dvt=h('input',{type:'text',value:m.dvt||'','aria-label':'Đơn vị tính',style:'width:7em'});
    const kieu=h('select',{'aria-label':'Cách đánh giá'},KIEU.map(k=>h('option',{value:k[0]},k[1])));kieu.value=m.kieu;
    const ss=h('select',{'aria-label':'Phép so sánh'},['>=','>','<=','<'].map(v=>h('option',{value:v},KH_HIEU[v])));ss.value=m.ss||'>=';
    const kh=h('input',{type:'text',inputmode:'decimal',value:khNam(m,nam)==null?'':String(khNam(m,nam)).replace('.',','),'aria-label':'Chỉ tiêu năm '+nam,style:'width:7em'});
    const nk=h('input',{type:'text',inputmode:'decimal',value:m.kh_nk==null?'':String(m.kh_nk).replace('.',','),'aria-label':'Chỉ tiêu cả nhiệm kỳ',style:'width:6em'});
    const dm=h('select',{'aria-label':'Đầu mối'},h('option',{value:''},'Chưa phân công'),dsDV().map(d=>h('option',{value:d.id},d.ngan||d.ten)));dm.value=m.dm||'';
    const cn=h('input',{type:'checkbox','aria-label':'Đánh giá cuối năm'});cn.checked=!!m.cuoi_nam;
    tb.append(h('tr',null,h('td',null,h('b',null,m.so)),h('td',{class:'rong'},ten),h('td',null,dvt),h('td',null,h('div',{class:'hang-chon',style:'margin:0'},kieu,ss)),h('td',null,kh),h('td',null,nk),h('td',null,dm),h('td',{class:'giua'},cn),
      h('td',null,h('div',{class:'nut-cot'},h('button',{class:'nut',type:'button',onclick:async()=>{const a=docSo(kh.value,dvt.value),b=docSo(nk.value,dvt.value);if(Number.isNaN(a)||Number.isNaN(b)){bao('Chỉ tiêu chưa hợp lệ.','loi');return;}
        const khMoi=Object.assign({},m.kh||{});if(a==null)delete khMoi[nam];else khMoi[nam]=a;
        const moi=Object.assign({},m,{ten:ten.value.trim()||m.ten,dvt:dvt.value.trim(),kieu:kieu.value,ss:ss.value,kh:khMoi,kh_nk:b,dm:dm.value,cuoi_nam:cn.checked});delete moi.id;
        try{await S.db.collection('chitieu').doc(m.id).set(JSON.parse(JSON.stringify(moi)));bao('Đã lưu chỉ số '+m.so+'.');}catch(e){loiGhi(e);}}},'Lưu'),
        nutXoa('Xóa',async()=>{try{await S.db.collection('chitieu').doc(m.id).delete();bao('Đã xóa chỉ số '+m.so+'.');}catch(e){loiGhi(e);}})))));});
  const ctSel=h('select',{'aria-label':'Thuộc chỉ tiêu'},dsCT().map(c=>h('option',{value:c.id},'('+c.so+') '+c.ten))),maMoi=h('input',{type:'text',placeholder:'Mã, ví dụ 6g',style:'width:8em','aria-label':'Mã chỉ số mới'}),tenMoi=h('input',{type:'text',placeholder:'Tên chỉ số mới','aria-label':'Tên chỉ số mới',style:'flex:1 1 260px'});
  const them=h('button',{class:'nut',type:'button',onclick:async()=>{const t=tenMoi.value.trim(),ma=maMoi.value.trim(),id='c'+boDau(ma).replace(/[^a-z0-9]/g,'');
    if(!t||!ma){bao('Nhập mã và tên chỉ số.','loi');return;}if(id==='c'||S.ct.has(id)){bao('Mã chỉ số đã có hoặc chưa hợp lệ.','loi');return;}
    try{await S.db.collection('chitieu').doc(id).set({ct:ctSel.value,so:ma,tt:csCua(ctSel.value).length+1,ten:t,dvt:'',kieu:'luyke',ss:'>=',kh:{},dm:''});maMoi.value='';tenMoi.value='';bao('Đã thêm chỉ số '+ma+'.');}catch(e){loiGhi(e);}}},'Thêm chỉ số');
  return h('section',{class:'khoi','data-giu':''},h('h2',null,'Chỉ số theo dõi, chỉ tiêu năm '+nam+', đầu mối phụ trách'),h('p',{class:'phu nho'},'Nhập chỉ tiêu năm mới khi Đảng ủy ban hành Nghị quyết năm; đổi đầu mối theo phân công của Ban Thường vụ. Cách đánh giá: cộng dồn trong năm (so tiến độ phân kỳ), so với ngưỡng, hoặc định tính.'),
    h('div',{class:'cuon'},h('table',{class:'bang qt'},h('thead',null,h('tr',null,['Mã','Tên chỉ số','ĐVT','Cách đánh giá','Chỉ tiêu '+nam,'Cả nhiệm kỳ','Đầu mối','Cuối năm',''].map(t=>h('th',null,t)))),tb)),
    h('div',{class:'hang-chon'},ctSel,maMoi,tenMoi,them));}
function qtDonVi(){const tb=h('tbody');
  dsDV().forEach(d=>{const ten=h('input',{type:'text',value:d.ten,'aria-label':'Tên đơn vị',style:'width:100%'}),ngan=h('input',{type:'text',value:d.ngan||'','aria-label':'Tên ngắn',style:'width:9em'}),tt=h('input',{type:'number',value:d.tt||0,'aria-label':'Thứ tự',style:'width:5em'}),n=dsCS().filter(m=>m.dm===d.id).length;
    tb.append(h('tr',null,h('td',{class:'rong'},ten),h('td',null,ngan),h('td',null,tt),h('td',{class:'so-cot'},String(n)),
      h('td',null,h('div',{class:'nut-cot'},h('button',{class:'nut',type:'button',onclick:async()=>{try{await S.db.collection('donvi').doc(d.id).set({ten:ten.value.trim()||d.ten,ngan:ngan.value.trim(),tt:+tt.value||0});bao('Đã lưu đơn vị.');}catch(e){loiGhi(e);}}},'Lưu'),
        n?null:nutXoa('Xóa',async()=>{try{await S.db.collection('donvi').doc(d.id).delete();bao('Đã xóa đơn vị.');}catch(e){loiGhi(e);}})))));});
  const moi=h('input',{type:'text',placeholder:'Tên đơn vị mới','aria-label':'Tên đơn vị mới',style:'flex:1 1 260px'});
  const them=h('button',{class:'nut',type:'button',onclick:async()=>{const t=moi.value.trim();if(!t)return;try{await S.db.collection('donvi').doc('dv'+Date.now().toString(36)).set({ten:t,ngan:'',tt:dsDV().length+1});moi.value='';bao('Đã thêm đơn vị.');}catch(e){loiGhi(e);}}},'Thêm đơn vị');
  return h('section',{class:'khoi','data-giu':''},h('h2',null,'Đầu mối cập nhật số liệu'),h('div',{class:'cuon'},h('table',{class:'bang qt'},h('thead',null,h('tr',null,['Tên đơn vị','Tên ngắn','Thứ tự','Số chỉ số',''].map(t=>h('th',null,t)))),tb)),h('div',{class:'hang-chon'},moi,them));}
function qtNoiDung(){const nam=S.namQT,k=h('section',{class:'khoi','data-giu':''},h('h2',null,'Nội dung chỉ tiêu Nghị quyết'),h('p',{class:'phu nho'},'Khi Đảng ủy ban hành Nghị quyết năm '+nam+', nhập nội dung chỉ tiêu năm tại đây (đổi năm ở mục Khóa sổ).'));
  dsCT().forEach(c=>{const so1=h('input',{type:'number',value:c.so,style:'width:5em','aria-label':'Số thứ tự'}),ten=h('input',{type:'text',value:c.ten,'aria-label':'Tên chỉ tiêu',style:'flex:1 1 260px'}),dh=h('textarea',{rows:'3','aria-label':'Chỉ tiêu Nghị quyết Đại hội'},c.nq_dh||''),nm=h('textarea',{rows:'3','aria-label':'Chỉ tiêu Nghị quyết năm '+nam},(c.nq_nam&&c.nq_nam[nam])||'');
    k.append(h('details',{class:'qt-ct',open:S.mo['qt'+c.id]?true:null,ontoggle:e=>{S.mo['qt'+c.id]=e.currentTarget.open;}},h('summary',null,'('+c.so+') '+c.ten),
      h('div',{class:'qt-ct-o'},h('div',{class:'hang-chon',style:'margin:0'},so1,ten),h('label',null,'Nghị quyết Đại hội I (2025 - 2030)',dh),h('label',null,'Nghị quyết năm '+nam,nm),
        h('div',null,h('button',{class:'nut',type:'button',onclick:async()=>{const nq=Object.assign({},c.nq_nam||{});if(nm.value.trim())nq[nam]=nm.value.trim();else delete nq[nam];
          const moi=Object.assign({},c,{so:+so1.value||c.so,ten:ten.value.trim()||c.ten,nq_dh:dh.value.trim(),nq_nam:nq});delete moi.id;
          try{await S.db.collection('nhomct').doc(c.id).set(JSON.parse(JSON.stringify(moi)));bao('Đã lưu chỉ tiêu ('+c.so+').');}catch(e){loiGhi(e);}}},'Lưu')))));});
  return k;}

/* ---------- Hướng dẫn ---------- */
function veHuongDan(){if(TK())return veHuongDanTK();return h('div',{class:'luoi hd'},
  h('section',{class:'khoi'},h('h2',null,'Trang dùng để làm gì'),h('p',null,'Trang theo dõi kết quả thực hiện 16 chỉ tiêu chủ yếu của Nghị quyết Đại hội đại biểu Đảng bộ xã Thạnh Quới lần thứ I, nhiệm kỳ 2025 - 2030 (Nghị quyết số 01-NQ/ĐU ngày 08/8/2025) và Nghị quyết năm của Ban Chấp hành Đảng bộ xã (năm 2026: Nghị quyết số 05-NQ/ĐU ngày 23/12/2025). Các đầu mối cập nhật số liệu hằng tháng; trang tự tổng hợp, đánh giá tiến độ để Thường trực, Ban Thường vụ Đảng ủy theo dõi, chỉ đạo.')),
  h('section',{class:'khoi'},h('h2',null,'Ba chế độ làm việc'),
    h('p',{class:'phu'},'Trang chạy trên GitHub Pages, không cần đăng nhập. Nút chế độ ở góc phải thanh tiêu đề chọn cách làm việc trên máy đang dùng:'),
    h('ul',{class:'ds-ghi'},
      h('li',null,h('b',null,'Xem'),' (mặc định): xem số liệu chung, biểu đồ, bảng; tải bảng Excel, phụ lục Word; trình chiếu.'),
      h('li',null,h('b',null,'Cập nhật số liệu, ghi ý kiến'),': đầu mối nhập số liệu hằng tháng, lãnh đạo ghi ý kiến chỉ đạo. Số liệu, ý kiến lưu trên trình duyệt của máy đó cho tới khi gửi Ban Xây dựng Đảng.'),
      h('li',null,h('b',null,'Quản trị'),' (Ban Xây dựng Đảng): nhận tệp của các đầu mối, sửa danh mục chỉ tiêu, đầu mối phụ trách, khóa sổ kỳ, đóng gói tệp số liệu đưa lên GitHub.'))),
  h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Thủ trưởng đầu mối cập nhật số liệu'),h('ol',{class:'buoc'},
    h('li',null,'Bấm nút chế độ trên thanh tiêu đề, chọn ',h('b',null,'Cập nhật số liệu, ghi ý kiến'),', ghi họ tên, đơn vị (chỉ làm một lần trên mỗi máy).'),
    h('li',null,'Mở mục ',h('b',null,'Cập nhật'),', chọn đơn vị và kỳ (mặc định là tháng liền trước). Nhập số liệu lũy kế từ đầu năm đến hết ngày cuối tháng của kỳ, ví dụ 23.740 hoặc 97,1; dòng “=” bên cạnh hiện con số trang ghi nhận.'),
    h('li',null,'Ghi chú kết quả nổi bật, nguyên nhân chậm, giải pháp, kiến nghị; ghi nguồn, căn cứ số liệu. Bấm ',h('b',null,'Lưu'),' từng dòng hoặc ',h('b',null,'Lưu tất cả thay đổi'),'.'),
    h('li',null,'Bấm ',h('b',null,'Tải tệp gửi Ban Xây dựng Đảng'),', gửi tệp vừa tải (cap_nhat_so_lieu_….json) qua Zalo hoặc thư điện tử. Khi Ban Xây dựng Đảng đưa lên trang chung, mọi người cùng thấy.'),
    h('li',null,'Chỉ số đánh giá vào cuối năm (xếp loại tổ chức đảng, đảng viên; xếp loại Mặt trận Tổ quốc; giảm hộ nghèo) có thể để trống số liệu, chỉ ghi tình hình thực hiện.'))),
    h('div',{class:'mh'},anh('cap_nhat','Minh họa cán bộ cập nhật số liệu'))),
  h('section',{class:'khoi'},h('h2',null,'Lãnh đạo theo dõi, chỉ đạo'),h('ul',{class:'ds-ghi'},
    h('li',null,h('b',null,'Trang chủ'),': vòng trạng thái 16 chỉ tiêu (mỗi ô là một chỉ tiêu, màu theo mức đánh giá), thẻ số liệu tổng hợp, kết quả theo 4 lĩnh vực và các ô chức năng.'),
    h('li',null,h('b',null,'Tổng quan'),': số chỉ tiêu đạt, đúng tiến độ, chậm, có nguy cơ; biểu đồ cơ cấu trạng thái, biểu đồ theo lĩnh vực; bảng kết quả từng chỉ tiêu, chỉ số có thanh tiến độ và vạch tiến độ phân kỳ.'),
    h('li',null,h('b',null,'Chỉ tiêu xét thường xuyên'),': thẻ của từng chỉ số có chỉ tiêu năm bằng số, đánh giá hằng tháng (thực hiện / chỉ tiêu năm, tỷ lệ, mức đánh giá).'),
    h('li',null,h('b',null,'Theo đầu mối'),': kết quả và tình hình cập nhật số liệu của từng đầu mối, xếp theo tỷ lệ; bấm tên đầu mối để xem các chỉ số được giao.'),
    h('li',null,h('b',null,'Chỉ đạo, điều hành'),': chỉ số chậm tiến độ, có nguy cơ không đạt (xếp theo mức độ), ý kiến chỉ đạo mới nhất, cập nhật gần đây.'),
    h('li',null,h('b',null,'Danh sách chỉ số'),': tìm kiếm, lọc theo lĩnh vực, mức đánh giá, đầu mối; nút ',h('b',null,'Tải Excel'),' tạo bảng số liệu kèm ghi chú, nguồn; ',h('b',null,'Phụ lục Word'),' tạo bảng tiến độ thực hiện chỉ tiêu theo kỳ đang xem để đưa vào báo cáo.'),
    h('li',null,'Bấm tên chỉ tiêu (hoặc một ô trên vòng trạng thái ở Trang chủ) để mở ',h('b',null,'chi tiết'),': nội dung Nghị quyết Đại hội, Nghị quyết năm; kết quả, diễn biến 12 tháng, ghi chú, nguồn số liệu.'),
    h('li',null,'Ghi ',h('b',null,'ý kiến chỉ đạo'),' tại phần chi tiết của chỉ tiêu (cần chế độ Cập nhật số liệu, ghi ý kiến), sau đó tải tệp gửi Ban Xây dựng Đảng như đầu mối; đầu mối thấy ý kiến khi cập nhật số liệu.'))),
  h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Trình chiếu tại hội nghị, giao ban'),h('ul',{class:'ds-ghi'},
    h('li',null,'Nút ▶ trên thanh tiêu đề bắt đầu trình chiếu: trang tự chuyển lần lượt các màn hình Tổng quan, Chỉ tiêu xét thường xuyên, Theo đầu mối, Chỉ đạo, điều hành; bảng số liệu tự cuộn chậm (dừng khi rê chuột vào bảng).'),
    h('li',null,'Nút cài đặt bên cạnh chọn số giây mỗi màn hình, hiệu ứng chuyển trang và các màn hình đưa vào trình chiếu; cài đặt lưu trên trình duyệt của máy đang chiếu.'),
    h('li',null,'Nút mặt trăng chuyển sang ',h('b',null,'giao diện tối'),', rõ hơn khi chiếu lên màn hình lớn; nút mặt trời trở về giao diện sáng.'),
    h('li',null,'Nút toàn màn hình mở trang phủ kín màn hình (trên máy tính); nếu trình duyệt không cho phép thì dùng phím F11.'))),
    h('div',{class:'mh'},anh('trinh_chieu','Minh họa trình chiếu bảng theo dõi tại phòng họp'))),
  h('section',{class:'khoi'},h('h2',null,'Ban Xây dựng Đảng đưa số liệu lên trang chung'),h('ol',{class:'buoc'},
    h('li',null,'Chọn chế độ ',h('b',null,'Quản trị'),'. Ở mục Quản trị, Bước 1: kéo thả các tệp cap_nhat_so_lieu_….json của đầu mối; trang kiểm tra, nhận mục hợp lệ và báo mục bỏ qua.'),
    h('li',null,'Xem lại số liệu ở các màn hình; sửa, khóa sổ kỳ nếu cần.'),
    h('li',null,'Bước 2: chọn cách bảo vệ số liệu (mã hóa bằng mật khẩu hoặc không), bấm ',h('b',null,'Tải tệp du_lieu.js'),'.'),
    h('li',null,'Trên GitHub, vào thư mục data của kho, Add file → Upload files, tải tệp du_lieu.js lên (giữ đúng tên), bấm Commit changes. Sau 1 - 2 phút mọi người tải lại trang sẽ thấy số liệu mới.'))),
  h('section',{class:'khoi'},h('h2',null,'Bảo mật số liệu'),h('ul',{class:'ds-ghi'},
    h('li',null,'Trang trên GitHub Pages là trang công khai: ai có đường dẫn đều mở được. Trang đặt chế độ không cho máy tìm kiếm lập chỉ mục nhưng không thay thế được việc bảo vệ số liệu.'),
    h('li',null,'Số liệu chưa được phép công khai thì đóng gói ở chế độ ',h('b',null,'mã hóa bằng mật khẩu'),': tệp trên GitHub chỉ còn chuỗi mã hóa; người xem nhập mật khẩu mới đọc được. Mật khẩu báo qua kênh nội bộ, không ghi lên GitHub, không gửi kèm đường dẫn.'),
    h('li',null,'Số liệu, ý kiến nhập trên máy chỉ lưu trong trình duyệt của máy đó. Không nhập nội dung thuộc bí mật nhà nước vào trang.'))),
  h('section',{class:'khoi'},h('h2',null,'Dùng trên điện thoại'),h('ul',{class:'ds-ghi'},
    h('li',null,'Mở đường dẫn trang bằng Chrome, Cốc Cốc hoặc Safari. Thanh điều hướng dưới tiêu đề vuốt ngang để chọn màn hình; bảng số liệu vuốt ngang để xem đủ cột.'),
    h('li',null,'Thêm trang vào màn hình chính: Chrome, Cốc Cốc chọn ⋮ → Thêm vào màn hình chính; Safari chọn Chia sẻ → Thêm vào MH chính.'))),
  h('section',{class:'khoi'},h('h2',null,'Cách trang đánh giá tiến độ'),h('dl',{class:'tt-dl rong'},
    h('dt',null,chip('dat')),h('dd',null,'Kết quả đã đạt hoặc vượt chỉ tiêu năm; với chỉ tiêu tỷ lệ, tỷ trọng: đã đạt ngưỡng Nghị quyết.'),
    h('dt',null,chip('dung')),h('dd',null,'Chỉ tiêu cộng dồn trong năm (thu ngân sách, giá trị sản xuất, việc làm, kết nạp đảng viên…) bằng hoặc cao hơn tiến độ phân kỳ = chỉ tiêu năm × số tháng đã qua / 12.'),
    h('dt',null,chip('cham')),h('dd',null,'Chỉ tiêu cộng dồn đạt từ 80% tiến độ phân kỳ trở lên; chỉ tiêu theo ngưỡng đạt từ 95% ngưỡng trở lên nhưng chưa đạt; chỉ tiêu số lượng nhỏ (từ 1 đến 3) chưa đạt trong 9 tháng đầu năm.'),
    h('dt',null,chip('nguy')),h('dd',null,'Thấp hơn các mức trên, hoặc chỉ tiêu định tính được đánh giá chưa đạt.'),
    h('dt',null,chip('chua_dg')),h('dd',null,'Chỉ tiêu đánh giá vào cuối năm, hoặc đầu mối báo cáo chưa đánh giá.'),
    h('dt',null,chip('chua_cn')),h('dd',null,'Chưa có số liệu trong năm.')),
    h('p',{class:'phu nho',style:'margin-top:10px'},'Mỗi chỉ tiêu Nghị quyết lấy mức đánh giá thấp nhất trong các chỉ số của chỉ tiêu đó. Chỉ số chưa có số liệu kỳ đang xem thì dùng số liệu kỳ gần nhất trong năm và ghi rõ kỳ của số liệu.')),
  h('section',{class:'khoi'},h('h2',null,'Nguồn dữ liệu ban đầu'),h('p',null,'Nội dung chỉ tiêu lấy từ Nghị quyết số 01-NQ/ĐU ngày 08/8/2025 và Nghị quyết số 05-NQ/ĐU ngày 23/12/2025. Số liệu các tháng 6, 7, 8, 9 năm 2026 nhập từ các báo cáo tiến độ thực hiện chỉ tiêu Nghị quyết của Đảng ủy xã (số 147-BC/ĐU, 160-BC/ĐU, 173-BC/ĐU, 184-BC/ĐU) và Bảng so sánh chỉ tiêu kèm Báo cáo số 144-BC/ĐU; nguồn ghi tại từng số liệu. Các kỳ này đã khóa sổ.')));}

/* ---------- Xuất tệp ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function nen(files,mime){const enc=new TextEncoder(),parts=[],cen=[];let off=0;const d=new Date(),tm=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  files.forEach(f=>{const nb=enc.encode(f[0]),db=enc.encode(f[1]),crc=crc32(db),lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);lh.setUint16(10,tm,true);lh.setUint16(12,dt,true);lh.setUint32(14,crc,true);lh.setUint32(18,db.length,true);lh.setUint32(22,db.length,true);lh.setUint16(26,nb.length,true);lh.setUint16(28,0,true);
    parts.push(new Uint8Array(lh.buffer),nb,db);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,tm,true);ch.setUint16(14,dt,true);ch.setUint32(16,crc,true);ch.setUint32(20,db.length,true);ch.setUint32(24,db.length,true);ch.setUint16(28,nb.length,true);ch.setUint16(30,0,true);ch.setUint16(32,0,true);ch.setUint16(34,0,true);ch.setUint16(36,0,true);ch.setUint32(38,0,true);ch.setUint32(42,off,true);
    cen.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+db.length;});
  const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(4,0,true);e.setUint16(6,0,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);e.setUint16(20,0,true);
  return new Blob(parts.concat(cen,[new Uint8Array(e.buffer)]),{type:mime});}
function taoDocx(ky){
  const nam=ky.slice(0,4),cols=[700,2200,2950,2950,3220,1100,1450];
  const R=(t,o)=>{o=o||{};const sz=o.sz||24,rp='<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/>'+(o.b?'<w:b/><w:bCs/>':'')+(o.i?'<w:i/><w:iCs/>':'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/></w:rPr>';
    return String(t).split('\n').map((l,k)=>(k?'<w:r>'+rp+'<w:br/></w:r>':'')+'<w:r>'+rp+'<w:t xml:space="preserve">'+xmlEsc(l)+'</w:t></w:r>').join('');};
  const P=(runs,o)=>{o=o||{};return '<w:p><w:pPr>'+(o.giu?'<w:keepNext/>':'')+'<w:spacing w:before="'+(o.tr||0)+'" w:after="'+(o.sau||0)+'" w:line="'+(o.dong||252)+'" w:lineRule="auto"/><w:jc w:val="'+(o.jc||'both')+'"/></w:pPr>'+runs+'</w:p>';};
  const tp=(t,o)=>{o=o||{};return P(R(t,o),{jc:o.jc||'left',tr:30,sau:30,giu:o.giu});};
  const C=(paras,w,o)=>{o=o||{};return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.span?'<w:gridSpan w:val="'+o.span+'"/>':'')+(o.nen?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.nen+'"/>':'')+'<w:vAlign w:val="'+(o.va||'top')+'"/></w:tcPr>'+paras+'</w:tc>';};
  const head=['STT','Tên chỉ tiêu','Chỉ tiêu Nghị quyết Đại hội I (2025 - 2030)','Chỉ tiêu Nghị quyết năm '+nam,'Kết quả thực hiện đến hết '+tenKy(ky).toLowerCase(),'% so với chỉ tiêu năm','Đánh giá tiến độ'];
  let rows='<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>'+head.map((t,i)=>C(tp(t,{b:true,jc:'center'}),cols[i],{nen:'E7E6E6',va:'center'})).join('')+'</w:tr>',n=0;
  NHOM.forEach(g=>{const cts=dsCT().filter(c=>c.nhom===g.id);if(!cts.length)return;n++;
    rows+='<w:tr><w:trPr><w:cantSplit/></w:trPr>'+C(tp(n+'. NHÓM CHỈ TIÊU VỀ '+g.ten.toUpperCase(),{b:true,jc:'center',giu:true}),14570,{span:7,nen:'F2F2F2'})+'</w:tr>';
    cts.forEach(c=>{const dc=danhGiaCT(c,ky,true),nhieu=dc.ds.length>1;let kqP='',tlP='';
      dc.ds.forEach(x=>{const m=x.m,r=x.d.g.r,kh=khNam(m,nam);const v=r?giaTriChu(m,r)+(m.kieu!=='dinhtinh'&&m.dvt&&m.dvt!=='%'?' '+m.dvt:''):'………';
        kqP+=tp((nhieu?m.so+'. '+m.ten+': ':'')+v);
        const tl=(r&&m.kieu!=='dinhtinh'&&(m.kieu==='luyke'||(m.ss||'>=')==='>=')&&kh)?pt(r.gt/kh):'';if(tl)tlP+=tp((nhieu?m.so+': ':'')+tl,{jc:'center'});});
      rows+='<w:tr>'+C(tp(String(c.so),{jc:'center'}),cols[0])+C(tp(c.ten,{b:true}),cols[1])+C(tp(c.nq_dh||''),cols[2])+C(tp((c.nq_nam&&c.nq_nam[nam])||''),cols[3])+C(kqP||tp(''),cols[4])+C(tlP||tp(''),cols[5])+C(tp(dc.st==='chua_cn'?'………':TT[dc.st].ten,{jc:'center'}),cols[6])+'</w:tr>';});});
  const bd=['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:space="0" w:color="000000"/>').join('');
  const tbl='<w:tbl><w:tblPr><w:tblW w:w="14570" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/><w:tblBorders>'+bd+'</w:tblBorders><w:tblCellMar><w:left w:w="85" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+cols.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+rows+'</w:tbl>';
  const body=P(R('Phụ lục',{b:true,sz:28}),{jc:'center'})+P(R('TIẾN ĐỘ THỰC HIỆN CÁC CHỈ TIÊU NGHỊ QUYẾT NĂM '+nam,{b:true,sz:28}),{jc:'center'})+P(R('(Số liệu lũy kế đến hết ngày '+ngayCuoi(ky)+')',{i:true,sz:26}),{jc:'center',sau:160})+tbl+P('');
  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+body+'<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
  const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
  return nen([['[Content_Types].xml',ct],['_rels/.rels',rels],['word/document.xml',doc]],'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
function taoXlsx(ky){
  const nam=ky.slice(0,4),rows=[['STT','Mã','Chỉ tiêu Nghị quyết','Chỉ số theo dõi','ĐVT','Chỉ tiêu năm '+nam,'Kết quả','Kỳ của số liệu','Tỷ lệ so chỉ tiêu năm (%)','Đánh giá','Đầu mối','Ghi chú','Nguồn, căn cứ','Người cập nhật','Thời gian cập nhật']];
  dsCT().forEach(c=>csCua(c.id).forEach(m=>{const d=danhGia(m,ky),r=d.g.r,kh=khNam(m,nam);
    rows.push([c.so,m.so,c.ten,m.ten,m.dvt||'',m.kieu==='dinhtinh'?(m.mo_ta_kh||''):(kh==null?'':kh),r?(m.kieu==='dinhtinh'?giaTriChu(m,r):r.gt):'',r?tenKy(d.g.ky):'',
      (r&&m.kieu!=='dinhtinh'&&(m.kieu==='luyke'||(m.ss||'>=')==='>=')&&kh)?Math.round(r.gt/kh*1000)/10:'',TT[d.st].ten,tenDV(m.dm),r?(r.gc||''):'',r?(r.nguon||''):'',r?(r.nguoi?tenNguoi(r.nguoi):r.cn?tenDVNgan(r.dv):'Nhập ban đầu'):'',r?thoiGian(r.luc):'']);}));
  const col=i=>{let s='';i++;while(i){const q=(i-1)%26;s=String.fromCharCode(65+q)+s;i=Math.floor((i-1)/26);}return s;};
  let sd='';rows.forEach((row,ri)=>{sd+='<row r="'+(ri+1)+'">';row.forEach((v,ci)=>{const ref=col(ci)+(ri+1),st=ri===0?' s="1"':'';
    if(typeof v==='number'&&isFinite(v))sd+='<c r="'+ref+'"'+st+'><v>'+v+'</v></c>';else if(v!==''&&v!=null)sd+='<c r="'+ref+'" t="inlineStr"'+st+'><is><t xml:space="preserve">'+xmlEsc(v)+'</t></is></c>';});sd+='</row>';});
  const w=[5,6,34,46,12,13,13,14,12,17,26,52,44,18,17];
  const sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+w.map((x,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+x+'" customWidth="1"/>').join('')+'</cols><sheetData>'+sd+'</sheetData></worksheet>';
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="12"/><name val="Times New Roman"/></font><font><b/><sz val="12"/><name val="Times New Roman"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>';
  const wb='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="So lieu T'+(+ky.slice(5))+'-'+nam+'" sheetId="1" r:id="rId1"/></sheets></workbook>';
  const wbr='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  return nen([['[Content_Types].xml',ct],['_rels/.rels',rels],['xl/workbook.xml',wb],['xl/_rels/workbook.xml.rels',wbr],['xl/worksheets/sheet1.xml',sheet],['xl/styles.xml',styles]],'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
function nutXuat(ky){const w=h('div',{class:'xuat'});if(!S.dl)return w;
  w.append(h('button',{class:'nut',type:'button',onclick:e=>xuat('docx',ky,e.currentTarget)},'Xuất phụ lục (Word)'),h('button',{class:'nut',type:'button',onclick:e=>xuat('xlsx',ky,e.currentTarget)},'Xuất bảng số liệu (Excel)'));return w;}
async function xuat(loai,ky,b){b.disabled=true;
  try{const blob=loai==='docx'?taoDocx(ky):taoXlsx(ky),ten=(loai==='docx'?'Phu_luc_tien_do_chi_tieu_NQ_':'Bang_so_lieu_chi_tieu_NQ_')+ky.replace('-','_')+'.'+loai;await S.dl.save({filename:ten,data:blob});bao('Đã tải tệp '+ten+'.');}
  catch(e){const c=e&&e.code;if(c==='declined')bao('Đã hủy tải tệp.');else if(c==='rate_limited')bao('Đang có hộp thoại tải tệp khác. Thử lại sau.','loi');else bao('Trình xem này chưa cho tải tệp.','loi');}
  finally{b.disabled=false;}}

/* ---------- Điều hướng, khởi động ---------- */
function docHash(){const x=location.hash.slice(1);
  if(/^ct\d\d$/.test(x)){S.ctMo=+x.slice(2);if(!S.view)S.view='tong-quan';S.boQuaLS=false;return;}
  S.ctMo=null;const v=VIEWS.some(y=>y[0]===x)?x:'trang-chu';
  if(S.view&&S.view!==v&&!S.boQuaLS){S.lichSu.push(S.view);if(S.lichSu.length>30)S.lichSu.shift();}
  S.boQuaLS=false;S.view=v;}
window.addEventListener('hashchange',()=>{const truoc=S.view,coLop=S.ctMo!=null;docHash();S.choVe=false;dongChonNhieu();dongCaiDat();ve();if(S.view!==truoc&&S.ctMo==null&&!coLop)window.scrollTo(0,0);});
S.tc=tcDoc();ganNut();
function theoDoi(ten,ref,gan){ref.onSnapshot(snap=>{gan(snap);if(!snap.metadata||!snap.metadata.fromCache)S.san[ten]=true;henVe();},()=>{S.san[ten]=true;henVe();});}
async function khoiDong(){
  docHash();
  const C=window.claude;
  if(!C||typeof C.use!=='function'){S.loi='khong_vien';ve();return;}
  const kq3=await Promise.all([C.use('db'),C.use('user'),C.use('downloads')]);
  S.db=kq3[0];S.u=kq3[1];S.dl=kq3[2];
  if(S.u){try{const me=await S.u.me();S.uid=me.id||null;S.tenToi=me.name||'';S.owner=!!me.isOwner;}catch(e){}try{const g=await S.u.can('data.write');S.ghi=(g===true||g===false)?g:null;}catch(e){S.ghi=null;}}
  if(!S.db){S.loi='khong_db';ve();return;}
  const map=snap=>new Map(snap.docs.filter(d=>d.exists!==false).map(d=>[d.id,Object.assign({id:d.id},d.data())]));
  theoDoi('nhomct',S.db.collection('nhomct'),s=>{S.nhomct=map(s);});
  theoDoi('chitieu',S.db.collection('chitieu'),s=>{S.ct=map(s);});
  theoDoi('donvi',S.db.collection('donvi'),s=>{S.dv=map(s);});
  theoDoi('ketqua',S.db.collection('ketqua'),s=>{S.kq=map(s);for(const k in S.nhap)if(!S.nhap[k].ban)delete S.nhap[k];});
  theoDoi('chidao',S.db.collection('chidao'),s=>{S.cd=map(s);});
  theoDoi('cauhinh',S.db.doc('cauhinh/chung'),d=>{S.cfg=d.exists?Object.assign({},d.data()):{};});
  if(TK()&&!khach()){theoDoi('nhiemvu',S.db.collection('nhiemvu'),s=>{S.nv=map(s);});theoDoi('nguoi',S.db.collection('nguoi'),s=>{S.tk=map(s);});
    if(quanTri())theoDoi('congkhai',S.db.doc('congkhai/tongquan'),d=>{S.ck=d.exists?d.data():null;});}
  setTimeout(()=>{if(!tatCaSan()){S.cham=true;henVe();}},10000);
  window.addEventListener('kho-nq-doi',henVe);
  ve();
}
/* ===== Bản có tài khoản (cơ sở dữ liệu trực tuyến Firebase): tài khoản, quản trị người dùng, cơ sở dữ liệu, nhật ký, phân công nhiệm vụ =====
   Ghép vào ung_dung.js khi dựng (dung_github.ps1 thay dòng đánh dấu MO_RONG). Chỉ hoạt động khi window.KHO_NQ.taiKhoan = true. */
function TK(){return !!(window.KHO_NQ&&window.KHO_NQ.taiKhoan);}
function khach(){return TK()&&!!window.KHO_NQ.khach;}
function ttCongKhai(){return (TK()&&window.KHO_NQ.congKhaiTT)||{};}
function nutDangNhap(lop){return h('button',{class:lop||'nut-chinh',type:'button',onclick:()=>window.KHO_NQ.dangNhap(),html:ICON.dangnhap+'<span>Đăng nhập</span>'});}
function vaiToi(){return TK()?window.KHO_NQ.vai:'';}
function laTTk(){return TK()&&(vaiToi()==='thuongtruc'||vaiToi()==='quantri');}
function laDMk(){return TK()&&vaiToi()==='daumoi';}
function dvToi(){return TK()?(window.KHO_NQ.nguoi.dv||''):'';}
const TEN_VAI_TK={quantri:'Quản trị',thuongtruc:'Thường trực',daumoi:'Đầu mối',xem:'Xem'},THU_VAI={quantri:0,thuongtruc:1,daumoi:2,xem:3};
Object.assign(ICON,{
  nhiemvu:SV('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'),
  nhom:SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M15.5 14.2A5.5 5.5 0 0 1 21.5 20"/>'),
  thoat:SV('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
  lich:SV('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
  coso:SV('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>'),
  them:SV('<path d="M12 5v14M5 12h14"/>'),
  canh:SV('<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2h.01"/>'),
  xong:SV('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>'),
  sao:SV('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'),
  saoChep:SV('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  nhatky:SV('<path d="M4 4h12l4 4v12H4z"/><path d="M8 11h8M8 15h5"/>'),
  dangnhap:SV('<path d="M14 4h5v16h-5"/><path d="M10 8l4 4-4 4M14 12H4"/>'),
  congkhai:SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>')});
Object.assign(S,{ck:null,tk:new Map(),nv:new Map(),locTK:{q:'',vai:'',khoa:false},locNV:null,locNK:{q:''},nk:null,nkLoi:null,nkHuy:null,nap:{},nvMo:null,nvNhap:{}});

/* ---------- Tài khoản đang dùng ---------- */
function veChipTK(el){const K=window.KHO_NQ,t=K.toi(),v=K.vai,tv=TEN_VAI_TK[v]||v;
  if(K.khach){el.className='che-do khach';el.innerHTML=ICON.dangnhap+'<span class="cdl-dai">Đăng nhập để cập nhật, chỉ đạo</span><span class="cdl-ngan">Đăng nhập</span>';
    el.title='Cán bộ đăng nhập bằng tài khoản được cấp để cập nhật số liệu, ghi ý kiến chỉ đạo';el.setAttribute('aria-label','Đăng nhập');el.hidden=false;return;}
  el.className='che-do tk vai-'+v;el.replaceChildren(h('i',{class:'tk-av'},K.chuDau(t.ten)),h('span',{class:'cdl-dai'},(t.ten||'Tài khoản')+' · '+tv),h('span',{class:'cdl-ngan'},tv));
  el.title='Tài khoản: '+(t.ten||t.tenDN||'')+' ('+tv+'). Bấm để đổi mật khẩu, đăng xuất';el.setAttribute('aria-label',el.title);el.hidden=false;}
function hopMo(loai,node){const hop=$('#hop');hop.dataset.loai=loai;hop.replaceChildren(node);hop.hidden=false;document.body.classList.add('khoa-cuon');}
function dauHop(td,dong){return h('div',{class:'lop-dau'},h('h2',{id:'hop-td'},td),h('button',{class:'nut-i',type:'button','aria-label':'Đóng',html:ICON.dong,onclick:dong||dongHop}));}
function moTaiKhoan(){const K=window.KHO_NQ,t=K.toi(),v=K.vai;
  const cu=h('input',{type:'password',autocomplete:'current-password'}),moi=h('input',{type:'password',autocomplete:'new-password'}),lai=h('input',{type:'password',autocomplete:'new-password'});
  const loi=h('p',{class:'loi-chu nho',role:'alert',hidden:true}),ok=h('p',{class:'ok-chu nho',role:'status',hidden:true}),nut=h('button',{class:'nut chinh',type:'submit'},'Đổi mật khẩu');
  const fmk=h('form',{class:'tk-mk',novalidate:true},h('label',{class:'truong'},h('span',null,'Mật khẩu hiện tại'),cu),h('label',{class:'truong'},h('span',null,'Mật khẩu mới (ít nhất 8 ký tự, có chữ và số)'),moi),h('label',{class:'truong'},h('span',null,'Nhập lại mật khẩu mới'),lai),loi,ok,h('div',{class:'hang-nut'},nut));
  fmk.addEventListener('submit',async e=>{e.preventDefault();loi.hidden=true;ok.hidden=true;const l=!cu.value?'Nhập mật khẩu hiện tại.':K.kiemMK(moi.value,lai.value);
    if(l){loi.hidden=false;loi.textContent=l;return;}nut.disabled=true;nut.textContent='Đang đổi…';
    try{await K.doiMatKhau(cu.value,moi.value);ok.hidden=false;ok.textContent='Đã đổi mật khẩu. Lần đăng nhập sau dùng mật khẩu mới.';cu.value='';moi.value='';lai.value='';}
    catch(er){loi.hidden=false;loi.textContent=(er&&er.message)||'Chưa đổi được mật khẩu.';}finally{nut.disabled=false;nut.textContent='Đổi mật khẩu';}});
  const f=h('div',{class:'lop-k hop-k tk-hop',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td'},dauHop('Tài khoản'),
    h('div',{class:'tk-dau vai-'+v},h('i',{class:'tk-av lon'},K.chuDau(t.ten)),h('div',null,h('b',null,t.ten||'—'),t.chucVu?h('span',{class:'phu nho'},t.chucVu):null,h('span',{class:'vai-nhan vai-'+v},TEN_VAI_TK[v]||v))),
    h('dl',{class:'tk-tt'},h('dt',null,'Tên đăng nhập'),h('dd',null,h('code',null,t.tenDN||'—')),h('dt',null,'Đơn vị'),h('dd',null,t.dv?tenDV(t.dv):'—'),h('dt',null,'Quyền'),h('dd',null,K.MO_TA_VAI[v]||'')),
    h('details',{class:'tk-mo'},h('summary',null,'Đổi mật khẩu'),fmk),
    h('div',{class:'hang-nut'},h('button',{class:'nut',type:'button',onclick:dongHop},'Đóng'),h('button',{class:'nut nguy-nut',type:'button',html:ICON.thoat+'<span>Đăng xuất</span>',onclick:()=>K.dangXuat()})));
  hopMo('tk',f);setTimeout(()=>{const b=f.querySelector('summary');if(b)b.focus();},40);}
function loiGhiTK(e){const c=e&&e.code;
  if(c==='permission_denied')bao('Máy chủ từ chối: tài khoản của đồng chí không có quyền sửa mục này (hoặc kỳ đã khóa sổ).','loi');
  else if(c==='unavailable')bao('Chưa gửi được lên máy chủ: mạng chậm hoặc mất kết nối. Kiểm tra mạng rồi lưu lại.','loi');
  else if(c==='rate_limited')bao('Máy chủ dữ liệu đã hết hạn mức sử dụng trong ngày. Thử lại vào ngày mai hoặc báo Ban Xây dựng Đảng.','loi');
  else bao((e&&e.message)||'Chưa lưu được. Thử lại.','loi');}

/* ---------- Quản trị: tài khoản người dùng ---------- */
function dsTK(){return [...S.tk.values()].filter(x=>x.vai).sort((a,b)=>((THU_VAI[a.vai]||9)-(THU_VAI[b.vai]||9))||String(a.ten||'').localeCompare(String(b.ten||''),'vi'));}
function trangThaiTK(x){if(x.khoa)return h('span',{class:'tk-tt-chip khoa'},x.thayBang?'Đã cấp lại':'Đã khóa');if(x.doiMK)return h('span',{class:'tk-tt-chip cho'},'Chờ đổi mật khẩu');return h('span',{class:'tk-tt-chip ok'},'Hoạt động');}
function qtTaiKhoan(){const K=window.KHO_NQ,ds=dsTK(),loc=S.locTK;
  const dem={quantri:0,thuongtruc:0,daumoi:0,xem:0};let khoaN=0;ds.forEach(x=>{if(x.khoa)khoaN++;else dem[x.vai]=(dem[x.vai]||0)+1;});
  const luoi=h('div',{class:'tk-luoi'}),chips=h('div',{class:'loc-chip',role:'group','aria-label':'Lọc theo quyền'});
  const the=(x,i)=>{const toiDay=x.id===S.uid;
    return h('article',{class:'tk-o vao'+(x.khoa?' khoa':''),style:'--i:'+(i%10)},
      h('div',{class:'tk-o-dau'},h('i',{class:'tk-av vai-'+x.vai},K.chuDau(x.ten)),h('div',{class:'tk-o-ten'},h('b',null,x.ten||'—',toiDay?h('small',null,' (đồng chí)'):null),h('span',{class:'phu nho'},x.chucVu||'')),h('span',{class:'vai-nhan vai-'+x.vai},TEN_VAI_TK[x.vai]||x.vai)),
      h('dl',{class:'tk-o-tt'},h('dt',null,'Đăng nhập'),h('dd',null,h('code',null,K.tenDN(x.tenDN))),h('dt',null,'Đơn vị'),h('dd',null,x.dv?tenDVNgan(x.dv):'—'),
        h('dt',null,'Trạng thái'),h('dd',null,trangThaiTK(x)),h('dt',null,'Lần cuối'),h('dd',null,x.lanCuoi?thoiGian(x.lanCuoi):'Chưa đăng nhập')),
      h('div',{class:'tk-o-nut'},h('button',{class:'nut-nho',type:'button',onclick:()=>moFormTK(x)},'Sửa'),
        toiDay?null:(x.thayBang?null:nutXoa(x.khoa?'Mở khóa':'Khóa',async()=>{try{await K.khoaTaiKhoan(x.id,!x.khoa);bao((x.khoa?'Đã mở khóa ':'Đã khóa ')+'tài khoản '+(x.ten||'')+'.');}catch(e){bao(e.message||'Chưa thực hiện được.','loi');}})),
        toiDay||x.khoa?null:h('button',{class:'nut-nho',type:'button',onclick:()=>moCapLai(x)},'Cấp lại mật khẩu')));};
  const veDs=()=>{const q=boDau(loc.q||'').toLowerCase();
    const hien=ds.filter(x=>(loc.khoa||!x.khoa)&&(!loc.vai||x.vai===loc.vai)&&(!q||boDau([x.ten,x.chucVu,K.tenDN(x.tenDN),x.dv?tenDV(x.dv):''].join(' ')).toLowerCase().indexOf(q)>=0));
    luoi.replaceChildren(...(hien.length?hien.map(the):[h('p',{class:'phu'},ds.length?'Không có tài khoản phù hợp điều kiện lọc.':'Chưa có tài khoản nào ngoài tài khoản quản trị.')]));
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===loc.vai?'true':'false'));};
  [['','Tất cả',ds.length-khoaN]].concat(['quantri','thuongtruc','daumoi','xem'].map(v=>[v,TEN_VAI_TK[v],dem[v]])).forEach(x=>chips.append(h('button',{type:'button',class:'chip-loc'+(x[0]?' vai-'+x[0]:''),'data-v':x[0],onclick:()=>{loc.vai=x[0];veDs();}},x[1],h('b',null,String(x[2])))));
  const tim=h('input',{type:'search',placeholder:'Tìm theo tên, chức vụ, đơn vị…',value:loc.q,'aria-label':'Tìm tài khoản'});tim.addEventListener('input',()=>{loc.q=tim.value;veDs();});
  const ck=h('input',{type:'checkbox',checked:loc.khoa?true:null});ck.addEventListener('change',()=>{loc.khoa=ck.checked;veDs();});
  veDs();
  return h('section',{class:'khoi','data-giu':''},
    h('div',{class:'form-dau'},h('h2',null,'Tài khoản người dùng'),h('button',{class:'nut-chinh',type:'button',onclick:()=>moFormTK(),html:ICON.them+'<span>Cấp tài khoản</span>'})),
    h('p',{class:'phu nho'},'Mỗi người một tài khoản. Đầu mối: thủ trưởng hoặc cán bộ được giao của phòng ban, đơn vị (nhập số liệu chỉ số đơn vị phụ trách, báo cáo nhiệm vụ). Thường trực: Bí thư, Phó Bí thư, Ủy viên Ban Thường vụ (ghi ý kiến chỉ đạo, giao nhiệm vụ). Xem: cán bộ cần theo dõi.'),
    chips,h('div',{class:'hang-chon'},tim,h('label',{class:'ck'},ck,' Hiện cả tài khoản đã khóa'+(khoaN?' ('+khoaN+')':''))),luoi);}
function moFormTK(x){const K=window.KHO_NQ,moi=!x;
  const ten=h('input',{type:'text',value:x?(x.ten||''):'',autocomplete:'off',placeholder:'Ví dụ: Nguyễn Văn A'}),cv=h('input',{type:'text',value:x?(x.chucVu||''):'',autocomplete:'off',placeholder:'Ví dụ: Trưởng phòng Kinh tế xã'});
  const vaiO=v=>h('label',{class:'vai-o vai-'+v},h('input',{type:'radio',name:'vai',value:v,checked:(x?x.vai:'daumoi')===v?true:null}),h('b',null,TEN_VAI_TK[v]),h('span',null,K.MO_TA_VAI[v]));
  const dv=h('select',null,h('option',{value:''},'— Chọn đơn vị —'),dsDV().map(d=>h('option',{value:d.id},d.ten)));dv.value=x?(x.dv||''):'';
  const tdn=moi?h('input',{type:'text',autocapitalize:'none',autocomplete:'off',spellcheck:'false',placeholder:'Ví dụ: ktxa.truongphong hoặc diachi@gmail.com'}):null;
  const mk=moi?h('input',{type:'text',value:K.matKhauTam(),autocomplete:'off',spellcheck:'false'}):null;
  const gc=h('input',{type:'text',value:x?(x.ghiChu||''):'',placeholder:'Số điện thoại, ghi chú (nếu cần)'});
  const loi=h('p',{class:'loi-chu nho',role:'alert',hidden:true}),nut=h('button',{class:'nut chinh',type:'submit'},moi?'Cấp tài khoản':'Lưu thay đổi');
  const dvO=h('label',{class:'truong'},h('span',null,'Đơn vị'),dv,h('small',{class:'phu'},'Bắt buộc với tài khoản Đầu mối: chỉ số do đơn vị này phụ trách mới nhập được.'));
  const f=h('form',{class:'lop-k hop-k hop-rong tk-form',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td',novalidate:true},dauHop(moi?'Cấp tài khoản mới':'Sửa tài khoản: '+(x.ten||'')),
    h('div',{class:'tk-form-luoi'},h('label',{class:'truong'},h('span',null,'Họ và tên'),ten),h('label',{class:'truong'},h('span',null,'Chức vụ'),cv)),
    h('fieldset',{class:'tk-vai'},h('legend',null,'Quyền sử dụng'),h('div',{class:'vai-ds hai'},K.DS_VAI.map(vaiO))),dvO,
    moi?h('div',{class:'tk-form-luoi'},h('label',{class:'truong'},h('span',null,'Tên đăng nhập'),tdn,h('small',{class:'phu'},'Chữ không dấu, số, dấu chấm; hoặc thư điện tử thật để người dùng tự đặt lại mật khẩu khi quên.')),
      h('label',{class:'truong'},h('span',null,'Mật khẩu tạm'),h('span',{class:'tk-mk-o'},mk,h('button',{class:'nut-nho',type:'button',onclick:()=>{mk.value=K.matKhauTam();}},'Tạo lại')),h('small',{class:'phu'},'Người dùng phải đổi mật khẩu này ở lần đăng nhập đầu tiên.'))):null,
    h('label',{class:'truong'},h('span',null,'Ghi chú'),gc),loi,h('div',{class:'hang-nut'},h('button',{class:'nut',type:'button',onclick:dongHop},'Hủy'),nut));
  const theoVai=()=>{const v=(f.querySelector('input[name=vai]:checked')||{}).value;dvO.classList.toggle('bat-buoc',v==='daumoi');};
  f.addEventListener('change',theoVai);theoVai();
  f.addEventListener('submit',async e=>{e.preventDefault();loi.hidden=true;const v=(f.querySelector('input[name=vai]:checked')||{}).value||'xem';
    const o={ten:ten.value.trim(),chucVu:cv.value.trim(),vai:v,dv:dv.value,ghiChu:gc.value.trim()},sai=(t,el)=>{loi.hidden=false;loi.textContent=t;if(el)el.focus();};
    if(!o.ten)return sai('Nhập họ và tên.',ten);if(v==='daumoi'&&!o.dv)return sai('Tài khoản Đầu mối cần chọn đơn vị.',dv);
    if(moi){o.tenDN=tdn.value.trim();o.matKhau=mk.value.trim();if(!K.thanhEmail(o.tenDN))return sai('Nhập tên đăng nhập.',tdn);if(o.matKhau.length<8)return sai('Mật khẩu tạm cần ít nhất 8 ký tự.',mk);
      if(dsTK().some(y=>K.thanhEmail(y.tenDN)===K.thanhEmail(o.tenDN)&&!y.khoa))return sai('Tên đăng nhập này đã cấp cho người khác.',tdn);}
    nut.disabled=true;nut.textContent='Đang lưu…';
    try{if(moi){const r=await K.taoTaiKhoan(o);phieuTK(Object.assign({},o,{tenDN:r.tenDN}),r.daCo?'Tên đăng nhập này đã có trên máy chủ (cấp trước đây); đã cấp quyền lại theo mật khẩu vừa nhập.':'');}
      else{await K.suaTaiKhoan(x.id,o);dongHop();bao('Đã lưu tài khoản '+o.ten+'.');}}
    catch(er){sai((er&&er.message)||'Chưa lưu được.');nut.disabled=false;nut.textContent=moi?'Cấp tài khoản':'Lưu thay đổi';}});
  hopMo('tk',f);setTimeout(()=>ten.focus(),40);}
function phieuTK(o,ghi){const url=location.origin+location.pathname.replace(/index\.html$/,'');
  const txt=['Trang theo dõi thực hiện chỉ tiêu Nghị quyết – Đảng bộ xã Thạnh Quới','Địa chỉ: '+url,'Người dùng: '+o.ten+(o.chucVu?' – '+o.chucVu:''),'Quyền: '+(TEN_VAI_TK[o.vai]||o.vai)+(o.dv?' ('+tenDV(o.dv)+')':''),'Tên đăng nhập: '+o.tenDN,'Mật khẩu tạm: '+o.matKhau+' (đổi ngay khi đăng nhập lần đầu)'].join('\n');
  const pre=h('pre',{class:'tk-phieu',tabindex:'0'},txt);
  const chep=h('button',{class:'nut chinh',type:'button',html:ICON.saoChep+'<span>Sao chép thông tin</span>'});
  chep.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt);bao('Đã sao chép. Gửi riêng cho người dùng (Zalo cá nhân) hoặc trao tận tay.');}
    catch(e){const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);pre.focus();bao('Đã chọn sẵn nội dung; bấm Ctrl+C để sao chép.');}});
  hopMo('tk',h('div',{class:'lop-k hop-k hop-rong',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td'},dauHop('Đã cấp tài khoản'),
    h('div',{class:'tk-xong'},h('i',{html:ICON.xong}),h('div',null,h('b',null,o.ten),h('span',{class:'phu nho'},'Tài khoản đã hoạt động. Gửi thông tin dưới đây cho người dùng; mật khẩu tạm chỉ hiện một lần.'))),
    ghi?h('p',{class:'khoi tb-nho'},ghi):null,pre,h('div',{class:'hang-nut'},h('button',{class:'nut',type:'button',onclick:()=>moFormTK()},'Cấp tài khoản khác'),chep)));setTimeout(()=>chep.focus(),40);}
function moCapLai(x){const K=window.KHO_NQ,email=K.laEmailThat(x.tenDN);
  const goc=K.tenDN(x.tenDN).replace(/@.*$/,'').replace(/\.?\d+$/,'')||'taikhoan',dung=new Set(dsTK().map(y=>K.thanhEmail(y.tenDN)));
  let n=2;while(dung.has(K.thanhEmail(goc+n)))n++;
  const tdn=h('input',{type:'text',value:goc+n,autocapitalize:'none',spellcheck:'false'}),mk=h('input',{type:'text',value:K.matKhauTam(),spellcheck:'false'});
  const loi=h('p',{class:'loi-chu nho',role:'alert',hidden:true}),nut=h('button',{class:'nut chinh',type:'button'},'Cấp tên đăng nhập mới');
  nut.addEventListener('click',async()=>{loi.hidden=true;const o={tenDN:tdn.value.trim(),matKhau:mk.value.trim()};
    if(!K.thanhEmail(o.tenDN)||o.matKhau.length<8){loi.hidden=false;loi.textContent='Nhập tên đăng nhập mới và mật khẩu tạm (ít nhất 8 ký tự).';return;}
    nut.disabled=true;nut.textContent='Đang cấp…';
    try{const r=await K.capLai(x.id,o);phieuTK({ten:x.ten||'',chucVu:x.chucVu||'',vai:x.vai,dv:x.dv,tenDN:r.tenDN,matKhau:o.matKhau},'Tên đăng nhập cũ '+K.tenDN(x.tenDN)+' đã tự khóa; quyền, đơn vị giữ nguyên.');}
    catch(er){loi.hidden=false;loi.textContent=(er&&er.message)||'Chưa cấp được.';nut.disabled=false;nut.textContent='Cấp tên đăng nhập mới';}});
  const guiThu=email?h('button',{class:'nut chinh',type:'button',onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{await K.guiThuDatLai(x.tenDN);bao('Đã gửi thư đặt lại mật khẩu tới '+x.tenDN+'.');dongHop();}catch(er){bao(er.message||'Chưa gửi được thư.','loi');b.disabled=false;}}},'Gửi thư đặt lại mật khẩu'):null;
  hopMo('tk',h('div',{class:'lop-k hop-k hop-rong',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td'},dauHop('Cấp lại mật khẩu: '+(x.ten||'')),
    email?h('section',{class:'khoi'},h('h3',null,'Cách 1. Gửi thư đặt lại mật khẩu'),h('p',{class:'phu nho'},'Tài khoản dùng thư điện tử '+x.tenDN+'. Người dùng mở thư, bấm đường dẫn để tự đặt mật khẩu mới.'),h('div',{class:'hang-nut'},guiThu)):null,
    h('section',{class:'khoi'},h('h3',null,email?'Cách 2. Cấp tên đăng nhập mới':'Cấp tên đăng nhập mới'),
      h('p',{class:'phu nho'},'Máy chủ không cho quản trị xem hoặc đặt mật khẩu của người khác. Trang cấp một tên đăng nhập mới với mật khẩu tạm, giữ nguyên họ tên, quyền, đơn vị; tên đăng nhập cũ tự khóa.'),
      h('div',{class:'tk-form-luoi'},h('label',{class:'truong'},h('span',null,'Tên đăng nhập mới'),tdn),h('label',{class:'truong'},h('span',null,'Mật khẩu tạm'),mk)),loi,h('div',{class:'hang-nut'},nut))));}

/* ---------- Quản trị: cơ sở dữ liệu (nạp, khôi phục, sao lưu) ---------- */
function qtDuLieuTK(){const K=window.KHO_NQ,st=S.nap,trong=!S.nhomct.size&&!S.ct.size;
  const o=(ten,n,ic,i)=>h('div',{class:'dl-o vao',style:'--i:'+i},h('i',{html:ICON[ic]}),h('b',{class:'ts-so'},String(n)),h('span',null,ten));
  const thong=h('div',{class:'dl-luoi'},o('Chỉ tiêu Nghị quyết',S.nhomct.size,'tongquan',0),o('Chỉ số theo dõi',S.ct.size,'danhsach',1),o('Đơn vị đầu mối',S.dv.size,'daumoi',2),o('Số liệu theo kỳ',S.kq.size,'capnhat',3),o('Ý kiến chỉ đạo',S.cd.size,'chidao',4),o('Nhiệm vụ',S.nv.size,'nhiemvu',5),o('Tài khoản',dsTK().length,'nhom',6));
  const inp=h('input',{type:'file',accept:'.json,.js,application/json,text/javascript',class:'an-chu',id:'tep-nap'});
  inp.addEventListener('change',async()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;try{st.ten=f.name;st.txt=await f.text();st.kq=await K.docTepDuLieu(st.txt);}catch(e){st.kq={loi:'Không đọc được tệp.'};}ve();});
  const nutKem=h('button',{class:'nut'+(trong?' chinh':''),type:'button',onclick:async e=>{const b=e.currentTarget;b.disabled=true;
    try{const d=await K.taiDuLieuKem();st.ten='data/du_lieu.js (đi kèm trang)';st.txt='window.DU_LIEU_NQ='+JSON.stringify(d);st.kq=await K.docTepDuLieu(st.txt);ve();}
    catch(er){bao('Bộ tệp trên GitHub không có tệp data/du_lieu.js. Chọn tệp từ máy.','loi');}finally{b.disabled=false;}}},'Dùng tệp số liệu đi kèm trang');
  let xem=null;
  if(st.kq){const r=st.kq;
    if(r.loi&&!r.canMK)xem=h('div',{class:'khoi tb-nho'},h('b',null,st.ten+': '),r.loi);
    else if(r.canMK){const mk=h('input',{type:'password',autocomplete:'off','aria-label':'Mật khẩu giải mã'});
      const giai=h('button',{class:'nut chinh',type:'button',onclick:async()=>{giai.disabled=true;st.kq=await K.docTepDuLieu(st.txt,mk.value);ve();}},'Giải mã');
      xem=h('div',{class:'khoi tb-nho'},h('p',null,h('b',null,st.ten),' đã mã hóa bằng mật khẩu. Nhập mật khẩu đã dùng khi đóng gói.'),r.loi?h('p',{class:'loi-chu nho'},r.loi):null,h('div',{class:'hang-chon'},mk,giai));}
    else{const TEN={nhomct:'chỉ tiêu',chitieu:'chỉ số',donvi:'đơn vị',cauhinh:'cấu hình',ketqua:'số liệu',chidao:'ý kiến chỉ đạo',nhiemvu:'nhiệm vụ',nguoi:'hồ sơ người dùng',nhatky:'dòng nhật ký (không nạp)'};
      const coTK=r.du_lieu.nguoi&&Object.values(r.du_lieu.nguoi).some(n=>n&&n.vai);const ck=coTK?h('input',{type:'checkbox'}):null;
      const nut=h('button',{class:'nut chinh',type:'button'},'Nạp '+r.tong+' bản ghi vào cơ sở dữ liệu');let cho=false;
      nut.addEventListener('click',async()=>{if(!cho){cho=true;nut.textContent='Bấm lần nữa: bản ghi trùng mã sẽ bị ghi đè';setTimeout(()=>{if(cho&&!nut.disabled){cho=false;nut.textContent='Nạp '+r.tong+' bản ghi vào cơ sở dữ liệu';}},5000);return;}
        nut.disabled=true;try{const n=await K.napDuLieu(r.du_lieu,{taiKhoan:!!(ck&&ck.checked),nguon:st.ten,tienDo:(a,b)=>{nut.textContent='Đang nạp '+a+'/'+b+'…';}});S.nap={};bao('Đã nạp '+n+' bản ghi.');ve();}
        catch(er){nut.disabled=false;cho=false;nut.textContent='Nạp '+r.tong+' bản ghi vào cơ sở dữ liệu';loiGhi(er);}});
      xem=h('div',{class:'khoi nap-xem'},h('p',null,h('b',null,st.ten),' – '+(r.loai==='sao_luu'?'tệp sao lưu':'tệp số liệu')+': ',Object.keys(r.dem).map(k=>r.dem[k]+' '+(TEN[k]||k)).join(', '),'.'),
        coTK?h('label',{class:'ck'},ck,' Khôi phục cả danh sách tài khoản trong tệp (chỉ dùng khi khôi phục sau sự cố)'):null,
        h('div',{class:'hang-chon'},h('button',{class:'nut',type:'button',onclick:()=>{S.nap={};ve();}},'Bỏ'),nut));}}
  const nutSL=h('button',{class:'nut-chinh',type:'button',html:ICON.tai+'<span>Tải tệp sao lưu toàn bộ</span>',onclick:async e=>{const b=e.currentTarget;b.disabled=true;
    try{const r=await K.saoLuu();await K.luuTep(r.blob,r.ten);bao('Đã tải '+r.ten+'.');}catch(er){loiGhi(er);}finally{b.disabled=false;}}});
  return h('section',{class:'khoi','data-giu':''},h('div',{class:'form-dau'},h('h2',null,'Cơ sở dữ liệu'),h('span',{class:'chip-ds',html:ICON.coso+'<span>Cloud Firestore · '+xmlEsc(K.duAn)+'</span>'})),
    h('p',{class:'phu nho'},'Số liệu, ý kiến chỉ đạo, nhiệm vụ, tài khoản lưu tập trung trên máy chủ; mỗi lần ghi kèm một dòng nhật ký. Sao lưu ít nhất mỗi tháng một lần (sau khi khóa sổ) và giữ tệp sao lưu trên máy của Ban.'),
    thong,trong?h('p',{class:'khoi tb-nho'},'Cơ sở dữ liệu chưa có danh mục chỉ tiêu. Bấm “Dùng tệp số liệu đi kèm trang” để nạp 16 chỉ tiêu, các chỉ số, đơn vị và số liệu ban đầu.'):null,
    h('h3',{class:'qt-h3'},'Nạp, khôi phục dữ liệu'),h('div',{class:'hang-chon'},nutKem,h('label',{class:'nut',for:'tep-nap',tabindex:'0',onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click();}}},'Chọn tệp du_lieu.js hoặc tệp sao lưu'),inp),xem,
    h('h3',{class:'qt-h3'},'Sao lưu'),h('div',{class:'hang-chon'},nutSL,h('span',{class:'phu nho'},'Tệp .json gồm toàn bộ danh mục, số liệu, ý kiến, nhiệm vụ, tài khoản và 5.000 dòng nhật ký gần nhất.')));}

/* ---------- Quản trị: công khai số liệu tổng quát ---------- */
function qtCongKhai(){const K=window.KHO_NQ,ck=S.ck,dang=!!(ck&&ck.luc),kc=kyKhoaCuoi(),den=kyMoDen(),mo=[];
  for(let k=kc?kySau(kc):'2026-01';k<=den&&mo.length<36;k=kySau(k))if(!khoa(k))mo.push(k);
  const pv=h('select',{id:'ck-pham-vi','aria-label':'Phạm vi công khai'},h('option',{value:''},'Các kỳ đã khóa sổ'+(kc?' (đến hết '+tenKy(kc).toLowerCase()+')':'')),
    mo.map(k=>h('option',{value:k},'Thêm kỳ chưa khóa sổ, đến hết '+tenKy(k).toLowerCase())));
  pv.value=ck&&ck.kyMo&&mo.indexOf(ck.kyMo)>=0?ck.kyMo:'';
  const nut=h('button',{class:'nut-chinh',type:'button',html:ICON.congkhai+'<span>'+(dang?'Công khai lại ngay':'Bật công khai số liệu')+'</span>'});
  nut.addEventListener('click',async()=>{nut.disabled=true;try{const r=await K.congKhai(false,pv.value);bao('Đã công khai '+r.so+' số liệu'+(r.kyCuoi?' đến hết '+tenKy(r.kyCuoi).toLowerCase():'')+(r.kyMo?', thêm số liệu chưa khóa sổ đến hết '+tenKy(r.kyMo).toLowerCase():'')+'.','xong');}catch(e){loiGhi(e);}finally{nut.disabled=false;}});
  const ds=ck&&ck.ketqua?Object.keys(ck.ketqua).length:0;
  return h('section',{class:'khoi','data-giu':''},h('div',{class:'form-dau'},h('h2',null,'Công khai số liệu tổng quát'),h('span',{class:'chip-ds'+(dang?' bat':''),html:ICON.congkhai+'<span>'+(dang?'Đang công khai':'Chưa công khai')+'</span>'})),
    h('p',{class:'phu nho'},'Người không đăng nhập mở trang sẽ xem bản số liệu công khai: danh mục 16 chỉ tiêu, các chỉ số, số liệu và mức đánh giá của các kỳ ĐÃ KHÓA SỔ; chọn “Thêm kỳ chưa khóa sổ” để mọi người theo dõi cả số liệu đang cập nhật (trang ghi rõ “chưa khóa sổ”, số liệu còn thay đổi), kỳ đó vẫn mở cho đầu mối nhập. Không có ghi chú, nguồn, tên người nhập, ý kiến chỉ đạo, nhiệm vụ. Mỗi lần khóa sổ, mở khóa một kỳ hoặc quản trị lưu số liệu của kỳ đang công khai, trang tự công khai lại; đầu mối nhập số liệu, sửa danh mục, chỉ tiêu năm xong thì bấm “Công khai lại ngay”.'),
    dang?h('p',{class:'nho'},'Bản đang công khai: '+ds+' số liệu'+(ck.kyCuoi?', đã khóa sổ đến hết '+tenKy(ck.kyCuoi).toLowerCase():'')+(ck.kyMo?', thêm số liệu chưa khóa sổ đến hết '+tenKy(ck.kyMo).toLowerCase():'')+'; công khai lúc '+thoiGian(ck.luc)+(ck.nguoi?' ('+ck.nguoi+')':'')+'.'):h('p',{class:'nho'},'Chưa công khai: người không đăng nhập chỉ thấy màn hình đăng nhập.'),
    h('div',{class:'hang-chon'},h('label',null,h('span',null,'Phạm vi công khai'),pv)),
    h('div',{class:'hang-chon'},nut,dang?nutXoa('Ngừng công khai',async()=>{try{await K.congKhai(true);bao('Đã ngừng công khai số liệu.');}catch(e){loiGhi(e);}}):null));}

/* ---------- Quản trị: nhật ký thay đổi ---------- */
function ngayISO(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function nhomNgay(s){const d=new Date(s);if(isNaN(d))return '';const n=ngayISO(d),hn=new Date(),hq=new Date(Date.now()-864e5);return n===ngayISO(hn)?'Hôm nay':n===ngayISO(hq)?'Hôm qua':pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();}
function gioPhut(s){const d=new Date(s);return isNaN(d)?'':pad(d.getHours())+':'+pad(d.getMinutes());}
function qtNhatKy(){const K=window.KHO_NQ,loc=S.locNK;
  if(!S.nkHuy)S.nkHuy=K.ngheNhatKy((ds,loi)=>{if(ds)S.nk=ds;S.nkLoi=loi||null;henVe();},300);
  const ds=S.nk||[],k=h('div',{class:'nk-ds'});
  const veDs=()=>{const q=boDau(loc.q||'').toLowerCase(),out=[];let ngay='';
    ds.filter(x=>!q||boDau((x.ten||'')+' '+(x.tom||'')).toLowerCase().indexOf(q)>=0).slice(0,200).forEach(x=>{const tg=x.t||x.luc,n=nhomNgay(tg);
      if(n!==ngay){ngay=n;out.push(h('div',{class:'nk-ngay'},n));}
      out.push(h('div',{class:'nk-dong'},h('time',null,gioPhut(tg)),h('i',{class:'tk-av nho vai-'+(x.vai||'xem')},K.chuDau(x.ten)),h('div',{class:'nk-noi'},h('b',null,x.ten||'—'),h('span',{class:'vai-nhan nho vai-'+(x.vai||'xem')},TEN_VAI_TK[x.vai]||''),h('p',null,x.tom||''))));});
    k.replaceChildren(...(out.length?out:[h('p',{class:'phu'},S.nk?'Chưa có thay đổi phù hợp.':'Đang tải nhật ký…')]));};
  veDs();
  const tim=h('input',{type:'search',placeholder:'Tìm theo người, nội dung…',value:loc.q,'aria-label':'Tìm trong nhật ký'});tim.addEventListener('input',()=>{loc.q=tim.value;veDs();});
  return h('section',{class:'khoi','data-giu':''},h('div',{class:'form-dau'},h('h2',null,'Nhật ký thay đổi'),h('span',{class:'phu nho'},'300 thay đổi gần nhất; tệp sao lưu giữ 5.000 dòng')),
    S.nkLoi?h('p',{class:'loi-chu nho'},'Chưa đọc được nhật ký: '+S.nkLoi.message):null,h('div',{class:'hang-chon'},tim),k);}

/* ---------- Phân công, theo dõi nhiệm vụ ---------- */
const TT_NV={moi:'Mới giao',dang:'Đang thực hiện',chodanhgia:'Chờ đánh giá',xong:'Hoàn thành',huy:'Đã hủy',quahan:'Quá hạn'};
const NHAN_BC={baocao:'báo cáo',chidao:'chỉ đạo thêm',danhgia:'xác nhận hoàn thành',mo:'mở lại nhiệm vụ',huy:'hủy nhiệm vụ'};
function homNay(){return ngayISO(new Date());}
function congNgay(s,n){const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return ngayISO(d);}
function soNgay(a,b){return Math.round((Date.parse(b+'T00:00:00')-Date.parse(a+'T00:00:00'))/864e5);}
function ngayVN(s){return s&&/^\d{4}-\d{2}-\d{2}$/.test(s)?s.slice(8)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';}
function quaHan(nv){return !!nv.han&&nv.tt!=='xong'&&nv.tt!=='huy'&&nv.han<homNay();}
function ttNV(nv){return quaHan(nv)?'quahan':(TT_NV[nv.tt]?nv.tt:'moi');}
function moNV_(nv){return nv.tt!=='xong'&&nv.tt!=='huy';}
function hanChu(nv){if(!nv.han)return 'Không đặt hạn';const n=soNgay(homNay(),nv.han),d=ngayVN(nv.han);
  if(!moNV_(nv))return 'Hạn '+d;return 'Hạn '+d+' · '+(n<0?'quá hạn '+(-n)+' ngày':n===0?'đến hạn hôm nay':'còn '+n+' ngày');}
function so2(n){return String(n||0).padStart(2,'0');}
function nvCuaToi(nv){const d=dvToi();return !!d&&(nv.dv===d||(Array.isArray(nv.ph)&&nv.ph.indexOf(d)>=0));}
function khanCap(a,b){const ma=moNV_(a),mb=moNV_(b);if(ma!==mb)return ma?-1:1;
  if(ma){const qa=quaHan(a),qb=quaHan(b);if(qa!==qb)return qa?-1:1;if((a.tt==='chodanhgia')!==(b.tt==='chodanhgia'))return a.tt==='chodanhgia'?1:-1;const ha=a.han||'9999',hb=b.han||'9999';if(ha!==hb)return ha<hb?-1:1;}
  return String(b.luc||'').localeCompare(String(a.luc||''));}
function dsNV(){return [...S.nv.values()].sort(khanCap);}
function tgPhan(nv){const t0=nv.tao&&nv.tao.luc?Date.parse(nv.tao.luc):NaN,t1=nv.han?Date.parse(nv.han+'T23:59:59'):NaN;if(!isFinite(t0)||!isFinite(t1)||t1<=t0)return null;return Math.max(0,Math.min(1,(Date.now()-t0)/(t1-t0)));}
function theNV(nv,i){const t=ttNV(nv),bc=Array.isArray(nv.bc)?nv.bc:[],p=moNV_(nv)?tgPhan(nv):null,ph=Array.isArray(nv.ph)?nv.ph:[];
  const a=h('article',{class:'nv-the vao tt-'+t,style:'--i:'+(i%12),tabindex:'0',role:'button','aria-label':'Mở nhiệm vụ: '+(nv.td||'')},
    h('div',{class:'nv-tren'},h('span',{class:'nv-so'},'NV '+so2(nv.so)),h('span',{class:'nv-tt tt-'+t},TT_NV[t]),nv.uu==='khan'?h('span',{class:'nv-khan'},'Khẩn'):null),
    h('h3',null,nv.td||'(Chưa có tiêu đề)'),nv.nd?h('p',{class:'nv-nd'},catNgan(nv.nd,160)):null,
    h('div',{class:'nv-meta'},h('span',null,h('i',{html:ICON.daumoi}),tenDVNgan(nv.dv)+(ph.length?' + '+ph.length+' phối hợp':'')),h('span',{class:t==='quahan'?'nguy-chu':null},h('i',{html:ICON.lich}),hanChu(nv))),
    p!=null?h('div',{class:'nv-thoi',title:'Thời gian đã qua so với hạn: '+Math.round(p*100)+'%'},h('span',{style:'width:'+Math.round(p*100)+'%'})):null,
    h('div',{class:'nv-cuoi'},h('span',null,'Giao: '+((nv.tao&&nv.tao.ten)||'Thường trực')+(nv.tao&&nv.tao.luc?' · '+ngayVN(nv.tao.luc.slice(0,10)):'')),h('span',null,bc.length?bc.length+' báo cáo, ý kiến':'Chưa có báo cáo')));
  a.addEventListener('click',()=>moNV(nv.id));a.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();moNV(nv.id);}});return a;}
function theNVNho(nv){const t=ttNV(nv);const a=h('button',{type:'button',class:'nv-nho tt-'+t,onclick:()=>moNV(nv.id)},h('span',{class:'nv-cham'}),h('span',{class:'nv-nho-td'},nv.td||''),h('span',{class:'nv-nho-dv'},tenDVNgan(nv.dv)),h('span',{class:'nv-nho-han'+(t==='quahan'?' nguy-chu':'')},hanChu(nv).replace(/^Hạn /,'')));return a;}
function veNhiemVu(){const goc=h('div',{class:'man'},manDau('Phân công, theo dõi nhiệm vụ',false));
  if(!TK()){goc.append(thongBao('Cần cơ sở dữ liệu trực tuyến','Chức năng giao nhiệm vụ dùng khi trang chạy với cơ sở dữ liệu trực tuyến và tài khoản người dùng (xem tệp HUONG_DAN_FIREBASE kèm bộ sản phẩm).'));return goc;}
  if(!S.locNV)S.locNV={tt:'mo',dv:laDMk()?'toi':'',q:''};
  const loc=S.locNV,ds=dsNV(),dm={tong:0,mo:0,chodanhgia:0,xong:0,quahan:0};
  ds.forEach(nv=>{const t=ttNV(nv);if(t==='huy')return;dm.tong++;if(t==='quahan')dm.quahan++;if(t==='xong')dm.xong++;else if(t==='chodanhgia')dm.chodanhgia++;if(moNV_(nv))dm.mo++;});
  const gioi=h('section',{class:'khoi khoi-anh nv-gioi'},h('div',null,h('h2',null,laTTk()?'Thường trực giao nhiệm vụ, theo dõi kết quả':laDMk()?'Nhiệm vụ của '+tenDV(dvToi()):'Nhiệm vụ Thường trực Đảng ủy giao'),
      h('p',{class:'phu nho'},laTTk()?'Giao nhiệm vụ cho đơn vị chủ trì, phối hợp, đặt hạn hoàn thành; đơn vị báo cáo tiến độ trên trang, Thường trực chỉ đạo thêm và xác nhận hoàn thành. Nhiệm vụ quá hạn tự đánh dấu đỏ.':laDMk()?'Báo cáo tiến độ, kết quả thực hiện ngay trên từng nhiệm vụ; khi xong, chọn “Đề nghị Thường trực đánh giá”.':'Theo dõi nhiệm vụ, tiến độ, kết quả thực hiện của các đơn vị.'),
      laTTk()?h('div',{class:'hang-chon'},h('button',{class:'nut-chinh',type:'button',onclick:()=>moGiaoNV(),html:ICON.them+'<span>Giao nhiệm vụ mới</span>'})):null),
    h('div',{class:'mh'},anh('trinh_chieu','Minh họa họp giao ban, giao nhiệm vụ')));
  const kpi=theSo([{nhan:'Nhiệm vụ đã giao',so:String(dm.tong),st:'tong'},{nhan:'Đang thực hiện',so:String(dm.mo),phu:'gồm mới giao, chờ đánh giá',st:'dung'},{nhan:'Chờ đánh giá',so:String(dm.chodanhgia),st:'cham'},{nhan:'Hoàn thành',so:String(dm.xong),st:'dat'},{nhan:'Quá hạn',so:String(dm.quahan),st:'nguy'}]);
  const luoi=h('div',{class:'nv-luoi'}),chips=h('div',{class:'loc-chip',role:'group','aria-label':'Lọc theo tình trạng'});
  const loai=nv=>{const t=ttNV(nv);return loc.tt===''||(loc.tt==='mo'&&moNV_(nv))||loc.tt===t||(loc.tt==='chodanhgia'&&nv.tt==='chodanhgia');};
  const veDs=()=>{const q=boDau(loc.q||'').toLowerCase();
    const hien=ds.filter(nv=>loai(nv)&&(!loc.dv||(loc.dv==='toi'?nvCuaToi(nv):(nv.dv===loc.dv||(Array.isArray(nv.ph)&&nv.ph.indexOf(loc.dv)>=0))))&&(!q||boDau((nv.td||'')+' '+(nv.nd||'')+' '+tenDV(nv.dv)).toLowerCase().indexOf(q)>=0));
    luoi.replaceChildren(...(hien.length?hien.map(theNV):[h('div',{class:'nv-trong'},anhTT(ds.length?'trang_thai_khong_thay':'trang_thai_trong','tt-nho')||h('i',{html:ICON.nhiemvu}),h('p',null,ds.length?'Không có nhiệm vụ phù hợp điều kiện lọc.':(laTTk()?'Chưa giao nhiệm vụ nào. Bấm “Giao nhiệm vụ mới” để bắt đầu.':'Chưa có nhiệm vụ nào được giao.')))]));
    chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===loc.tt?'true':'false'));};
  [['mo','Đang thực hiện',dm.mo],['quahan','Quá hạn',dm.quahan],['chodanhgia','Chờ đánh giá',dm.chodanhgia],['xong','Hoàn thành',dm.xong],['huy','Đã hủy',ds.filter(nv=>nv.tt==='huy').length],['','Tất cả',ds.length]].forEach(x=>chips.append(h('button',{type:'button',class:'chip-loc tt-'+(x[0]||'tat'),'data-v':x[0],onclick:()=>{loc.tt=x[0];veDs();}},x[1],h('b',null,String(x[2])))));
  const dvSel=h('select',{'aria-label':'Đơn vị'},h('option',{value:''},'Tất cả đơn vị'),laDMk()?h('option',{value:'toi'},'Đơn vị của tôi'):null,dsDV().map(d=>h('option',{value:d.id},d.ten)));dvSel.value=loc.dv;dvSel.addEventListener('change',()=>{loc.dv=dvSel.value;veDs();});
  const tim=h('input',{type:'search',placeholder:'Tìm nhiệm vụ…',value:loc.q,'aria-label':'Tìm nhiệm vụ'});tim.addEventListener('input',()=>{loc.q=tim.value;veDs();});
  veDs();
  goc.append(gioi,kpi,h('section',{class:'khoi nv-khung','data-giu':''},chips,h('div',{class:'hang-chon'},dvSel,tim),luoi));return goc;}
function moNV(id){S.nvMo=id;veNV();}
function dongNV(){S.nvMo=null;dongHop();}
function lamMoiHopTK(){const hop=$('#hop');if(hop.hidden||hop.dataset.loai!=='nv'||!S.nvMo)return;const a=document.activeElement;if(a&&hop.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;veNV();}
function veNV(){const nv=S.nv.get(S.nvMo),hop=$('#hop');if(!nv){if(hop.dataset.loai==='nv')dongNV();return;}
  const t=ttNV(nv),bc=Array.isArray(nv.bc)?nv.bc:[],ph=Array.isArray(nv.ph)?nv.ph:[],c=nv.ct?S.nhomct.get(nv.ct):null;
  const nhap=S.nvNhap[nv.id]||(S.nvNhap[nv.id]={nd:'',tt:nv.tt==='chodanhgia'?'chodanhgia':'dang'});
  const ICBC={baocao:'gui',chidao:'chidao',danhgia:'xong',mo:'capnhat',huy:'dong'};
  const tl=h('ol',{class:'nv-tl'},h('li',{class:'tl-giao'},h('i',{html:ICON.nhiemvu}),h('div',null,h('b',null,(nv.tao&&nv.tao.ten)||'Thường trực'),h('span',{class:'phu nho'},' giao nhiệm vụ · '+thoiGian(nv.tao&&nv.tao.luc)),
      h('p',null,'Chủ trì: '+tenDV(nv.dv)+(ph.length?'; phối hợp: '+ph.map(tenDVNgan).join(', '):'')+(nv.han?'. Hạn hoàn thành: '+ngayVN(nv.han)+'.':'.')))),
    bc.map(b=>h('li',{class:'tl-'+(b.loai||'baocao')},h('i',{html:ICON[ICBC[b.loai]||'gui']}),h('div',null,h('b',null,b.ten||tenNguoi(b.uid)),h('span',{class:'phu nho'},' '+(NHAN_BC[b.loai]||'báo cáo')+(b.loai==='baocao'&&b.tt?' ('+String(TT_NV[b.tt]||'').toLowerCase()+')':'')+' · '+thoiGian(b.luc)),b.nd?h('p',null,b.nd):null))));
  let hd=null;
  if(laDMk()&&nvCuaToi(nv)&&moNV_(nv)){
    const ta=h('textarea',{rows:'3',placeholder:'Kết quả thực hiện, khó khăn, kiến nghị…','aria-label':'Nội dung báo cáo'},nhap.nd);ta.addEventListener('input',()=>{nhap.nd=ta.value;});
    const sel=h('select',{'aria-label':'Tình trạng'},h('option',{value:'dang'},'Đang thực hiện'),h('option',{value:'chodanhgia'},'Đã xong, đề nghị Thường trực đánh giá'));sel.value=nhap.tt;sel.addEventListener('change',()=>{nhap.tt=sel.value;});
    const nut=h('button',{class:'nut chinh',type:'button'},'Gửi báo cáo');nut.addEventListener('click',()=>ghiBC(nv,{loai:'baocao',nd:ta.value.trim(),tt:sel.value},nut));
    hd=h('div',{class:'nv-hd'},h('h4',null,'Báo cáo của '+tenDVNgan(dvToi())),ta,h('div',{class:'hang-chon'},h('label',null,h('span',null,'Tình trạng'),sel),nut));}
  else if(laTTk()){
    const ta=h('textarea',{rows:'3',placeholder:moNV_(nv)?'Ý kiến chỉ đạo thêm; hoặc nhận xét, đánh giá khi xác nhận hoàn thành…':'Lý do mở lại (nếu có)…','aria-label':'Ý kiến của Thường trực'},nhap.nd);ta.addEventListener('input',()=>{nhap.nd=ta.value;});
    const nutCD=h('button',{class:'nut',type:'button'},'Gửi ý kiến chỉ đạo');nutCD.addEventListener('click',()=>ghiBC(nv,{loai:'chidao',nd:ta.value.trim()},nutCD));
    const nutXong=moNV_(nv)?h('button',{class:'nut chinh',type:'button'},'Xác nhận hoàn thành'):null;if(nutXong)nutXong.addEventListener('click',()=>ghiBC(nv,{loai:'danhgia',nd:ta.value.trim()},nutXong));
    const nutMo=!moNV_(nv)?h('button',{class:'nut chinh',type:'button'},'Mở lại nhiệm vụ'):null;if(nutMo)nutMo.addEventListener('click',()=>ghiBC(nv,{loai:'mo',nd:ta.value.trim()},nutMo));
    hd=h('div',{class:'nv-hd'},h('h4',null,'Thường trực chỉ đạo, đánh giá'),ta,h('div',{class:'hang-chon'},nutCD,nutXong,nutMo,
      h('button',{class:'nut',type:'button',onclick:()=>moGiaoNV(nv)},'Sửa nhiệm vụ'),
      moNV_(nv)?nutXoa('Hủy nhiệm vụ',async()=>{await ghiBC(nv,{loai:'huy',nd:ta.value.trim()},null);}):null,
      nutXoa('Xóa',async()=>{try{await S.db.collection('nhiemvu').doc(nv.id).delete();bao('Đã xóa nhiệm vụ.');dongNV();}catch(e){loiGhi(e);}})));}
  else if(laDMk()&&!nvCuaToi(nv))hd=h('p',{class:'phu nho'},'Nhiệm vụ của đơn vị khác: chỉ xem.');
  hopMo('nv',h('div',{class:'lop-k hop-k hop-rong nv-ct',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td'},dauHop('Nhiệm vụ NV '+so2(nv.so),dongNV),
    h('div',{class:'nv-ct-dau tt-'+t},h('h3',null,nv.td||''),h('div',{class:'nv-tren'},h('span',{class:'nv-tt tt-'+t},TT_NV[t]),nv.uu==='khan'?h('span',{class:'nv-khan'},'Khẩn'):null,h('span',{class:'phu nho'},hanChu(nv)))),
    nv.nd?h('p',{class:'nv-ct-nd'},nv.nd):null,
    h('dl',{class:'nv-ct-tt'},h('dt',null,'Chủ trì'),h('dd',null,tenDV(nv.dv)),ph.length?[h('dt',null,'Phối hợp'),h('dd',null,ph.map(tenDV).join('; '))]:null,
      c?[h('dt',null,'Chỉ tiêu'),h('dd',null,h('a',{href:'#ct'+pad(c.so),onclick:()=>{S.nvMo=null;dongHop();}},'('+c.so+') '+c.ten))]:null,
      h('dt',null,'Hạn'),h('dd',null,nv.han?ngayVN(nv.han):'Không đặt hạn'),h('dt',null,'Người giao'),h('dd',null,(nv.tao&&nv.tao.ten)||'—')),
    h('h4',{class:'nv-h4'},'Diễn biến thực hiện'),tl,hd));}
async function ghiBC(nv,x,nut){if(!x.nd&&(x.loai==='baocao'||x.loai==='chidao')){bao('Nhập nội dung trước khi gửi.','loi');return;}
  const K=window.KHO_NQ,luc=new Date().toISOString(),bc=(Array.isArray(nv.bc)?nv.bc:[]).slice(),moi={loai:x.loai,uid:S.uid,ten:K.toi().ten||'',luc:luc,nd:String(x.nd||'').slice(0,3000)};
  let tt=nv.tt||'moi';if(x.loai==='baocao'){tt=x.tt;moi.tt=x.tt;}else if(x.loai==='danhgia')tt='xong';else if(x.loai==='mo')tt='dang';else if(x.loai==='huy')tt='huy';
  bc.push(moi);if(nut)nut.disabled=true;
  try{await S.db.collection('nhiemvu').doc(nv.id).update({bc:bc,tt:tt,luc:luc});S.nvNhap[nv.id]={nd:'',tt:tt==='chodanhgia'?'chodanhgia':'dang'};
    bao({baocao:'Đã gửi báo cáo.',chidao:'Đã gửi ý kiến chỉ đạo.',danhgia:'Đã xác nhận hoàn thành nhiệm vụ.',mo:'Đã mở lại nhiệm vụ.',huy:'Đã hủy nhiệm vụ.'}[x.loai]);veNV();}
  catch(e){loiGhi(e);}finally{if(nut)nut.disabled=false;}}
function dmCuaCT(ctId){const dem={};csCua(ctId).forEach(m=>{if(m.dm)dem[m.dm]=(dem[m.dm]||0)+1;});let b='',n=0;for(const k in dem)if(dem[k]>n){n=dem[k];b=k;}return b;}
function moGiaoNV(nv,pre){const K=window.KHO_NQ,sua=!!nv;pre=pre||{};
  const td=h('input',{type:'text',value:sua?(nv.td||''):(pre.td||''),placeholder:'Ví dụ: Đẩy nhanh tiến độ thu ngân sách quý IV'});
  const nd=h('textarea',{rows:'4',placeholder:'Nội dung cụ thể, yêu cầu kết quả, sản phẩm…'},sua?(nv.nd||''):(pre.nd||''));
  const ct=h('select',null,h('option',{value:''},'— Không gắn chỉ tiêu —'),dsCT().map(c=>h('option',{value:c.id},'('+c.so+') '+catNgan(c.ten,70))));ct.value=sua?(nv.ct||''):(pre.ct||'');
  const dv=h('select',null,h('option',{value:''},'— Chọn đơn vị chủ trì —'),dsDV().map(d=>h('option',{value:d.id},d.ten)));dv.value=sua?(nv.dv||''):(pre.dv||(pre.ct?dmCuaCT(pre.ct):''));
  ct.addEventListener('change',()=>{if(!dv.value&&ct.value)dv.value=dmCuaCT(ct.value);});
  const phCo=sua&&Array.isArray(nv.ph)?nv.ph:[];
  const ph=h('div',{class:'nv-ph'},dsDV().map(d=>h('label',{class:'ck'},h('input',{type:'checkbox',value:d.id,checked:phCo.indexOf(d.id)>=0?true:null}),d.ngan||d.ten)));
  const han=h('input',{type:'date',value:sua?(nv.han||''):(pre.han||congNgay(homNay(),14))});
  const uuO=(v,t)=>h('label',{class:'ck'},h('input',{type:'radio',name:'uu',value:v,checked:((sua?nv.uu:'')||'thuong')===v?true:null}),t);
  const loi=h('p',{class:'loi-chu nho',role:'alert',hidden:true}),nut=h('button',{class:'nut chinh',type:'submit'},sua?'Lưu thay đổi':'Giao nhiệm vụ');
  const f=h('form',{class:'lop-k hop-k hop-rong nv-form',role:'dialog','aria-modal':'true','aria-labelledby':'hop-td',novalidate:true},dauHop(sua?'Sửa nhiệm vụ NV '+so2(nv.so):'Giao nhiệm vụ mới',sua?()=>veNV():dongHop),
    h('label',{class:'truong'},h('span',null,'Tên nhiệm vụ'),td),h('label',{class:'truong'},h('span',null,'Nội dung, yêu cầu'),nd),
    h('div',{class:'tk-form-luoi'},h('label',{class:'truong'},h('span',null,'Chỉ tiêu Nghị quyết liên quan'),ct),h('label',{class:'truong'},h('span',null,'Đơn vị chủ trì'),dv)),
    h('fieldset',{class:'tk-vai'},h('legend',null,'Đơn vị phối hợp (nếu có)'),ph),
    h('div',{class:'tk-form-luoi'},h('label',{class:'truong'},h('span',null,'Hạn hoàn thành'),han),h('div',{class:'truong'},h('span',null,'Mức độ'),h('div',{class:'hang-chon',style:'margin:0'},uuO('thuong','Thường'),uuO('khan','Khẩn')))),
    loi,h('div',{class:'hang-nut'},h('button',{class:'nut',type:'button',onclick:sua?()=>veNV():dongHop},'Hủy'),nut));
  f.addEventListener('submit',async e=>{e.preventDefault();loi.hidden=true;const sai=(t,el)=>{loi.hidden=false;loi.textContent=t;if(el)el.focus();};
    const d={td:td.value.trim().slice(0,300),nd:nd.value.trim().slice(0,4000),ct:ct.value,dv:dv.value,ph:[...ph.querySelectorAll('input:checked')].map(x=>x.value).filter(v=>v!==dv.value),han:han.value||'',uu:(f.querySelector('input[name=uu]:checked')||{}).value||'thuong'};
    if(!d.td)return sai('Nhập tên nhiệm vụ.',td);if(!d.dv)return sai('Chọn đơn vị chủ trì.',dv);if(d.han&&!/^\d{4}-\d{2}-\d{2}$/.test(d.han))return sai('Hạn hoàn thành chưa hợp lệ.',han);
    nut.disabled=true;const luc=new Date().toISOString();
    try{if(sua){await S.db.collection('nhiemvu').doc(nv.id).update(Object.assign(d,{luc:luc}));bao('Đã lưu nhiệm vụ.');veNV();}
      else{const so=Math.max(0,...[...S.nv.values()].map(x=>+x.so||0))+1;
        const r=await S.db.collection('nhiemvu').add(Object.assign(d,{so:so,tt:'moi',tao:{uid:S.uid,ten:K.toi().ten||'',luc:luc},bc:[],luc:luc}));
        bao('Đã giao nhiệm vụ NV '+so2(so)+' cho '+tenDV(d.dv)+'.');const id=r&&r.id;dongHop();
        if(id){const t0=Date.now(),cho=()=>{if(S.nv.has(id)){S.nvMo=id;veNV();}else if(Date.now()-t0<4000)setTimeout(cho,120);};cho();}}}
    catch(er){nut.disabled=false;loiGhi(er);}});
  hopMo('nvf',f);setTimeout(()=>td.focus(),40);}

/* ---------- Trang chủ: việc của tôi ---------- */
function khoiTrangChuTK(){if(!TK())return null;const K=window.KHO_NQ,t=K.toi(),ds=dsNV().filter(nv=>nv.tt!=='huy');
  if(K.khach){const ck=ttCongKhai();
    return h('section',{class:'viec-toi cong-khai'},h('div',{class:'vt-dau'},h('i',{class:'tk-av lon ck-av',html:ICON.congkhai}),
      h('div',null,h('span',{class:'phu nho'},'Số liệu công khai'),h('b',null,(ck.kyMo||ck.kyCuoi)?'Kết quả đến hết '+tenKy(ck.kyMo||ck.kyCuoi).toLowerCase():'Kết quả thực hiện chỉ tiêu Nghị quyết'),
        h('span',{class:'phu nho'},'Ban Xây dựng Đảng công khai'+(ck.luc?' lúc '+thoiGian(ck.luc):'')+(ck.kyMo?'; số liệu '+tenKy(ck.kyMo).toLowerCase()+' đang cập nhật, chưa khóa sổ, còn thay đổi':' sau khi khóa sổ')+'. Ghi chú, nguồn số liệu, ý kiến chỉ đạo, nhiệm vụ chỉ hiển thị với tài khoản đã đăng nhập.')),
      nutDangNhap()));}
  const vtO=(ic,so_,nhan,loai,lc,i)=>h('a',{class:'vt-o vao'+(lc?' '+lc:''),style:'--i:'+i,href:'#nhiem-vu',onclick:()=>{S.locNV=Object.assign(S.locNV||{dv:laDMk()?'toi':'',q:''},{tt:loai});}},h('i',{html:ICON[ic]}),h('b',{class:'ts-so'},so_),h('span',null,nhan));
  const chao=h('div',{class:'vt-dau'},h('i',{class:'tk-av lon vai-'+K.vai},K.chuDau(t.ten)),h('div',null,h('span',{class:'phu nho'},'Xin chào đồng chí'),h('b',null,t.ten||''),h('span',{class:'phu nho'},(TEN_VAI_TK[K.vai]||'')+(t.chucVu?' · '+t.chucVu:'')+(t.dv?' · '+tenDVNgan(t.dv):''))),
    laTTk()?h('button',{class:'nut-chinh',type:'button',onclick:()=>moGiaoNV(),html:ICON.them+'<span>Giao nhiệm vụ</span>'}):null);
  if(laDMk()){const d=dvToi(),kyCN=kyHH(),ms=dsCS().filter(m=>m.dm===d),co=ms.filter(m=>kq(m.id,kyCN)).length,mo=ds.filter(nv=>nvCuaToi(nv)&&moNV_(nv)),qh=mo.filter(quaHan).length;
    return h('section',{class:'viec-toi'},chao,h('div',{class:'vt-luoi'},
      h('a',{class:'vt-o vao'+(co<ms.length?' can':' xong'),style:'--i:0',href:'#cap-nhat',onclick:()=>{S.dvNhap=d;S.kyNhap=kyCN;}},h('i',{html:ICON.capnhat}),h('b',{class:'ts-so'},co+'/'+ms.length),h('span',null,'chỉ số đã có số liệu '+tenKy(kyCN).toLowerCase()+(co<ms.length?' – bấm để cập nhật':''))),
      vtO('nhiemvu',String(mo.length),'nhiệm vụ đơn vị đang thực hiện','mo','',1),vtO('canh',String(qh),'nhiệm vụ quá hạn','quahan',qh?'nguy':'',2)),
      mo.length?h('div',{class:'vt-nv'},mo.slice(0,4).map(theNVNho)):null);}
  const mo=ds.filter(moNV_),qh=mo.filter(quaHan).length,cho=ds.filter(nv=>nv.tt==='chodanhgia').length,xong=ds.filter(nv=>nv.tt==='xong').length;
  return h('section',{class:'viec-toi'},chao,h('div',{class:'vt-luoi'},vtO('nhiemvu',String(mo.length),'nhiệm vụ đang thực hiện','mo','',0),vtO('canh',String(qh),'nhiệm vụ quá hạn','quahan',qh?'nguy':'',1),
      vtO('xong',String(cho),'chờ Thường trực đánh giá','chodanhgia',cho?'can':'',2),vtO('sao',String(xong),'nhiệm vụ đã hoàn thành','xong','',3)),
    mo.length?h('div',{class:'vt-nv'},mo.slice(0,4).map(theNVNho)):h('p',{class:'phu nho'},laTTk()?'Chưa có nhiệm vụ đang thực hiện. Bấm “Giao nhiệm vụ” để giao việc cho các đơn vị.':'Chưa có nhiệm vụ đang thực hiện.'));}

/* ---------- Hướng dẫn (bản có tài khoản) ---------- */
function veHuongDanTK(){const K=window.KHO_NQ,dong=(v,mt)=>h('tr',null,h('td',null,h('span',{class:'vai-nhan vai-'+v},TEN_VAI_TK[v])),h('td',null,mt));
  return h('div',{class:'luoi hd'},
    h('section',{class:'khoi'},h('h2',null,'Trang dùng để làm gì'),h('p',null,'Trang theo dõi kết quả thực hiện 16 chỉ tiêu chủ yếu của Nghị quyết Đại hội đại biểu Đảng bộ xã Thạnh Quới lần thứ I, nhiệm kỳ 2025 - 2030 (Nghị quyết số 01-NQ/ĐU ngày 08/8/2025) và Nghị quyết năm của Ban Chấp hành Đảng bộ xã. Các phòng ban, đơn vị đầu mối cập nhật số liệu hằng tháng vào cơ sở dữ liệu chung; trang tự tổng hợp, đánh giá tiến độ; Thường trực Đảng ủy ghi ý kiến chỉ đạo, giao nhiệm vụ và theo dõi kết quả thực hiện.')),
    h('section',{class:'khoi'},h('h2',null,'Tài khoản và quyền sử dụng'),h('p',{class:'phu'},'Mỗi người dùng một tài khoản do Ban Xây dựng Đảng cấp. Quyền của tài khoản quyết định việc được xem, được sửa nội dung nào; máy chủ kiểm tra lại quyền ở mỗi lần ghi.'),
      h('div',{class:'cuon'},h('table',{class:'bang hd-vai'},h('tbody',null,['quantri','thuongtruc','daumoi','xem'].map(v=>dong(v,K.MO_TA_VAI[v]))))),
      h('ul',{class:'ds-ghi'},h('li',null,'Đăng nhập lần đầu bằng mật khẩu tạm, trang yêu cầu đặt mật khẩu riêng (ít nhất 8 ký tự, có chữ và số).'),
        h('li',null,'Bấm tên tài khoản trên thanh tiêu đề để xem quyền, đổi mật khẩu, đăng xuất. Dùng máy công cộng thì bỏ chọn “Ghi nhớ đăng nhập” và đăng xuất khi xong.'),
        h('li',null,'Quên mật khẩu: tài khoản dùng thư điện tử bấm “Quên mật khẩu?” ở màn hình đăng nhập; tài khoản dùng tên đăng nhập liên hệ Ban Xây dựng Đảng để được cấp lại.'))),
    h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Đầu mối cập nhật số liệu'),h('ol',{class:'buoc'},
      h('li',null,'Đăng nhập; Trang chủ hiện ô “chỉ số đã có số liệu” của đơn vị trong kỳ cần nhập (tháng liền trước hoặc kỳ được mở trước). Bấm ô đó hoặc mục ',h('b',null,'Cập nhật'),'.'),
      h('li',null,'Trang tự chọn đơn vị của tài khoản. Chọn kỳ (mặc định kỳ cần nhập: tháng liền trước, hoặc kỳ Ban Xây dựng Đảng mở trước), nhập số liệu lũy kế từ đầu năm đến hết ngày cuối tháng, ví dụ 23.740 hoặc 97,1.'),
      h('li',null,'Ghi chú kết quả nổi bật, nguyên nhân chậm, giải pháp, kiến nghị; ghi nguồn, căn cứ số liệu. Bấm ',h('b',null,'Lưu'),' từng dòng hoặc ',h('b',null,'Lưu tất cả thay đổi'),': số liệu vào ngay cơ sở dữ liệu chung, mọi người cùng thấy.'),
      h('li',null,'Kỳ đã khóa sổ thì không sửa được; cần điều chỉnh, đề nghị Ban Xây dựng Đảng.'))),h('div',{class:'mh'},anh('cap_nhat','Minh họa cán bộ cập nhật số liệu'))),
    h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Thường trực chỉ đạo, giao nhiệm vụ'),h('ol',{class:'buoc'},
      h('li',null,'Mục ',h('b',null,'Chỉ đạo'),' và chi tiết từng chỉ tiêu: ghi ý kiến chỉ đạo; bấm ',h('b',null,'Giao nhiệm vụ'),' để giao việc gắn với chỉ tiêu đó.'),
      h('li',null,'Mục ',h('b',null,'Nhiệm vụ'),' → ',h('b',null,'Giao nhiệm vụ mới'),': ghi tên, nội dung, đơn vị chủ trì, phối hợp, hạn hoàn thành, mức độ.'),
      h('li',null,'Đơn vị báo cáo tiến độ ngay trên nhiệm vụ; khi đơn vị đề nghị, Thường trực ',h('b',null,'Xác nhận hoàn thành'),' (kèm nhận xét) hoặc chỉ đạo thêm. Nhiệm vụ quá hạn tự đánh dấu đỏ ở Trang chủ và mục Nhiệm vụ.'))),
      h('div',{class:'mh'},anh('trinh_chieu','Minh họa họp giao ban, giao nhiệm vụ'))),
    h('section',{class:'khoi'},h('h2',null,'Đơn vị báo cáo nhiệm vụ'),h('ol',{class:'buoc'},
      h('li',null,'Mục ',h('b',null,'Nhiệm vụ'),' (mặc định lọc “Đơn vị của tôi”) hoặc danh sách nhiệm vụ ở Trang chủ: bấm nhiệm vụ để mở.'),
      h('li',null,'Ghi kết quả thực hiện, khó khăn, kiến nghị; chọn tình trạng ',h('b',null,'Đang thực hiện'),' hoặc ',h('b',null,'Đã xong, đề nghị Thường trực đánh giá'),'; bấm ',h('b',null,'Gửi báo cáo'),'.'))),
    h('section',{class:'khoi'},h('h2',null,'Ban Xây dựng Đảng quản trị'),h('ul',{class:'ds-ghi'},
      h('li',null,h('b',null,'Tài khoản'),': cấp tài khoản (họ tên, chức vụ, quyền, đơn vị, tên đăng nhập, mật khẩu tạm), sửa quyền, khóa, cấp lại mật khẩu. Sao chép phiếu tài khoản gửi riêng cho từng người.'),
      h('li',null,h('b',null,'Cơ sở dữ liệu'),': nạp dữ liệu ban đầu, khôi phục từ tệp sao lưu; tải tệp sao lưu toàn bộ (ít nhất mỗi tháng một lần, sau khi khóa sổ).'),
      h('li',null,h('b',null,'Nhật ký thay đổi'),': ai sửa gì, lúc nào (số liệu trước, sau khi sửa; giao, báo cáo nhiệm vụ; cấp, khóa tài khoản).'),
      h('li',null,h('b',null,'Khóa sổ kỳ, danh mục'),': khóa sổ sau khi tổng hợp báo cáo; sửa chỉ số, chỉ tiêu năm, đầu mối phụ trách, đơn vị.'))),
    h('section',{class:'khoi khoi-anh'},h('div',null,h('h2',null,'Trình chiếu tại hội nghị, giao ban'),h('ul',{class:'ds-ghi'},
      h('li',null,'Nút ▶ trên thanh tiêu đề tự chuyển lần lượt các màn hình Tổng quan, Chỉ tiêu xét thường xuyên, Theo đầu mối, Chỉ đạo, điều hành; nút cài đặt bên cạnh chọn số giây, hiệu ứng, màn hình.'),
      h('li',null,'Nút mặt trăng chuyển giao diện tối, rõ hơn khi chiếu màn hình lớn; nút toàn màn hình (hoặc phím F11).'))),h('div',{class:'mh'},anh('linh_vuc_xd','Minh họa hội nghị'))),
    h('section',{class:'khoi'},h('h2',null,'Bảo mật'),h('ul',{class:'ds-ghi'},
      h('li',null,'Không cho người khác mượn tài khoản, không ghi mật khẩu lên giấy dán ở máy. Mỗi thay đổi đều ghi tên tài khoản trong nhật ký.'),
      h('li',null,'Dữ liệu lưu trên máy chủ Google (Firebase) của Đảng ủy; chỉ tài khoản đang hoạt động mới đọc được. Không nhập nội dung thuộc bí mật nhà nước vào trang.'),
      h('li',null,'Cán bộ chuyển công tác: Ban Xây dựng Đảng khóa tài khoản ngay; cấp tài khoản mới cho người thay thế.'))),
    h('section',{class:'khoi'},h('h2',null,'Dùng trên điện thoại'),h('ul',{class:'ds-ghi'},
      h('li',null,'Mở đường dẫn trang bằng Chrome, Cốc Cốc hoặc Safari, đăng nhập như trên máy tính. Thanh điều hướng vuốt ngang; bảng số liệu vuốt ngang để xem đủ cột.'),
      h('li',null,'Thêm trang vào màn hình chính: Chrome, Cốc Cốc chọn ⋮ → Thêm vào màn hình chính; Safari chọn Chia sẻ → Thêm vào MH chính.'))),
    h('section',{class:'khoi'},h('h2',null,'Cách trang đánh giá tiến độ'),h('dl',{class:'tt-dl rong'},
      h('dt',null,chip('dat')),h('dd',null,'Kết quả đã đạt hoặc vượt chỉ tiêu năm; với chỉ tiêu tỷ lệ, tỷ trọng: đã đạt ngưỡng Nghị quyết.'),
      h('dt',null,chip('dung')),h('dd',null,'Chỉ tiêu cộng dồn trong năm bằng hoặc cao hơn tiến độ phân kỳ = chỉ tiêu năm × số tháng đã qua / 12.'),
      h('dt',null,chip('cham')),h('dd',null,'Chỉ tiêu cộng dồn đạt từ 80% tiến độ phân kỳ; chỉ tiêu theo ngưỡng đạt từ 95% ngưỡng nhưng chưa đạt; chỉ tiêu số lượng nhỏ chưa đạt trong 9 tháng đầu năm.'),
      h('dt',null,chip('nguy')),h('dd',null,'Thấp hơn các mức trên, hoặc chỉ tiêu định tính được đánh giá chưa đạt.'),
      h('dt',null,chip('chua_dg')),h('dd',null,'Chỉ tiêu đánh giá vào cuối năm, hoặc đầu mối báo cáo chưa đánh giá.'),
      h('dt',null,chip('chua_cn')),h('dd',null,'Chưa có số liệu trong năm.')),
      h('p',{class:'phu nho',style:'margin-top:10px'},'Mỗi chỉ tiêu Nghị quyết lấy mức đánh giá thấp nhất trong các chỉ số của chỉ tiêu đó. Chỉ số chưa có số liệu kỳ đang xem thì dùng số liệu kỳ gần nhất trong năm và ghi rõ kỳ của số liệu.')));}

khoiDong();
})();
