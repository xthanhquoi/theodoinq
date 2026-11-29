/* Cấu hình trang "Theo dõi thực hiện chỉ tiêu Nghị quyết" – Đảng bộ xã Thạnh Quới.
   firebase: null  -> bản KHÔNG tài khoản: đọc số liệu từ data/du_lieu.js; đầu mối gửi tệp, Ban Xây dựng Đảng đưa lên GitHub.
   firebase: {...} -> bản CÓ TÀI KHOẢN: đăng nhập, cơ sở dữ liệu trực tuyến, Thường trực giao nhiệm vụ (xem HUONG_DAN_FIREBASE.md).
   Cách bật: thay dòng "firebase: {"apiKey":"AIzaSyCQ76QflnSubWykjfecofDoEefxv6CtV0c", "authDomain":"theo-doi-chi-tieu-nq-thanhquoi.firebaseapp.com", "projectId":"theo-doi-chi-tieu-nq-thanhquoi", "storageBucket":"theo-doi-chi-tieu-nq-thanhquoi.firebasestorage.app", "messagingSenderId":"122975262968", "appId":"1:122975262968:web:241e05879f58c50c44430d"}," bằng cấu hình ứng dụng web chép từ Firebase Console
   (Project settings > General > Your apps > SDK setup and configuration > Config), ví dụ:
     firebase: { apiKey: "AIza...", authDomain: "ten-du-an.firebaseapp.com", projectId: "ten-du-an",
                 storageBucket: "ten-du-an.firebasestorage.app", messagingSenderId: "1234567890", appId: "1:1234567890:web:abc123" },
   Các giá trị này không phải mật khẩu (Firebase thiết kế để công khai); dữ liệu được bảo vệ bằng tài khoản đăng nhập và quy tắc firestore.rules.
   mienTenDangNhap: tên đăng nhập không có @ được ghép thành <tên>@<miền> khi đăng nhập (không gửi thư tới địa chỉ này).
   sdk: thư viện Firebase (bản cố định). */
window.CAU_HINH_NQ = {
  firebase: {"apiKey":"AIzaSyCQ76QflnSubWykjfecofDoEefxv6CtV0c", "authDomain":"theo-doi-chi-tieu-nq-thanhquoi.firebaseapp.com", "projectId":"theo-doi-chi-tieu-nq-thanhquoi", "storageBucket":"theo-doi-chi-tieu-nq-thanhquoi.firebasestorage.app", "messagingSenderId":"122975262968", "appId":"1:122975262968:web:241e05879f58c50c44430d"},
  mienTenDangNhap: 'thanhquoi.local',
  sdk: 'https://www.gstatic.com/firebasejs/12.0.0/'
};
