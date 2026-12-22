# Đặc tả thay đổi: Giao diện quản lý gói

## Purpose

Cho phép SUPERADMIN quản lý gói và tập quyền của gói trên giao diện bằng dữ liệu thực từ API hiện có, với phản hồi rõ ràng cho trạng thái tải và điều kiện nghiệp vụ.

## ADDED Requirements

### Requirement: Truy cập màn hình quản lý gói
Màn hình quản lý gói MUST chỉ hiển thị cho tài khoản có session hợp lệ và role SUPERADMIN theo cơ chế bảo vệ trang hiện có; mọi yêu cầu API MUST dùng session cookie hiện hành.

#### Scenario: SUPERADMIN truy cập
- **WHEN** SUPERADMIN đã đăng nhập mở `/packages`
- **THEN** giao diện tải dữ liệu quản lý gói qua API và hiển thị màn hình quản lý.

#### Scenario: Không đủ quyền
- **WHEN** người chưa đăng nhập hoặc tài khoản không có role SUPERADMIN mở `/packages`
- **THEN** cơ chế bảo vệ trang hiện có ngăn truy cập nội dung quản lý gói.

### Requirement: Hiển thị danh mục quyền hệ thống
Giao diện MUST tải danh mục từ `GET /api/v1/system-permissions` để hiển thị quyền theo nhóm và thứ tự trả về; tập quyền chọn trong form MUST chỉ dùng các mã từ danh mục đã tải.

#### Scenario: Tải danh mục thành công
- **WHEN** SUPERADMIN mở form tạo hoặc sửa và API danh mục trả dữ liệu
- **THEN** giao diện hiển thị tên nhóm, tên quyền và trạng thái chọn theo dữ liệu API, không dùng danh mục mẫu.

#### Scenario: Danh mục tải thất bại
- **WHEN** API danh mục thất bại
- **THEN** giao diện hiển thị lỗi và không cho gửi form có tập quyền chưa được xác minh.

#### Scenario: Chọn quyền
- **WHEN** SUPERADMIN bật hoặc tắt một quyền, một nhóm hoặc tất cả nhóm
- **THEN** danh sách `permissionCodes` phản ánh đúng tập mã được chọn, không có mã trùng.

### Requirement: Liệt kê, tìm và lọc gói
Giao diện MUST lấy danh sách từ `GET /api/v1/packages`, gửi các tham số `page`, `items_per_page`, `status`, `search` phù hợp và hiển thị số lượng theo metadata trả về.

#### Scenario: Tải trang đầu
- **WHEN** SUPERADMIN mở `/packages`
- **THEN** giao diện hiển thị trang đầu của danh sách gói từ API cùng tổng số gói và trạng thái tải phù hợp.

#### Scenario: Chọn số dòng mỗi trang
- **WHEN** SUPERADMIN chọn 5 (mặc định), 25, 50 hoặc 100 dòng mỗi trang
- **THEN** danh sách tải lại từ trang 1 với `items_per_page` tương ứng và bỏ lựa chọn cũ.

#### Scenario: Tìm theo mã hoặc tên và lọc trạng thái
- **WHEN** SUPERADMIN nhập mã hoặc tên gói, hoặc chọn trạng thái
- **THEN** danh sách được tải lại với `search` hoặc `status` tương ứng, các bộ lọc kết hợp được với nhau và trang trở về 1.

#### Scenario: Chuyển trang
- **WHEN** SUPERADMIN chọn trang trước, trang sau hoặc số trang hợp lệ
- **THEN** giao diện gửi `page` tương ứng và dùng `hasPrevious`, `hasNext`, `totalPages` từ API để hiển thị điều hướng.

#### Scenario: Không có kết quả
- **WHEN** API trả `items` rỗng và `total` bằng 0
- **THEN** giao diện hiển thị trạng thái không có gói, tổng số bằng 0 và không cho chuyển đến trang không tồn tại.

#### Scenario: Tải danh sách thất bại
- **WHEN** API danh sách thất bại
- **THEN** giao diện hiển thị lỗi và cho phép thử tải lại, không trình bày dữ liệu mẫu như dữ liệu thật.

### Requirement: Tạo gói
Giao diện MUST gửi `POST /api/v1/packages` với `code`, `name`, `description` tùy chọn, `maxUsers` nguyên dương và `permissionCodes` là mảng mã quyền đã chọn.

#### Scenario: Tạo thành công
- **WHEN** SUPERADMIN gửi form hợp lệ và API trả 201
- **THEN** giao diện thông báo thành công, đóng form và tải lại danh sách để hiển thị gói đã lưu.

#### Scenario: Form không hợp lệ
- **WHEN** mã gói, tên hoặc giới hạn người dùng không đáp ứng ràng buộc của API
- **THEN** giao diện chặn gửi form và chỉ ra trường cần sửa.

#### Scenario: API từ chối tạo
- **WHEN** API trả lỗi dữ liệu, quyền không hợp lệ hoặc mã gói trùng
- **THEN** giao diện hiển thị lỗi, giữ form và giá trị người dùng đã nhập để sửa hoặc thử lại.

### Requirement: Xem chi tiết gói
Giao diện MUST cho mở modal chi tiết của cả gói `ACTIVE` và `INACTIVE`, tải `GET /api/v1/packages/:id` trước khi điền dữ liệu vào modal vì danh sách gói không chứa `permissionCodes`.

#### Scenario: Tải chi tiết thành công
- **WHEN** SUPERADMIN chọn mã của một gói `ACTIVE` hoặc `INACTIVE`
- **THEN** form hiển thị thông tin và tập quyền thực tế của gói theo API chi tiết.

#### Scenario: Xem gói ACTIVE
- **WHEN** API chi tiết trả về gói `ACTIVE`
- **THEN** modal vẫn mở để xem thông tin và quyền, nhưng mọi trường cấu hình và công tắc quyền đều bị vô hiệu hóa, không có thao tác lưu thay đổi.

#### Scenario: Chi tiết không còn tồn tại
- **WHEN** API chi tiết trả 404
- **THEN** giao diện hiển thị lỗi, không mở modal bằng dữ liệu từ danh sách và làm mới danh sách.

### Requirement: Cập nhật gói đủ điều kiện
Giao diện MUST dùng `PUT /api/v1/packages/:id` để thay toàn bộ trường cấu hình và tập quyền; chỉ gói `INACTIVE` mới được phép sửa và lưu cấu hình, còn backend quyết định cuối cùng về điều kiện không có tenant tham chiếu.

#### Scenario: Cập nhật thành công
- **WHEN** SUPERADMIN gửi form sửa hợp lệ cho gói `INACTIVE` không có tenant sử dụng và API trả 200
- **THEN** giao diện thông báo thành công, đóng form và tải lại danh sách; trạng thái gói vẫn `INACTIVE`.

#### Scenario: Gói đang ACTIVE
- **WHEN** SUPERADMIN mở chi tiết gói `ACTIVE`
- **THEN** giao diện cho xem modal nhưng vô hiệu hóa mọi trường cấu hình và công tắc quyền, không cho gửi PUT.

#### Scenario: Backend từ chối cập nhật
- **WHEN** API trả 409 vì gói đã ACTIVE, được tenant sử dụng hoặc mã trùng
- **THEN** giao diện giữ form, hiển thị lỗi và không tự thay đổi dữ liệu hiển thị thành dữ liệu chưa lưu.

#### Scenario: Xóa mô tả và quyền
- **WHEN** SUPERADMIN xóa mô tả và bỏ chọn toàn bộ quyền của gói đủ điều kiện rồi lưu
- **THEN** request gửi `description` rỗng hoặc null theo hợp đồng API và `permissionCodes: []`; giao diện phản ánh kết quả đã lưu sau khi tải lại.

### Requirement: Thay đổi trạng thái gói
Giao diện MUST cung cấp thao tác đổi trạng thái qua `PATCH /api/v1/packages/:id/status` với duy nhất `status` là `ACTIVE` hoặc `INACTIVE`.

#### Scenario: Xác nhận trước khi đổi
- **WHEN** SUPERADMIN bấm công tắc trạng thái
- **THEN** hộp thoại hỏi xác nhận; hủy thì không gửi yêu cầu.

#### Scenario: Đổi trạng thái thành công
- **WHEN** SUPERADMIN xác nhận trạng thái mới và API trả 200
- **THEN** giao diện thông báo thành công và làm mới danh sách.

#### Scenario: Đổi trạng thái thất bại
- **WHEN** API đổi trạng thái thất bại
- **THEN** công tắc trở về trạng thái đã lưu và giao diện hiển thị lỗi.

### Requirement: Xóa gói đã chọn
Giao diện MUST dùng một request `DELETE /api/v1/packages/bulk` với `{ selectedIds }` cho các gói được chọn; chỉ gói `INACTIVE` mới được đưa vào thao tác xóa, còn backend kiểm tra điều kiện tenant tham chiếu.

#### Scenario: Xóa một gói thành công
- **WHEN** SUPERADMIN xác nhận xóa gói `INACTIVE` và API trả 200
- **THEN** giao diện thông báo thành công và tải lại danh sách.

#### Scenario: Xóa nhiều gói
- **WHEN** SUPERADMIN xác nhận xóa nhiều gói `INACTIVE`
- **THEN** giao diện gửi một request, dùng `count` trả về để nêu số gói đã xóa và số gói chưa xóa, rồi tải lại danh sách.

#### Scenario: Gói không đủ điều kiện xóa
- **WHEN** gói đang `ACTIVE`, hoặc `count` nhỏ hơn số gói đã chọn vì có gói không còn đủ điều kiện
- **THEN** gói `ACTIVE` không chọn được; giao diện không coi các gói còn lại là đã xóa và giữ hộp thoại với thông báo kết quả một phần.

### Requirement: Phản hồi thao tác và dữ liệu đồng nhất
Giao diện MUST vô hiệu hóa thao tác đang gửi, giữ dữ liệu người dùng nhập khi lưu thất bại, cập nhật danh sách sau thao tác thành công và tránh hiển thị kết quả của yêu cầu cũ thay cho bộ lọc hoặc trang mới.

#### Scenario: Gửi lặp
- **WHEN** một thao tác tạo, sửa, đổi trạng thái hoặc xóa chưa hoàn tất
- **THEN** giao diện không gửi thêm cùng thao tác do người dùng bấm lặp.

#### Scenario: Đổi bộ lọc nhanh
- **WHEN** người dùng thay đổi tìm kiếm hoặc bộ lọc trong khi request cũ chưa hoàn tất
- **THEN** giao diện chỉ hiển thị kết quả phù hợp với tiêu chí mới nhất.

#### Scenario: Session hết hạn
- **WHEN** API trả 401 hoặc 403 trong thao tác quản lý gói
- **THEN** giao diện hiển thị lỗi truy cập theo cơ chế hiện có và không xác nhận thao tác là thành công.
