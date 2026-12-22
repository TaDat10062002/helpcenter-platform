# Đề xuất

## Vì sao

Backend đã có API quản lý user của tenant cho SUPERADMIN nhưng frontend chưa có trang `/users`. Cần nối các API này thành module quản lý user, giữ cấu trúc feature và cách quản lý state đang dùng ở các trang tenants, packages và registrations.

## Thay đổi

- Thêm trang `/users`, mục điều hướng `Quản lý user` và tiêu đề trong layout SUPERADMIN, dùng guard hiện có.
- Hiển thị danh sách user phân trang; tìm tên/email; lọc tenant và trạng thái theo hợp đồng backend.
- Thêm xem chi tiết, tạo, cập nhật tên/role, đổi trạng thái, đặt mật khẩu trực tiếp, xóa mềm và khôi phục về ACTIVE cho một hoặc nhiều user.
- Thêm bộ chọn tenant theo cursor (tenant ACTIVE và EXCEEDED), tải tiếp ngoài 100 bản ghi đầu; giữ tenant hiện tại khi xem/sửa kể cả tenant không có trong danh sách chọn. Role chọn từ danh sách role của tenant.
- Tách `features/users` thành components/hooks/services/types; state cục bộ theo mẫu trang trước, phân biệt tải đầu/cập nhật, chống response cũ và gửi lặp, báo lỗi theo mã lỗi.
- Tái sử dụng UI, React Hook Form, Axios client, cookie session và cơ chế lỗi có sẵn. Tài liệu change chỉ thuộc frontend.

## Khả năng

### Khả năng mới

- `tenant-user-management-ui`: Giao diện SUPERADMIN quản lý tài khoản tenant và chọn tenant bằng cursor, tuân thủ hợp đồng API users hiện có.

### Khả năng được sửa

Không sửa yêu cầu của capability hiện có. Route và menu mới sử dụng lại layout/guard của `superadmin-console`; không thay đổi hành vi quản lý hồ sơ cá nhân hoặc các module trước.

## Ảnh hưởng

- Frontend: `src/features/users/`, `src/pages/admin/users.tsx`, đăng ký route tại `src/router/index.tsx`, menu/tiêu đề tại `src/features/admin/components/admin-layout.tsx`.
- Tích hợp các API dưới `/api/v1/users` (gồm `bulk-delete`, `bulk-restore`), `GET /api/v1/tenants/active` và `GET /api/v1/tenants/:id/roles/cursor`. Giữ tên trường snake_case của user, createdAt/updatedAt và envelope của backend.
- Không sửa backend, endpoint, payload, state hoặc service của feature cũ; không đổi API client/guard dùng chung, không thêm thư viện hay store toàn cục.
- Ngoài phạm vi: quản lý SUPERADMIN, sửa email/avatar, chuyển user sang tenant khác, xóa cứng, mời qua email, thu hồi session khi đặt mật khẩu, xuất dữ liệu và mở rộng API backend. Không test database hoặc dùng Docker; kiểm chứng frontend bằng build và các luồng UI/request với dữ liệu mô phỏng hoặc API có sẵn.
