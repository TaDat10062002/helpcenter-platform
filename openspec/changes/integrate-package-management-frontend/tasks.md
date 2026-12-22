# Công việc

## 1. Hợp đồng dữ liệu và danh mục quyền

- [x] 1.1 Tạo types cho response chung, summary/detail, pagination, payload, trạng thái và catalog trong `features/packages/types`; đối chiếu từng trường với controller/DTO BE và xác minh `npm run build` không báo lỗi kiểu.
- [x] 1.2 Tạo services cho sáu thao tác API packages và GET system-permissions bằng Axios client hiện có; kiểm tra đường dẫn, HTTP method, payload và việc bóc `data` qua kiểm thử hoặc request quan sát được trên môi trường phát triển.
- [x] 1.3 Thay `permission-mock.ts` trong ma trận bằng catalog API, nhóm theo `groupCode`, giữ thứ tự, hỗ trợ chọn quyền/nhóm/tất cả và trạng thái tải/lỗi/thử lại; xác minh mã chọn không trùng và catalog lỗi không cho lưu form.

## 2. Danh sách, tìm kiếm và phân trang

- [x] 2.1 Nối `/packages` với GET danh sách thay `samplePackages`; hiển thị loading, empty, error và thử lại; xác minh không còn nội dung “dữ liệu minh họa” khi mở trang.
- [x] 2.2 Nối ô tìm theo mã hoặc tên (`search`) và bộ lọc `status`, đưa trang về 1 và bỏ chọn cũ khi tiêu chí đổi; kiểm tra request gửi đúng tham số kết hợp và response cũ không ghi đè tiêu chí mới.
- [x] 2.3 Nối pagination với `pagination` từ BE, chọn tất cả chỉ trên trang hiện tại, định dạng ngày ISO và hiển thị tổng số; xác minh trang đầu/cuối/không có kết quả và điều hướng đúng.
- [x] 2.4 Bỏ điều khiển sort cục bộ không tương ứng với API, hiển thị thứ tự BE trả; xác minh không còn thao tác làm người dùng hiểu nhầm rằng toàn danh sách được sắp xếp.

## 3. Tạo gói và xem chi tiết

- [x] 3.1 Nối form tạo với POST packages, map `maxUsers`, `description` và `permissionCodes`, thêm validation khớp DTO; xác minh tạo thành công cập nhật danh sách, tạo lỗi giữ form và hiển thị lỗi trường/409.
- [x] 3.2 Khi chọn mã gói `ACTIVE` hoặc `INACTIVE`, dùng `id` gọi GET detail trước khi mở modal; gói `ACTIVE` chỉ xem với mọi trường cấu hình và công tắc quyền bị vô hiệu hóa; xác minh tập quyền hiện đúng và 404 không mở modal bằng dữ liệu summary.

## 4. Cập nhật và trạng thái

- [x] 4.1 Nối lưu form sửa với PUT đầy đủ trường và quyền, hỗ trợ xóa mô tả/quyền; xác minh thành công giữ `INACTIVE`, 400/409 giữ input và danh sách không nhận dữ liệu chưa lưu.
- [x] 4.2 Bổ sung thao tác đổi trạng thái qua PATCH `:id/status` chỉ gửi `{status}`; xác minh ACTIVE↔INACTIVE, khóa gửi lặp, cập nhật danh sách sau thành công và giữ trạng thái cũ khi thất bại.

## 5. Xóa gói

- [x] 5.1 Chỉ cho chọn gói `INACTIVE` để xóa và sửa dialog xác nhận thành thao tác xóa thật; xác minh gói ACTIVE không được đưa vào danh sách xóa.
- [x] 5.2 Nối xóa các gói đã chọn qua một `DELETE /packages/bulk`, dùng `count` để báo kết quả và tải lại danh sách, điều chỉnh trang nếu cần; xác minh 409/404 không bị coi là thành công và thao tác xóa nhiều cho kết quả từng phần rõ ràng.

## 6. Kiểm tra tích hợp

- [ ] 6.1 Chạy `npm run build` trong frontend; xác minh lại các luồng GET catalog, list/search/filter/page, POST, GET detail, PUT, PATCH, DELETE với BE và tài khoản SUPERADMIN trên môi trường phát triển.
- [ ] 6.2 Kiểm tra 401/403, mạng lỗi, request chậm và thao tác lặp trên UI; xác minh không có dữ liệu mock trong luồng thực, thông báo phù hợp và không ghi đè dữ liệu bởi response cũ.

Đã xác minh build, contract request bằng adapter, trạng thái form và bảng, DELETE tuần tự với kết quả từng phần (cách xóa trước khi chuyển sang `DELETE /packages/bulk`), thông báo 401/403/404/409/mạng lỗi/timeout, cùng 16 kiểm thử BE cho packages. Kiểm tra trực tiếp trên UI với session SUPERADMIN vẫn cần thực hiện; BE ở cổng 5000 trả 401 khi không có session.
