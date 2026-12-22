# Đề xuất: Tích hợp quản lý gói trên frontend

## Vì sao

Backend đã cung cấp API quản lý gói và danh mục quyền, nhưng màn hình `/packages` vẫn sử dụng dữ liệu mẫu: tạo không lưu, sửa và xóa chỉ thay đổi bộ nhớ, tìm kiếm và phân trang chưa hoạt động. Cần nối giao diện với hợp đồng API hiện có để SUPERADMIN quản lý gói thật từ một luồng nhất quán.

## Thay đổi

- Tải danh mục quyền hệ thống để hiển thị ma trận chọn quyền khi tạo và sửa gói.
- Tải danh sách gói từ backend, hỗ trợ tìm theo mã hoặc tên, lọc trạng thái và chuyển trang dựa trên metadata trả về.
- Tạo gói, xem chi tiết trước khi sửa, cập nhật gói đủ điều kiện, đổi trạng thái và xóa gói qua từng endpoint tương ứng.
- Hiển thị trạng thái tải, lỗi, kết quả thao tác và điều kiện nghiệp vụ do backend áp dụng; bỏ các thông báo và dữ liệu mẫu khỏi luồng vận hành.
- Giữ nguyên contract và nghiệp vụ của backend; không thêm API hay thư viện mới.

## Năng lực

### Năng lực mới

- `package-management-ui`: SUPERADMIN xem, tìm, lọc, phân trang và thực hiện các thao tác quản lý gói trên giao diện với dữ liệu từ backend.

### Năng lực được sửa đổi

Không có. Capability `superadmin-console` hiện có của FE đã quy định guard và mục điều hướng; change này bổ sung nghiệp vụ quản lý gói trong capability riêng mà không thay đổi yêu cầu đó.

## Ảnh hưởng

- Frontend: `src/pages/admin/packages.tsx`, `src/features/packages/{types,components,hooks,services}` và cách hiển thị lỗi hiện có; loại bỏ việc dùng `packages-mock.ts` và `permission-mock.ts` trong luồng thực. Kế thừa guard SUPERADMIN của `superadmin-console`.
- API tiêu thụ: `GET /api/v1/system-permissions`; `GET`, `POST /api/v1/packages`; `GET`, `PUT /api/v1/packages/:id`; `DELETE /api/v1/packages/bulk`; `PATCH /api/v1/packages/:id/status`.
- Tái sử dụng Axios client có `withCredentials`, React Hook Form, component UI và thông báo hiện có. Không thay đổi backend, schema dữ liệu hoặc phân quyền hiện hành.
