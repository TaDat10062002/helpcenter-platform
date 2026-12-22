# superadmin-console Specification

## Purpose

Cung cấp khu vực quản trị cho SUPERADMIN cùng các thao tác quản lý tài khoản cá nhân trong phiên làm việc.

## Requirements

### Requirement: Truy cập khu vực admin
Hệ thống MUST chỉ hiển thị khu vực admin cho session hợp lệ có role `SUPERADMIN` được cấp rõ ràng.

#### Scenario: Đăng nhập thành công với quyền SUPERADMIN
- **WHEN** người dùng đăng nhập thành công và danh tính session có role `SUPERADMIN`
- **THEN** hệ thống chuyển người dùng tới trang admin

#### Scenario: Không có quyền
- **WHEN** danh tính session có role khác `SUPERADMIN` hoặc role null
- **THEN** hệ thống không hiển thị khu vực admin và thông báo không có quyền

#### Scenario: Đăng nhập bằng tài khoản không phải SUPERADMIN
- **WHEN** đăng nhập đúng email và mật khẩu nhưng role khác `SUPERADMIN` hoặc null
- **THEN** hệ thống kết thúc session vừa tạo, ở lại trang đăng nhập và báo không có quyền

#### Scenario: Truy cập trực tiếp hoặc tải lại
- **WHEN** người dùng truy cập trực tiếp hoặc tải lại trang admin
- **THEN** hệ thống kiểm tra session và role trước khi hiển thị nội dung admin

#### Scenario: Phiên không hợp lệ
- **WHEN** session không tồn tại hoặc hết hạn khi truy cập admin
- **THEN** hệ thống chuyển người dùng tới trang đăng nhập

#### Scenario: Không thể kiểm tra session
- **WHEN** việc kiểm tra session thất bại do lỗi kết nối hoặc lỗi dịch vụ
- **THEN** hệ thống không hiển thị nội dung admin và thông báo lỗi để người dùng có thể thử lại

### Requirement: Kiểm tra dữ liệu đăng nhập
Form đăng nhập MUST kiểm tra email đúng định dạng và mật khẩu dài 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt trước khi gửi.

#### Scenario: Mật khẩu thiếu ký tự đặc biệt
- **WHEN** người dùng nhập mật khẩu không có ký tự đặc biệt rồi bấm đăng nhập
- **THEN** form báo lỗi ở ô mật khẩu và không gửi yêu cầu

### Requirement: Layout quản trị
Khu vực admin MUST có navbar, sidebar đóng mở được và các mục điều hướng cố định `Quản lý gói`, `Quản lý tenant`, `Quản lý gói thuê`, `Quản lý user`, `Quản lý role`.

#### Scenario: Đóng và mở sidebar
- **WHEN** SUPERADMIN sử dụng điều khiển sidebar
- **THEN** sidebar thay đổi giữa trạng thái đóng và mở và nội dung vẫn sử dụng được trên màn hình nhỏ

#### Scenario: Mở một mục điều hướng
- **WHEN** SUPERADMIN chọn một mục trong sidebar
- **THEN** trang tương ứng mở ra và mục đó được đánh dấu đang chọn

### Requirement: Cập nhật tên cá nhân
SUPERADMIN MUST có thể mở menu hồ sơ ở phía phải navbar và cập nhật tên của chính mình.

#### Scenario: Cập nhật thành công
- **WHEN** SUPERADMIN lưu tên hợp lệ
- **THEN** hệ thống lưu tên và hiển thị tên mới trong giao diện

#### Scenario: Cập nhật thất bại
- **WHEN** tên không hợp lệ hoặc yêu cầu cập nhật thất bại
- **THEN** hệ thống thông báo lỗi và không hiển thị tên như đã lưu thành công

### Requirement: Đổi mật khẩu và đăng xuất
Menu hồ sơ MUST cho phép SUPERADMIN đổi mật khẩu và đăng xuất.

#### Scenario: Đổi mật khẩu thành công
- **WHEN** SUPERADMIN đổi mật khẩu thành công bằng mật khẩu hiện tại
- **THEN** hệ thống thông báo thành công và chuyển tới trang đăng nhập do session hiện tại đã kết thúc

#### Scenario: Đổi mật khẩu thất bại
- **WHEN** mật khẩu hiện tại sai hoặc backend từ chối mật khẩu mới
- **THEN** hệ thống thông báo lỗi và không báo đổi mật khẩu thành công

#### Scenario: Độ dài mật khẩu mới
- **WHEN** mật khẩu mới ngắn hơn 10 hoặc dài hơn 128 ký tự
- **THEN** form báo lỗi và không gửi yêu cầu

#### Scenario: Đăng xuất thành công
- **WHEN** SUPERADMIN đăng xuất thành công
- **THEN** hệ thống chuyển tới trang đăng nhập và nội dung admin không còn truy cập được bằng session đã đăng xuất
