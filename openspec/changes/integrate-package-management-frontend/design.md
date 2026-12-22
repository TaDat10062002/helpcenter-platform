# Thiết kế: Tích hợp giao diện quản lý gói

## Bối cảnh

Xem `proposal.md` để biết lý do. FE hiện là React/Vite/TypeScript, dùng Axios client `src/lib/api.ts` với `/api/v1` và cookie session, `ProtectedRoute` kiểm tra SUPERADMIN, React Hook Form cho form và Sonner cho thông báo. Trang packages giữ `samplePackages` trong state; ma trận quyền dùng `permission-mock.ts`; tìm kiếm chưa nối state; phân trang luôn ở trang 1; thao tác tạo/sửa/xóa chỉ là bản xem trước. BE NestJS đã có toàn bộ endpoint, response chung `{ success, data, message }`, validation và điều kiện `INACTIVE`/không tenant cho PUT và DELETE.

## Mục tiêu / Ngoài phạm vi

**Mục tiêu:**

- Chuyển màn hình packages sang dữ liệu API, có luồng tải và lỗi rõ ràng.
- Giữ contract BE làm nguồn chân lý cho trạng thái, điều kiện sửa/xóa, quyền và phân trang.
- Giữ ranh giới feature: `services` gọi API, `types` mô tả contract và dữ liệu UI, `hooks` điều phối tải và thao tác, `components` hiển thị.

**Ngoài phạm vi:**

- Đổi backend, schema, quyền truy cập hay endpoint.
- Tạo tenant, gán gói cho tenant, thực thi quyền hoặc giới hạn số user.
- Sắp xếp toàn bộ danh sách theo trường khác: backend chỉ hỗ trợ thứ tự tạo mới nhất, chưa nhận tham số sort.

## Quyết định

### 1. Nguồn dữ liệu và ranh giới API

Tạo `packages.service.ts` và `system-permissions.service.ts` trong `features/packages/services`, dùng chung Axios client hiện có; service trả `data` sau khi bóc response chung. Định nghĩa kiểu riêng cho `PackageSummary`, `PackageDetail`, `PackageListResponse`, `Pagination`, `PackagePayload`, `CatalogItem`. Không đưa mock vào runtime. Tách service khỏi component giúp kiểm tra mapping và luồng thao tác mà không lặp endpoint trong UI. Phương án gọi Axios trực tiếp trong trang sẽ tạo nhiều chỗ xử lý response và khó giữ nhất quán.

| Endpoint | Dữ liệu gửi | Dữ liệu dùng |
|---|---|---|
| `GET /system-permissions` | Không có | Mảng `{code,name,description,groupCode,displayOrder}`; bỏ qua trường phụ nếu có |
| `GET /packages` | `page`, `items_per_page`, `status?`, `search?` | `{items,pagination}`; item là summary, không có `permissionCodes` |
| `POST /packages` | `code,name,description?,maxUsers,permissionCodes` | Detail vừa tạo |
| `GET /packages/:id` | UUID `id` | Detail có `permissionCodes` |
| `PUT /packages/:id` | Toàn bộ payload như POST | Detail đã sửa, vẫn `INACTIVE` |
| `PATCH /packages/:id/status` | `{status}` | Detail sau đổi trạng thái |
| `DELETE /packages/bulk` | `{selectedIds}` | `{count}` |

Không dựa vào `code` để định danh row, vì PUT có thể đổi mã. Dùng `id` cho React key, selection và mọi thao tác. Ngày từ BE là ISO; định dạng hiển thị `dd/MM/yyyy` ở UI, còn logic so sánh giữ ISO hoặc timestamp. `description: null` hiển thị rỗng. Form đổi `maxUser` thành `maxUsers`; với PUT, chuỗi mô tả rỗng được chuyển thành `null` để xóa rõ ràng. `permissionCodes` luôn là mảng, kể cả rỗng.

### 2. Danh sách, bộ lọc và phân trang

Trang giữ trạng thái `page`, `itemsPerPage` (mặc định 5; chọn được 5, 25, 50, 100), `status`, `search`, `items`, `pagination`, `loading/error`. Ô tìm kiếm có nhãn “Tìm theo mã hoặc tên gói”; debounce 400 ms để tránh request mỗi phím. Khi `status` hoặc `search` thay đổi, đưa `page` về 1, bỏ selection cũ và tải lại. Request mới bỏ qua kết quả request cũ để tránh ghi đè. Khi xóa làm trang hiện tại rỗng nhưng `total>0`, quay về trang hợp lệ cuối rồi tải lại.

Phân trang dùng `pagination.totalPages`, `hasPrevious`, `hasNext`, `total`; chọn tất cả chỉ chọn các row của trang hiện tại. Bộ lọc trạng thái gửi lên server thay vì lọc lại một trang cục bộ. BE sắp xếp theo `created_at desc`; bỏ điều khiển sort trên tiêu đề vì sort cục bộ một trang sẽ tạo ấn tượng sai về thứ tự toàn danh sách. Không thêm query sort không tồn tại ở BE.

### 3. Danh mục quyền và form

Tải danh mục khi mở form lần đầu, giữ trong state của trang/feature trong phiên truy cập. Nhóm bằng `groupCode` theo thứ tự phần tử từ API và giữ thứ tự `displayOrder` của từng quyền. Bảng nhãn nhóm ở FE chỉ phục vụ hiển thị (`user`, `role`, `category`, `section`, `article`, `review`, `media`, `settings`, `chatbot`); mã nhóm lạ hiển thị nguyên mã, không bỏ quyền. Tên quyền lấy từ BE. Khi danh mục lỗi, hiển thị thử lại và khóa nút lưu, tránh gửi danh sách quyền thiếu.

Nút tạo mở form rỗng. Mã của cả gói `ACTIVE` và `INACTIVE` đều mở được modal; trước khi mở, gọi detail bằng `id` để lấy quyền thực tế. Gói `ACTIVE` chỉ xem: mọi trường cấu hình và công tắc quyền đều bị vô hiệu hóa, không có nút lưu. Gói `INACTIVE` được sửa khi nối PUT ở bước tiếp theo. Trạng thái tải detail và lỗi 404 được thể hiện riêng. Form dùng validation phù hợp DTO: mã trim, chỉ chữ/số/gạch dưới, tối đa 100; tên trim không rỗng, tối đa 150; `maxUsers` nguyên dương; mã quyền duy nhất. BE tiếp tục xác nhận toàn bộ. Thành công mới đóng form và tải lại danh sách; thất bại giữ nguyên input và hiện toast theo mã lỗi. Ma trận quyền nằm ở `src/shared/components/permission-matrix` để form role dùng chung.

### 4. Đổi trạng thái và xóa

Mỗi row hiển thị trạng thái trong cột `Trạng thái` và một Switch bật/tắt ở cột cuối `Hành động`; hỏi xác nhận rồi gửi duy nhất `{status}` tới PATCH. Trạng thái mới hiển thị ngay, trở lại trạng thái cũ nếu API lỗi; khóa thao tác khi request đang chạy và tải lại danh sách sau thành công. Không cho sửa cấu hình trực tiếp khi row `ACTIVE`. Backend vẫn quyết định cuối cùng, vì trạng thái/tenant có thể thay đổi sau khi danh sách được tải.

Giữ tương tác chọn nhiều để xóa, nhưng chỉ cho chọn row `INACTIVE`; dialog xác nhận nêu đây là xóa thật. Gửi một `DELETE /packages/bulk` với mọi `id` đã chọn; backend bỏ qua gói không đủ điều kiện và trả `count`. Nếu `count` nhỏ hơn số đã chọn thì giữ hộp thoại, nêu số đã xóa và chưa xóa, và giữ các `id` còn trong trang sau tải lại. Không xóa khỏi UI theo suy đoán trước khi BE xác nhận. Không tự đưa gói ACTIVE về INACTIVE để xóa.

### 5. Lỗi, session và trạng thái thao tác

Tái sử dụng `ApiError`, `showError` và thông báo hiện có cho lỗi chung. Thông báo chọn theo mã lỗi `PACKAGE_*` trong `features/packages/errors` để người dùng biết mã trùng, gói đang ACTIVE hay có tenant. Một thao tác đang gửi vô hiệu hóa nút tương ứng; chỉ công tắc trạng thái cập nhật lạc quan (mục 4). 401/403 không được coi là thành công; guard hiện có tiếp tục bảo vệ route khi kiểm tra `/auth/me`.

## Rủi ro / Đánh đổi

- **Danh sách không có quyền** → Luôn GET detail trước khi sửa; không dùng dữ liệu quyền cũ từ mock hay từ summary.
- **Trạng thái hoặc tenant đổi giữa hai request** → Dựa vào 409 từ PUT/DELETE, giữ form hoặc selection và làm mới danh sách.
- **Xóa nhiều có thể chỉ xóa được một phần** → Dùng `count` để thông báo cụ thể; không biết gói nào bị bỏ qua cho tới khi danh sách tải lại.
- **BE không hỗ trợ sort toàn danh sách** → Bỏ điều khiển sort cũ để bảng phản ánh đúng thứ tự BE.
- **Mạng chậm hoặc đổi bộ lọc liên tục** → Bỏ qua response cũ, hiển thị loading, khóa thao tác gửi lặp.
- **Danh mục quyền không có tên nhóm riêng** → Dùng nhãn hiển thị cục bộ theo `groupCode`, vẫn giữ mã nhóm mới nếu BE mở rộng.

## Kế hoạch chuyển đổi

1. Tạo service/type/hook cho API và nối từng thao tác theo thứ tự trong `tasks.md`.
2. Bỏ tham chiếu mock và các thông báo “dữ liệu mẫu” khỏi UI khi luồng tương ứng đã có API.
3. Build FE và xác minh thủ công trên môi trường có BE, cookie session và cấu hình `VITE_API_BASE_URL` phù hợp. Nếu FE và BE khác origin, cấu hình `FRONTEND_ORIGIN`/CORS của môi trường phải cho phép cookie; không đổi contract vì việc này.
4. Có thể rollback FE về bản trước nếu triển khai gặp sự cố; change này không có migration dữ liệu.
