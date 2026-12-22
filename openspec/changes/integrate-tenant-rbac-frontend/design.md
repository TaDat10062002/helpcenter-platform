# Design

## Context

- Mẫu tham chiếu là feature `tenants`: page mỏng, `use-*-page` trả props cho toolbar/table/dialog, `use-*-list` quản lý tải dữ liệu, service dùng `api`, lỗi qua `shared/errors`.
- Controller SUPERADMIN dùng prefix `/tenants/:tenant_id`; body không được chứa `tenant_id`, field lạ bị từ chối.
- `GET .../permissions` thực tế trả `{ items, totalPermissions }` (theo service), khác ví dụ Swagger là mảng.
- `messages-by-code.ts` và `scripts/error-messages.test.mjs` đã tham chiếu `features/tenant-rbac/errors/`.

## Goals / Non-Goals

**Goals:** tuân thủ cấu trúc `components/ hooks/ services/ types/ errors/` trong `AGENTS.md`; dùng lại component sẵn có.

**Non-Goals:** UI cho tenant ADMIN; sửa backend; refactor component dùng chung sang `src/components`; dùng `roles/cursor` cho bảng role.

## Decisions

### Cấu trúc feature
`features/tenant-rbac/` gồm `types/index.ts`, `services/tenant-rbac.service.ts`, `errors/{error-codes,error-messages}.ts`, `hooks/{use-roles-list,use-roles-page,use-tenant-permissions,use-role-users}.ts`, `components/{roles-toolbar,roles-table,roles-list-error,role-form-dialog,delete-roles-dialog,role-users-dialog}.tsx`. Page `pages/admin/roles.tsx` chỉ ghép component.

### Service
Mọi hàm nhận `tenantId` làm tham số đầu, path được `encodeURIComponent`:

| Hàm | Request |
|---|---|
| `permissions` | `GET /tenants/:t/permissions` → `data.items` |
| `list` | `GET /tenants/:t/roles?page&items_per_page&search` |
| `listCursor` | `GET /tenants/:t/roles/cursor?items_per_page&cursor` (form user dùng để chọn role) |
| `findOne` / `create` / `update` | `GET /roles/:id`, `POST /roles`, `PATCH /roles/:id` (cùng prefix) |
| `deleteMany` | `DELETE .../roles`, body `{ ids }` → `{ deletedCount }` |
| `assign` / `unassign` | `POST .../roles/bulk-assign` / `bulk-unassign`, body `{ role_id, user_ids }` |

Bảng role phân trang theo `page` thay vì cursor để đồng nhất với các trang khác; mặc định 5 dòng, chọn được 5, 25, 50, 100.

### Trạng thái theo tenant
`tenantId` là state cục bộ của `use-roles-page`; nằm trong query key của list nên dữ liệu tenant cũ không được hiển thị (khác `use-tenants-list`: chỉ giữ `displayData` khi vẫn cùng tenant). Không đưa lên URL vì các trang hiện có không làm vậy.

### Tái sử dụng chéo feature
Import `TenantSelect`, `UserDialog` và `usersService.list` từ users; `PermissionMatrix` từ `src/shared/components/permission-matrix`. Chấp nhận phụ thuộc chéo thay vì sao chép; `users` đã import type từ `tenants`. Tập quyền tenant có cùng shape với `CatalogItem`.

### Form quyền
Khởi tạo từ `effectivePermissionCodes`. `permissionCodes` chỉ được gửi khi người dùng thay đổi lựa chọn, vì backend thay thế toàn bộ cấu hình và từ chối quyền ngoài phạm vi. Nếu `permissionCodes` có phần tử không hiệu lực thì hiện cảnh báo.

### Gán/gỡ user
Dialog có hai tab, cùng gọi `GET /users` với `tenant_id`, `search`, `page`, `items_per_page` (mặc định 100):

- "Assigned user": thêm `role_id` và `status` tùy chọn; có nút "Gỡ role".
- "Unassigned user": thêm `exclude_role_id` và `status=ACTIVE`; có nút "Gán role".

Lựa chọn được giữ khi chuyển trang (tối đa 100), xóa khi đổi tab, search, status hoặc số dòng mỗi trang. Cả hai nút đều hỏi xác nhận; số lượng trả về từ server là nguồn đúng. Sau thao tác thì tải lại danh sách user. User ADMIN bị bỏ khỏi bảng ở phía client.

## Risks / Trade-offs

- Cột "Role hiện tại" chỉ hiển thị code → role tenant trùng code với role hệ thống (ví dụ `EDITOR`) sẽ nhìn giống nhau.
- User ADMIN bị bỏ ở client sau khi server phân trang → tổng số có thể lớn hơn số dòng nhìn thấy.
- `TenantSelect` chỉ có tenant `ACTIVE` và `EXCEEDED` → không quản lý được role của tenant ngừng hoạt động.
- Dialog gán role có danh sách lọc riêng, tách khỏi trang users → đổi quy tắc hiển thị trạng thái phải sửa ở `features/users/user-utils.ts` để hai nơi khớp nhau.
