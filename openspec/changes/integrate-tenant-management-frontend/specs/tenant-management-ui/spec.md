# Đặc tả thay đổi: Giao diện quản lý tenant

## Purpose

Cho phép SUPERADMIN xem và quản lý vòng đời tenant bằng dữ liệu từ các API hiện có, với phản hồi rõ ràng cho trạng thái tải, lỗi và từng thao tác.

## ADDED Requirements

### Requirement: Truy cập màn hình tenant
Hệ thống MUST cho SUPERADMIN có session hợp lệ truy cập `/tenants` từ khu vực admin và MUST bảo vệ màn hình bằng cơ chế phân quyền hiện có.

#### Scenario: Truy cập hợp lệ
- **WHEN** SUPERADMIN mở mục `Quản lý tenant`
- **THEN** hệ thống mở `/tenants` và tải danh sách tenant bằng session hiện hành.

#### Scenario: Không đủ quyền
- **WHEN** người chưa đăng nhập hoặc không có role SUPERADMIN mở trực tiếp `/tenants`
- **THEN** hệ thống không hiển thị nội dung quản lý tenant.

### Requirement: Liệt kê và tìm tenant
Giao diện MUST lấy danh sách từ `GET /api/v1/tenants`, hỗ trợ `page`, `items_per_page`, `status`, `search` và dùng metadata phân trang của API.

#### Scenario: Danh sách mặc định
- **WHEN** SUPERADMIN mở màn hình không chọn bộ lọc trạng thái
- **THEN** giao diện hiển thị danh sách trả về từ API, không gồm tenant `DELETED`, cùng tổng số và điều hướng trang.

#### Scenario: Tìm và lọc
- **WHEN** SUPERADMIN tìm theo tên hoặc slug và chọn một trạng thái `ACTIVE`, `INACTIVE`, `EXCEEDED` hoặc `DELETED`
- **THEN** giao diện gửi `search` và `status` tương ứng, tải lại từ trang 1 và hiển thị kết quả kết hợp.

#### Scenario: Chọn số dòng mỗi trang
- **WHEN** SUPERADMIN chọn 5 (mặc định), 25, 50 hoặc 100 dòng mỗi trang
- **THEN** danh sách tải lại từ trang 1 với `items_per_page` tương ứng và bỏ lựa chọn cũ.

#### Scenario: Tải lại danh sách
- **WHEN** SUPERADMIN tìm kiếm hoặc một thao tác tạo, sửa, xóa thành công làm danh sách cần tải lại
- **THEN** giao diện giữ các dòng cũ cho tới khi có kết quả mới; loading lớn chỉ xuất hiện trong lần tải đầu.

#### Scenario: Trang trống hoặc lỗi
- **WHEN** API trả danh sách rỗng hoặc yêu cầu tải thất bại
- **THEN** giao diện hiển thị trạng thái rỗng hoặc thông báo lỗi kèm thao tác thử lại, không hiển thị dữ liệu mẫu như dữ liệu thật.

#### Scenario: Chuyển trang
- **WHEN** SUPERADMIN chọn trang hợp lệ
- **THEN** giao diện gửi `page` tương ứng và chỉ cho điều hướng theo metadata `pagination` của API.

### Requirement: Xem chi tiết tenant
Giao diện MUST lấy tenant bằng `GET /api/v1/tenants/:id` khi người dùng mở chi tiết, bao gồm tenant đã xóa.

#### Scenario: Xem tenant
- **WHEN** SUPERADMIN chọn một tenant trong danh sách
- **THEN** giao diện hiển thị tên, email, slug, trạng thái và thời điểm tạo/cập nhật từ API chi tiết.

#### Scenario: Chi tiết không còn tồn tại
- **WHEN** API chi tiết trả 404
- **THEN** giao diện báo lỗi, không mở chi tiết từ dữ liệu cũ và tải lại danh sách.

### Requirement: Tạo tenant
Giao diện MUST gửi `POST /api/v1/tenants` chỉ với `name`, `email`, `slug`; tenant mới theo trạng thái trả về từ API. Modal MUST chỉ hiển thị ba trường tên, email và slug.

#### Scenario: Tạo thành công
- **WHEN** SUPERADMIN gửi form hợp lệ và API xác nhận tạo
- **THEN** giao diện đóng form, thông báo thành công và tải lại danh sách.

#### Scenario: Dữ liệu không hợp lệ hoặc trùng
- **WHEN** form thiếu dữ liệu bắt buộc hoặc API trả 400/409
- **THEN** giao diện hiển thị lỗi thích hợp và giữ giá trị đã nhập để sửa.

### Requirement: Cập nhật thông tin tenant
Giao diện MUST dùng `PUT /api/v1/tenants/:id` để gửi toàn bộ `name`, `email`, `slug` cho tenant chưa bị xóa; request MUST không chứa `packageId` và modal MUST không có thao tác chọn gói. Thao tác này MUST không đổi trạng thái tenant.

#### Scenario: Lưu thay đổi
- **WHEN** SUPERADMIN lưu form hợp lệ của tenant chưa bị xóa
- **THEN** giao diện gửi đầy đủ payload, thông báo kết quả và tải lại danh sách sau khi API thành công.

#### Scenario: Tenant đã có gói
- **WHEN** SUPERADMIN sửa thông tin tenant đã có đăng ký gói
- **THEN** đăng ký gói giữ nguyên; đổi gói thực hiện ở trang đăng ký gói.

#### Scenario: API từ chối cập nhật
- **WHEN** API trả 400, 404 hoặc 409
- **THEN** giao diện giữ form và dữ liệu chưa lưu, hiển thị lỗi và không báo thành công.

### Requirement: Đổi trạng thái tenant
Giao diện MUST dùng `PATCH /api/v1/tenants/:id/status` với `status` chỉ là `ACTIVE` hoặc `INACTIVE` cho tenant chưa bị xóa.

#### Scenario: Xác nhận trước khi đổi
- **WHEN** SUPERADMIN bấm công tắc trạng thái
- **THEN** hộp thoại hỏi xác nhận; hủy thì không gửi yêu cầu.

#### Scenario: Vẫn vượt giới hạn user
- **WHEN** SUPERADMIN kích hoạt tenant và API trả trạng thái `EXCEEDED`
- **THEN** giao diện báo tenant vẫn vượt giới hạn người dùng của gói và hiển thị "Vượt giới hạn user".

#### Scenario: Đổi trạng thái thành công
- **WHEN** SUPERADMIN bật hoặc ngừng hoạt động tenant chưa bị xóa và API xác nhận
- **THEN** giao diện phản ánh trạng thái mới và tải lại danh sách.

#### Scenario: Đổi trạng thái thất bại
- **WHEN** API từ chối thao tác hoặc yêu cầu gặp lỗi
- **THEN** giao diện báo lỗi và không giữ trạng thái mới như đã lưu.

### Requirement: Xóa mềm tenant
Giao diện MUST cho chọn tenant chưa bị xóa bằng checkbox và hiện nút xóa khi có lựa chọn. Sau xác nhận, giao diện MUST gọi một request `DELETE /api/v1/tenants/bulk` với `{ selectedIds }`; thao tác MUST không được mô tả là xóa vĩnh viễn.

#### Scenario: Xóa thành công
- **WHEN** SUPERADMIN xác nhận xóa một tenant chưa bị xóa và API thành công
- **THEN** giao diện thông báo tenant đã chuyển thành `DELETED` và tải lại danh sách.

#### Scenario: Xóa thất bại
- **WHEN** API trả lỗi hoặc tenant đã bị xóa
- **THEN** giao diện báo lỗi và không coi thao tác là thành công.

#### Scenario: Xóa nhiều tenant có kết quả từng phần
- **WHEN** SUPERADMIN chọn nhiều tenant và `count` trả về nhỏ hơn số đã chọn
- **THEN** giao diện giữ hộp thoại, báo số đã xóa và chưa xóa, rồi tải lại danh sách theo bộ lọc hiện hành.

### Requirement: Khôi phục tenant
Giao diện MUST cho khôi phục tenant `DELETED` qua `POST /api/v1/tenants/:id/restore`.

#### Scenario: Khôi phục thành công
- **WHEN** SUPERADMIN chọn khôi phục tenant đã xóa và API thành công
- **THEN** giao diện thông báo tenant trở thành `INACTIVE` và tải lại danh sách.

#### Scenario: Khôi phục thất bại
- **WHEN** API trả lỗi hoặc tenant không ở trạng thái `DELETED`
- **THEN** giao diện báo lỗi và không hiển thị tenant như đã khôi phục thành công.
