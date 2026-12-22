# Công việc

## 1. Contract và khung module

- [x] 1.1 Đối chiếu trạng thái working tree trước khi sửa, tạo `features/tenants/{types,services,hooks,components}` theo cấu trúc packages mà không ghi đè thay đổi ngoài phạm vi; xác minh diff chỉ chứa file cần cho change.
- [x] 1.2 Định nghĩa kiểu tenant, payload, query, pagination và trạng thái form trong `features/tenants/types`; xác minh TypeScript khớp DTO và response của bảy API BE.
- [x] 1.3 Tạo `tenants.service.ts` với bảy phương thức qua Axios client hiện có; xác minh method, URL, query, payload, response `data` và ID mã hóa bằng kiểm tra request hoặc kiểm thử service có ý nghĩa.

## 2. Danh sách và truy cập

- [x] 2.1 Tạo hook danh sách với page, status, search, tải lại, trạng thái tải/lỗi và bảo vệ khỏi response cũ; loading lớn chỉ lần đầu, các lần tải lại giữ dòng cũ; xác minh GET mặc định không gửi status, tìm kiếm/lọc kết hợp và đổi bộ lọc về trang 1.
- [x] 2.2 Tạo toolbar, bộ lọc bốn trạng thái (`ACTIVE`, `INACTIVE`, `EXCEEDED`, `DELETED`), bảng và trạng thái rỗng/lỗi bằng UI hiện có; xác minh phân trang theo metadata BE, hiển thị dữ liệu thật và có thao tác thử lại.
- [x] 2.3 Tạo `useTenantsPage`, trang `pages/admin/tenants.tsx`, route `/tenants`, menu và tiêu đề admin; xác minh trang chỉ import component/gọi hook, route được guard SUPERADMIN và điều hướng hoạt động bằng bàn phím.

## 3. Chi tiết và form

- [x] 3.1 Nối GET tenant theo ID khi mở chi tiết và form; xác minh hiển thị đủ trường cho cả `ACTIVE`, `INACTIVE`, `DELETED`, và 404 không mở dữ liệu cũ.
- [x] 3.2 Bỏ phần chọn gói khỏi modal tenant; xác minh form chỉ hiển thị tên, email, slug; POST và PUT không gửi `packageId`.
- [x] 3.3 Nối form tạo qua POST và form sửa qua PUT đầy đủ ba trường, kiểm tra đầu vào và lỗi trường/409; xác minh cả tenant `ACTIVE` lẫn `INACTIVE` sửa được, `DELETED` chỉ xem, lưu thành công tải lại danh sách còn thất bại giữ input.

## 4. Trạng thái, xóa mềm và khôi phục

- [x] 4.1 Nối PATCH trạng thái chỉ gửi `{status}` cho tenant chưa xóa; xác minh `ACTIVE` ↔ `INACTIVE`, khóa gửi lặp và giữ trạng thái cũ khi API lỗi.
- [x] 4.2 Thêm checkbox chọn tenant chưa xóa, nút xóa khi có lựa chọn và dialog xác nhận; gọi `DELETE /tenants/bulk`, báo kết quả theo `count`, xác minh UI gọi đây là xóa mềm, sau thành công tenant biến khỏi danh sách mặc định và có trong bộ lọc `DELETED`.
- [x] 4.3 Nối POST restore cho tenant `DELETED`; xác minh tenant trở thành `INACTIVE`, không có thao tác sửa/đổi trạng thái/xóa lại khi còn `DELETED`, và lỗi không báo thành công.

## 5. Kiểm tra tích hợp

- [x] 5.1 Chạy `npm run build` trong frontend và kiểm tra diff; xác minh build thành công, không đổi backend hoặc logic packages và không ghi đè thay đổi sẵn có.
- [ ] 5.2 Xác minh trên môi trường có BE và session SUPERADMIN luồng đủ các API; kiểm tra 400/401/403/404/409, lỗi mạng, phân trang sau mutation và request chậm để xác nhận trạng thái UI đúng với response BE.
