/* kho_du_lieu.js – lớp dữ liệu của bản chạy trên GitHub Pages, trang "Theo dõi thực hiện chỉ tiêu Nghị quyết" (Đảng bộ xã Thạnh Quới).
   GitHub Pages chỉ phục vụ tệp tĩnh, không có máy chủ ghi dữ liệu. Vì vậy:
   - Số liệu chung đọc từ tệp data/du_lieu.js (biến window.DU_LIEU_NQ); tệp có thể được mã hóa bằng mật khẩu (AES-GCM 256 bit, khóa sinh bằng PBKDF2-SHA256).
   - Số liệu, ý kiến nhập trên trang lưu trong bộ nhớ trình duyệt của chính máy đó (localStorage), chỉ máy đó thấy.
   - Đầu mối bấm "Tải tệp gửi Ban Xây dựng Đảng" (tệp .json) và gửi qua Zalo, thư điện tử; quản trị "Nhận tệp cập nhật",
     rồi "Tải tệp du_lieu.js" và thay tệp data/du_lieu.js trên GitHub: mọi người thấy số liệu mới sau 1 - 2 phút.
   - Cung cấp window.claude.use('db' | 'user' | 'downloads') giống trang gốc để giữ nguyên mã giao diện; window.KHO_NQ cho chức năng gửi, nhận, đóng gói.
   Dựng bằng CAU_LENH\dung_github.ps1 (29/11/2026). */
(function () {
  'use strict';
  /* Có cấu hình Firebase trong data/cau_hinh.js: chuyển sang bản có tài khoản, cơ sở dữ liệu trực tuyến (assets/js/kho_firebase.js). */
  var CHN = window.CAU_HINH_NQ || {};
  if (CHN.firebase && CHN.firebase.apiKey && CHN.firebase.projectId) {
    var cs = document.currentScript, mv = cs && /[?&]v=([^&#]+)/.exec(cs.src || ''), giaiFB, choFB = new Promise(function (r) { giaiFB = r; });
    window.__KHO_FB = { giai: giaiFB };
    window.claude = { use: function (n) { return choFB.then(function (k) { return k ? k.use(n) : null; }); } };
    import(new URL('assets/js/kho_firebase.js' + (mv ? '?v=' + mv[1] : ''), document.baseURI).href).catch(function () {
      var m = document.getElementById('noi-dung');
      if (m) m.innerHTML = '<div class="mk-man"><div class="mk-k"><h2>Chưa tải được bộ phận đăng nhập</h2><p class="phu">Kiểm tra mạng Internet rồi tải lại trang. Nếu vẫn lỗi, Ban Xây dựng Đảng kiểm tra tệp assets/js/kho_firebase.js trong kho GitHub (trang có tài khoản cần mở qua địa chỉ https, không mở bằng nhấp đúp tệp).</p></div></div>';
    });
    return;
  }
  var TT = 'ctnq_gh_', K_TD = TT + 'thaydoi_v1', K_VAI = TT + 'vai', K_NGUOI = TT + 'nguoi', K_MK = TT + 'mk';
  var BO = ['nhomct', 'chitieu', 'donvi', 'cauhinh', 'ketqua', 'chidao', 'nguoi'];
  var BO_QUAN_TRI = { nhomct: 1, chitieu: 1, donvi: 1, cauhinh: 1, nguoi: 1 };
  function lsDoc(k, phien) { try { return (phien ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function lsGhi(k, v, phien) { try { var s = phien ? sessionStorage : localStorage; if (v == null) s.removeItem(k); else s.setItem(k, v); return true; } catch (e) { return false; } }
  function sao(d) { return d == null ? undefined : JSON.parse(JSON.stringify(d)); }
  function chuan(x) { if (Array.isArray(x)) return x.map(chuan); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { if (x[k] !== undefined) o[k] = chuan(x[k]); }); return o; } return x; }
  function bangNhau(a, b) { return JSON.stringify(chuan(a)) === JSON.stringify(chuan(b)); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function dauThoiGian(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '_' + pad(d.getHours()) + pad(d.getMinutes()); }
  function tenTep(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'dau_moi'; }

  /* ---------- Trạng thái ---------- */
  var goc = new Map(), store = new Map(), thayDoi = {}, phienBan = {}, maHoaGoc = null, matKhauDung = '', trangThai = 'dang_tai', luuDuoc = true;
  var xong, san = new Promise(function (r) { xong = r; });
  var vai = lsDoc(K_VAI) || 'xem'; if (['xem', 'capnhat', 'quantri'].indexOf(vai) < 0) vai = 'xem';
  var nguoi = {}; try { nguoi = JSON.parse(lsDoc(K_NGUOI) || '{}') || {}; } catch (e) { nguoi = {}; }
  if (!nguoi.id) { nguoi.id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); lsGhi(K_NGUOI, JSON.stringify(nguoi)); }

  function baoDoi() { try { window.dispatchEvent(new CustomEvent('kho-nq-doi')); } catch (e) { } }
  function luuThayDoi() { luuDuoc = lsGhi(K_TD, JSON.stringify(thayDoi)); return luuDuoc; }

  /* ---------- Mã hóa ---------- */
  function b64(u8) { var s = '', n = 0x8000; for (var i = 0; i < u8.length; i += n) s += String.fromCharCode.apply(null, u8.subarray(i, i + n)); return btoa(s); }
  function ub64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function coMaHoa() { return !!(window.crypto && crypto.subtle && window.TextEncoder); }
  async function khoaTu(mk, muoi, vong) {
    var km = await crypto.subtle.importKey('raw', new TextEncoder().encode(mk), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: muoi, iterations: vong, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function maHoa(txt, mk) {
    var muoi = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), vong = 250000;
    var k = await khoaTu(mk, muoi, vong);
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(txt)));
    return { kieu: 'AES-GCM-256/PBKDF2-SHA256', vong: vong, muoi: b64(muoi), iv: b64(iv), du_lieu: b64(ct) };
  }
  async function giaiMa(o, mk) {
    if (!coMaHoa()) throw new Error('khong_ho_tro');
    var k = await khoaTu(mk, ub64(o.muoi), o.vong || 250000);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(o.iv) }, k, ub64(o.du_lieu));
    return new TextDecoder().decode(pt);
  }

  /* ---------- Nạp dữ liệu chung ---------- */
  function loiTai(ma) { trangThai = ma; xong(); }
  function dungKho(n) {
    if (n.phien_ban) phienBan = n.phien_ban;
    BO.forEach(function (c) { var o = n[c] || {}; Object.keys(o).forEach(function (id) { goc.set(c + '/' + id, o[id]); }); });
    goc.forEach(function (v, k) { store.set(k, v); });
    var raw = {}; try { raw = JSON.parse(lsDoc(K_TD) || '{}') || {}; } catch (e) { raw = {}; }
    var bo = 0;
    Object.keys(raw).forEach(function (p) {
      var x = raw[p], g = goc.get(p);
      if (!x || typeof x !== 'object' || !('d' in x)) { bo++; return; }
      if (x.d === null ? !g : (g && bangNhau(g, x.d))) { bo++; return; }                       // tệp chung đã có đúng thay đổi này
      if (x.d && g && g.luc && x.d.luc && g.luc >= x.d.luc) { bo++; return; }                   // tệp chung có bản mới hơn
      if (!(x.d && x.d.luc) && g && phienBan.luc && x.t && phienBan.luc > x.t) { bo++; return; } // danh mục: tệp chung đóng gói sau thay đổi này
      thayDoi[p] = x;
      if (x.d === null) store.delete(p); else store.set(p, x.d);
    });
    if (bo) luuThayDoi();
    trangThai = 'san'; xong(); baoDoi();
  }
  function hoiMatKhau() {
    trangThai = 'can_mk';
    var main = document.getElementById('noi-dung');
    if (!main) { document.addEventListener('DOMContentLoaded', hoiMatKhau, { once: true }); return; }
    var f = document.createElement('form'); f.className = 'mk-k'; f.setAttribute('autocomplete', 'on');
    f.innerHTML = '<h2>Số liệu được bảo vệ bằng mật khẩu</h2>' +
      '<p class="phu">Ban Xây dựng Đảng đã mã hóa tệp số liệu của trang. Nhập mật khẩu được cung cấp để xem.</p>' +
      '<label class="truong"><span>Mật khẩu</span><input type="password" name="mk" autocomplete="current-password" required></label>' +
      '<label class="ck"><input type="checkbox" name="nho"> Ghi nhớ trên máy này (chỉ chọn với máy cá nhân)</label>' +
      '<p class="loi-chu nho" hidden></p><div class="hang-nut"><button class="nut chinh" type="submit">Mở số liệu</button></div>';
    var o = document.createElement('div'); o.className = 'mk-man'; o.appendChild(f);
    main.replaceChildren(o);
    var inp = f.querySelector('input[name=mk]'), ck = f.querySelector('input[name=nho]'), loi = f.querySelector('.loi-chu'), nut = f.querySelector('button');
    if (!coMaHoa()) { loi.hidden = false; loi.textContent = 'Trình duyệt này không hỗ trợ giải mã. Mở trang bằng Chrome, Cốc Cốc, Edge, Firefox hoặc Safari bản mới, qua địa chỉ https.'; nut.disabled = true; }
    setTimeout(function () { inp.focus(); }, 50);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var mk = inp.value; if (!mk) return;
      nut.disabled = true; nut.textContent = 'Đang mở…'; loi.hidden = true;
      giaiMa(maHoaGoc, mk).then(function (txt) {
        matKhauDung = mk; lsGhi(K_MK, mk, true); if (ck.checked) lsGhi(K_MK, mk);
        main.replaceChildren(); dungKho(JSON.parse(txt));
      }, function () {
        loi.hidden = false; loi.textContent = 'Mật khẩu chưa đúng. Kiểm tra lại (phân biệt chữ hoa, chữ thường, có dấu hay không dấu).';
        nut.disabled = false; nut.textContent = 'Mở số liệu'; inp.select();
      });
    });
  }
  function nhanNguon(n) {
    if (!n || typeof n !== 'object') { loiTai('loi_tai'); return; }
    if (n.ma_hoa) {
      maHoaGoc = n.ma_hoa; phienBan = n.phien_ban || {};
      var mk = lsDoc(K_MK, true) || lsDoc(K_MK);
      if (mk && coMaHoa()) giaiMa(n.ma_hoa, mk).then(function (txt) { matKhauDung = mk; dungKho(JSON.parse(txt)); }, function () { lsGhi(K_MK, null, true); lsGhi(K_MK, null); hoiMatKhau(); });
      else hoiMatKhau();
      return;
    }
    dungKho(n);
  }
  (function taiDuLieu() {
    var s = document.createElement('script');
    s.src = 'data/du_lieu.js' + (location.protocol === 'file:' ? '' : '?t=' + Date.now());
    s.onload = function () { nhanNguon(window.DU_LIEU_NQ); };
    s.onerror = function () { loiTai('loi_tai'); };
    document.head.appendChild(s);
  })();

  /* ---------- Kho kiểu Firestore thu gọn (đủ cho mã giao diện) ---------- */
  var nghe = [];
  function snapDoc(path) { var d = store.get(path); return { id: path.split('/').pop(), exists: !!d, data: function () { return sao(d); }, metadata: { fromCache: false, hasPendingWrites: false } }; }
  function snapCol(col) {
    var n = col.split('/').length + 1;
    var docs = Array.from(store.keys()).filter(function (k) { return k.indexOf(col + '/') === 0 && k.split('/').length === n; }).sort().map(snapDoc);
    return { docs: docs, size: docs.length, empty: !docs.length, docChanges: function () { return []; }, metadata: { fromCache: false, hasPendingWrites: false } };
  }
  function bao() { nghe.slice().forEach(function (l) { setTimeout(function () { l.cb(l.loai === 'col' ? snapCol(l.path) : snapDoc(l.path)); }, 0); }); }
  function ghiMot(path, d) {
    if (d === null) store.delete(path); else store.set(path, sao(d));
    var g = goc.get(path);
    if (d === null ? !g : (g && bangNhau(g, d))) delete thayDoi[path];
    else thayDoi[path] = { d: d === null ? null : sao(d), t: new Date().toISOString() };
  }
  function kiemQuyen(path) {
    if (vai === 'xem') throw { code: 'invalid_argument', message: 'Chế độ xem' };
    if (BO_QUAN_TRI[path.split('/')[0]] && vai !== 'quantri') throw { code: 'invalid_argument', message: 'Mục chỉ quản trị được sửa' };
  }
  function ghi(path, d) { kiemQuyen(path); ghiMot(path, d); luuThayDoi(); bao(); baoDoi(); }
  function docRef(path) {
    return {
      id: path.split('/').pop(), path: path,
      get: function () { return san.then(function () { return snapDoc(path); }); },
      set: function (d) { return san.then(function () { ghi(path, d); }); },
      update: function (d) { return san.then(function () { var c = store.get(path); if (!c) throw { code: 'not_found', message: 'Không có bản ghi' }; ghi(path, Object.assign({}, c, sao(d))); }); },
      'delete': function () { return san.then(function () { ghi(path, null); }); },
      onSnapshot: function (cb) { var l = { loai: 'doc', path: path, cb: cb }; nghe.push(l); san.then(function () { cb(snapDoc(path)); }); return function () { var i = nghe.indexOf(l); if (i >= 0) nghe.splice(i, 1); }; },
      collection: function (p) { return colRef(path + '/' + p); }
    };
  }
  function idMoi() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function colRef(path) {
    var r = {
      path: path,
      doc: function (id) { return docRef(path + '/' + (id || idMoi())); },
      add: function (d) { var x = docRef(path + '/' + idMoi()); return x.set(d).then(function () { return x; }); },
      onSnapshot: function (cb) { var l = { loai: 'col', path: path, cb: cb }; nghe.push(l); san.then(function () { cb(snapCol(path)); }); return function () { var i = nghe.indexOf(l); if (i >= 0) nghe.splice(i, 1); }; },
      get: function () { return san.then(function () { return snapCol(path); }); },
      where: function () { return r; }, orderBy: function () { return r; }, limit: function () { return r; }
    };
    return r;
  }
  var db = { doc: docRef, collection: colRef };

  var user = {
    isOwner: function () { return Promise.resolve(vai === 'quantri'); },
    canEdit: function () { return Promise.resolve(vai !== 'xem'); },
    can: function () { return Promise.resolve(vai !== 'xem'); },
    id: function () { return Promise.resolve(nguoi.id); },
    me: function () { return san.then(function () { return { id: nguoi.id, name: nguoi.ten || '', email: null, isOwner: vai === 'quantri', canEdit: vai !== 'xem', avatarUrl: '', color: '#888' }; }); },
    profiles: function (ids) {
      return san.then(function () {
        var o = {};
        (Array.isArray(ids) ? ids : [ids]).forEach(function (i) { var p = store.get('nguoi/' + i), ten = i === nguoi.id ? (nguoi.ten || '') : ((p && p.ten) || ''); o[i] = { id: i, name: ten, avatarUrl: '', color: '#888', email: null, isMe: i === nguoi.id, guest: false }; });
        return o;
      });
    }
  };
  function luuTep(blob, ten) {
    return new Promise(function (ok, loi) {
      try {
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = ten; a.rel = 'noopener'; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 10000);
        ok({ status: 'saved' });
      } catch (e) { loi({ code: 'unavailable', message: String(e) }); }
    });
  }
  var downloads = { save: function (o) { return luuTep(o.data, o.filename); } };
  window.claude = { use: function (n) { var m = { db: db, user: user, downloads: downloads }; return san.then(function () { if (n === 'db' && trangThai !== 'san') return null; return m[n] || null; }); } };

  /* ---------- Gửi, nhận, đóng gói ---------- */
  function tepGui() {
    var td = {}, n = 0;
    Object.keys(thayDoi).forEach(function (p) { var c = p.split('/')[0]; if (c === 'ketqua' || c === 'chidao') { td[p] = thayDoi[p]; n++; } });
    if (!n) return null;
    var now = new Date();
    var o = { loai: 'ctnq-cap-nhat', phien: 1, tao_luc: now.toISOString(), nguoi: { id: nguoi.id, ten: nguoi.ten || '', dv: nguoi.dv || '' }, so_muc: n, thay_doi: td };
    return { blob: new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }), ten: 'cap_nhat_so_lieu_' + tenTep(nguoi.dv || nguoi.ten) + '_' + dauThoiGian(now) + '.json', so: n };
  }
  function chuoi(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
  function laThoiGian(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v) && !isNaN(Date.parse(v)); }
  function sachKQ(id, d, ng) {
    var m = /^(\d{4}-\d{2})__([A-Za-z0-9_]+)$/.exec(id);
    if (!m || !d || typeof d !== 'object') return { loi: 'bản ghi không hợp lệ' };
    var ky = m[1], ma = m[2], cs = store.get('chitieu/' + ma);
    if (!cs) return { loi: 'chỉ số ' + ma + ' không có trong danh mục' };
    if (d.ky !== ky || d.ma !== ma) return { loi: 'mã kỳ, mã chỉ số không khớp' };
    var gt = d.gt == null ? null : d.gt;
    if (gt !== null && !(typeof gt === 'number' && isFinite(gt))) return { loi: 'số liệu không phải là số' };
    var dat = d.dat == null ? null : d.dat;
    if (dat !== null && ['dat', 'chua_dat', 'chua_dg'].indexOf(dat) < 0) return { loi: 'kết quả định tính không hợp lệ' };
    if (!laThoiGian(d.luc)) return { loi: 'thiếu thời gian cập nhật' };
    var ls = Array.isArray(d.ls) ? d.ls.slice(-20).filter(function (x) { return x && typeof x === 'object'; }).map(function (x) {
      return { gt: (typeof x.gt === 'number' && isFinite(x.gt)) ? x.gt : null, dat: ['dat', 'chua_dat', 'chua_dg'].indexOf(x.dat) >= 0 ? x.dat : null, luc: laThoiGian(x.luc) ? x.luc : null, nguoi: typeof x.nguoi === 'string' ? x.nguoi.slice(0, 40) : null };
    }) : [];
    return { doc: { ky: ky, ma: ma, gt: gt, dat: dat, gc: chuoi(d.gc, 4000), nguon: chuoi(d.nguon, 1000), dv: cs.dm || '', nguoi: typeof d.nguoi === 'string' ? d.nguoi.slice(0, 40) : (ng.id || null), luc: d.luc, ls: ls } };
  }
  function sachCD(d) {
    if (!d || typeof d !== 'object') return { loi: 'bản ghi không hợp lệ' };
    if (!store.get('nhomct/' + d.ct)) return { loi: 'chỉ tiêu không có trong danh mục' };
    var nd = chuoi(d.nd, 4000).trim(); if (!nd) return { loi: 'ý kiến trống' };
    if (!laThoiGian(d.luc)) return { loi: 'thiếu thời gian' };
    return { doc: { ct: d.ct, ky: /^\d{4}-\d{2}$/.test(d.ky) ? d.ky : null, nd: nd, nguoi: typeof d.nguoi === 'string' ? d.nguoi.slice(0, 40) : null, luc: d.luc } };
  }
  function nhanTep(txt) {
    if (vai !== 'quantri') return { loi: 'Chỉ chế độ Quản trị nhận được tệp cập nhật.' };
    var o; try { o = JSON.parse(txt); } catch (e) { return { loi: 'Tệp không đọc được (không đúng định dạng JSON).' }; }
    if (!o || o.loai !== 'ctnq-cap-nhat' || !o.thay_doi || typeof o.thay_doi !== 'object') return { loi: 'Không phải tệp cập nhật số liệu của trang này.' };
    var ng = (o.nguoi && typeof o.nguoi === 'object') ? o.nguoi : {}, khoa = (store.get('cauhinh/chung') || {}).khoa || {};
    var kq = { nguoi: { id: typeof ng.id === 'string' ? ng.id.slice(0, 40) : '', ten: chuoi(ng.ten, 120), dv: chuoi(ng.dv, 160) }, tao_luc: laThoiGian(o.tao_luc) ? o.tao_luc : '', moi: [], boQua: [] };
    Object.keys(o.thay_doi).forEach(function (p) {
      var x = o.thay_doi[p], ph = p.split('/'), c = ph[0], id = ph[1];
      if (ph.length !== 2 || !x || typeof x !== 'object' || !('d' in x)) { kq.boQua.push({ p: p, ly_do: 'không hợp lệ' }); return; }
      var cu = store.get(p);
      if (c === 'ketqua') {
        if (x.d === null) { kq.boQua.push({ p: p, ly_do: 'đầu mối không xóa được số liệu' }); return; }
        var s = sachKQ(id, x.d, kq.nguoi); if (s.loi) { kq.boQua.push({ p: p, ly_do: s.loi }); return; }
        if (khoa[s.doc.ky]) { kq.boQua.push({ p: p, ly_do: 'kỳ đã khóa sổ', doc: s.doc }); return; }
        if (cu && cu.luc && cu.luc >= s.doc.luc) { kq.boQua.push({ p: p, ly_do: bangNhau(cu, s.doc) ? 'đã có trong dữ liệu' : 'dữ liệu hiện có mới hơn', doc: s.doc }); return; }
        ghiMot(p, s.doc); kq.moi.push({ p: p, loai: 'ketqua', doc: s.doc });
      } else if (c === 'chidao') {
        if (x.d === null) {
          if (cu && cu.nguoi && cu.nguoi === kq.nguoi.id) { ghiMot(p, null); kq.moi.push({ p: p, loai: 'xoa_cd', doc: cu }); }
          else kq.boQua.push({ p: p, ly_do: cu ? 'chỉ người ghi ý kiến mới xóa được' : 'ý kiến không còn' });
          return;
        }
        var t = sachCD(x.d); if (t.loi) { kq.boQua.push({ p: p, ly_do: t.loi }); return; }
        if (cu && bangNhau(cu, t.doc)) { kq.boQua.push({ p: p, ly_do: 'đã có trong dữ liệu', doc: t.doc }); return; }
        ghiMot(p, t.doc); kq.moi.push({ p: p, loai: 'chidao', doc: t.doc });
      } else kq.boQua.push({ p: p, ly_do: 'không thuộc phần đầu mối được cập nhật' });
    });
    if (kq.nguoi.id && (kq.nguoi.ten || kq.nguoi.dv) && kq.moi.length) {
      var cuN = store.get('nguoi/' + kq.nguoi.id), moiN = { ten: kq.nguoi.ten, dv: kq.nguoi.dv };
      if (!cuN || !bangNhau(cuN, moiN)) ghiMot('nguoi/' + kq.nguoi.id, moiN);
    }
    luuThayDoi(); bao(); baoDoi();
    return kq;
  }
  function jsonDep(o) {
    var dong = ['{'], ks = Object.keys(o);
    ks.forEach(function (c, i) {
      var v = o[c], cuoi = i === ks.length - 1 ? '' : ',';
      if (c === 'phien_ban' || !v || typeof v !== 'object') { dong.push(JSON.stringify(c) + ':' + JSON.stringify(v) + cuoi); return; }
      var ids = Object.keys(v);
      if (!ids.length) { dong.push(JSON.stringify(c) + ':{}' + cuoi); return; }
      dong.push(JSON.stringify(c) + ':{');
      ids.forEach(function (id, j) { dong.push(' ' + JSON.stringify(id) + ':' + JSON.stringify(chuan(v[id])) + (j === ids.length - 1 ? '' : ',')); });
      dong.push('}' + cuoi);
    });
    dong.push('}');
    return dong.join('\n');
  }
  async function duLieuJs(tc) {
    tc = tc || {};
    if (vai !== 'quantri') throw { code: 'invalid_argument', message: 'Chỉ chế độ Quản trị đóng gói được dữ liệu.' };
    var bayGio = new Date().toISOString();
    var dungToi = Array.from(store.values()).some(function (d) { return d && (d.nguoi === nguoi.id || (Array.isArray(d.ls) && d.ls.some(function (x) { return x && x.nguoi === nguoi.id; }))); });
    if (dungToi && (nguoi.ten || nguoi.dv)) { var cuN = store.get('nguoi/' + nguoi.id), moiN = { ten: nguoi.ten || '', dv: nguoi.dv || '' }; if (!cuN || !bangNhau(cuN, moiN)) { ghiMot('nguoi/' + nguoi.id, moiN); luuThayDoi(); } }
    var o = { phien_ban: { luc: bayGio, nguoi: nguoi.ten || '', ghi: chuoi(tc.ghiChu, 300) } };
    BO.forEach(function (c) { o[c] = {}; });
    Array.from(store.keys()).sort().forEach(function (k) { var c = k.split('/')[0], id = k.slice(c.length + 1); if (o[c]) o[c][id] = store.get(k); });
    var dem = {}; BO.forEach(function (c) { dem[c] = Object.keys(o[c]).length; });
    var noi, mk = tc.matKhau === true ? matKhauDung : tc.matKhau;
    if (tc.matKhau === true && !mk) throw { code: 'invalid_argument', message: 'Chưa có mật khẩu đang dùng' };
    if (mk) {
      if (!coMaHoa()) throw { code: 'unavailable', message: 'Trình duyệt không hỗ trợ mã hóa' };
      var bi = await maHoa(JSON.stringify(o), mk);
      noi = 'window.DU_LIEU_NQ=' + JSON.stringify({ phien_ban: o.phien_ban, ma_hoa: bi }) + ';\n';
    } else noi = 'window.DU_LIEU_NQ=' + jsonDep(o) + ';\n';
    var d = new Date(bayGio);
    var dau = '/* Dữ liệu trang "Theo dõi thực hiện chỉ tiêu Nghị quyết" – Đảng bộ xã Thạnh Quới.\n' +
      '   Đóng gói lúc ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ngày ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
      ' (chức năng Quản trị > Đưa số liệu lên trang chung)' + (mk ? ', đã mã hóa bằng mật khẩu' : '') + '.\n' +
      '   Cách dùng: thay tệp data/du_lieu.js trong kho GitHub bằng tệp này (giữ đúng tên du_lieu.js). */\n';
    return { blob: new Blob([dau + noi.replace(/</g, '\\u003c')], { type: 'text/javascript' }), ten: 'du_lieu.js', dem: dem, maHoa: !!mk };
  }

  window.KHO_NQ = {
    san: san,
    trangThai: function () { return trangThai; },
    vai: vai,
    nguoi: { id: nguoi.id, ten: nguoi.ten || '', dv: nguoi.dv || '' },
    phienBan: function () { return phienBan || {}; },
    daMaHoa: function () { return !!maHoaGoc; },
    matKhauDangDung: function () { return !!matKhauDung; },
    coMaHoa: coMaHoa,
    luuDuoc: function () { return luuDuoc; },
    datCheDo: function (v, ten, dv) {
      if (['xem', 'capnhat', 'quantri'].indexOf(v) < 0) return;
      nguoi.ten = chuoi(ten, 120).trim(); nguoi.dv = chuoi(dv, 160).trim();
      lsGhi(K_NGUOI, JSON.stringify(nguoi)); lsGhi(K_VAI, v); location.reload();
    },
    soThayDoi: function () { return Object.keys(thayDoi).length; },
    dsThayDoi: function () { return Object.keys(thayDoi).sort().map(function (p) { return { p: p, d: sao(thayDoi[p].d), t: thayDoi[p].t }; }); },
    tepGui: tepGui,
    nhanTep: nhanTep,
    duLieuJs: duLieuJs,
    xoaThayDoi: function () { thayDoi = {}; lsGhi(K_TD, null); location.reload(); },
    quenMatKhau: function () { lsGhi(K_MK, null, true); lsGhi(K_MK, null); location.reload(); },
    luuTep: luuTep
  };
})();
