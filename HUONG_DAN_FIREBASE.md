# Bật tài khoản và cơ sở dữ liệu trực tuyến (Firebase)

Trang chạy trên GitHub Pages là trang tĩnh: tự nó không lưu được tài khoản và số liệu. Để các phòng ban đăng nhập nhập số liệu, Thường trực chỉ đạo, giao nhiệm vụ và dữ liệu lưu tập trung, trang dùng **Firebase** của Google (gói miễn phí Spark, không cần thẻ thanh toán):

- **Firebase Authentication**: tài khoản đăng nhập (tên đăng nhập hoặc thư điện tử + mật khẩu).
- **Cloud Firestore**: cơ sở dữ liệu lưu danh mục chỉ tiêu, số liệu theo kỳ, ý kiến chỉ đạo, nhiệm vụ, hồ sơ tài khoản, nhật ký thay đổi.
- **Quy tắc bảo mật** (tệp `firestore.rules`): máy chủ kiểm tra quyền ở mỗi lần đọc, ghi; người chưa đăng nhập không đọc được gì.

Làm một lần, khoảng 20 phút, bằng tài khoản Google của Ban Xây dựng Đảng (tài khoản này là chủ sở hữu dự án; nên bật xác minh 2 bước).

> **Tình trạng (29/11/2026): các mục A, B, C đã làm xong.** Dự án `theo-doi-chi-tieu-nq-thanhquoi` (gói Spark); Firestore `(default)` bản Standard, vị trí asia-southeast1 (Singapore), chế độ production; đã bật Email/Password; đã cài và chạy thử `firestore.rules` trên máy chủ; đã đăng ký ứng dụng web, cấu hình nằm trong `data/cau_hinh.js`. Tài khoản quản trị đầu tiên đã nhận quyền; đã nạp 175 bản ghi ban đầu. Hai tài khoản thử `thu.daumoi`, `thu.thuongtruc` đã **khóa** sau khi kiểm tra quy tắc (có thể xóa hẳn ở Authentication → Users). Trang chạy tại **https://xthanhquoi.github.io/theodoinq/** (kho `xthanhquoi/theodoinq`); tên miền `xthanhquoi.github.io` đã thêm ở bước A7. Ngày 29/11/2026 đã cấp tài khoản cho Thường trực Đảng ủy, các đồng chí Ủy viên Ban Thường vụ và 09 cơ quan đầu mối (đổi mật khẩu ở lần đăng nhập đầu); số liệu đã cập nhật, khóa sổ và công khai đến hết tháng 10/2026.

## A. Tạo dự án Firebase

1. Mở <https://console.firebase.google.com>, đăng nhập tài khoản Google của Ban.
2. Bấm **Create a project** (Tạo dự án). Đặt tên, ví dụ `theo-doi-chi-tieu-nq-thanhquoi`. Bỏ chọn Google Analytics (không cần). Bấm **Create project**.
3. Bật đăng nhập bằng mật khẩu: menu trái **Build → Authentication → Get started** → thẻ **Sign-in method** → **Email/Password** → bật dòng đầu **Email/Password** (không bật *Email link*) → **Save**.
4. Tạo cơ sở dữ liệu: **Build → Firestore Database → Create database** → vị trí **asia-southeast1 (Singapore)** → **Start in production mode** → **Create**.
5. Cài quy tắc bảo mật: trong Firestore Database, thẻ **Rules** → xóa nội dung cũ → dán toàn bộ tệp `firestore.rules` → **Publish**.
6. Tạo tài khoản quản trị đầu tiên: **Authentication → Users → Add user** → nhập thư điện tử của Ban và mật khẩu mạnh (ít nhất 12 ký tự) → **Add user**.
7. Cho phép tên miền GitHub: **Authentication → Settings → Authorized domains → Add domain** → nhập `<tên-tài-khoản-github>.github.io`.
8. Lấy cấu hình ứng dụng web: bánh răng **Project settings → General** → mục *Your apps* bấm biểu tượng **</>** (Web) → đặt tên `trang-theo-doi` (không chọn Firebase Hosting) → **Register app** → chép đoạn `const firebaseConfig = { ... }`.

## B. Đưa cấu hình vào trang

**Cách 1 – sửa trực tiếp trên GitHub:** mở tệp `data/cau_hinh.js` trong kho → nút bút chì (**Edit this file**) → thay dòng `firebase: null,` bằng:

```js
firebase: { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." },
```

(chép đúng các giá trị trong đoạn `firebaseConfig` ở bước A8) → **Commit changes**.

**Cách 2 – trên máy của Ban:** lưu đoạn `firebaseConfig` vào một tệp văn bản, chạy `CAU_LENH\dung_github.ps1 -CauHinh <đường dẫn tệp>`, rồi tải lại bộ tệp lên GitHub.

Các giá trị cấu hình không phải mật khẩu (Firebase thiết kế để công khai trong mã trang); dữ liệu được bảo vệ bằng tài khoản và quy tắc bảo mật.

## C. Thiết lập lần đầu trên trang

1. Chờ 1 - 2 phút sau khi commit, mở trang, bấm **Ctrl + F5**. Trang hiện màn hình **Đăng nhập**.
2. Đăng nhập bằng thư điện tử, mật khẩu đã tạo ở bước A6. Trang hiện **Thiết lập lần đầu** → nhập họ tên, chức vụ → **Nhận quyền quản trị** (chỉ người đầu tiên làm được bước này).
3. **Quản trị → Cơ sở dữ liệu → Dùng tệp số liệu đi kèm trang** → kiểm tra số bản ghi → **Nạp … bản ghi** (bấm hai lần để xác nhận). Danh mục 16 chỉ tiêu, các chỉ số, đơn vị và số liệu đã có được đưa vào cơ sở dữ liệu.
4. **Quản trị → Tài khoản → Cấp tài khoản** cho từng người:
   - **Thường trực**: Bí thư, Phó Bí thư Đảng ủy, các đồng chí Ủy viên Ban Thường vụ (ghi ý kiến chỉ đạo, giao nhiệm vụ, đánh giá kết quả).
   - **Đầu mối**: thủ trưởng hoặc cán bộ được giao của từng phòng ban, đơn vị (chọn đúng đơn vị: chỉ nhập được chỉ số đơn vị phụ trách).
   - **Xem**: cán bộ cần theo dõi.
   - **Quản trị**: cán bộ Ban Xây dựng Đảng phụ trách trang.
   Sau mỗi lần cấp, bấm **Sao chép thông tin** và gửi riêng cho người dùng; người dùng phải đổi mật khẩu tạm ở lần đăng nhập đầu tiên.
5. Kho GitHub là kho công khai: sau khi nạp xong, nên xóa tệp `data/du_lieu.js` khỏi kho (Ban giữ bản trên máy) để số liệu chỉ còn trong cơ sở dữ liệu có đăng nhập.

## Công khai số liệu tổng quát (người không đăng nhập)

- Người không đăng nhập mở trang sẽ xem **bản số liệu công khai**: danh mục 16 chỉ tiêu, các chỉ số, số liệu và mức đánh giá của các kỳ **đã khóa sổ** (Trang chủ, Tổng quan, Chỉ tiêu xét thường xuyên, Theo đầu mối, Chỉ đạo, Danh sách chỉ số, chi tiết chỉ tiêu). Không có ghi chú, nguồn số liệu, tên người nhập, ý kiến chỉ đạo, nhiệm vụ, nhật ký, tài khoản.
- Chỉ người đăng nhập mới cập nhật số liệu (đầu mối, đúng đơn vị mình), ghi ý kiến chỉ đạo, giao nhiệm vụ (Thường trực). Nút **Đăng nhập** ở góc phải thanh tiêu đề.
- Quản trị → **Công khai số liệu tổng quát**: bật, công khai lại ngay, ngừng công khai. Mỗi lần khóa sổ hoặc mở khóa một kỳ, trang tự công khai lại; sửa danh mục, chỉ tiêu năm xong thì bấm “Công khai lại ngay”.
- Bản công khai lưu ở `congkhai/tongquan`; quy tắc bảo mật cho mọi người đọc riêng bản này, các bảng khác vẫn phải đăng nhập (đã kiểm tra trên máy chủ: đọc không đăng nhập bảng số liệu chi tiết, ý kiến chỉ đạo, tài khoản, nhật ký, nhiệm vụ đều bị từ chối).

## D. Hằng tháng

- Kỳ số liệu tự mở theo lịch: ngày 01 hằng tháng mở kỳ của tháng liền trước (01/12 mở kỳ tháng 11; 01/01 mở kỳ tháng 12). Cần nhập sớm (số liệu đến giữa tháng, ước thực hiện cả năm phục vụ tổng kết) thì **Quản trị → Khóa sổ kỳ, hạn cập nhật → Kỳ mở nhập → Mở trước đến…**; chọn lại “Theo lịch” để trở về như cũ.
- Đầu mối đăng nhập, nhập số liệu kỳ liền trước; Thường trực xem, chỉ đạo, giao nhiệm vụ; các đơn vị báo cáo nhiệm vụ trên trang.
- Ban Xây dựng Đảng khóa sổ kỳ sau khi tổng hợp báo cáo (trang tự công khai số liệu kỳ đó cho người không đăng nhập), rồi **Quản trị → Cơ sở dữ liệu → Tải tệp sao lưu toàn bộ** và giữ tệp trên máy của Ban.
- Cán bộ chuyển công tác: khóa tài khoản ngay; cấp tài khoản cho người thay thế.

## E. Hạn mức miễn phí

Gói Spark: 50.000 lượt đọc, 20.000 lượt ghi mỗi ngày, 1 GiB lưu trữ – đủ cho quy mô cấp xã. Mỗi lần mở trang đọc toàn bộ danh mục và số liệu (khoảng vài trăm bản ghi trong năm đầu). Nếu cuối nhiệm kỳ số liệu lớn và báo hết hạn mức, liên hệ người dựng trang để tối ưu cách đọc.

## F. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| “Chưa kết nối được máy chủ dữ liệu” | Mạng chặn `gstatic.com` hoặc `googleapis.com`; thử mạng khác. |
| “Máy chủ dữ liệu chưa bật đăng nhập bằng mật khẩu” | Làm lại bước A3. |
| “Máy chủ từ chối…” khi lưu | Quy tắc chưa được cài (bước A5) hoặc tài khoản không đủ quyền, kỳ đã khóa sổ. |
| Không thấy màn hình Thiết lập lần đầu | Đã có người nhận quyền quản trị; liên hệ người đó. |
| Quản trị quên mật khẩu | Firebase Console → Authentication → Users → dấu ⋮ ở dòng tài khoản → **Reset password** (thư gửi về hộp thư của Ban). |
| Người dùng (tên đăng nhập không phải thư điện tử) quên mật khẩu | Quản trị → Tài khoản → **Cấp lại mật khẩu**: trang cấp tên đăng nhập mới, tên cũ tự khóa. |
