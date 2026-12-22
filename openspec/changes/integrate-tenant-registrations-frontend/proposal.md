# Proposal: Tích hợp quản lý đăng ký gói tenant trên frontend

## Why

Backend đã cung cấp API `tenant-registrations`, nhưng SUPERADMIN chưa có giao diện để tạo và quản lý đăng ký gói. Frontend tenant hiện còn gửi `packageId` trong payload, trái với contract backend mới và khiến thao tác tạo, sửa tenant bị từ chối.

## What Changes

- Thêm trang riêng `/tenant-registrations` (mục `Quản lý gói thuê`) trong khu SUPERADMIN để xem danh sách, lọc theo trạng thái, tìm theo email tenant hoặc mã/tên gói, xem chi tiết, tạo đăng ký `PENDING`, đổi gói và xóa đăng ký `PENDING`.
- Dùng API đăng ký để liệt kê, xem, tạo và đổi gói; thêm `DELETE /api/v1/tenant-registrations/bulk` để xóa cứng nhiều đăng ký `PENDING` đã chọn. Giữ thao tác kích hoạt ban đầu qua `POST /api/v1/tenant-registrations/:id/active`.
- Tích hợp nâng gói `ACTIVE/HC_FREE` và hạ gói `ACTIVE/HC_PRO` qua endpoint chuyển gói; tải lại danh sách sau thành công và hiển thị lỗi từ backend.
- Modal chỉ có hai select Tenant và Gói dùng API danh sách hiện có với `status=ACTIVE`, lấy tối đa 100 mục mỗi lần; khi chọn gói, hiển thị mã, tên, mô tả và số người dùng tối đa ở dạng chỉ đọc.
- **BREAKING:** Bỏ `packageId` khỏi type và payload tạo, sửa tenant ở frontend để khớp API `/api/v1/tenants` hiện tại. Việc chọn hoặc đổi gói đi qua API đăng ký.
- Hiển thị trạng thái tải, rỗng, lỗi xác thực, validation, xung đột và kết quả thao tác theo các mẫu FE sẵn có.

## Capabilities

### New Capabilities

- `tenant-registration-management-ui`: SUPERADMIN quản lý đăng ký gói tenant qua giao diện và API backend hiện có; bao gồm việc giữ contract tenant không chứa `packageId`.

### Modified Capabilities

Không có capability đã đồng bộ vào `openspec/specs` cần sửa. Tài liệu change `integrate-tenant-management-frontend` đã được cập nhật theo contract không có `packageId`.

## Impact

- FE: route, sidebar và tiêu đề admin; trang mới và `src/features/tenant-registrations/{components,hooks,services,types}`; type và form tenant hiện có.
- API tiêu thụ: `GET`, `POST /api/v1/tenant-registrations`; `GET`, `PUT /api/v1/tenant-registrations/:id`; `DELETE /api/v1/tenant-registrations/bulk` với `{ selectedIds }`; tiếp tục dùng API tenant và package để chọn bản ghi có sẵn.
- Backend bổ sung `search` cho GET danh sách và bulk hard delete trong module `tenant-registrations`; không đổi schema dữ liệu, cơ chế session hoặc dependency.
