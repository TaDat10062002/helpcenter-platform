# Spec Delta

## Purpose

Cho phép SUPERADMIN quản lý đăng ký gói của tenant trên giao diện bằng dữ liệu từ API hiện có, đồng thời giữ thao tác tenant tương thích với contract backend mới.

## ADDED Requirements

### Requirement: Truy cập trang đăng ký gói
Hệ thống MUST cung cấp trang riêng `/tenant-registrations` và mục `Quản lý gói thuê` trong khu quản trị, chỉ hiển thị nội dung cho session có role `SUPERADMIN`.

#### Scenario: SUPERADMIN truy cập
- **WHEN** SUPERADMIN mở mục `Quản lý gói thuê` hoặc tải trực tiếp `/tenant-registrations`
- **THEN** trang tải dữ liệu đăng ký bằng session hiện hành.

#### Scenario: Không đủ quyền
- **WHEN** người không có session hợp lệ hoặc không có role SUPERADMIN mở `/tenant-registrations`
- **THEN** hệ thống không hiển thị nội dung quản lý đăng ký.

### Requirement: Liệt kê và lọc đăng ký
Giao diện MUST dùng `GET /api/v1/tenant-registrations` với `page`, `items_per_page`, `status` và `search` hợp lệ, hiển thị dữ liệu và metadata phân trang từ API. Bộ lọc trạng thái MUST hỗ trợ `PENDING`, `ACTIVE` và tất cả. Ô tìm kiếm MUST tìm theo email tenant hoặc mã/tên gói trên toàn bộ dữ liệu trước khi phân trang.

#### Scenario: Danh sách mặc định
- **WHEN** SUPERADMIN mở trang chưa chọn bộ lọc
- **THEN** giao diện hiển thị trang đầu của `items`, tổng số bản ghi, trạng thái, email tenant, mã/tên gói và điều hướng trang theo `pagination`.

#### Scenario: Lọc trạng thái và tìm email hoặc gói
- **WHEN** SUPERADMIN chọn trạng thái hoặc nhập email tenant, mã gói hay tên gói
- **THEN** giao diện gửi `status` và/hoặc `search`, trở về trang 1 và hiển thị kết quả tìm trên toàn bộ dữ liệu cùng tổng số phù hợp.

#### Scenario: Chọn số dòng mỗi trang
- **WHEN** SUPERADMIN chọn 5 (mặc định), 25, 50 hoặc 100 dòng mỗi trang
- **THEN** danh sách tải lại từ trang 1 với `items_per_page` tương ứng và bỏ lựa chọn cũ.

#### Scenario: Chuyển trang
- **WHEN** SUPERADMIN chọn trang còn tồn tại
- **THEN** giao diện gửi `page` tương ứng và dùng `hasPrevious`, `hasNext`, `totalPages` từ API.

#### Scenario: Danh sách rỗng hoặc lỗi
- **WHEN** API trả danh sách rỗng hoặc yêu cầu tải thất bại
- **THEN** giao diện hiển thị trạng thái rỗng hoặc lỗi kèm thao tác thử lại, không trình bày dữ liệu mẫu như dữ liệu thật.

### Requirement: Bộ chọn trong modal đăng ký
Modal MUST có hai select Tenant và Gói gọi API danh sách tương ứng với `page=1`, `items_per_page=100`, `status=ACTIVE`; danh sách lựa chọn mới MUST chỉ gồm tenant/gói `ACTIVE`. Modal MUST không có ô tìm kiếm hoặc nút phân trang. Khi chọn gói, giao diện MUST hiển thị mã, tên, mô tả và số người dùng tối đa ở dạng chỉ đọc.

#### Scenario: Mở bộ chọn
- **WHEN** SUPERADMIN mở bộ chọn tenant hoặc gói trong modal đăng ký
- **THEN** giao diện lấy tối đa 100 mục `ACTIVE` từ trang 1 của `GET /api/v1/tenants` hoặc `GET /api/v1/packages` bằng filter `status=ACTIVE` và không có điều khiển chuyển trang.

#### Scenario: Chọn gói và xem thông tin
- **WHEN** SUPERADMIN chọn một gói trong select
- **THEN** giao diện hiển thị mã, tên, mô tả và số người dùng tối đa của gói đó trong các trường chỉ đọc, không đưa các trường này vào payload tạo hoặc đổi gói.

#### Scenario: Xem hoặc sửa đăng ký hiện có
- **WHEN** SUPERADMIN mở đăng ký đã tồn tại
- **THEN** select Tenant hiển thị tenant hiện tại và bị khóa; select Gói bị khóa nếu đăng ký `ACTIVE`. Nếu giá trị hiện tại không nằm trong danh sách `ACTIVE` đã tải, modal vẫn hiển thị nó ở lựa chọn vô hiệu hóa để giữ ngữ cảnh.

### Requirement: Xem chi tiết đăng ký
Giao diện MUST lấy `GET /api/v1/tenant-registrations/:id` khi mở chi tiết và hiển thị `tenantEmail`, `status`, thời điểm tạo/cập nhật cùng `package.code`, `name`, `description`, `maxUsers` từ response.

#### Scenario: Chi tiết tồn tại
- **WHEN** SUPERADMIN chọn một đăng ký trong danh sách
- **THEN** giao diện hiển thị dữ liệu chi tiết mới nhất từ API, kể cả khi đăng ký `ACTIVE`.

#### Scenario: Chi tiết không còn tồn tại
- **WHEN** API chi tiết trả `404`
- **THEN** giao diện báo lỗi, không mở chi tiết cũ và tải lại danh sách.

### Requirement: Tạo đăng ký đang chờ
Giao diện MUST gửi `POST /api/v1/tenant-registrations` với đúng `tenantId` và `packageId` là UUID của bản ghi được chọn; kết quả tạo thành công MUST có trạng thái `PENDING`.

#### Scenario: Tạo thành công
- **WHEN** SUPERADMIN chọn tenant và gói tồn tại rồi gửi form
- **THEN** giao diện thông báo thành công, đóng form và tải lại danh sách.

#### Scenario: Thiếu hoặc sai dữ liệu
- **WHEN** thiếu lựa chọn bắt buộc hoặc API trả `400`
- **THEN** giao diện chỉ rõ lỗi, giữ lựa chọn để sửa và không báo thành công.

#### Scenario: Tenant đã có đăng ký
- **WHEN** API tạo trả `409` vì tenant đã có đăng ký
- **THEN** giao diện báo xung đột, giữ form và cho tải lại dữ liệu.

### Requirement: Đổi gói đăng ký đang chờ
Giao diện MUST gửi `PUT /api/v1/tenant-registrations/:id` chỉ với `{ packageId }` cho đăng ký `PENDING`; thao tác nâng/hạ cho `ACTIVE` dùng các endpoint riêng.

#### Scenario: Đổi gói thành công
- **WHEN** SUPERADMIN chọn gói khác cho đăng ký `PENDING` và API xác nhận
- **THEN** giao diện hiển thị gói mới, giữ trạng thái `PENDING` và tải lại danh sách.

#### Scenario: Đăng ký không còn sửa được
- **WHEN** API trả `404` hoặc `409` khi đổi gói
- **THEN** giao diện báo lỗi, không hiển thị gói mới như đã lưu và cho tải lại dữ liệu.

### Requirement: Nâng và hạ gói đăng ký ACTIVE
Giao diện MUST cho SUPERADMIN nâng gói với đăng ký `ACTIVE` dùng `HC_FREE` và hạ gói với đăng ký `ACTIVE` dùng `HC_PRO`, qua endpoint chuyển gói tương ứng, sau khi xác nhận trong modal. Sau thành công giao diện MUST tải lại danh sách; khi thất bại MUST hiển thị thông báo theo mã lỗi và không báo thành công.

#### Scenario: Nâng lên Pro
- **WHEN** SUPERADMIN chọn ngày bắt đầu, ngày kết thúc sau ngày bắt đầu rồi xác nhận lúc 14:35:20
- **THEN** request gửi `{ started_at, ended_at }` dạng ISO 8601 là hai ngày đã chọn, cùng giờ 14:35:20 theo múi giờ thiết bị.

#### Scenario: Ngày nâng gói không hợp lệ
- **WHEN** thiếu ngày hoặc ngày kết thúc không sau ngày bắt đầu
- **THEN** modal báo lỗi và không gửi yêu cầu.

#### Scenario: Hạ xuống Free
- **WHEN** SUPERADMIN xác nhận hạ gói
- **THEN** modal không hỏi ngày và request không có body.

#### Scenario: Chuyển gói thành công
- **WHEN** SUPERADMIN thực hiện thao tác phù hợp và API thành công
- **THEN** danh sách được tải lại và hiển thị gói mới.

#### Scenario: Điều kiện thay đổi trước khi gửi
- **WHEN** API từ chối thao tác do dữ liệu không còn đủ điều kiện
- **THEN** giao diện hiển thị lỗi và không báo thành công.

### Requirement: Xem và xóa cứng nhiều đăng ký đang chờ
Giao diện MUST đặt nút xem trên email tenant theo mẫu bảng tenant. Giao diện MUST chỉ cho chọn đăng ký `PENDING` để xóa và yêu cầu xác nhận trước khi gọi `DELETE /api/v1/tenant-registrations/bulk` với `{ selectedIds: string[] }`. Backend MUST chỉ xóa cứng các ID còn `PENDING` và trả `{ count }`; tenant và gói MUST được giữ nguyên.

#### Scenario: Chọn và xóa thành công
- **WHEN** SUPERADMIN chọn một hoặc nhiều đăng ký `PENDING`, xác nhận xóa và API trả `count` bằng số đã chọn
- **THEN** giao diện báo số bản ghi đã xóa, bỏ lựa chọn và tải lại danh sách.

#### Scenario: Một phần đăng ký không còn xóa được
- **WHEN** một số ID không tồn tại hoặc đã chuyển khỏi `PENDING` trước khi xóa
- **THEN** backend bỏ qua các ID đó, trả `count` thực tế; giao diện báo kết quả một phần và tải lại danh sách, không nhận rằng toàn bộ đã xóa.

#### Scenario: Dữ liệu chọn không hợp lệ
- **WHEN** body rỗng, chứa UUID sai hoặc ID trùng
- **THEN** API trả `400` và không xóa bản ghi nào.

### Requirement: Giữ contract tenant không chứa packageId
Giao diện MUST gửi `POST` và `PUT /api/v1/tenants` chỉ với `name`, `email`, `slug`; type tenant MUST không giả định response có `packageId`. Việc chọn hoặc đổi gói MUST dùng API đăng ký.

#### Scenario: Tạo tenant
- **WHEN** SUPERADMIN tạo tenant từ form hiện có
- **THEN** request không chứa `packageId` và thao tác tạo vẫn hiển thị kết quả backend.

#### Scenario: Sửa tenant đã có đăng ký
- **WHEN** SUPERADMIN sửa tên, email hoặc slug của tenant đã có đăng ký
- **THEN** request tenant không chứa `packageId` và đăng ký gói được giữ nguyên.

### Requirement: Giữ kích hoạt ban đầu
Giao diện MUST giữ luồng kích hoạt đăng ký `PENDING` qua `POST /api/v1/tenant-registrations/:id/active`. Chỉ `HC_PRO` MUST hiển thị và yêu cầu hai ngày hợp lệ; `HC_FREE` MUST ẩn ô ngày và gửi `{}`. Kết quả có ngày null MUST hiển thị “Không áp dụng”.

#### Scenario: Kích hoạt gói Pro
- **WHEN** SUPERADMIN chọn hai ngày, ngày kết thúc sau ngày bắt đầu, rồi bấm kích hoạt
- **THEN** request gửi `{ startedAt, endedAt }` là hai ngày đã chọn kèm giờ, phút, giây lúc bấm theo múi giờ thiết bị.

#### Scenario: Kích hoạt gói Free
- **WHEN** SUPERADMIN kích hoạt đăng ký `PENDING` dùng `HC_FREE`
- **THEN** modal không có ô ngày và request gửi `{}`.

#### Scenario: Ngày không hợp lệ
- **WHEN** thiếu ngày hoặc ngày kết thúc không sau ngày bắt đầu
- **THEN** modal báo lỗi, giữ ngày đã nhập và không gửi yêu cầu.

#### Scenario: Xem kết quả
- **WHEN** kích hoạt thành công
- **THEN** modal hiện đăng ký, tài khoản ADMIN cùng mật khẩu ban đầu và danh sách tải lại.
