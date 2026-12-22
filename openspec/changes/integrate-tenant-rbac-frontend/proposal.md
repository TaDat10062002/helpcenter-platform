# Proposal

## Why

Backend đã có API RBAC theo tenant (`modules/platform/tenant-rbac`) nhưng frontend chưa có trang quản lý role. Ngoài ra `src/shared/errors/messages-by-code.ts` đang import `features/tenant-rbac/errors/error-messages` chưa tồn tại, nên feature này cần được bổ sung.

## What Changes

- Thêm trang `/roles` ("Quản lý role") trong khu vực SUPERADMIN, có mục điều hướng.
- Chọn tenant `ACTIVE` hoặc `EXCEEDED` rồi xem danh sách role của tenant đó, tìm kiếm và phân trang.
- Tạo, xem chi tiết, sửa role và cấu hình quyền trong phạm vi quyền của tenant.
- Xóa một hoặc nhiều role chưa được user nào sử dụng.
- Gán role cho user và gỡ role khỏi user của tenant ngay trên trang roles.
- Thêm mã lỗi và thông báo tiếng Việt cho `TENANT_RBAC_*`.

Ngoài phạm vi: giao diện cho tenant ADMIN (API `/tenant/...`), thay đổi backend, thay đổi trang users, packages, tenants.

## Capabilities

### New Capabilities

- `tenant-role-management-ui`: SUPERADMIN quản lý role, quyền của role và việc gán role cho user trong một tenant.

### Modified Capabilities

Không có.

## Impact

- Code mới: `src/features/tenant-rbac/`, `src/pages/admin/roles.tsx`.
- Code sửa: `src/router/index.tsx`, `src/features/admin/components/admin-layout.tsx`.
- Tái sử dụng: `TenantSelect` và `usersService.list` của feature users, `PermissionMatrix` dùng chung trong `src/shared/components`.
- API: `/tenants/:tenant_id/permissions`, `/tenants/:tenant_id/roles[...]`, `GET /users`.
- Không thêm dependency.
