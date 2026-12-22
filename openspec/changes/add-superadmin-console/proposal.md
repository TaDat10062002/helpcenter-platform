# Proposal

## Why

Cần khu vực quản trị chỉ dành cho SUPERADMIN, có kiểm tra phiên và quyền truy cập. Khi đăng nhập bằng tài khoản không có quyền SUPERADMIN, hệ thống báo lỗi và chặn truy cập admin.

## What Changes

- Đưa SUPERADMIN đến trang admin sau khi đăng nhập; kiểm tra session và role khi truy cập hoặc tải lại trang.
- Thêm layout responsive với sidebar đóng mở, các mục điều hướng cố định, navbar và menu hồ sơ.
- Cho phép đổi tên, đổi mật khẩu và đăng xuất qua các API xác thực hiện có; đổi mật khẩu thành công yêu cầu đăng nhập lại.
- Từ chối truy cập admin với role khác hoặc null và thông báo không có quyền. Không thay đổi điều kiện đăng nhập chung của backend.
- Nghiệp vụ của từng trang (gói, tenant, gói thuê, user, role) nằm ở các change riêng.

## Capabilities

### New Capabilities

- `superadmin-console`: Truy cập khu vực quản trị, layout và thao tác tài khoản của SUPERADMIN.

### Modified Capabilities

Không có.

## Impact

- Frontend React: routing, session, layout và các form tài khoản; dùng API cookie hiện có `/auth/login`, `/auth/me`, `/auth/update-profile`, `/auth/update-password`, `/auth/logout`.
- Backend không đổi hợp đồng đăng nhập chung; các API nghiệp vụ tương lai phải tự kiểm tra quyền phía server.
- Change này thuộc OpenSpec của frontend; backend là dịch vụ tích hợp hiện có.

