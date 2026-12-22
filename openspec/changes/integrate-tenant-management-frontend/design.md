# Thiết kế: Giao diện quản lý tenant

## Bối cảnh

Xem `proposal.md` để biết lý do. FE dùng React, TypeScript, Axios client `src/lib/api.ts` với cookie session, `ProtectedRoute` cho SUPERADMIN, React Hook Form và các component UI có sẵn. `features/packages` là mẫu tổ chức hiện hành: trang chỉ lắp component và gọi hook; service bóc `{ success, data, message }`. BE trả tenant `{ id, name, email, slug, status, createdAt, updatedAt }`, danh sách có `items` và `pagination`. BE có bảy endpoint tenant; mặc định GET danh sách loại `DELETED`, còn GET theo ID vẫn tìm được tenant đã xóa. Working tree đang có các file `features/tenants` bị xóa và thay đổi ở packages; quá trình áp dụng cần bảo toàn mọi thay đổi không thuộc change này.

## Mục tiêu / Ngoài phạm vi

**Mục tiêu:**

- Giữ ranh giới module giống packages: `types` mô tả contract và dữ liệu UI, `services` gọi API, `hooks` điều phối state và thao tác, `components` hiển thị; file trang không chứa nghiệp vụ hoặc lệnh gọi API.
- Thực hiện đúng bảy contract tenant, bao gồm trạng thái `DELETED` và khôi phục về `INACTIVE`.
- Tái sử dụng guard, API client, thông báo và UI đã có, không phát sinh state toàn cục.

**Ngoài phạm vi:**

- Không thay đổi BE, endpoint, schema, quyền hoặc logic của module packages.
- Không quản lý gói của tenant ở màn hình này; việc đó thuộc trang đăng ký gói.

## Quyết định

### 1. Cấu trúc module và đường đi dữ liệu

Tạo `src/features/tenants/types/index.ts`, `services/tenants.service.ts`, `hooks/use-tenants-list.ts`, `hooks/use-tenants-page.ts` và các component cho toolbar, bảng, form chi tiết, xác nhận xóa, trạng thái lỗi. `src/pages/admin/tenants.tsx` chỉ gọi `useTenantsPage()` và truyền props cho component, như `pages/admin/packages.tsx`. Thêm route `/tenants`, mục sidebar và tiêu đề tại admin layout. Không gọi Axios trực tiếp từ component hoặc trang. Cách đặt tất cả state trong trang được loại vì sẽ phá vỡ ranh giới feature mà người dùng yêu cầu.

### 2. Contract API và form

`tenants.service.ts` có các phương thức tương ứng GET list, GET detail, POST, PUT, PATCH status, DELETE, DELETE bulk, POST restore (trang chỉ dùng DELETE bulk để xóa); đường dẫn ID được `encodeURIComponent`. List gửi `page`, `items_per_page`, `status?`, `search?`. Modal chỉ có ba trường tên, email và slug; POST và PUT gửi đúng ba trường này vì backend từ chối `packageId`. Form trim tên, chuẩn hóa email và slug thành chữ thường, kiểm tra email và slug dạng `a-z0-9` với dấu gạch nối giữa các đoạn; backend tiếp tục là nguồn xác nhận cuối cùng. `ACTIVE`, `INACTIVE` và `EXCEEDED` đều sửa được; `DELETED` chỉ xem và khôi phục.

Modal tenant không hiển thị gói hoặc thao tác chọn gói.

### 3. Danh sách và thao tác

Hook danh sách quản lý page, bộ lọc và tìm kiếm; tìm kiếm có debounce như packages. Đổi tiêu chí đưa page về 1. Dùng khóa request hoặc bỏ qua response cũ để kết quả cũ không ghi đè tiêu chí mới. Bảng dùng loading lớn chỉ ở lần tải đầu; khi tìm kiếm, đổi bộ lọc hoặc tải lại sau mutation, giữ dòng cũ cho tới khi response mới đến. Sau mutation thành công, tải lại danh sách và đưa page về trang hợp lệ nếu tổng số giảm. Bảng hiển thị các trường tenant và trạng thái, không thêm sort client cho danh sách phân trang server. Lọc `DELETED` là đường vào thao tác khôi phục; mặc định không gửi `status` để BE ẩn tenant đã xóa.

Đổi trạng thái hỏi xác nhận, hiển thị trạng thái mới ngay và trở lại trạng thái cũ nếu API lỗi. Khi kích hoạt mà backend trả `EXCEEDED`, trang báo tenant vẫn vượt giới hạn.

Xóa mềm áp dụng cho mọi tenant chưa xóa theo contract BE. Bảng cho chọn từng tenant chưa xóa hoặc tất cả tenant chưa xóa đang hiển thị; nút xóa chỉ xuất hiện khi có lựa chọn. Dialog xác nhận rõ đây là xóa mềm và liệt kê các tenant được chọn. FE gọi một `DELETE /tenants/bulk` và dùng `count` để báo kết quả từng phần. Bản ghi `DELETED` không có thao tác sửa, đổi trạng thái hay xóa lại. Khôi phục chỉ có ở `DELETED` và sau thành công hiển thị `INACTIVE`. Mỗi thao tác khóa gửi lặp, chỉ thông báo thành công sau response API.

### 4. Lỗi và quyền

Hiển thị toast theo mã lỗi `TENANT_*` trong `features/tenants/errors`: 409 cho email/slug trùng hoặc trạng thái không cho phép, 404 cho bản ghi mất, cùng lỗi mạng chung. Lỗi mutation giữ form hoặc trạng thái hiện có; sau lỗi xung đột có thể tải lại danh sách để phản ánh trạng thái mới từ BE. `ProtectedRoute` tiếp tục quyết định quyền xem màn hình; API vẫn có thể trả 401/403 khi phiên đổi giữa chừng và UI phải báo lỗi thay vì báo thành công. Dùng component shadcn/ui hiện có với label, focus bàn phím và trạng thái disabled khi đang gửi.

## Rủi ro / Đánh đổi

- **Email/slug đã thuộc tenant xóa mềm** → 409 từ BE vẫn được hiển thị; FE không suy đoán rằng giá trị có thể tái sử dụng.
- **Trạng thái tenant đổi giữa lúc mở form và lúc lưu** → xử lý 404/409, giữ input và tải lại dữ liệu cần thiết.
- **Response danh sách đến sai thứ tự** → bỏ qua response không còn khớp bộ lọc hiện tại.
- **Xóa nhiều có thể chỉ xóa được một phần** → dùng `count` và tải lại danh sách; khôi phục và đổi trạng thái theo từng tenant.

## Kế hoạch chuyển đổi

1. Bổ sung module tenants, route và sidebar trong FE, giữ mọi thay đổi hiện có ngoài phạm vi.
2. Kiểm tra build TypeScript/Vite và xác minh request, validation, trạng thái lỗi, khôi phục với BE có session SUPERADMIN.
3. Nếu cần quay lại, hoàn nguyên các thay đổi FE của change; không có migration dữ liệu.
