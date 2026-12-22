# Tasks

## 1. Phạm vi và phiên

- [x] 1.1 Tích hợp lấy danh tính session bằng API hiện có và kiểm tra sau đăng nhập; xác minh SUPERADMIN đến `/admin`, role khác hoặc null bị từ chối và có thông báo.
- [x] 1.2 Thêm protected route kiểm tra session trước khi hiển thị admin; xác minh truy cập trực tiếp, reload, 401, role khác và lỗi mạng/server cùng chức năng thử lại.

## 2. Layout admin

- [x] 2.1 Tạo layout admin với navbar và sidebar có thể đóng mở, mục Quản lý gói hardcode và nội dung placeholder; xác minh điều hướng và trạng thái đóng mở trên desktop và màn hình nhỏ.
- [x] 2.2 Thêm menu hồ sơ bên phải navbar với thao tác tài khoản; xác minh nhãn, focus và thao tác bàn phím.

## 3. Tài khoản cá nhân

- [x] 3.1 Kết nối cập nhật tên với API hiện có, hiển thị tên mới và lỗi hợp lệ; xác minh lưu thành công và trường hợp bị từ chối.
- [x] 3.2 Kết nối đổi mật khẩu, xác thực dữ liệu theo backend thực thi và chuyển về login sau thành công; xác minh sai mật khẩu, dữ liệu không hợp lệ và session đã kết thúc.
- [x] 3.3 Kết nối đăng xuất và xóa trạng thái frontend sau thành công; xác minh trở về login, session cũ không vào được admin và lỗi không báo thành công giả.

## 4. Kiểm tra tích hợp

- [ ] 4.1 Chạy build frontend và kiểm tra luồng với backend/Redis đã cấu hình: login SUPERADMIN, login role khác hoặc null bị từ chối, reload, cập nhật tên, đổi mật khẩu và logout; ghi nhận bước không thể kiểm tra nếu thiếu môi trường.

Ghi nhận kiểm tra: frontend build và OpenSpec validate đạt. Backend unit tests `account-actions.spec.ts`, `session.service.spec.ts` đạt (4 tests); Redis integration `auth.integration.spec.ts` đạt (5 tests) trên database Redis riêng. Chưa kiểm tra luồng frontend trên trình duyệt với tài khoản SUPERADMIN/role khác và thao tác hồ sơ qua backend đang chạy; giữ task 4.1 chưa hoàn thành cho đến khi kiểm tra được các trường hợp đó.

