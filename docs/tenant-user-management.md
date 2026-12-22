# Quyết định giao diện hiện tại

Form chi tiết user khóa tất cả trường và không có nút lưu. Form tạo vẫn hoạt động. Endpoint PATCH /api/v1/users/:id đã xóa; frontend không còn gọi endpoint này. Trạng thái, mật khẩu, xóa và khôi phục dùng thao tác riêng. Nội dung kiểm thử lịch sử bên dưới không còn áp dụng cho luồng sửa thông tin.

# Quản lý user của tenant trên frontend

Trường tenant bị khóa khi sửa mọi user, bất kể role. PATCH không gửi tenant_id; chỉ chọn tenant khi tạo user. Quy tắc này thay thế các mô tả và kết quả kiểm thử chuyển tenant bên dưới.

Trang `/users` dành cho SUPERADMIN, nằm trong ProtectedRoute/AdminLayout hiện có. Feature `src/features/users` tách components, hooks, services và types; không sửa API/state của các feature trước, không thêm dependency hay store toàn cục.

## Hợp đồng

Client dùng cookie session và base URL hiện có, bóc envelope `data.data`. ID trên đường dẫn được encode; GET users/detail/tenant cursor nhận AbortSignal.

| Lệnh | Đường dẫn tương đối | Query/body |
| --- | --- | --- |
| GET | `/users` | page=1, limit=5; search theo t?n/email, status, tenant_id; bỏ trường trống |
| GET | `/users/:id` | Chi tiết trước mở form, kể cả DELETED |
| POST | `/users` | name, email, password, tenant_id, role ADMIN/EDITOR; không avatar/status |
| PATCH | `/users/:id` | Chỉ name/email/role/tenant_id thay đổi từ form; không PATCH rỗng |
| PATCH | `/users/:id/status` | status ACTIVE/INACTIVE |
| DELETE | `/users/:id` | Xóa mềm, không body |
| POST | `/users/bulk-delete` | `{ ids: [...] }`, 1–100 UUID duy nhất; response `{ deletedCount }`; contract từ đặc tả backend |
| POST | `/users/:id/restore` | Không body, khôi phục ACTIVE và giữ tenant/role |
| PATCH | `/users/:id/password` | newPassword, data.success |
| GET | `/tenants/active` | limit=100, cursor nguyên nextCursor; items/nextCursor/hasMore |

User giữ tên trường `avatar_url`, `tenant_id`, `createdAt`, `updatedAt`; role có thể null. Type dữ liệu bảng không chứa mật khẩu. Role null được giữ nếu không chủ động đổi. Form không có avatar; trường không đổi bỏ khỏi PATCH. Bulk chỉ xóa mềm; không xóa cứng.

Tên trim, email trim/hạ chữ; mật khẩu 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt, không trim, không ghi log hay lưu bền vững. Đặt mật khẩu không yêu cầu mật khẩu cũ, không đăng xuất SUPERADMIN và không thu hồi session user; áp dụng cho lần đăng nhập tiếp theo.

Ngày lọc gửi nguyên YYYY-MM-DD, backend tính lịch Asia/Ho_Chi_Minh. Bộ lọc kết hợp AND; ngày sai/khoảng đảo và UUID tenant sai không được gửi. Nhãn tenant dùng dữ liệu cursor đã tải hoặc ID thật; form giữ tenant hiện tại ngoài ACTIVE. ADMIN khóa tenant theo role từ GET chi tiết. Backend quyết định điều kiện gói/hạn mức và ADMIN ACTIVE duy nhất; danh sách ACTIVE không đảm bảo còn suất.

## Xác minh

Tích hợp tạo/cập nhật đã đối chiếu DTO/controller backend và xác minh bằng service mock + UI Chromium. Xác nhận mật khẩu không gửi lên API; sửa chỉ gửi trường thay đổi.

Bulk delete: chọn user chưa DELETED trên trang (có chọn tất cả/indeterminate), xóa lựa chọn khi đổi bộ lọc/trang, xác nhận trước khi gửi một POST `/users/bulk-delete` với `{ ids }`. Thành công kiểm tra `deletedCount`, đóng dialog, xóa lựa chọn và refresh nền không hiện loading toàn bảng; lỗi giữ dialog/target và thông báo. Test mô phỏng đã kiểm tra chọn hai user, 409 không đổi dữ liệu, bấm lặp chỉ gửi một batch, payload đúng và thành công dọn lựa chọn. Service mock kiểm tra endpoint/body/envelope bulk bên cạnh create/update. Build đạt.

**Giới hạn backend:** tại thời điểm tích hợp, bulk endpoint mới được mô tả trong `backend/openspec/changes/add-tenant-user-management` (POST, ids 1–100, deletedCount, nguyên tử), chưa có trong `backend/src/modules/platform/users/users.controller.ts`/DTO. FE được nối theo đặc tả này; cần triển khai backend tương ứng trước khi dùng API thật. Không thêm/sửa backend trong phiên này, không chạy database/Docker/migration.

Danh sách dropdown tenant dùng các nút lựa chọn theo mẫu `tenant-status-filter`: mục cao h-10, rounded-lg, nền hover/đang chọn màu xanh nhạt, padding và shadow cùng mẫu. Khung dropdown và vùng cuộn không có border/ring bao quanh; focus bàn phím chỉ ở từng mục. Giữ khung 256px, lazy create/eager edit, cursor/loading; kiểm tra build và UI mô phỏng đạt.

Dropdown tenant có vùng popup cao cố định 256px: lần tải đầu giữ khung và spinner ở giữa, khi có dữ liệu chuyển sang danh sách cuộn trong cùng khung. Popup nằm trên lớp nổi nên không đẩy form; mở lên trên nếu thiếu chỗ phía dưới. Hỗ trợ đóng ngoài vùng chọn/Escape, điều khiển bằng bàn phím và trả focus về trường chọn. Chromium đã kiểm tra chiều cao popup/modal bằng nhau trước/sau response, xem ảnh `tenant-first-loading.png`; các luồng create/edit/cursor và build đạt.

Bộ chọn tenant phân biệt chế độ: create tải lazy khi mở select; edit tự tải danh sách ACTIVE khi mở modal, kể cả trường tenant bị khóa do ADMIN. Cả hai giữ loading tại trường và tenant hiện tại ngoài danh sách ACTIVE. Prop `loadOnMount` mặc định false nên bộ lọc tenant vẫn tải lazy.

Cập nhật form: nút Tạo user luôn mở được kể cả khi danh sách đang tải/lỗi; mở tạo hủy request chi tiết cũ để không thay nhầm form. UI không có trường avatar và helper PATCH không gửi avatar_url. Bộ chọn tenant chỉ tải khi người dùng bấm hoặc dùng phím mở lựa chọn, không tải khi mở form hay chỉ focus; loading hiển thị ngay tại trường. Đã bỏ nút tải tenant ACTIVE, vẫn giữ tải thêm/retry theo cursor. Không tự gọi API chi tiết tenant khi mở form. Kiểm tra Chromium đã đạt cho tạo trong lúc tải đầu, không có trường avatar, focus không gọi API, tương tác mới tải có loading, cursor/retry và đóng form hủy request cũ.

Khi mở chi tiết, không đặt loading/disabled cho hàng trong bảng và không chèn thông báo phía trên bảng. Ref request vẫn chặn click trùng. Kiểm tra Chromium với GET chi tiết chậm đã xác nhận hàng không disabled, tọa độ bố cục bảng giữ nguyên và hai click chỉ gửi một GET; build và các luồng UI mô phỏng đạt.

Đã đối chiếu và đưa cấu trúc UI bảng tenants sang users: khoảng cách từ toolbar, khung/vùng cuộn min-width 1040px, header, hàng h-16, badge, loading h-80 và footer phân trang. Bảng vẫn giữ sáu cột user, email nhỏ bên dưới tên, không có cột tenant. Kiểm tra Chromium so sánh computed style header User với Tenant (font, độ đậm, chữ hoa, giãn chữ, màu, chiều cao, padding, căn lề, nền và đường viền) đã đạt; build và kiểm tra luồng UI mô phỏng cũng đạt.

Loading bảng theo cách tenants: chỉ lần tải đầu hiển thị spinner ở giữa hàng cao h-80, giữ tối thiểu 600ms. Create/update/delete và các lần tải lại giữ hàng hiện tại cùng phân trang, không bật spinner toàn bảng. `refreshing` tách khỏi `loading`, chỉ dùng cho aria-busy và khóa thao tác trên dữ liệu cũ đến khi GET mới hoàn tất; lỗi tải lại vẫn được báo riêng. Dialog giữ trạng thái gửi/chặn gửi lặp. Cleanup hủy GET và timer để response cũ không ghi đè. Loading chi tiết user vẫn tách riêng.

Theo cập nhật UI: bảng không hiển thị UUID tenant, kể cả tooltip. Tenant có nhãn thì hiện tên/email từ dữ liệu đã tải; chưa có nhãn hiển thị `—`. Form và bộ lọc vẫn giữ định danh tenant như trước.

Bảng user dùng cùng bố cục với tenants/packages: tên user mở chi tiết bằng liên kết có icon mắt, email nhỏ bên dưới tên, không có cột tenant, badge trạng thái cùng màu, công tắc trạng thái và nút khôi phục cùng mẫu. Footer hiển thị số dòng/tổng và phân trang đánh số (tối đa năm số trang). Thêm checkbox và xác nhận bulk delete theo yêu cầu mới; giữ thao tác xóa đơn/khôi phục/mật khẩu.

UI đã được chỉnh theo trang tenants/packages: thanh tìm kiếm/trạng thái, nút bộ lọc và nút tạo xanh cùng hàng; tenant/ngày nằm trong popup Bộ lọc nâng cao. Popup có nút đóng, hỗ trợ Escape và giữ giá trị lọc khi đóng; các trường tiếp tục lọc trực tiếp như trước, không thêm bước áp dụng. Bảng dùng tiêu đề nền nhạt, nút biểu tượng có tên truy cập/title; dialog đồng bộ header, input và nút lưu. Không đổi service, payload hoặc hooks/state nghiệp vụ.

- `node scripts/verify-users-contract.mjs`: đã đạt kiểm tra mô phỏng chín lệnh service, encode ID, AbortSignal, body, envelope, ngày lịch/khoảng đảo, UUID, PATCH một phần, role null, khóa ADMIN, chuẩn hóa tên/email và giữ nguyên mật khẩu.
- Đối chiếu nguồn: `backend/src/modules/platform/users/dto/user.dto.ts`, `users.controller.ts` và `backend/docs/tenant-user-management.md`.
- `node scripts/verify-users-ui.mjs`: đã đạt kiểm tra Chromium headless qua Chrome DevTools Protocol, chạy với Vite tại `http://localhost:5179`. Toàn bộ API được chặn và trả response mô phỏng trong bộ nhớ; không gửi mutation đến backend thật. Không thêm framework/dependency. Trình duyệt mặc định dùng bản Chromium cài sẵn ở `%LOCALAPPDATA%/ms-playwright/chromium-1254/chrome-win64/chrome.exe`; có thể đặt `USERS_TEST_BROWSER` để đổi đường dẫn.

### Checklist danh sách và quyền

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Truy cập trực tiếp `/users`, reload, tiêu đề và menu | Đạt với identity SUPERADMIN mô phỏng; chưa đăng nhập chuyển `/login`, EDITOR bị chặn và không hiện bảng |
| Mặc định page=1/limit=5, không status; role null và fallback UUID tenant | Đạt; render theo response, không sắp xếp phía client |
| Metadata phân trang, trang cuối rỗng | Đạt; request trang 2 nhận totalPages=1 tự tải lại trang 1 |
| Search debounce 400ms, kết hợp toàn bộ bộ lọc, reset trang | Đạt; request cuối chứa search/status/tenant_id/bốn ngày, page=1 |
| Ngày sai, khoảng đảo, UUID sai | Đạt với kiểm tra hàm ngày lịch và UI khoảng đảo/UUID; không gửi giá trị sai |
| Refresh, response đến sai thứ tự, retry | Đạt; khóa toàn bộ nút trên dòng trong refresh, hủy GET cũ; response hiện tại được giữ; lỗi 503 ẩn bảng và cho thử lại |
| Lỗi mạng | Đạt với `Fetch.failRequest` mô phỏng mất kết nối; hiển thị lỗi và retry thành công |

### Checklist cursor và nhãn tenant

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| Hơn 100 tenant | Đạt; trang đầu 100, trang sau có một ID lặp và tenant 101; cuối cùng 101 lựa chọn duy nhất |
| Cursor nguyên trạng, lỗi trang sau và retry | Đạt; giữ `opaque+/=` và lựa chọn hiện tại, retry đúng cursor |
| Click tải thêm lặp | Được chặn bằng ref pending; kiểm tra hai click đồng bộ chỉ gửi một request |
| Đóng/reset khi request chưa xong, trang cuối rỗng | Đạt; kết quả cũ không nối vào danh sách mới rỗng, không còn nút tải thêm |
| Tenant hiện tại không ACTIVE/không lấy được nhãn | Đạt với tenant hiện tại không nằm trong ACTIVE, GET nhãn trả 404; giữ UUID và cho sửa thông tin |
| Không lấy nhãn từng dòng | Đối chiếu source/request: chỉ tra chi tiết tenant khi mở form; bảng dùng nhãn từ cursor/chi tiết hoặc UUID |

### Checklist form, vòng đời và mật khẩu

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| GET trước xem/sửa; 404 không mở dữ liệu dòng cũ | Đạt; thông báo lỗi và tải lại danh sách |
| Tạo, chuẩn hóa tên/email, không gửi avatar/status | Đạt; payload chỉ có name/email/password/tenant_id/role; mật khẩu giả lập là 10 dấu cách được giữ nguyên |
| PATCH riêng tên/xóa avatar, role null không tự đổi | Đạt; ví dụ an toàn `{ "name": "Nguyễn Bình", "avatar_url": null }`, không gửi trường không đổi |
| PATCH rỗng | Nút lưu bị khóa khi không thay đổi; helper kiểm tra payload rỗng đạt |
| Chuyển tenant cùng role | Đạt; một PATCH `{ "role": "ADMIN", "tenant_id": "44444444-4444-4444-8444-000000000002" }` |
| ADMIN hạ role trên form | Đạt; tenant vẫn disabled theo role gốc, không chia nhiều request |
| Email trùng kể cả DELETED, thiếu đăng ký/gói, hết suất, trùng ADMIN | Kiểm tra response 409 mô phỏng; giữ giá trị chưa lưu và thông báo server. Không kiểm chứng điều kiện database thật |
| Lỗi 400 theo field, 401/403/404 | Đạt; map lỗi name vào form; lỗi quyền/phiên/mất user hiển thị phù hợp |
| Đổi INACTIVE → ACTIVE và xung đột ADMIN | Đạt; 409 giữ INACTIVE; lần xác nhận thành công mới hiện ACTIVE |
| Xóa mềm, lọc DELETED, khôi phục | Đạt; user đã xóa chỉ đọc, không có status/password; restore 409 giữ DELETED/dialog; thành công ACTIVE giữ tenant/role |
| Gửi lặp, ghi thành công nhưng refresh lỗi | Đạt; hai submit đồng bộ chỉ gửi một PATCH; form đã đóng, danh sách báo lỗi riêng và retry được |
| Mật khẩu riêng, validation, lỗi và mở lại | Đạt; ngắn bị chặn, 409 giữ dialog, đóng/mở lại rỗng, thành công giữ SUPERADMIN trên trang và không gọi logout |
| Không lưu mật khẩu/bản băm | Source không log/persist; bằng chứng request thay giá trị password/newPassword bằng `[redacted]` |

### UI và hồi quy

- Chromium: không có exception JavaScript trong bộ kiểm tra. Focus ban đầu tên/email, Tab, Escape và trả focus về nút tạo đã đạt. Dialog dùng native `showModal`, khóa đóng/gửi khi busy; có label, lỗi field và focus lỗi server.
- Viewport 375×812 và 812×375: không tràn ngang toàn trang; bảng có vùng cuộn ngang, form cuộn trong dialog. Đã xem ảnh chụp desktop và form mobile.
- Bằng chứng cục bộ: `%TEMP%/helpcenter-users-evidence/users-mobile-form.png`, `users-desktop.png`, `requests-redacted.json`. Đây là artifact kiểm tra tạm, không thuộc source được commit.
- Đã smoke test render các trang tenants/packages/tenant-registrations với response mô phỏng. Đối chiếu diff: các service/hook/state/auth/guard/profile/API client cũ không thay đổi; router/layout chỉ thêm route/menu/tiêu đề users.
- `npm run build` (TypeScript/Vite), `git diff --check` và `openspec validate integrate-tenant-user-management-frontend --strict`: đã đạt. Vite có cảnh báo chunk trên 500 kB (bundle hiện tại khoảng 577 kB, gzip 172 kB); không chặn build.

Không chạy database/Docker/migration. Dữ liệu mô phỏng chỉ chứng minh hành vi frontend; không chứng minh phân quyền, transaction, hạn mức hoặc migration của backend trên môi trường thật. Chưa kiểm tra với API thật, trình đọc màn hình hay trình duyệt ngoài Chromium. Hồi quy các feature cũ dựa trên smoke test và diff, không phải kiểm thử đầy đủ mọi thao tác cũ.
# Cập nhật thao tác hàng loạt

Trang users dùng `POST /users/bulk-delete` và `POST /users/bulk-restore`, body `{ "ids": [...] }`, tối đa 100 UUID không trùng. Service FE đã bỏ hàm xóa mềm và khôi phục đơn. URL được API client gắn prefix `/api/v1` theo cấu hình hiện có.

Chọn checkbox ở từng dòng hoặc toàn trang. Nút “Xóa đã chọn” áp dụng cho user chưa xóa; “Khôi phục đã chọn” áp dụng cho user DELETED và khôi phục về ACTIVE. Bộ lọc “Đã xóa” giúp tìm các user cần khôi phục. Khi đổi trang/bộ lọc, lựa chọn được xóa để tránh thao tác vào dòng ẩn.

Bảng không còn nút xóa mềm/khôi phục theo dòng; giữ xem chi tiết, đổi trạng thái và đặt mật khẩu. Khôi phục trong chi tiết cũng dùng bulk-restore với một ID. Mỗi thao tác có dialog xác nhận, khóa gửi lặp khi đang xử lý; lỗi giữ dialog và lựa chọn, thành công bỏ lựa chọn và tải lại danh sách. Không tự tách batch hay gọi API đơn khi có lỗi.

Response tương ứng là `data.deletedCount` hoặc `data.restoredCount`. Backend kiểm tra quyền, trạng thái, gói, hạn mức và ADMIN ACTIVE; frontend hiển thị lỗi server, không tự bỏ qua user lỗi hoặc thay đổi tenant/role.

