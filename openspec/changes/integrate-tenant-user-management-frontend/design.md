# Thiết kế

## Bối cảnh

Xem proposal.md về mục đích và spec tenant-user-management-ui về hành vi. FE hiện chưa có users; router đăng ký các trang dưới ProtectedRoute/AdminLayout. Các trang trước dùng feature components/hooks/services/types, React state cục bộ, React Hook Form, Axios client có cookie và ApiError. useRegistrationsList phân biệt data/displayData/loading/refreshing/error qua khóa truy vấn; useTenantsPage có debounce 400ms, dialog và chống gửi lặp bằng ref.

Backend source tại `../helpcenter-backend/src/modules/platform/users`, `tenants` và `tenant-rbac` là hợp đồng tích hợp. Không chạy test database hay Docker.

Thiết kế cần được ghi vì có tích hợp users/tenant/auth dùng chung, dữ liệu mật khẩu, cursor và request bất đồng bộ; không chỉ thêm bảng tĩnh.

## Mục tiêu / Ngoài phạm vi

**Mục tiêu:** giữ ranh giới feature, dùng mô hình state đã có; tách trạng thái danh sách với bộ chọn tenant và form; mọi quyết định hạn mức/ADMIN tiếp tục do server xác nhận.

**Ngoài phạm vi:** không sửa service/state các feature cũ, auth provider, guard hoặc interceptor; không thêm thư viện, store toàn cục, cơ chế session hoặc backend; không sửa email, avatar hay chuyển tenant của user.

## Quyết định

### 1. Tổ chức và luồng dữ liệu

Tạo `src/features/users/` gồm `types/`, `errors/`, `services/users.service.ts`, `services/active-tenants.service.ts`, `hooks/use-users-list.ts`, `hooks/use-users-page.ts`, `hooks/use-active-tenants.ts`, cùng components toolbar/table/list-error/form/tenant-select/confirmation/password-dialog và dialog xóa, khôi phục hàng loạt. `src/pages/admin/users.tsx` chỉ ghép component và truyền props từ hook. Thêm route `/users` và menu/tiêu đề tại router/layout hiện có.

Chọn useState/useRef/useEffect cùng mẫu registrations thay vì Redux/Zustand hoặc hook dùng chung mới, vì dự án không có các dependency đó và người dùng muốn theo cấu trúc cũ. Không sửa hook cũ để ép tái sử dụng. Form dùng React Hook Form; kiểu dữ liệu form, query, response và props thuộc types của users.

### 2. Service và payload

Service dùng `api` trong `src/lib/api.ts`, bóc data.data, mã hóa ID và giữ AbortSignal cho các GET mới. Không thêm tiền tố /api/v1 vào đường dẫn service vì client đã có baseURL. Không sửa xử lý ApiError dùng chung.

| Lệnh | Đường dẫn service | Dữ liệu |
| --- | --- | --- |
| GET | /users | page, items_per_page, search, status, tenant_id |
| GET | /users/:id | Chi tiết kể cả DELETED |
| POST | /users | name, email, password, tenant_id, role_id |
| PATCH | /users/:id | Chỉ name/role_id thay đổi |
| PATCH | /users/:id/status | status ACTIVE/INACTIVE |
| POST | /users/bulk-delete | ids (tối đa 100) |
| POST | /users/bulk-restore | ids (tối đa 100) |
| PATCH | /users/:id/password | newPassword; response data.success |
| GET | /tenants/active | items_per_page=100, cursor tùy chọn; items/nextCursor/hasMore |
| GET | /tenants/:id/roles/cursor | items_per_page=100, cursor; gọi tới hết trang để lấy mọi role |

Không đổi snake_case thành camelCase trong request user. Response có avatar_url/tenant_id/role_id, role có thể null, createdAt/updatedAt. Mật khẩu chỉ tồn tại trong form gửi, không thuộc User hoặc dữ liệu bảng. Create không gửi avatar/status. PATCH so với chi tiết vừa lấy, bỏ trường không đổi; không gửi PATCH rỗng. Role null giữ nguyên khi không chủ động chọn role mới.

### 3. Danh sách và state

useUsersPage giữ page, itemsPerPage (mặc định 5; chọn được 5, 25, 50, 100), searchInput/search đã debounce 400ms, status, tenant_id, các dòng đang chọn và các mục tiêu dialog. Server trả metadata và thứ tự, không sort client. Đổi trang hoặc bộ lọc thì bỏ lựa chọn; đổi bộ lọc đưa page về 1. Create thành công xóa bộ lọc về mặc định, còn sửa/status/delete/restore tải lại theo bộ lọc hiện hành. Nếu page vượt totalPages, đưa về trang hợp lệ rồi tải lại.

useUsersList dùng khóa gồm mọi query và retryCount, giữ response trước làm displayData khi refreshing. Trong lúc refreshing vô hiệu hóa hành động ghi trên dòng và có chỉ báo cập nhật; khi lỗi không dùng dòng cũ làm dữ liệu thao tác. Cleanup các GET mới dùng AbortController và cờ/token chống response cũ. Không mang nguyên việc bỏ gọi abort trong hook cũ sang feature mới.

Trạng thái hiển thị "Tạm khóa" (LOCKED) được suy ra từ user ACTIVE không phải ADMIN của tenant EXCEEDED; backend không lưu trạng thái này trên user.

### 4. Tenant cursor và nhãn

Tách hook/cursor service riêng trong users thay vì sửa ReferenceSelect của registrations vốn đang lấy page=1/items_per_page=100. Mỗi lần tải tiếp gửi nguyên nextCursor, nối theo id, khóa tải lặp và giữ danh sách/lựa chọn khi tải tiếp lỗi; retry dùng cursor lỗi đó. Cleanup/reset không cho response cũ ghép vào chuỗi cursor mới. Không thêm search vào endpoint vì BE không hỗ trợ.

Bộ lọc và form create chọn tenant từ cùng danh sách ACTIVE và EXCEEDED. Form sửa hiển thị tenant hiện tại, kể cả ngoài danh sách, và khóa ô này với mọi role vì backend không cho chuyển tenant. Role chỉ tải sau khi có tenant; đổi tenant thì bỏ role đã chọn.

User API chỉ trả tenant_id. Bảng không có cột tenant. Form dùng nhãn từ các tenant đã tải, thiếu thì hiện ID; không phát sinh GET tenant riêng. Không cần sửa type response BE.

### 5. Thao tác, lỗi và mật khẩu

GET chi tiết trước mở form và xóa dữ liệu sửa khi đóng. DELETED chỉ đọc, trừ ADMIN DELETED được đổi role. Xóa và khôi phục dùng dialog hàng loạt, kể cả khi chỉ có một user; backend xử lý cả lô hoặc không xử lý gì. Đổi trạng thái có xác nhận và chỉ cập nhật sau response thành công vì server có thể từ chối ADMIN xung đột; công tắc bị khóa khi tenant EXCEEDED. Ref khóa gửi lặp kết hợp trạng thái busy để bảo vệ click nhanh; không đóng dialog đang gửi. Tải danh sách sau ghi thành công, không biến lỗi refresh thành lỗi của mutation đã commit.

Lỗi API hiển thị bằng toast theo mã lỗi trong `features/users/errors`, giữ form/target để sửa lại. Với 404 báo bản ghi mất và refresh; với 401/403 báo lỗi quyền/phiên theo cơ chế sẵn có, không thêm luồng session mới.

Mật khẩu kiểm tra 10–128 ký tự, không trim, không yêu cầu mật khẩu cũ. Backend yêu cầu 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt, nên mật khẩu qua được form vẫn có thể bị từ chối. Không log payload/lưu localStorage/URL; reset khi đóng và thành công, mở lần sau luôn rỗng. Thông báo mật khẩu mới dùng cho lần đăng nhập tiếp theo, không đăng xuất SUPERADMIN hoặc hứa thu hồi session của user. Backend tiếp tục quyết định hạn mức và điều kiện tenant/gói khi tạo/restore; không lấy sự hiện diện trong cursor làm dấu hiệu còn suất.

### 6. UI và xác minh

Theo cách trình bày bảng/toolbar/dialog của các trang trước, tái sử dụng component shadcn/ui sẵn có, dialog native như mẫu hiện hành, label và aria lỗi/focus rõ ràng. Không thêm framework test vì package.json FE hiện chỉ có dev/build/preview. Dùng build TypeScript/Vite cùng checklist có bằng chứng UI/request với API có sẵn hoặc response mô phỏng; không coi kiểm tra chưa chạy là đã đạt. Tài liệu kiểm tra dự kiến ở `frontend/docs/tenant-user-management.md`.

## Rủi ro / Đánh đổi

- [API thực tế chưa sẵn sàng hoặc migration chưa áp] → Chỉ kiểm tra frontend bằng dữ liệu mô phỏng khi cần, ghi rõ giới hạn; không tự chạy migration, test DB hoặc Docker.
- [Nhãn tenant không có trong response user] → Cache cục bộ nhãn từ cursor, fallback ID; không gọi hàng loạt hoặc sửa BE.
- [Form mật khẩu lỏng hơn backend] → Người quản trị chỉ biết sau khi gửi, với thông báo lỗi chung; cần chỉnh form ở change riêng.
- [Mật khẩu còn trong form đã đóng] → Reset ở mọi đường đóng/thành công; kiểm tra mở lại và không lưu vào state trang.
- [Response cũ hoặc thao tác trên dòng cũ] → Query key/cleanup, trạng thái refreshing, khóa mutation khi dữ liệu chưa xác nhận.
- [Form đang sửa thì role/status server thay đổi] → Server là nguồn quyết định, hiển thị 404/409 và cho tải lại; không chia request để vượt ràng buộc.

## Kế hoạch triển khai và quay lại

1. Bổ sung feature và route/menu trong FE, giữ các thay đổi ngoài phạm vi.
2. Chạy build và checklist luồng mới cùng các trang cũ; ghi rõ nguồn dữ liệu thật/mô phỏng và phần chưa xác minh.
3. Phát hành frontend theo quy trình dự án khi API users/cursor sẵn sàng. Quay lại bằng hoàn nguyên riêng code FE của change; không có migration dữ liệu FE.
