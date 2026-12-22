# Đặc tả giao diện quản lý role của tenant

## Purpose

Cho SUPERADMIN quản lý role, cấu hình quyền và gán role cho user trong từng tenant thông qua API RBAC backend hiện có.

## ADDED Requirements

### Requirement: Truy cập trang roles
Giao diện MUST cung cấp `/roles` và mục `Quản lý role` trong khu vực SUPERADMIN, được bảo vệ bằng cơ chế session/role hiện có.

#### Scenario: SUPERADMIN mở trang
- **WHEN** SUPERADMIN có session hợp lệ mở `/roles`
- **THEN** trang hiển thị trong layout quản trị với tiêu đề "Quản lý role".

#### Scenario: Không đủ quyền
- **WHEN** người chưa đăng nhập hoặc không phải SUPERADMIN mở `/roles`
- **THEN** cơ chế bảo vệ hiện có ngăn hiển thị nội dung.

### Requirement: Chọn tenant
Mọi thao tác role MUST thực hiện trong một tenant được chọn từ danh sách tenant `ACTIVE` và `EXCEEDED`. Khi chưa chọn tenant, giao diện MUST NOT gọi API role và MUST NOT cho tạo role.

#### Scenario: Chưa chọn tenant
- **WHEN** trang vừa mở
- **THEN** hiển thị hướng dẫn chọn tenant, nút tạo bị vô hiệu hóa.

#### Scenario: Đổi tenant
- **WHEN** người dùng chọn tenant khác
- **THEN** danh sách tải lại từ trang 1, xóa từ khóa và lựa chọn cũ, không hiển thị dữ liệu của tenant trước.

### Requirement: Danh sách role
Danh sách MUST hiển thị code, tên, mô tả, ngày tạo và ngày cập nhật, phân trang theo metadata của server, mặc định 5 dòng và chọn được 5, 25, 50 hoặc 100 dòng mỗi trang. Tìm kiếm theo code hoặc tên MUST có debounce 400ms, tối đa 150 ký tự, và quay về trang 1.

#### Scenario: Tìm kiếm
- **WHEN** người dùng nhập từ khóa
- **THEN** sau 400ms danh sách trang 1 được lọc theo từ khóa trong tenant đang chọn.

#### Scenario: Rỗng hoặc lỗi
- **WHEN** API trả danh sách rỗng hoặc lỗi
- **THEN** hiển thị trạng thái rỗng, hoặc thông báo lỗi tiếng Việt kèm nút thử lại.

### Requirement: Tạo role
Form tạo MUST yêu cầu code và tên, cho nhập mô tả và chọn quyền (có thể không chọn quyền nào). Code MUST được trim, viết hoa, bắt đầu bằng chữ cái, chỉ gồm A-Z, 0-9, `_`, tối đa 100 ký tự và khác `ADMIN`, `SUPERADMIN`. Tên tối đa 150 ký tự.

#### Scenario: Tạo thành công
- **WHEN** gửi form hợp lệ
- **THEN** role được tạo, thông báo thành công và danh sách về trang 1 không có từ khóa.

#### Scenario: Trùng code
- **WHEN** server báo code đã tồn tại
- **THEN** hiển thị thông báo lỗi, giữ form và dữ liệu đã nhập.

### Requirement: Quyền trong phạm vi tenant
Form MUST chỉ cho chọn các quyền thuộc tập quyền của tenant, nhóm theo module. Khi không tải được tập quyền, form MUST NOT cho lưu và MUST cho thử lại.

#### Scenario: Tenant không có quyền nào
- **WHEN** tập quyền của tenant rỗng
- **THEN** form báo tenant chưa có đăng ký gói và vẫn lưu được role không quyền.

### Requirement: Xem và sửa role
Mở role MUST tải chi tiết mới nhất và đánh dấu các quyền đang có hiệu lực. Khi lưu, giao diện MUST chỉ gửi trường đã thay đổi; nếu quyền thay đổi thì gửi toàn bộ tập quyền đã chọn.

#### Scenario: Chỉ đổi tên
- **WHEN** người dùng đổi tên rồi lưu
- **THEN** cấu hình quyền của role được giữ nguyên.

#### Scenario: Không thay đổi
- **WHEN** lưu mà không đổi gì
- **THEN** không có request cập nhật nào được gửi.

#### Scenario: Quyền ngoài phạm vi tenant
- **WHEN** role có quyền đã cấu hình nhưng không còn hiệu lực
- **THEN** form cảnh báo rằng thay đổi quyền sẽ loại bỏ các quyền đó khỏi cấu hình.

#### Scenario: Role không còn tồn tại
- **WHEN** server báo không tìm thấy role
- **THEN** hiển thị lỗi và tải lại danh sách.

### Requirement: Xóa role
Giao diện MUST cho xóa một hoặc nhiều role đã chọn sau hộp thoại xác nhận, coi lô xóa là toàn bộ thành công hoặc toàn bộ thất bại.

#### Scenario: Xóa thành công
- **WHEN** xác nhận xóa các role chưa được sử dụng
- **THEN** thông báo số role đã xóa, bỏ lựa chọn và tải lại trang hợp lệ.

#### Scenario: Role đang được dùng
- **WHEN** một role trong lô đang được user ở bất kỳ trạng thái nào sử dụng
- **THEN** không role nào bị xóa và thông báo yêu cầu gỡ hoặc đổi role của user trước.

### Requirement: Chọn user để gán hoặc gỡ role
Mỗi role MUST có thao tác quản lý user với hai tab, đều có tìm kiếm và phân trang. "Assigned user" hiển thị user đang giữ role kèm trạng thái, lọc được theo trạng thái. "Unassigned user" hiển thị user đang hoạt động chưa có role này kèm role hiện tại. User ADMIN MUST NOT hiển thị trong danh sách này.

#### Scenario: Xem user chưa có role
- **WHEN** mở tab "Unassigned user"
- **THEN** chỉ có user đang hoạt động không giữ role đang mở, kể cả user đang giữ role khác.

#### Scenario: Đổi tab
- **WHEN** đang chọn user rồi chuyển sang tab khác
- **THEN** lựa chọn được bỏ và danh sách tải từ trang 1.

#### Scenario: Tìm user đã xóa còn giữ role
- **WHEN** ở tab "Assigned user" lọc theo trạng thái đã xóa
- **THEN** user đã xóa hiển thị và có thể gỡ role.

### Requirement: Gán và gỡ role hàng loạt
Giao diện MUST cho gán hoặc gỡ role đang mở cho tối đa 100 user đã chọn sau khi xác nhận và báo đúng số user thực sự thay đổi, kể cả khi bằng 0.

#### Scenario: Gán thành công
- **WHEN** xác nhận gán role cho các user đã chọn, gồm cả user đang giữ role khác
- **THEN** các user chuyển sang role này, thông báo số user được gán và cập nhật danh sách user.

#### Scenario: Gỡ gặp user giữ role khác
- **WHEN** lô gỡ có user đang giữ role khác
- **THEN** không user nào bị thay đổi và hiển thị thông báo xung đột.

### Requirement: Phản hồi lỗi và thao tác đang chạy
Mọi mã lỗi `TENANT_RBAC_*` MUST có thông báo tiếng Việt. Trong khi một thao tác ghi đang chạy, giao diện MUST chặn gửi trùng.

#### Scenario: Xung đột đồng thời
- **WHEN** server báo thay đổi đồng thời
- **THEN** hiển thị thông báo yêu cầu thử lại và không tự động gửi lại.
