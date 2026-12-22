# Tasks

## 1. Tương thích contract tenant và nền tảng đăng ký

- [x] 1.1 Bỏ `packageId` khỏi `Tenant`, `TenantPayload` và payload trong `tenant-form-dialog.tsx`; xác minh POST/PUT tenant chỉ gửi `name`, `email`, `slug` và `npm run build` thành công.
- [x] 1.2 Tạo `features/tenant-registrations/{types,services}` với type response, query và năm phương thức API; xác minh method, path, query, body, envelope `data` và ID được mã hóa đúng theo backend.

## 2. Trang danh sách và điều hướng

- [x] 2.1 Thêm trang `/tenant-registrations`, route trong `ProtectedRoute`, menu `Quản lý gói thuê` và tiêu đề; xác minh truy cập trực tiếp chỉ hiển thị nội dung cho SUPERADMIN và menu dùng được bằng bàn phím.
- [x] 2.2 Tạo hook và UI danh sách dùng GET đăng ký với phân trang, lọc `PENDING`/`ACTIVE`/tất cả và tìm theo email tenant hoặc mã/tên gói; xác minh query chỉ chứa tham số backend hỗ trợ, đổi bộ lọc hoặc tìm kiếm về trang 1, dữ liệu mới không bị response cũ ghi đè.
- [x] 2.3 Hiển thị email tenant, mã/tên gói, trạng thái, ngày tạo, tổng số và trạng thái tải/rỗng/lỗi; xác minh thử lại sau lỗi và điều hướng trang theo metadata backend ở cả màn hình nhỏ.

## 3. Bộ chọn và xem chi tiết

- [x] 3.1 Tạo đúng hai select tenant và gói trong modal bằng GET list nguồn với `page=1&items_per_page=100&status=ACTIVE`, không có ô tìm kiếm, nút phân trang hoặc tải thêm khi cuộn; giữ UUID là giá trị gửi đi. Khi chọn gói, hiện mã, tên, mô tả và maxUsers chỉ đọc; tenant bị khóa khi sửa và cả hai select bị khóa khi xem `ACTIVE`.
- [x] 3.2 Nối GET chi tiết khi mở đăng ký và hiện tenant email, trạng thái, thời điểm cùng mô tả và maxUsers của gói; xác minh `ACTIVE` chỉ xem, còn `404` không mở dữ liệu cũ và làm mới danh sách.

## 4. Thao tác đăng ký PENDING

- [x] 4.1 Nối form tạo POST chỉ với `{ tenantId, packageId }`; xác minh tạo thành công đóng form, tải lại danh sách, còn `400`/`409` giữ lựa chọn và báo lỗi rõ ràng.
- [x] 4.2 Nối form đổi gói PUT chỉ với `{ packageId }` cho `PENDING`; không dùng form PUT này cho `ACTIVE`, cho phép nâng/hạ `ACTIVE` qua endpoint riêng theo mục 6; chặn gửi lặp, cập nhật list sau thành công và không hiện gói mới như đã lưu khi `404`/`409`.
- [x] 4.3 Đặt nút xem trên email tenant theo mẫu bảng tenant; thêm chọn nhiều dòng `PENDING`, dialog xác nhận và gọi DELETE bulk với `{ selectedIds }`. Xác minh backend chỉ xóa cứng bản ghi còn `PENDING`, trả `count`, FE báo kết quả một phần, bỏ lựa chọn và tải lại/lùi trang khi cần.

## 5. Kiểm tra tích hợp

- [x] 5.1 Chạy build FE/BE, test tìm kiếm và bulk delete BE, rà diff; xác minh chỉ đổi module đăng ký trên BE, không đổi logic trạng thái tenant/package khác.
- [ ] 5.2 Trên môi trường có backend và session SUPERADMIN, kiểm tra tạo/sửa tenant sau khi bỏ `packageId`; sau đó kiểm tra list/chi tiết/tạo/đổi gói/bulk delete đăng ký, lọc trạng thái, tìm email hoặc gói trên toàn bộ danh sách, phân trang, hai select modal tải tối đa 100 mục `ACTIVE`, thông tin gói chỉ đọc, bulk delete toàn phần/một phần, lỗi `400`/`401`/`403`/`404`/`409`, lỗi mạng và request chậm; ghi lại kết quả quan sát được trong phần báo cáo áp dụng change.

## 6. Nâng và hạ gói đăng ký

- [x] 6.1 Bổ sung service/type cho hai thao tác; kiểm tra request gửi đúng ID và endpoint, frontend build thành công.
- [x] 6.2 Hiển thị đúng thao tác theo `ACTIVE/HC_FREE` hoặc `ACTIVE/HC_PRO`, làm mới danh sách sau thành công và hiển thị lỗi API; đã đối chiếu code và kiểm tra kiểu bằng `tsc`.
- [ ] 6.3 Kiểm tra trên trình duyệt với backend: nâng, hạ, trường hợp dữ liệu UI cũ và các thao tác hiện có.

