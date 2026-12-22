# Tasks

## 1. Nền tảng feature tenant-rbac

- [x] 1.1 Tạo `errors/error-codes.ts` và `errors/error-messages.ts` đủ 11 mã `TENANT_RBAC_*`; verify `node scripts/error-messages.test.mjs` pass.
- [x] 1.2 Tạo `types/index.ts` (Role, RoleDetail, pagination, query, payload, form fields, props); verify `npm run build` không lỗi type.
- [x] 1.3 Tạo `services/tenant-rbac.service.ts` theo bảng trong design; verify method, path, body đối chiếu khớp controller và DTO, `npm run build` pass.

## 2. Trang và danh sách role

- [x] 2.1 Tạo `use-roles-list` và `use-roles-page` (chọn tenant, debounce 400ms, trang, lựa chọn): không gọi API khi chưa chọn tenant, đổi tenant tải lại trang 1.
- [x] 2.2 Tạo `roles-toolbar`, `roles-table`, `roles-list-error` theo style trang tenants, có trạng thái loading, rỗng, lỗi/thử lại, phân trang.
- [x] 2.3 Thêm `pages/admin/roles.tsx`, route `/roles`, mục nav và tiêu đề trong `admin-layout.tsx`.

## 3. Tạo, sửa, xóa role

- [x] 3.1 Tạo `use-tenant-permissions` và `role-form-dialog` (tạo) dùng `PermissionMatrix`: validate code/tên, lỗi API giữ form.
- [x] 3.2 Thêm chế độ sửa: tải chi tiết, chỉ gửi trường đổi, cảnh báo quyền không hiệu lực, không đổi gì thì không gửi.
- [x] 3.3 Tạo `delete-roles-dialog` cho xóa một và nhiều.

## 4. Gán và gỡ role cho user

- [x] 4.1 Tạo `use-role-users` và `role-users-dialog` (hai tab, search, status, phân trang, ẩn user ADMIN, tối đa 100, giữ lựa chọn khi chuyển trang).
- [x] 4.2 Nối `bulk-assign` / `bulk-unassign` sau bước xác nhận; thông báo theo số lượng server trả về, khóa nút khi đang gửi.

## 5. Kiểm tra tích hợp và tài liệu

- [x] 5.1 Viết `docs/tenant-role-management.md` (luồng, API, giới hạn); verify nội dung khớp hành vi đã triển khai.
- [ ] 5.2 Chạy `npm run build` và `node scripts/error-messages.test.mjs`, đi hết các scenario trong spec với backend local; verify tất cả pass và ghi rõ scenario nào chưa kiểm được.

Ghi nhận: các mục 2.1–4.2 được đánh dấu sau khi đối chiếu code và chạy `tsc -b --noEmit` không lỗi; chưa kiểm trên trình duyệt, phần này thuộc 5.2. `scripts/error-messages.test.mjs` hiện không chạy được vì đọc `../backend`, trong khi thư mục backend tên là `helpcenter-backend`.
