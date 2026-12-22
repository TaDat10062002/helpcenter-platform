# Công việc

Chỉ triển khai frontend. Không test database, không dùng Docker, không chạy migration. Xác minh bằng build và kiểm tra UI/request với API có sẵn hoặc dữ liệu mô phỏng; ghi rõ nguồn dữ liệu, kết quả thực tế và phần chưa xác minh trong `docs/tenant-user-management.md`. Không thêm framework/dependency mới.

## 1. Contract và cấu trúc feature

- [x] 1.1 Tạo `features/users` với components/hooks/services/types và type User, pagination, query, payload, form, props; đối chiếu đủ các trường snake_case, role nullable, createdAt/updatedAt với source BE, xác nhận không đưa mật khẩu vào type dữ liệu bảng.
- [x] 1.2 Thêm users service cho list/detail/create/PATCH/status/bulk-delete/bulk-restore/password và active-tenants service cho cursor, dùng api client, data.data, encodeURIComponent và AbortSignal GET; không đổi service/API client cũ.
- [x] 1.3 Ghi bảng contract và cấu trúc feature vào `docs/tenant-user-management.md`; tài liệu chỉ rõ PATCH một phần, restore ACTIVE, role null và mật khẩu không thu hồi session.

## 2. Trang, danh sách và bộ lọc

- [x] 2.1 Thêm `/users`, trang ghép component, menu/tiêu đề Quản lý user trong layout/guard hiện có; kiểm tra truy cập trực tiếp, reload và bị chặn khi thiếu session hoặc không phải SUPERADMIN, không sửa state/auth provider.
- [x] 2.2 Tạo useUsersList/useUsersPage theo mẫu registrations, page=1/items_per_page=5, pagination server, loading/refreshing/error/retry, request key và cleanup; kiểm tra response sai thứ tự, lỗi retry, giữ dữ liệu cũ khi refreshing nhưng khóa thao tác ghi, cùng trường hợp trang cuối bị rỗng.
- [x] 2.3 Thêm toolbar tìm tên/email debounce 400ms, status và tenant_id; kiểm tra request AND, bỏ trường trống, reset page=1.
- [x] 2.4 Thêm bảng tên/email/role/status/ngày tạo/cập nhật và trạng thái rỗng/lỗi; kiểm tra role null, thứ tự server và pagination; ghi checklist danh sách/bộ lọc cùng kết quả vào tài liệu feature.

## 3. Bộ chọn tenant cursor

- [x] 3.1 Tạo useActiveTenants và tenant-select riêng cho users với tải đầu/tải thêm, items_per_page=100, nextCursor/hasMore, loại trùng id và giữ lựa chọn; kiểm tra hơn 100 tenant, trang rỗng/cuối, lỗi tải tiếp rồi retry đúng cursor và click tải thêm lặp.
- [x] 3.2 Chặn request cũ khi đóng/reset bộ chọn, giữ tenant hiện tại ngoài danh sách chọn, nhãn từ cursor hoặc fallback ID; không gọi GET tenant cho từng dòng và không sửa ReferenceSelect cũ.
- [x] 3.3 Nối bộ chọn tenant với form và bộ lọc; đổi filter quay về trang 1; ghi checklist cursor/nhãn vào tài liệu feature.

## 4. Tạo, xem và sửa user

- [x] 4.1 Tạo form/dialog React Hook Form với GET chi tiết trước xem/sửa, DELETED chỉ đọc (ADMIN DELETED đổi được role); kiểm tra 404 không mở dữ liệu cũ, chi tiết role null và tenant hiện tại được giữ, label/focus/error phù hợp.
- [x] 4.2 Nối tạo name/email/password/tenant_id/role_id, trim tên/email và hạ chữ email, mật khẩu 10–128 không trim, có ô xác nhận; role tải theo tenant; payload không có avatar/status, chặn click lặp, thành công xóa form/reset bộ lọc và 409 giữ form với thông báo theo mã lỗi.
- [x] 4.3 Nối PATCH chỉ gửi name/role_id đã đổi, giữ role null nếu không đổi và chặn PATCH rỗng; lỗi giữ giá trị chưa lưu.
- [x] 4.4 Khóa ô tenant và email với user đã có, kèm lời giải thích không chuyển được sang tenant khác.
- [x] 4.5 Ghi checklist form/detail với payload đã loại thông tin nhạy cảm vào tài liệu feature; đối chiếu các lỗi email, thiếu gói, hạn mức và ADMIN theo mã lỗi backend.

## 5. Trạng thái, xóa, khôi phục và mật khẩu

- [x] 5.1 Nối ACTIVE/INACTIVE qua route status có xác nhận, chỉ hiển thị như đã lưu sau thành công và khóa gửi lặp; kích hoạt ADMIN gặp 409 giữ trạng thái cũ, DELETED không có thao tác status, tenant EXCEEDED khóa công tắc.
- [x] 5.2 Thêm xác nhận xóa mềm/khôi phục hàng loạt (tối đa 100, một user cũng dùng luồng này), quản lý busy/error/target; restore thành ACTIVE, lỗi giữ nguyên cả lô và báo trong dialog.
- [x] 5.3 Thêm dialog đặt mật khẩu riêng `{ newPassword }`, validation 10–128, xóa state khi đóng/thành công và không log/lưu bền vững; kiểm tra mở lại rỗng, không yêu cầu mật khẩu cũ, DELETED bị chặn, lỗi giữ dialog và thành công không đăng xuất SUPERADMIN hay hứa thu hồi session.
- [x] 5.4 Xác minh phản hồi 401/403/404/409/lỗi mạng và tải lại danh sách sau mutation, tách lỗi refresh khỏi ghi đã thành công; ghi checklist vòng đời/mật khẩu và giới hạn xác minh vào tài liệu feature mà không lưu mật khẩu hoặc bản băm.

## 6. Kiểm tra tích hợp trước bàn giao

- [x] 6.1 Chạy `npm run build`, kiểm tra luồng UI xuyên các thao tác tạo/xem/sửa/status/password/delete/restore với nguồn dữ liệu ghi rõ; xác nhận request đúng contract và trang tenants/packages/registrations cùng hồ sơ cá nhân giữ hành vi API/state cũ.
- [x] 6.2 Kiểm tra responsive, bàn phím, focus/dialog, label và thông báo lỗi trên toàn trang; rà soát docs/specs với kết quả thực tế, chạy `openspec validate integrate-tenant-user-management-frontend --strict` và ghi các giới hạn chưa kiểm chứng, không chạy test database/Docker.

Ghi nhận: mô tả công việc được cập nhật theo code hiện tại. Các phần đổi sau lần kiểm tra ban đầu (xóa và khôi phục hàng loạt, `role_id`, khóa chuyển tenant, trạng thái "Tạm khóa", số dòng mỗi trang) mới được đối chiếu bằng cách đọc code và chạy `tsc`, chưa kiểm lại trên trình duyệt.
