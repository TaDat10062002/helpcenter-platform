# Đề xuất: Tích hợp quản lý tenant trên frontend

## Vì sao

Backend đã có đầy đủ bảy API quản lý tenant nhưng khu vực SUPERADMIN trên frontend chưa có màn hình tương ứng. Cần một module FE theo cấu trúc `features/packages` để quản trị tenant bằng dữ liệu thực, bao gồm cả xóa mềm và khôi phục.

## Thay đổi

- Thêm màn hình `/tenants` và mục điều hướng `Quản lý tenant` trong khu vực SUPERADMIN.
- Hiển thị danh sách tenant có phân trang, tìm theo tên hoặc slug, lọc `ACTIVE`, `INACTIVE`, `EXCEEDED`, `DELETED` và xem chi tiết.
- Hỗ trợ tạo, thay thế thông tin, đổi trạng thái, xóa mềm và khôi phục tenant qua đúng bảy API hiện có.
- Tổ chức code trong `src/features/tenants/{components,hooks,services,types}` như module packages; trang chỉ import component và gọi hook điều phối.
- Hiển thị trạng thái tải, lỗi validation, lỗi xung đột và kết quả thao tác. Dùng client Axios, session guard và thư viện UI đã có.

## Năng lực

### Năng lực mới

- `tenant-management-ui`: SUPERADMIN quản lý toàn bộ vòng đời tenant trên giao diện bằng API backend hiện có.

### Năng lực được sửa đổi

Không có. Năng lực `superadmin-console` hiện có vẫn bảo vệ khu vực admin và giữ mục quản lý gói; màn hình tenant bổ sung trong năng lực riêng.

## Ảnh hưởng

- Frontend: `src/pages/admin/tenants.tsx`, `src/features/tenants/`, `src/router/index.tsx`, sidebar và tiêu đề trong `src/features/admin/components/admin-layout.tsx`.
- API tiêu thụ: `GET`, `POST /api/v1/tenants`; `GET`, `PUT /api/v1/tenants/:id`; `DELETE /api/v1/tenants/bulk`; `PATCH /api/v1/tenants/:id/status`; `POST /api/v1/tenants/:id/restore`. Modal tenant chỉ hiển thị tên, email và slug; request không chứa `packageId`.
- Không thay đổi backend, schema dữ liệu, quyền truy cập hoặc thêm dependency.
