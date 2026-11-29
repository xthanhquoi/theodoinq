# Theo dõi thực hiện chỉ tiêu Nghị quyết – Đảng bộ xã Thạnh Quới

Trang web theo dõi, đánh giá tiến độ thực hiện 16 chỉ tiêu Nghị quyết Đại hội đại biểu Đảng bộ xã Thạnh Quới lần thứ I, nhiệm kỳ 2025 - 2030 và Nghị quyết năm của Ban Chấp hành Đảng bộ xã. Bản chạy trên **GitHub Pages**: trang tĩnh, không cần máy chủ, không cần đăng nhập.

Phiên bản bộ tệp: `20261129-1551`.

## Cấu trúc

| Tệp, thư mục | Nội dung |
|---|---|
| `index.html` | Trang chính |
| `assets/css/giao_dien.css` | Giao diện hai chủ đề sáng, tối |
| `assets/js/kho_du_lieu.js` | Lớp dữ liệu bản không tài khoản: đọc `data/du_lieu.js`, lưu số liệu nhập trên máy, gửi – nhận tệp, mã hóa bằng mật khẩu |
| `assets/js/kho_firebase.js` | Lớp dữ liệu bản có tài khoản: đăng nhập, cơ sở dữ liệu trực tuyến Cloud Firestore, nhật ký thay đổi |
| `assets/js/ung_dung.js` | Các màn hình, biểu đồ, trình chiếu, xuất bảng Excel, phụ lục Word; tài khoản, phân công nhiệm vụ |
| `data/cau_hinh.js` | Cấu hình: `firebase: null` = bản không tài khoản; điền cấu hình Firebase = bản có tài khoản |
| `firestore.rules` | Quy tắc bảo mật dán vào Firebase Console (bản có tài khoản) |
| `HUONG_DAN_FIREBASE.md` | Hướng dẫn bật tài khoản, cơ sở dữ liệu trực tuyến |
| `assets/img/minh_hoa/` | Ảnh minh họa (ChatGPT vẽ, đã kiểm tra không có cờ, chữ, biểu tượng) |
| `assets/img/mac_dinh/` | Ảnh dự phòng, tự dùng khi thiếu ảnh minh họa |
| `data/du_lieu.js` | **Số liệu chung** của bản không tài khoản – thay tệp này mỗi lần cập nhật. Bản có tài khoản: số liệu nằm trong cơ sở dữ liệu Firestore, bộ tệp không kèm tệp này (Ban giữ bản trên máy) |
| `manifest.webmanifest` | Thêm trang vào màn hình chính điện thoại |

## Đưa lên GitHub lần đầu

1. Đăng nhập [github.com](https://github.com), bấm **New repository**, đặt tên `theo-doi-chi-tieu-nq`, chọn **Public**, bấm **Create repository**.
2. Bấm **uploading an existing file**, kéo toàn bộ nội dung thư mục này vào (tệp `index.html`, các thư mục `assets`, `data` và các tệp còn lại), bấm **Commit changes**.
3. Vào **Settings → Pages**. Mục *Build and deployment*: Source chọn **Deploy from a branch**, Branch chọn **main** và **/(root)**, bấm **Save**.
4. Khoảng 1 - 2 phút sau, trang chạy tại `https://<tên-tài-khoản>.github.io/theo-doi-chi-tieu-nq/`.

> GitHub Pages miễn phí chỉ dùng cho kho công khai: ai có đường dẫn đều xem được trang, mã nguồn và tệp số liệu. Số liệu chưa được phép công khai thì đóng gói ở chế độ **mã hóa bằng mật khẩu** trước khi tải lên (mục dưới).

## Bản có tài khoản: đăng nhập, cơ sở dữ liệu, giao nhiệm vụ

Khi điền cấu hình Firebase vào `data/cau_hinh.js` (làm theo **HUONG_DAN_FIREBASE.md**, khoảng 20 phút, miễn phí), trang chuyển sang bản có tài khoản:

- **Quản trị** (Ban Xây dựng Đảng) cấp tài khoản cho từng người: **Thường trực** (ghi ý kiến chỉ đạo, giao nhiệm vụ, đánh giá kết quả), **Đầu mối** (nhập số liệu các chỉ số đơn vị phụ trách, báo cáo nhiệm vụ), **Xem**; khóa, cấp lại mật khẩu.
- Số liệu, ý kiến, nhiệm vụ lưu tập trung trên Cloud Firestore, mọi người thấy ngay; mỗi lần ghi kèm một dòng nhật ký (ai, lúc nào, sửa gì).
- Máy chủ kiểm tra quyền ở mỗi lần đọc, ghi theo `firestore.rules`: người chưa đăng nhập không đọc được gì; đầu mối chỉ ghi được chỉ số của đơn vị mình, kỳ chưa khóa sổ.
- Quản trị tải tệp sao lưu toàn bộ (.json), nạp hoặc khôi phục dữ liệu từ tệp.
- **Xem công khai**: người không đăng nhập xem bản số liệu tổng quát các kỳ đã khóa sổ (không có ghi chú, nguồn, người nhập, ý kiến chỉ đạo, nhiệm vụ); Quản trị bật, tắt ở mục *Công khai số liệu tổng quát*, khóa sổ thì tự công khai lại.

Mục “Cập nhật số liệu hằng tháng” dưới đây áp dụng cho bản không tài khoản.

## Cập nhật số liệu hằng tháng

- **Đầu mối**: bấm nút chế độ trên thanh tiêu đề, chọn *Cập nhật số liệu, ghi ý kiến*; nhập, lưu số liệu; bấm **Tải tệp gửi Ban Xây dựng Đảng**, gửi tệp `cap_nhat_so_lieu_….json` qua Zalo hoặc thư điện tử.
- **Ban Xây dựng Đảng**: chọn chế độ *Quản trị* → **Bước 1** kéo thả các tệp của đầu mối → **Bước 2** bấm **Tải tệp du_lieu.js** → trên GitHub vào thư mục `data` → **Add file → Upload files** → tải tệp `du_lieu.js` lên (giữ đúng tên) → **Commit changes**. Mọi người tải lại trang sau 1 - 2 phút sẽ thấy số liệu mới.

## Bảo vệ số liệu bằng mật khẩu

- Quản trị → Bước 2 → chọn **Mã hóa bằng mật khẩu mới** (ít nhất 10 ký tự) → tải `du_lieu.js` → thay lên GitHub. Tệp trên GitHub chỉ còn chuỗi mã hóa (AES-GCM 256 bit, khóa sinh bằng PBKDF2-SHA256, 250.000 vòng); người xem nhập đúng mật khẩu mới đọc được.
- Muốn mã hóa ngay từ lần đầu: trước khi tải lên, mở tệp `index.html` của thư mục này bằng Chrome, Cốc Cốc hoặc Edge trên máy, chọn chế độ Quản trị, Bước 2 mã hóa, rồi thay tệp `data/du_lieu.js` bằng tệp vừa tải.
- Mật khẩu báo qua kênh nội bộ, không ghi lên GitHub. Mất mật khẩu thì không mở lại được tệp mã hóa: Ban Xây dựng Đảng giữ một bản `du_lieu.js` không mã hóa trên máy của Ban.

## Ảnh minh họa

Ảnh trong `assets/img/minh_hoa/` do ChatGPT vẽ theo bộ câu lệnh kèm bộ sản phẩm. Thay ảnh: lưu ảnh mới (JPG, khổ ngang 3:2) đúng tên tệp cũ vào thư mục đó. Khe nào chưa có ảnh, trang dùng ảnh dự phòng trong `assets/img/mac_dinh/`; khi bổ sung ảnh cho khe đó, thêm tên khe vào dòng `window.ANH_NQ=[…]` trong `index.html` (hoặc dựng lại bộ tệp bằng `dung_github.ps1`).

## Ghi chú kỹ thuật

- HTML, CSS, JavaScript thuần; bản có tài khoản tải thư viện Firebase (bản cố định 12.0.0) từ `www.gstatic.com` của Google; phông chữ Be Vietnam Pro tải từ Google Fonts (không có mạng thì dùng phông của máy).
- Thẻ `robots noindex` hạn chế máy tìm kiếm lập chỉ mục, nhưng không thay thế việc mã hóa số liệu.
- Số liệu nhập trên máy lưu trong bộ nhớ trình duyệt (`localStorage`, khóa bắt đầu bằng `ctnq_gh_`); tự xóa khi trang chung đã có số liệu đó.
