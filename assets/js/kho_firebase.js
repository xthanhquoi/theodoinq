/* kho_firebase.js – lớp dữ liệu TRỰC TUYẾN của trang "Theo dõi thực hiện chỉ tiêu Nghị quyết" (Đảng bộ xã Thạnh Quới).
   Dùng khi tệp data/cau_hinh.js có cấu hình Firebase (kho_du_lieu.js tự chuyển sang tệp này):
   - Đăng nhập bằng tài khoản do Ban Xây dựng Đảng cấp (Firebase Authentication, tên đăng nhập hoặc thư điện tử + mật khẩu).
   - Dữ liệu lưu tập trung trên Cloud Firestore; quyền đọc, ghi do tệp quy tắc firestore.rules kiểm soát ở máy chủ:
       Quản trị (Ban Xây dựng Đảng) – cấp, khóa tài khoản; sửa danh mục, khóa sổ; nạp, sao lưu dữ liệu; xem nhật ký.
       Thường trực Đảng ủy – ghi ý kiến chỉ đạo, giao nhiệm vụ, đánh giá kết quả.
       Đầu mối (phòng ban, đơn vị) – cập nhật số liệu chỉ số đơn vị được giao; báo cáo nhiệm vụ được giao.
       Xem – lãnh đạo, cán bộ theo dõi.
   - Mọi lần ghi kèm một dòng nhật ký (ai, lúc nào, sửa gì) trong cùng một lần ghi.
   Cung cấp window.claude.use('db' | 'user' | 'downloads') như trang gốc và window.KHO_NQ (taiKhoan: true).
   Dựng bằng CAU_LENH\dung_github.ps1 (29/11/2026). */
const CH = window.CAU_HINH_NQ || {};
const CHO = window.__KHO_FB || { giai: function () { } };
const SDK = String(CH.sdk || 'https://www.gstatic.com/firebasejs/12.0.0/').replace(/\/*$/, '/');
const MIEN = String(CH.mienTenDangNhap || 'thanhquoi.local').replace(/^@+/, '').toLowerCase();
const BO = ['nhomct', 'chitieu', 'donvi', 'cauhinh', 'ketqua', 'chidao', 'nhiemvu', 'nguoi'];
const DS_VAI = ['quantri', 'thuongtruc', 'daumoi', 'xem'];
const TEN_VAI = { quantri: 'Quản trị', thuongtruc: 'Thường trực', daumoi: 'Đầu mối', xem: 'Xem' };
const MO_TA_VAI = {
  quantri: 'Ban Xây dựng Đảng: cấp, khóa tài khoản; sửa danh mục chỉ tiêu, đơn vị; khóa sổ; nạp, sao lưu dữ liệu; xem nhật ký.',
  thuongtruc: 'Thường trực Đảng ủy: ghi ý kiến chỉ đạo, giao nhiệm vụ cho các đơn vị, đánh giá kết quả thực hiện.',
  daumoi: 'Phòng ban, đơn vị đầu mối: cập nhật số liệu các chỉ số đơn vị được giao; báo cáo nhiệm vụ được giao.',
  xem: 'Lãnh đạo, cán bộ: xem số liệu, tiến độ, ý kiến chỉ đạo, nhiệm vụ; không sửa dữ liệu.'
};
const TEN_TT_NV = { moi: 'Mới giao', dang: 'Đang thực hiện', chodanhgia: 'Chờ đánh giá', xong: 'Hoàn thành', huy: 'Đã hủy' };

let A = null, U = null, F = null, app = null, auth = null, fs = null;
let toi = null, sanSang = false, daGhiLanCuoi = false, huyHoSo = null;
const cache = new Map();

/* ---------- Tiện ích ---------- */
const $ = s => document.querySelector(s);
function h(tag, attrs) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'value') e.value = v; else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : String(v)); }
  const kids = [].slice.call(arguments, 2).flat(Infinity);
  for (const c of kids) { if (c == null || c === false || c === '') continue; e.append(c.nodeType ? c : String(c)); }
  return e;
}
const pad = n => String(n).padStart(2, '0');
const iso = () => new Date().toISOString();
function boDau(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); }
function sao(d) { return d == null ? d : JSON.parse(JSON.stringify(d)); }
function thuong(v) {
  if (v == null || typeof v !== 'object') return v;
  if (typeof v.toDate === 'function') { try { return v.toDate().toISOString(); } catch (e) { return null; } }
  if (Array.isArray(v)) return v.map(thuong);
  const o = {}; Object.keys(v).forEach(k => { o[k] = thuong(v[k]); }); return o;
}
function dauThoiGian(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()); }
const NF = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const kyChu = k => /^\d{4}-\d{2}$/.test(k || '') ? (+k.slice(5)) + '/' + k.slice(0, 4) : (k || '');
function thanhEmail(s) {
  s = String(s || '').trim().toLowerCase();
  if (s.indexOf('@') >= 0) return s;
  s = boDau(s).replace(/\s+/g, '').replace(/[^a-z0-9._-]/g, '');
  return s ? s + '@' + MIEN : '';
}
function tenDN(email) { email = String(email || ''); return email.slice(-(MIEN.length + 1)) === '@' + MIEN ? email.slice(0, -(MIEN.length + 1)) : email; }
const laEmailThat = s => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(String(s || '').trim()) && String(s).trim().toLowerCase().slice(-(MIEN.length + 1)) !== '@' + MIEN;
function chuDau(ten) { const p = (String(ten || '').match(/[\p{L}\p{N}]+/gu) || []); if (!p.length) return '?'; const a = p.length > 1 ? p[p.length - 2][0] + p[p.length - 1][0] : p[0].slice(0, 2); return a.toUpperCase(); }
function matKhauTam() {
  const bang = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(10);
  crypto.getRandomValues(b); let s = ''; b.forEach(x => { s += bang[x % bang.length]; });
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}

/* ---------- Biểu tượng ---------- */
const SV = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
const IC = {
  nguoi: SV('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  khoa: SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  mat: SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  matTat: SV('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  capnhat: SV('<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  chidao: SV('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  khien: SV('<path d="M12 3l8 3v6c0 4.6-3.4 8.4-8 9-4.6-.6-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  thoat: SV('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
  sao: SV('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>')
};

/* ---------- Màn hình tài khoản (đăng nhập, đổi mật khẩu lần đầu, chưa cấp quyền…) ---------- */
function anhURL(ten) { const co = !Array.isArray(window.ANH_NQ) || window.ANH_NQ.indexOf(ten) >= 0; return co ? 'assets/img/minh_hoa/' + ten + '.jpg' : 'assets/img/mac_dinh/' + ten + '.svg'; }
function bieuTrung() { return h('span', { class: 'dn-co', html: '<svg viewBox="0 0 456 398" aria-hidden="true"><use href="#bl-path"/></svg>' }); }
function manTK(the) {
  const main = $('#noi-dung'); if (!main) { document.addEventListener('DOMContentLoaded', () => manTK(the), { once: true }); return; }
  document.body.classList.add('man-tk');
  const td = $('#dau-td'); if (td && !td.querySelector('.td-ngan')) td.replaceChildren(h('span', { class: 'td-dai' }, 'Theo dõi thực hiện chỉ tiêu Nghị quyết'), h('span', { class: 'td-ngan' }, 'Chỉ tiêu Nghị quyết'));
  const dn = window.ANH_WEBP && window.ANH_WEBP.dang_nhap;
  const anh = h('img', { class: 'dn-nen', src: dn ? 'assets/img/minh_hoa/dang_nhap.jpg' : anhURL('trang_chu'), alt: '', decoding: 'async' });
  anh.addEventListener('error', () => { if (anh.dataset.md) return; anh.dataset.md = '1'; const p = anh.parentNode; if (p && p.tagName === 'PICTURE') p.querySelectorAll('source').forEach(s => s.remove()); anh.src = 'assets/img/mac_dinh/trang_chu.svg'; });
  const nen = dn ? h('picture', null, h('source', { type: 'image/webp', srcset: dn.map(x => 'assets/img/minh_hoa/dang_nhap-' + x + '.webp ' + x + 'w').join(', '), sizes: '(max-width:860px) 100vw, 56vw' }), anh) : anh;
  const tinh = (ic, td, mt, i) => h('li', { style: '--i:' + i }, h('i', { html: IC[ic] }), h('div', null, h('b', null, td), h('span', null, mt)));
  main.replaceChildren(h('div', { class: 'dn' },
    h('section', { class: 'dn-trai' }, nen, h('div', { class: 'dn-phu' }),
      h('div', { class: 'dn-noi' },
        h('span', { class: 'dn-nho' }, 'Đảng bộ xã Thạnh Quới · Nhiệm kỳ 2025 – 2030'),
        h('h1', null, 'Theo dõi thực hiện ', h('em', null, 'chỉ tiêu Nghị quyết')),
        h('p', null, 'Cập nhật số liệu, đánh giá tiến độ, chỉ đạo và giao nhiệm vụ trên một trang dùng chung, dữ liệu lưu tập trung.'),
        h('ul', { class: 'dn-tinh' },
          tinh('capnhat', 'Đầu mối cập nhật số liệu', 'Phòng ban nhập số liệu hằng tháng, lưu ngay vào cơ sở dữ liệu chung', 0),
          tinh('chidao', 'Thường trực chỉ đạo, giao việc', 'Ghi ý kiến chỉ đạo, giao nhiệm vụ, theo dõi kết quả thực hiện', 1),
          tinh('khien', 'Bảo mật theo tài khoản', 'Mỗi người một tài khoản, đúng quyền được giao; mọi thay đổi được ghi nhật ký', 2)))),
    h('section', { class: 'dn-phai' }, the, h('p', { class: 'dn-chan' }, 'Đảng bộ xã Thạnh Quới · Ban Xây dựng Đảng quản trị'))));
  const o = main.querySelector('input:not([type=checkbox])'); if (o) setTimeout(() => { try { o.focus({ preventScroll: true }); } catch (e) { } }, 60);
}
function boManTK() { document.body.classList.remove('man-tk'); }
function theTK(td, phu, ...noi) { return h('div', { class: 'dn-the' }, bieuTrung(), h('h2', null, td), phu ? h('p', { class: 'phu' }, phu) : null, ...noi); }
function manCho(chu) { manTK(theTK('Đang mở trang', null, h('div', { class: 'dn-cho' }, h('span', { class: 'dn-quay' }), h('span', null, chu)))); }
function manLoi(td, nd) { manTK(theTK(td, nd, h('div', { class: 'hang-nut' }, h('button', { class: 'nut chinh', type: 'button', onclick: () => location.reload() }, 'Tải lại trang')))); }
function oNhap(nhan, ic, inp, them) { return h('label', { class: 'dn-o' }, h('span', null, nhan), h('span', { class: 'dn-nhap' }, h('i', { html: IC[ic] }), inp, them || null)); }
function nutMat(inp) {
  const b = h('button', { class: 'dn-mat', type: 'button', 'aria-label': 'Hiện mật khẩu', title: 'Hiện mật khẩu', html: IC.mat });
  b.addEventListener('click', () => { const an = inp.type === 'password'; inp.type = an ? 'text' : 'password'; b.innerHTML = an ? IC.matTat : IC.mat; b.title = an ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'; b.setAttribute('aria-label', b.title); inp.focus(); });
  return b;
}
function rung(f) { f.classList.remove('rung'); void f.offsetWidth; f.classList.add('rung'); }
function moTaLoiDN(e) {
  const c = (e && e.code) || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Tên đăng nhập hoặc mật khẩu chưa đúng. Kiểm tra lại (mật khẩu phân biệt chữ hoa, chữ thường).';
  if (/invalid-email/.test(c)) return 'Tên đăng nhập chưa hợp lệ: dùng chữ không dấu, số, dấu chấm, gạch dưới hoặc địa chỉ thư điện tử.';
  if (/too-many-requests/.test(c)) return 'Đăng nhập sai nhiều lần nên tạm bị chặn. Chờ vài phút rồi thử lại, hoặc liên hệ Ban Xây dựng Đảng.';
  if (/user-disabled/.test(c)) return 'Tài khoản đã bị vô hiệu hóa. Liên hệ Ban Xây dựng Đảng.';
  if (/network-request-failed/.test(c)) return 'Chưa kết nối được máy chủ. Kiểm tra mạng Internet rồi thử lại.';
  if (/operation-not-allowed/.test(c)) return 'Máy chủ dữ liệu chưa bật đăng nhập bằng mật khẩu (Firebase > Authentication > Email/Password).';
  if (/weak-password/.test(c)) return 'Mật khẩu quá ngắn.';
  if (/requires-recent-login/.test(c)) return 'Phiên đăng nhập đã lâu. Đăng xuất, đăng nhập lại rồi đổi mật khẩu.';
  return 'Chưa thực hiện được (' + (c || (e && e.message) || 'lỗi không rõ') + ').';
}
function manDangNhap(tc) {
  tc = tc || {};
  const tdn = h('input', { name: 'tdn', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true, placeholder: 'Ví dụ: ubnd.vanphong' });
  const mk = h('input', { name: 'mk', type: 'password', autocomplete: 'current-password', required: true, placeholder: 'Mật khẩu' });
  const nho = h('input', { type: 'checkbox', name: 'nho', checked: true });
  const loi = h('p', { class: 'loi-chu nho', role: 'alert', hidden: true });
  const tro = h('div', { class: 'dn-tro', hidden: true });
  const nut = h('button', { class: 'nut chinh dn-nut', type: 'submit' }, h('span', null, 'Đăng nhập'));
  const quen = h('button', { class: 'nut-lk dn-quen', type: 'button' }, 'Quên mật khẩu?');
  const f = h('form', { class: 'dn-form', autocomplete: 'on', novalidate: true },
    oNhap('Tên đăng nhập', 'nguoi', tdn), oNhap('Mật khẩu', 'khoa', mk, nutMat(mk)),
    h('label', { class: 'ck' }, nho, ' Ghi nhớ đăng nhập trên máy này'), loi, nut, quen, tro);
  quen.addEventListener('click', async () => {
    tro.hidden = false; const v = tdn.value.trim();
    if (laEmailThat(v)) {
      quen.disabled = true;
      try { await U.sendPasswordResetEmail(auth, v.toLowerCase()); tro.textContent = 'Nếu địa chỉ ' + v + ' đã được cấp tài khoản, hộp thư sẽ nhận thư hướng dẫn đặt lại mật khẩu trong ít phút (xem cả mục Thư rác).'; }
      catch (e) { tro.textContent = moTaLoiDN(e); } finally { quen.disabled = false; }
    } else tro.textContent = 'Tài khoản dùng tên đăng nhập (không phải thư điện tử): đề nghị liên hệ Ban Xây dựng Đảng để được cấp lại mật khẩu. Tài khoản dùng thư điện tử: nhập địa chỉ thư vào ô Tên đăng nhập rồi bấm lại "Quên mật khẩu?".';
  });
  f.addEventListener('submit', async e => {
    e.preventDefault(); loi.hidden = true;
    const email = thanhEmail(tdn.value);
    if (!email) { loi.hidden = false; loi.textContent = 'Nhập tên đăng nhập.'; tdn.focus(); rung(f); return; }
    if (!mk.value) { loi.hidden = false; loi.textContent = 'Nhập mật khẩu.'; mk.focus(); rung(f); return; }
    nut.disabled = true; nut.classList.add('dang'); nut.firstChild.textContent = 'Đang đăng nhập…';
    try {
      await U.setPersistence(auth, nho.checked ? U.browserLocalPersistence : U.browserSessionPersistence);
      await U.signInWithEmailAndPassword(auth, email, mk.value);
    } catch (er) {
      loi.hidden = false; loi.textContent = moTaLoiDN(er); rung(f);
      nut.disabled = false; nut.classList.remove('dang'); nut.firstChild.textContent = 'Đăng nhập'; mk.select();
    }
  });
  const quay = tc.quayLai ? h('button', { class: 'nut-lk dn-quay-lai', type: 'button', onclick: () => { boManTK(); try { window.dispatchEvent(new CustomEvent('kho-nq-doi')); } catch (e) { } } }, '← Quay lại xem số liệu công khai') : null;
  manTK(theTK('Đăng nhập', 'Cán bộ dùng tài khoản do Ban Xây dựng Đảng cấp để cập nhật số liệu, ghi ý kiến chỉ đạo. Không dùng chung tài khoản; đăng xuất khi dùng máy công cộng.',
    tc.thongBao ? h('p', { class: 'dn-tb' }, tc.thongBao) : null, f, quay));
}
function nutDangXuat(chu) { return h('button', { class: 'nut', type: 'button', onclick: async () => { try { await U.signOut(auth); } catch (e) { } location.reload(); } }, chu || 'Đăng xuất'); }
function manChuaCapQuyen(u) {
  manTK(theTK('Tài khoản chưa được cấp quyền', 'Tài khoản ' + tenDN(u.email) + ' đã đăng nhập nhưng chưa có trong danh sách người dùng của trang. Đề nghị liên hệ Ban Xây dựng Đảng để được cấp quyền.', h('div', { class: 'hang-nut' }, nutDangXuat('Đăng nhập tài khoản khác'))));
}
function manBiKhoa(u, d) {
  manTK(theTK('Tài khoản đã bị khóa', 'Tài khoản ' + tenDN(u.email) + (d && d.ten ? ' (' + d.ten + ')' : '') + ' đang bị khóa' + (d && d.thayBang ? ' và đã được cấp lại bằng tài khoản mới' : '') + '. Đề nghị liên hệ Ban Xây dựng Đảng.', h('div', { class: 'hang-nut' }, nutDangXuat())));
}
function kiemMK(moi, lai) {
  if (moi.length < 8) return 'Mật khẩu mới cần ít nhất 8 ký tự.';
  if (!/[A-Za-z]/.test(moi) || !/\d/.test(moi)) return 'Mật khẩu mới cần có cả chữ và số.';
  if (moi !== lai) return 'Hai lần nhập mật khẩu mới chưa giống nhau.';
  return '';
}
function manDoiMatKhauDau(u, d) {
  const moi = h('input', { type: 'password', autocomplete: 'new-password', required: true, placeholder: 'Ít nhất 8 ký tự, có chữ và số' });
  const lai = h('input', { type: 'password', autocomplete: 'new-password', required: true, placeholder: 'Nhập lại mật khẩu mới' });
  const loi = h('p', { class: 'loi-chu nho', role: 'alert', hidden: true });
  const nut = h('button', { class: 'nut chinh dn-nut', type: 'submit' }, h('span', null, 'Lưu mật khẩu mới'));
  const f = h('form', { class: 'dn-form', novalidate: true }, oNhap('Mật khẩu mới', 'khoa', moi, nutMat(moi)), oNhap('Nhập lại', 'khoa', lai), loi, nut, h('div', { class: 'hang-nut' }, nutDangXuat()));
  f.addEventListener('submit', async e => {
    e.preventDefault(); const l = kiemMK(moi.value, lai.value);
    if (l) { loi.hidden = false; loi.textContent = l; rung(f); return; }
    nut.disabled = true; nut.firstChild.textContent = 'Đang lưu…';
    try { await U.updatePassword(auth.currentUser, moi.value); await F.updateDoc(F.doc(fs, 'nguoi', u.uid), { doiMK: false }); }
    catch (er) { loi.hidden = false; loi.textContent = moTaLoiDN(er); rung(f); nut.disabled = false; nut.firstChild.textContent = 'Lưu mật khẩu mới'; }
  });
  manTK(theTK('Đặt mật khẩu riêng', 'Chào đồng chí ' + ((d && d.ten) || tenDN(u.email)) + '. Đây là lần đăng nhập đầu tiên bằng mật khẩu tạm; đề nghị đặt mật khẩu riêng (chỉ mình đồng chí biết) trước khi vào trang.', f));
}
function manKhoiTao(u) {
  const ten = h('input', { required: true, autocomplete: 'name', placeholder: 'Ví dụ: Nguyễn Văn A' });
  const cv = h('input', { autocomplete: 'organization-title', placeholder: 'Ví dụ: Phó Trưởng Ban Xây dựng Đảng' });
  const loi = h('p', { class: 'loi-chu nho', role: 'alert', hidden: true });
  const nut = h('button', { class: 'nut chinh dn-nut', type: 'submit' }, h('span', null, 'Nhận quyền quản trị'));
  const f = h('form', { class: 'dn-form', novalidate: true }, oNhap('Họ và tên', 'nguoi', ten), oNhap('Chức vụ', 'sao', cv), loi, nut, h('div', { class: 'hang-nut' }, nutDangXuat('Đăng xuất')));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (!ten.value.trim()) { loi.hidden = false; loi.textContent = 'Nhập họ và tên.'; rung(f); return; }
    nut.disabled = true; nut.firstChild.textContent = 'Đang thiết lập…';
    try {
      const b = F.writeBatch(fs), luc = iso();
      b.set(F.doc(fs, 'nguoi', u.uid), { ten: ten.value.trim().slice(0, 120), chucVu: cv.value.trim().slice(0, 160), vai: 'quantri', dv: '', tenDN: u.email || '', khoa: false, doiMK: false, taoLuc: luc, taoBoi: u.uid });
      b.set(F.doc(fs, 'cauhinh', 'khoitao'), { uid: u.uid, luc: luc });
      await b.commit();
    } catch (er) {
      loi.hidden = false; loi.textContent = er && er.code === 'permission-denied' ? 'Trang đã có quản trị (hoặc quy tắc bảo mật chưa được cài đúng). Liên hệ người quản trị.' : moTaLoiDN(er);
      nut.disabled = false; nut.firstChild.textContent = 'Nhận quyền quản trị';
    }
  });
  manTK(theTK('Thiết lập lần đầu', 'Cơ sở dữ liệu chưa có tài khoản quản trị. Tài khoản đang đăng nhập (' + (u.email || '') + ') sẽ trở thành Quản trị (Ban Xây dựng Đảng) để cấp tài khoản cho các đơn vị.', f));
}
async function kiemKhoiTao(u) {
  try { const s = await F.getDoc(F.doc(fs, 'cauhinh', 'khoitao')); if (!s.exists()) manKhoiTao(u); else manChuaCapQuyen(u); }
  catch (e) { manChuaCapQuyen(u); }
}

/* ---------- Kho kiểu Firestore thu gọn (giữ nguyên cách gọi của mã giao diện) ---------- */
function loiFB(e) {
  const c = (e && e.code) || '';
  if (c === 'permission-denied') return { code: 'permission_denied', message: 'Tài khoản không có quyền thực hiện thao tác này.' };
  if (c === 'unavailable' || c === 'deadline-exceeded' || c === 'het_gio') return { code: 'unavailable', message: 'Chưa kết nối được máy chủ dữ liệu.' };
  if (c === 'resource-exhausted') return { code: 'rate_limited', message: 'Đã vượt hạn mức sử dụng trong ngày của máy chủ dữ liệu.' };
  if (c === 'not-found') return { code: 'not_found', message: 'Không còn bản ghi.' };
  if (c === 'invalid-argument') return { code: 'invalid_argument', message: (e && e.message) || 'Dữ liệu không hợp lệ.' };
  return { code: c || 'loi', message: (e && e.message) || String(e) };
}
const metaCua = s => ({ fromCache: !!(s.metadata && s.metadata.fromCache), hasPendingWrites: !!(s.metadata && s.metadata.hasPendingWrites) });
function bocDoc(s, path) {
  const co = s.exists(), v = co ? thuong(s.data()) : null;
  if (co) cache.set(path, v); else cache.delete(path);
  return { id: s.id, exists: co, data: () => sao(v), metadata: metaCua(s) };
}
function bocCol(s, path) {
  const ids = new Set(), n = path.split('/').length + 1;
  const docs = s.docs.map(d => { const v = thuong(d.data()), p = path + '/' + d.id; ids.add(p); cache.set(p, v); return { id: d.id, exists: true, data: () => sao(v), metadata: metaCua(d) }; });
  Array.from(cache.keys()).forEach(k => { if (k.indexOf(path + '/') === 0 && k.split('/').length === n && !ids.has(k)) cache.delete(k); });
  return { docs: docs, size: docs.length, empty: !docs.length, metadata: metaCua(s) };
}
function sachGhi(d) { return JSON.parse(JSON.stringify(d == null ? {} : d)); }
const TEN_DL = { dat: 'Đạt', chua_dat: 'Chưa đạt', chua_dg: 'Chưa đánh giá' };
function giaTriKQ(x) { if (!x) return '—'; if (x.dat) return TEN_DL[x.dat] || x.dat; return typeof x.gt === 'number' ? NF.format(x.gt) : '—'; }
function soCT(id) { const c = cache.get('nhomct/' + id); return c ? '(' + c.so + ')' : id; }
function soCS(ma) { const m = cache.get('chitieu/' + ma); return m ? (m.so || ma) : ma; }
function tomTat(loai, path, d, cu) {
  const p = path.split('/'), bo = p[0], id = p.slice(1).join('/'), x = d || cu || {};
  switch (bo) {
    case 'ketqua': return loai === 'xoa' ? 'Xóa số liệu chỉ số ' + soCS(x.ma) + ' kỳ ' + kyChu(x.ky) : 'Số liệu chỉ số ' + soCS(x.ma) + ' kỳ ' + kyChu(x.ky) + ': ' + giaTriKQ(cu) + ' → ' + giaTriKQ(d);
    case 'chidao': return (loai === 'xoa' ? 'Xóa ý kiến chỉ đạo chỉ tiêu ' : 'Ý kiến chỉ đạo chỉ tiêu ') + soCT(x.ct) + (x.nd && loai !== 'xoa' ? ': ' + String(x.nd).slice(0, 160) : '');
    case 'nhiemvu': {
      const td = '"' + String(x.td || '').slice(0, 120) + '"';
      if (loai === 'xoa') return 'Xóa nhiệm vụ ' + td;
      if (!cu) return 'Giao nhiệm vụ ' + td;
      const doiTT = d && cu.tt !== d.tt ? (TEN_TT_NV[cu.tt] || cu.tt) + ' → ' + (TEN_TT_NV[d.tt] || d.tt) : '';
      if (d && Array.isArray(d.bc) && d.bc.length > (Array.isArray(cu.bc) ? cu.bc.length : 0)) {
        const b = d.bc[d.bc.length - 1] || {}, nhan = { baocao: 'Báo cáo nhiệm vụ ', chidao: 'Chỉ đạo thêm nhiệm vụ ', danhgia: 'Xác nhận hoàn thành nhiệm vụ ', mo: 'Mở lại nhiệm vụ ', huy: 'Hủy nhiệm vụ ' }[b.loai] || 'Cập nhật nhiệm vụ ';
        return nhan + td + (doiTT ? ' (' + doiTT + ')' : '') + (b.nd ? ': ' + String(b.nd).slice(0, 160) : '');
      }
      if (doiTT) return 'Nhiệm vụ ' + td + ': ' + doiTT;
      return 'Sửa nhiệm vụ ' + td;
    }
    case 'nguoi': {
      const ten = x.ten || id;
      if (loai === 'xoa') return 'Xóa hồ sơ ' + ten;
      if (!cu) return x.vai ? 'Cấp tài khoản ' + tenDN(x.tenDN) + ' cho ' + ten + ' (' + (TEN_VAI[x.vai] || x.vai) + ')' : 'Thêm tên người ' + ten;
      const doi = [];
      if (d && cu.khoa !== d.khoa) doi.push(d.khoa ? 'khóa' : 'mở khóa');
      if (d && cu.vai !== d.vai) doi.push('quyền ' + (TEN_VAI[cu.vai] || cu.vai || '—') + ' → ' + (TEN_VAI[d.vai] || d.vai));
      if (d && (cu.dv || '') !== (d.dv || '')) doi.push('đổi đơn vị');
      if (d && (cu.ten !== d.ten || cu.chucVu !== d.chucVu)) doi.push('sửa họ tên, chức vụ');
      return 'Tài khoản ' + ten + (doi.length ? ': ' + doi.join(', ') : ': cập nhật');
    }
    case 'cauhinh': return 'Cấu hình chung (khóa sổ, hạn cập nhật, nội dung)';
    case 'nhomct': return (loai === 'xoa' ? 'Xóa' : 'Sửa') + ' chỉ tiêu ' + (x.so ? '(' + x.so + ')' : id);
    case 'chitieu': return (loai === 'xoa' ? 'Xóa' : (cu ? 'Sửa' : 'Thêm')) + ' chỉ số ' + (x.so || id);
    case 'donvi': return (loai === 'xoa' ? 'Xóa' : (cu ? 'Sửa' : 'Thêm')) + ' đơn vị ' + (x.ten || id);
    default: return (loai === 'xoa' ? 'Xóa ' : 'Ghi ') + path;
  }
}
function henGio(p, ms) { let hg; return Promise.race([p.finally(() => clearTimeout(hg)), new Promise((_, j) => { hg = setTimeout(() => j({ code: 'het_gio' }), ms); })]); }
async function ghi(ops, tomRieng) {
  if (!toi) throw { code: 'permission_denied', message: 'Chưa đăng nhập.' };
  const b = F.writeBatch(fs), dong = [];
  ops.forEach(o => {
    const r = F.doc(fs, o.path), cu = cache.get(o.path);
    if (o.loai === 'xoa') b.delete(r);
    else if (o.loai === 'update') b.update(r, sachGhi(o.d));
    else b.set(r, sachGhi(o.d));
    if (!tomRieng) dong.push(tomTat(o.loai, o.path, o.loai === 'update' ? Object.assign({}, cu, sao(o.d)) : (o.loai === 'xoa' ? null : o.d), cu));
  });
  b.set(F.doc(F.collection(fs, 'nhatky')), {
    t: F.serverTimestamp(), luc: iso(), uid: toi.uid, ten: toi.ten || '', vai: toi.vai,
    bo: ops[0].path.split('/')[0], hd: ops[0].loai, so: ops.length,
    id: ops.slice(0, 20).map(o => o.path.split('/').slice(1).join('/')),
    tom: String(tomRieng || dong.join('; ')).slice(0, 1500)
  });
  try { await henGio(b.commit(), 25000); } catch (e) { throw loiFB(e); }
  ops.forEach(o => { if (o.loai === 'xoa') cache.delete(o.path); else if (o.loai === 'update') cache.set(o.path, Object.assign({}, cache.get(o.path), sao(o.d))); else cache.set(o.path, sao(o.d)); });
}
/* Nghe thay đổi; bị từ chối ngay sau khi vừa cấp, đổi quyền (máy chủ chưa kịp ghi hồ sơ) thì tự thử lại 3 lần. */
function ngheBen(taoRef, boc, cb, loi) {
  let huy = null, lan = 0, dung = false;
  const bat = () => {
    huy = F.onSnapshot(taoRef(), s => { lan = 0; cb(boc(s)); }, e => {
      if (!dung && e && e.code === 'permission-denied' && lan < 3) { lan++; setTimeout(() => { if (!dung) bat(); }, 1500 * Math.pow(2, lan - 1)); return; }
      if (loi) loi(loiFB(e));
    });
  };
  bat();
  return () => { dung = true; if (huy) huy(); };
}
function refDoc(path) {
  return {
    id: path.split('/').pop(), path: path,
    get: () => F.getDoc(F.doc(fs, path)).then(s => bocDoc(s, path), e => { throw loiFB(e); }),
    set: d => ghi([{ loai: 'set', path: path, d: d }]),
    update: d => ghi([{ loai: 'update', path: path, d: d }]),
    'delete': () => ghi([{ loai: 'xoa', path: path }]),
    onSnapshot: (cb, loi) => ngheBen(() => F.doc(fs, path), s => bocDoc(s, path), cb, loi),
    collection: p => refCol(path + '/' + p)
  };
}
function refCol(path) {
  const r = {
    path: path,
    doc: id => refDoc(path + '/' + (id || F.doc(F.collection(fs, path)).id)),
    add: d => { const id = F.doc(F.collection(fs, path)).id; return ghi([{ loai: 'set', path: path + '/' + id, d: d }]).then(() => refDoc(path + '/' + id)); },
    onSnapshot: (cb, loi) => ngheBen(() => F.collection(fs, path), s => bocCol(s, path), cb, loi),
    get: () => F.getDocs(F.collection(fs, path)).then(s => bocCol(s, path), e => { throw loiFB(e); }),
    where: () => r, orderBy: () => r, limit: () => r
  };
  return r;
}
const db = { doc: refDoc, collection: refCol };
function tenCua(id) { const p = cache.get('nguoi/' + id); if (id === (toi && toi.uid)) return toi.ten || ''; return (p && p.ten) || ''; }
const user = {
  isOwner: () => Promise.resolve(!!toi && toi.vai === 'quantri'),
  canEdit: () => Promise.resolve(!!toi && toi.vai !== 'xem'),
  can: () => Promise.resolve(!!toi && toi.vai !== 'xem'),
  id: () => Promise.resolve(toi ? toi.uid : null),
  me: () => Promise.resolve({ id: toi.uid, name: toi.ten || '', email: toi.email || null, isOwner: toi.vai === 'quantri', canEdit: toi.vai !== 'xem', avatarUrl: '', color: '#888' }),
  profiles: ids => Promise.resolve((Array.isArray(ids) ? ids : [ids]).reduce((o, i) => { o[i] = { id: i, name: tenCua(i), avatarUrl: '', color: '#888', email: null, isMe: !!toi && i === toi.uid, guest: false }; return o; }, {}))
};
function luuTep(blob, ten) {
  return new Promise((ok, loi) => {
    try {
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = ten; a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 10000);
      ok({ status: 'saved' });
    } catch (e) { loi({ code: 'unavailable', message: String(e) }); }
  });
}
const downloads = { save: o => luuTep(o.data, o.filename) };
const api = { use: n => Promise.resolve(({ db: db, user: user, downloads: downloads })[n] || null) };

/* ---------- Quản lý tài khoản (chỉ Quản trị; máy chủ kiểm tra lại bằng quy tắc bảo mật) ---------- */
function canQT() { if (!toi || toi.vai !== 'quantri') throw { code: 'permission_denied', message: 'Chỉ tài khoản Quản trị thực hiện được.' }; }
function hoSoSach(o) {
  const vai = DS_VAI.indexOf(o.vai) >= 0 ? o.vai : 'xem';
  return { ten: String(o.ten || '').trim().slice(0, 120), chucVu: String(o.chucVu || '').trim().slice(0, 160), vai: vai, dv: vai === 'daumoi' ? String(o.dv || '') : String(o.dv || ''), ghiChu: String(o.ghiChu || '').trim().slice(0, 300) };
}
async function taoDangNhap(email, mk) {
  const app2 = A.initializeApp(CH.firebase, 'cap-tk-' + Date.now().toString(36));
  try {
    const a2 = U.initializeAuth(app2, { persistence: U.inMemoryPersistence });
    let c;
    try { c = await U.createUserWithEmailAndPassword(a2, email, mk); }
    catch (e) {
      if (e && e.code === 'auth/email-already-in-use') { try { c = await U.signInWithEmailAndPassword(a2, email, mk); c.daCo = true; } catch (e2) { throw e; } }
      else throw e;
    }
    const uid = c.user.uid, daCo = !!c.daCo;
    try { await U.signOut(a2); } catch (e) { }
    return { uid: uid, daCo: daCo };
  } finally { try { await A.deleteApp(app2); } catch (e) { } }
}
function loiTK(e) {
  const c = (e && e.code) || '';
  if (c === 'auth/email-already-in-use') return 'Tên đăng nhập này đã có tài khoản. Chọn tên khác (hoặc nhập đúng mật khẩu đang dùng của tên này để cấp quyền lại).';
  if (/^auth\//.test(c)) return moTaLoiDN(e);
  if (c === 'permission_denied') return 'Máy chủ từ chối: tài khoản đang dùng không có quyền Quản trị.';
  return (e && e.message) || 'Chưa thực hiện được.';
}
async function taoTaiKhoan(o) {
  canQT();
  const email = thanhEmail(o.tenDN), hs = hoSoSach(o);
  if (!email) throw { code: 'invalid_argument', message: 'Nhập tên đăng nhập.' };
  if (!hs.ten) throw { code: 'invalid_argument', message: 'Nhập họ và tên.' };
  if (hs.vai === 'daumoi' && !hs.dv) throw { code: 'invalid_argument', message: 'Tài khoản Đầu mối cần chọn đơn vị.' };
  if (String(o.matKhau || '').length < 8) throw { code: 'invalid_argument', message: 'Mật khẩu tạm cần ít nhất 8 ký tự.' };
  let tk; try { tk = await taoDangNhap(email, o.matKhau); } catch (e) { throw { code: e.code || 'loi', message: loiTK(e) }; }
  if (cache.get('nguoi/' + tk.uid) && cache.get('nguoi/' + tk.uid).vai && !cache.get('nguoi/' + tk.uid).khoa) throw { code: 'invalid_argument', message: 'Tên đăng nhập này đang là tài khoản hoạt động của ' + (cache.get('nguoi/' + tk.uid).ten || 'người khác') + '.' };
  const d = Object.assign(hs, { tenDN: email, khoa: false, doiMK: o.doiMK !== false, taoLuc: iso(), taoBoi: toi.uid });
  if (o.thayCho) d.thayCho = o.thayCho;
  const ops = [{ loai: 'set', path: 'nguoi/' + tk.uid, d: d }];
  if (o.thayCho) ops.push({ loai: 'update', path: 'nguoi/' + o.thayCho, d: { khoa: true, thayBang: tk.uid } });
  try { await ghi(ops); } catch (e) { throw { code: e.code, message: loiTK(e) }; }
  return { uid: tk.uid, email: email, tenDN: tenDN(email), daCo: tk.daCo };
}
async function suaTaiKhoan(uid, o) {
  canQT();
  const cu = cache.get('nguoi/' + uid); if (!cu) throw { code: 'not_found', message: 'Không còn tài khoản này.' };
  const hs = hoSoSach(Object.assign({}, cu, o));
  if (uid === toi.uid && hs.vai !== 'quantri') throw { code: 'invalid_argument', message: 'Không tự bỏ quyền Quản trị của chính mình (nhờ quản trị khác thực hiện).' };
  if (hs.vai === 'daumoi' && !hs.dv) throw { code: 'invalid_argument', message: 'Tài khoản Đầu mối cần chọn đơn vị.' };
  await ghi([{ loai: 'update', path: 'nguoi/' + uid, d: hs }]);
}
async function khoaTaiKhoan(uid, khoa) {
  canQT();
  if (uid === toi.uid && khoa) throw { code: 'invalid_argument', message: 'Không tự khóa tài khoản đang dùng.' };
  await ghi([{ loai: 'update', path: 'nguoi/' + uid, d: { khoa: !!khoa } }]);
}
async function batDoiMK(uid) { canQT(); await ghi([{ loai: 'update', path: 'nguoi/' + uid, d: { doiMK: true } }], 'Yêu cầu tài khoản ' + (tenCua(uid) || uid) + ' đổi mật khẩu khi đăng nhập'); }
async function guiThuDatLai(email) { canQT(); if (!laEmailThat(email)) throw { code: 'invalid_argument', message: 'Tài khoản không dùng thư điện tử thật.' }; try { await U.sendPasswordResetEmail(auth, email); } catch (e) { throw { code: e.code, message: moTaLoiDN(e) }; } }
async function capLai(uidCu, o) {
  canQT(); const cu = cache.get('nguoi/' + uidCu); if (!cu) throw { code: 'not_found', message: 'Không còn tài khoản này.' };
  if (uidCu === toi.uid) throw { code: 'invalid_argument', message: 'Tài khoản đang dùng tự đổi mật khẩu ở mục Tài khoản.' };
  return taoTaiKhoan({ tenDN: o.tenDN, matKhau: o.matKhau, ten: cu.ten, chucVu: cu.chucVu, vai: cu.vai, dv: cu.dv, ghiChu: cu.ghiChu, doiMK: true, thayCho: uidCu });
}
async function doiMatKhau(cu, moi) {
  const u = auth.currentUser; if (!u) throw { code: 'permission_denied', message: 'Chưa đăng nhập.' };
  try { await U.reauthenticateWithCredential(u, U.EmailAuthProvider.credential(u.email, cu)); }
  catch (e) { throw { code: e.code, message: /invalid-credential|wrong-password/.test(e.code || '') ? 'Mật khẩu hiện tại chưa đúng.' : moTaLoiDN(e) }; }
  try { await U.updatePassword(u, moi); } catch (e) { throw { code: e.code, message: moTaLoiDN(e) }; }
  if (toi.doiMK) { try { await F.updateDoc(F.doc(fs, 'nguoi', u.uid), { doiMK: false }); } catch (e) { } }
}

/* ---------- Nạp, sao lưu dữ liệu ---------- */
function b64u(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
async function giaiMa(o, mk) {
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(mk), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64u(o.muoi), iterations: o.vong || 250000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64u(o.iv) }, k, b64u(o.du_lieu)));
}
async function docTepDuLieu(txt, mk) {
  const t = String(txt || '').replace(/^﻿/, '').trim();
  let o;
  try {
    if (t[0] === '{') o = JSON.parse(t);
    else { const i = t.indexOf('window.DU_LIEU_NQ'); if (i < 0) throw 0; let s = t.slice(t.indexOf('=', i) + 1).trim(); if (s.slice(-1) === ';') s = s.slice(0, -1); o = JSON.parse(s); }
  } catch (e) { return { loi: 'Tệp không đúng định dạng (cần tệp du_lieu.js của trang hoặc tệp sao lưu .json).' }; }
  if (!o || typeof o !== 'object') return { loi: 'Tệp không có dữ liệu.' };
  if (o.ma_hoa) {
    if (!mk) return { canMK: true };
    try { o = JSON.parse(await giaiMa(o.ma_hoa, mk)); } catch (e) { return { canMK: true, loi: 'Mật khẩu giải mã chưa đúng.' }; }
  }
  const dem = {}; let tong = 0;
  BO.concat(['nhatky']).forEach(b => { const n = o[b] && typeof o[b] === 'object' ? Object.keys(o[b]).length : 0; if (n) { dem[b] = n; if (b !== 'nhatky') tong += n; } });
  if (!tong) return { loi: 'Tệp không có bản ghi nào của trang.' };
  return { du_lieu: o, dem: dem, tong: tong, loai: o.loai === 'ctnq-sao-luu' ? 'sao_luu' : 'du_lieu_js' };
}
function taiDuLieuKem() {
  return new Promise((ok, loi) => {
    if (window.DU_LIEU_NQ) { ok(window.DU_LIEU_NQ); return; }
    const s = document.createElement('script'); s.src = 'data/du_lieu.js?t=' + Date.now();
    s.onload = () => window.DU_LIEU_NQ ? ok(window.DU_LIEU_NQ) : loi(new Error('trong'));
    s.onerror = () => loi(new Error('khong_co')); document.head.appendChild(s);
  });
}
async function napDuLieu(o, tc) {
  canQT(); tc = tc || {};
  const ops = [];
  ['nhomct', 'chitieu', 'donvi', 'cauhinh', 'ketqua', 'chidao', 'nhiemvu'].forEach(b => {
    const m = o[b]; if (!m || typeof m !== 'object') return;
    Object.keys(m).forEach(id => { if (b === 'cauhinh' && id === 'khoitao') return; if (m[id] && typeof m[id] === 'object') ops.push({ loai: 'set', path: b + '/' + id, d: m[id] }); });
  });
  const ng = o.nguoi && typeof o.nguoi === 'object' ? o.nguoi : {};
  Object.keys(ng).forEach(id => {
    const n = ng[id]; if (!n || typeof n !== 'object' || id === toi.uid) return;
    if (n.vai) { if (tc.taiKhoan) ops.push({ loai: 'set', path: 'nguoi/' + id, d: n }); return; }
    const c = cache.get('nguoi/' + id); if (c && c.vai) return;
    ops.push({ loai: 'set', path: 'nguoi/' + id, d: { ten: String(n.ten || '').slice(0, 120), dv: String(n.dv || '').slice(0, 160), cu: true } });
  });
  const tong = ops.length, CO = 400;
  for (let i = 0; i < tong; i += CO) {
    const phan = ops.slice(i, i + CO);
    await ghi(phan, 'Nạp dữ liệu từ ' + (tc.nguon || 'tệp') + ': bản ghi ' + (i + 1) + '–' + (i + phan.length) + '/' + tong);
    if (tc.tienDo) tc.tienDo(i + phan.length, tong);
  }
  return tong;
}
async function saoLuu() {
  canQT();
  const now = new Date(), o = { loai: 'ctnq-sao-luu', phien: 1, luc: now.toISOString(), du_an: (CH.firebase && CH.firebase.projectId) || '', nguoi_sao_luu: toi.ten || '' }, dem = {};
  for (const b of BO) {
    let s; try { s = await F.getDocs(F.collection(fs, b)); } catch (e) { throw loiFB(e); }
    o[b] = {}; s.forEach(d => { o[b][d.id] = thuong(d.data()); }); dem[b] = s.size;
  }
  try { const s = await F.getDocs(F.query(F.collection(fs, 'nhatky'), F.orderBy('t', 'desc'), F.limit(5000))); o.nhatky = {}; s.forEach(d => { o.nhatky[d.id] = thuong(d.data()); }); dem.nhatky = s.size; } catch (e) { }
  return { blob: new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }), ten: 'sao_luu_chi_tieu_nq_' + dauThoiGian(now) + '.json', dem: dem };
}
/* Công khai số liệu tổng quát: bản tóm tắt congkhai/tongquan (ai cũng đọc được) gồm danh mục và số liệu các kỳ ĐÃ KHÓA SỔ;
   quản trị chọn thêm được các kỳ CHƯA khóa sổ đến hết kỳ denKy (kyMo: khách thấy nhãn "chưa khóa sổ", số liệu còn thay đổi).
   Không có ghi chú, nguồn, người nhập, lịch sử sửa, ý kiến chỉ đạo, nhiệm vụ, tài khoản. tat = true: ngừng công khai (xóa bản tóm tắt).
   denKy: '' = chỉ các kỳ đã khóa sổ; không truyền = giữ lựa chọn của bản đang công khai (khóa sổ, mở khóa, lưu số liệu tự công khai lại). */
async function congKhai(tat, denKy) {
  canQT();
  if (tat) { await ghi([{ loai: 'xoa', path: 'congkhai/tongquan' }], 'Ngừng công khai số liệu tổng quát'); return null; }
  const lay = async b => { const s = await F.getDocs(F.collection(fs, b)); const o = {}; s.forEach(d => { o[d.id] = thuong(d.data()); }); return o; };
  let nhomct, chitieu, donvi, ketqua, chung;
  try {
    [nhomct, chitieu, donvi, ketqua] = await Promise.all(['nhomct', 'chitieu', 'donvi', 'ketqua'].map(lay));
    const c = await F.getDoc(F.doc(fs, 'cauhinh', 'chung')); chung = c.exists() ? thuong(c.data()) : {};
  } catch (e) { throw loiFB(e); }
  if (denKy === undefined) { try { const c0 = await F.getDoc(F.doc(fs, 'congkhai', 'tongquan')); denKy = c0.exists() ? (c0.data().kyMo || '') : ''; } catch (e) { denKy = ''; } }
  const khoa = (chung && chung.khoa) || {}, ky = Object.keys(khoa).filter(k => khoa[k] === true).sort(), kyCuoi = ky.length ? ky[ky.length - 1] : '';
  const kyMo = typeof denKy === 'string' && /^\d{4}-\d{2}$/.test(denKy) && denKy > kyCuoi ? denKy : '';
  const o = { luc: iso(), nguoi: toi.ten || '', kyCuoi: kyCuoi, kyMo: kyMo, khoa: {}, nhomct: nhomct, chitieu: {}, donvi: donvi, ketqua: {} };
  ky.forEach(k => { o.khoa[k] = true; });
  Object.keys(chitieu).forEach(id => { const m = Object.assign({}, chitieu[id]); delete m.ghi; o.chitieu[id] = m; });
  let n = 0;
  Object.keys(ketqua).forEach(id => { const r = ketqua[id]; if (!r || !(khoa[r.ky] === true || (kyMo && r.ky <= kyMo))) return; n++; o.ketqua[id] = { ky: r.ky, ma: r.ma, gt: typeof r.gt === 'number' ? r.gt : null, dat: r.dat || null, dv: r.dv || '', luc: r.luc || '', cn: r.nguoi ? 1 : 0 }; });
  await ghi([{ loai: 'set', path: 'congkhai/tongquan', d: o }], 'Công khai số liệu tổng quát' + (o.kyCuoi ? ' đến ' + kyChu(o.kyCuoi) : '') + (kyMo ? ', thêm kỳ chưa khóa sổ đến ' + kyChu(kyMo) : '') + ' (' + n + ' số liệu)');
  return { luc: o.luc, kyCuoi: o.kyCuoi, kyMo: kyMo, so: n };
}
function ngheNhatKy(cb, n) {
  return F.onSnapshot(F.query(F.collection(fs, 'nhatky'), F.orderBy('t', 'desc'), F.limit(n || 300)),
    s => cb(s.docs.map(d => Object.assign({ id: d.id }, thuong(d.data({ serverTimestamps: 'estimate' }))))), e => cb(null, loiFB(e)));
}

/* ---------- Vào trang ---------- */
function taoKhoNQ() {
  return {
    taiKhoan: true, san: Promise.resolve(), trangThai: () => 'san',
    vai: toi.vai, nguoi: { id: toi.uid, ten: toi.ten || '', dv: toi.dv || '' },
    toi: () => Object.assign({}, toi, { tenDN: tenDN(toi.email || toi.tenDN) }),
    TEN_VAI: TEN_VAI, MO_TA_VAI: MO_TA_VAI, TEN_TT_NV: TEN_TT_NV, DS_VAI: DS_VAI,
    duAn: (CH.firebase && CH.firebase.projectId) || '', mien: MIEN,
    phienBan: () => ({}), daMaHoa: () => false, matKhauDangDung: () => false, coMaHoa: () => !!(window.crypto && crypto.subtle), luuDuoc: () => true,
    soThayDoi: () => 0, dsThayDoi: () => [], tepGui: () => null,
    luuTep: luuTep, thanhEmail: thanhEmail, tenDN: tenDN, laEmailThat: laEmailThat, chuDau: chuDau, matKhauTam: matKhauTam, kiemMK: kiemMK,
    dangXuat: async () => { try { await U.signOut(auth); } catch (e) { } location.reload(); },
    doiMatKhau: doiMatKhau, taoTaiKhoan: taoTaiKhoan, suaTaiKhoan: suaTaiKhoan, khoaTaiKhoan: khoaTaiKhoan, batDoiMK: batDoiMK,
    guiThuDatLai: guiThuDatLai, capLai: capLai,
    docTepDuLieu: docTepDuLieu, taiDuLieuKem: taiDuLieuKem, napDuLieu: napDuLieu, saoLuu: saoLuu, ngheNhatKy: ngheNhatKy,
    congKhai: congKhai, ghiNhieu: (ops, tom) => ghi(ops, tom)
  };
}

/* ---------- Chế độ xem công khai (không đăng nhập): đọc bản tóm tắt congkhai/tongquan, không ghi được gì ---------- */
let cheDoKhach = false;
function taoDbKhach(d) {
  const st = new Map(), META = { fromCache: false, hasPendingWrites: false };
  const nap = (bo, m) => { if (m && typeof m === 'object') Object.keys(m).forEach(id => st.set(bo + '/' + id, m[id])); };
  nap('nhomct', d.nhomct); nap('chitieu', d.chitieu); nap('donvi', d.donvi); nap('ketqua', d.ketqua);
  st.set('cauhinh/chung', d.kyMo ? { khoa: d.khoa || {}, mo_den: d.kyMo } : { khoa: d.khoa || {} });
  const snapDoc = p => { const v = st.get(p); return { id: p.split('/').pop(), exists: v !== undefined, data: () => sao(v), metadata: META }; };
  const snapCol = c => { const n = c.split('/').length + 1; const docs = Array.from(st.keys()).filter(k => k.indexOf(c + '/') === 0 && k.split('/').length === n).sort().map(snapDoc); return { docs: docs, size: docs.length, empty: !docs.length, metadata: META }; };
  const cam = () => Promise.reject({ code: 'permission_denied', message: 'Cần đăng nhập bằng tài khoản được cấp để cập nhật.' });
  const refD = p => ({ id: p.split('/').pop(), path: p, get: () => Promise.resolve(snapDoc(p)), set: cam, update: cam, 'delete': cam, onSnapshot: cb => { setTimeout(() => cb(snapDoc(p)), 0); return () => { }; }, collection: x => refC(p + '/' + x) });
  const refC = p => { const r = { path: p, doc: id => refD(p + '/' + (id || 'moi')), add: cam, get: () => Promise.resolve(snapCol(p)), onSnapshot: cb => { setTimeout(() => cb(snapCol(p)), 0); return () => { }; }, where: () => r, orderBy: () => r, limit: () => r }; return r; };
  return { doc: refD, collection: refC };
}
async function vaoCheDoKhach() {
  if (cheDoKhach) return; cheDoKhach = true;
  let s = null;
  try { s = await F.getDoc(F.doc(fs, 'congkhai', 'tongquan')); } catch (e) { s = null; }
  if (!s || !s.exists()) { manDangNhap({ thongBao: 'Ban Xây dựng Đảng chưa công khai số liệu tổng quát. Cán bộ có tài khoản đăng nhập để xem, cập nhật số liệu.' }); return; }
  const d = thuong(s.data()), dbK = taoDbKhach(d);
  const userK = {
    isOwner: () => Promise.resolve(false), canEdit: () => Promise.resolve(false), can: () => Promise.resolve(false), id: () => Promise.resolve(null),
    me: () => Promise.resolve({ id: null, name: '', email: null, isOwner: false, canEdit: false, avatarUrl: '', color: '#888' }),
    profiles: ids => Promise.resolve((Array.isArray(ids) ? ids : [ids]).reduce((o, i) => { o[i] = { id: i, name: '', avatarUrl: '', color: '#888', email: null, isMe: false, guest: true }; return o; }, {}))
  };
  window.KHO_NQ = {
    taiKhoan: true, khach: true, san: Promise.resolve(), trangThai: () => 'san', vai: 'khach', nguoi: { id: null, ten: '', dv: '' },
    toi: () => ({ ten: '', vai: 'khach', tenDN: '' }), TEN_VAI: TEN_VAI, MO_TA_VAI: MO_TA_VAI, TEN_TT_NV: TEN_TT_NV, DS_VAI: DS_VAI,
    duAn: (CH.firebase && CH.firebase.projectId) || '', mien: MIEN, chuDau: chuDau, luuTep: luuTep,
    congKhaiTT: { luc: d.luc || '', kyCuoi: d.kyCuoi || '', kyMo: d.kyMo || '', nguoi: d.nguoi || '' },
    phienBan: () => ({}), daMaHoa: () => false, matKhauDangDung: () => false, coMaHoa: () => false, luuDuoc: () => true,
    soThayDoi: () => 0, dsThayDoi: () => [], tepGui: () => null,
    dangNhap: () => manDangNhap({ quayLai: true })
  };
  boManTK();
  CHO.giai({ use: n => Promise.resolve(({ db: dbK, user: userK, downloads: downloads })[n] || null) });
}
function vaoTrang(u, d) {
  toi = Object.assign({}, d, { uid: u.uid, email: u.email || d.tenDN || '' });
  cache.set('nguoi/' + u.uid, d);
  sanSang = true; boManTK();
  window.KHO_NQ = taoKhoNQ();
  CHO.giai(api);
  if (!daGhiLanCuoi) { daGhiLanCuoi = true; F.updateDoc(F.doc(fs, 'nguoi', u.uid), { lanCuoi: iso() }).catch(() => { }); }
}
function nghiHoSo(u) {
  if (huyHoSo) { huyHoSo(); huyHoSo = null; }
  if (!sanSang) manCho('Đang kiểm tra tài khoản…');
  huyHoSo = F.onSnapshot(F.doc(fs, 'nguoi', u.uid), { includeMetadataChanges: true }, s => {
    if (!sanSang && s.metadata && s.metadata.hasPendingWrites) return; // chờ máy chủ xác nhận (thiết lập lần đầu, đổi mật khẩu)
    const d = s.exists() ? thuong(s.data()) : null;
    if (sanSang) {
      if (!d || d.khoa || d.vai !== toi.vai || (d.dv || '') !== (toi.dv || '')) {
        const t = document.getElementById('toast'); if (t) { t.textContent = 'Quyền của tài khoản vừa thay đổi. Trang tải lại…'; t.className = 'toast'; t.hidden = false; }
        setTimeout(() => location.reload(), 1600);
      } else { Object.assign(toi, d); cache.set('nguoi/' + u.uid, d); }
      return;
    }
    if (!d || !d.vai) { kiemKhoiTao(u); return; }
    if (d.khoa) { manBiKhoa(u, d); return; }
    if (DS_VAI.indexOf(d.vai) < 0) { manChuaCapQuyen(u); return; }
    if (d.doiMK) { manDoiMatKhauDau(u, d); return; }
    vaoTrang(u, d);
  }, e => {
    if (sanSang) return;
    manLoi('Chưa đọc được hồ sơ tài khoản', (e && e.code === 'permission-denied') ? 'Máy chủ từ chối đọc hồ sơ. Ban Xây dựng Đảng kiểm tra lại quy tắc bảo mật Firestore (tệp firestore.rules).' : 'Kiểm tra kết nối mạng rồi tải lại trang.');
  });
}
async function batDau() {
  manCho('Đang kết nối máy chủ dữ liệu…');
  try { [A, U, F] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]); }
  catch (e) { manLoi('Chưa kết nối được máy chủ dữ liệu', 'Trang cần mạng Internet để đăng nhập và đọc số liệu. Kiểm tra kết nối rồi tải lại trang.'); return; }
  try {
    app = A.initializeApp(CH.firebase);
    auth = U.getAuth(app); try { auth.languageCode = 'vi'; } catch (e) { }
    fs = F.getFirestore(app);
  } catch (e) { manLoi('Cấu hình máy chủ dữ liệu chưa đúng', 'Ban Xây dựng Đảng kiểm tra lại tệp data/cau_hinh.js (các giá trị apiKey, authDomain, projectId, appId lấy từ Firebase).'); return; }
  U.onAuthStateChanged(auth, u => {
    if (!u) { if (huyHoSo) { huyHoSo(); huyHoSo = null; } if (sanSang) { location.reload(); return; } vaoCheDoKhach(); return; }
    if (cheDoKhach) { location.reload(); return; } // vừa đăng nhập từ trang công khai: tải lại để vào bản có tài khoản
    nghiHoSo(u);
  });
}
batDau();
