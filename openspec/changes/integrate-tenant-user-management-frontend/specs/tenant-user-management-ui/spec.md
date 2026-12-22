# Đặc tả giao diện quản lý user của tenant

## Purpose

Cho SUPERADMIN quản lý tài khoản tenant qua API backend hiện có, với bộ lọc theo tenant và trạng thái, chọn tenant bằng cursor và phản hồi rõ ràng cho vòng đời tài khoản, hạn mức gói và xung đột ADMIN.

## ADDED Requirements

### Requirement: Truy cập trang users
Giao diện MUST cung cấp `/users` và mục `Quản lý user` trong khu vực SUPERADMIN, được bảo vệ bằng cơ chế session/role hiện có. Trang MUST không cấp quyền dựa trên dữ liệu user đang được quản lý.

#### Scenario: Mở trang hợp lệ
- **WHEN** SUPERADMIN có session hợp lệ mở mục Quản lý user hoặc truy cập trực tiếp `/users`
- **THEN** hệ thống hiển thị tiêu đề, tải danh sách và giữ layout quản trị hiện có.

#### Scenario: Không đủ quyền
- **WHEN** người chưa đăng nhập hoặc role không phải SUPERADMIN mở `/users`
- **THEN** cơ chế bảo vệ hiện có ngăn hiển thị nội dung quản lý.

### Requirement: Danh sách và phân trang user
Danh sách MUST lấy từ `GET /api/v1/users`, dùng `items` và `pagination` trả về. Trang đầu MUST dùng page=1 và items_per_page=5, chọn được 5, 25, 50 hoặc 100 dòng mỗi trang; thứ tự MUST theo server, mặc định không gửi status để loại DELETED. Bảng MUST hiển thị tên, email, role, trạng thái và ngày tạo/cập nhật.

#### Scenario: Danh sách mặc định
- **WHEN** mở users lần đầu
- **THEN** giao diện gửi page=1, items_per_page=5, hiển thị số dòng trên tổng số và điều hướng trang theo metadata từ backend.

#### Scenario: Không có dữ liệu hoặc trang cuối bị rỗng sau thao tác
- **WHEN** API trả danh sách rỗng hoặc tổng số trang nhỏ hơn trang hiện tại
- **THEN** giao diện hiển thị trạng thái rỗng phù hợp hoặc tải lại trang hợp lệ gần nhất, tối thiểu trang 1.

### Requirement: Tìm kiếm và lọc user
Giao diện MUST hỗ trợ search tên/email, status ACTIVE/LOCKED/INACTIVE/RETAINED/DELETED và tenant_id chọn từ danh sách tenant. Tìm kiếm MUST có debounce 400ms; đổi tiêu chí MUST quay về trang 1 và bỏ lựa chọn dòng. Các bộ lọc MUST kết hợp trong cùng request.

#### Scenario: Kết hợp các tiêu chí
- **WHEN** người quản trị chọn tenant, trạng thái và nhập tên/email
- **THEN** request danh sách chứa các tiêu chí đang áp dụng, bỏ trường trống và tải từ trang 1 khi tiêu chí thay đổi.

#### Scenario: User bị tạm khóa
- **WHEN** user ACTIVE không phải ADMIN thuộc tenant đang vượt giới hạn user
- **THEN** bảng hiển thị trạng thái "Tạm khóa" và user có trong kết quả lọc LOCKED.

### Requirement: Tính nhất quán khi tải danh sách
Giao diện MUST phân biệt lần tải đầu với cập nhật danh sách; response cũ MUST không ghi đè tiêu chí mới. Trong lúc cập nhật, dữ liệu cũ có thể hiển thị với chỉ báo cập nhật nhưng MUST khóa các thao tác ghi trên dữ liệu chưa được xác nhận. Lỗi tải MUST có thông báo và thử lại, không trình bày dữ liệu cũ như kết quả mới.

#### Scenario: Tìm kiếm nhanh và response đến sai thứ tự
- **WHEN** người quản trị đổi bộ lọc liên tiếp và response trước về sau
- **THEN** chỉ kết quả của tiêu chí hiện tại được dùng làm dữ liệu thao tác.

#### Scenario: Lỗi khi tải lại
- **WHEN** request danh sách thất bại
- **THEN** giao diện báo lỗi, cho thử lại và không cho thao tác trên các dòng cũ như dữ liệu đang hợp lệ.

### Requirement: Chọn tenant bằng cursor
Bộ chọn tenant MUST dùng `GET /api/v1/tenants/active` với items_per_page=100 và nút tải thêm theo nextCursor/hasMore. Tải tiếp MUST nối dữ liệu theo id duy nhất và giữ lựa chọn; lỗi MUST cho thử lại phần chưa tải mà không làm mất các lựa chọn đã tải. Giao diện MUST không suy ra điều kiện gói từ danh sách này, vốn gồm tenant ACTIVE và EXCEEDED.

#### Scenario: Tenant ngoài 100 dòng đầu
- **WHEN** còn hasMore và người quản trị tải thêm
- **THEN** giao diện gửi nguyên nextCursor, nối lựa chọn mới, không lặp id hoặc mất tenant đã chọn; hết dữ liệu thì không cho tải thêm.

#### Scenario: Request chọn tenant đã cũ
- **WHEN** bộ chọn bị đóng, khởi tạo lại hoặc request cũ về sau request mới
- **THEN** kết quả cũ không thay thế trạng thái chọn tenant hiện tại và không nối trùng trang.

### Requirement: Giữ tenant hiện tại và hiển thị định danh
Form MUST giữ tenant_id hiện tại khi xem/sửa user, kể cả tenant không xuất hiện trong danh sách chọn. Nhãn tenant MUST dùng tên/email khi đã có dữ liệu, còn thiếu MUST hiển thị ID thật.

#### Scenario: Sửa user của tenant không ACTIVE
- **WHEN** tenant của user không nằm trong danh sách chọn
- **THEN** form vẫn thể hiện tenant đang lưu, cho sửa thông tin không liên quan và không tự xóa hoặc thay tenant_id.

#### Scenario: Không lấy được nhãn tenant
- **WHEN** dữ liệu user chỉ có tenant_id và không lấy được tên tenant
- **THEN** form vẫn hiển thị ID thật, không chặn việc tải user và không hiển thị một tên suy đoán.

### Requirement: Chi tiết user và user đã xóa
Mở chi tiết/sửa MUST gọi `GET /api/v1/users/:id` trước khi đưa dữ liệu vào form. User DELETED MUST chỉ xem thông tin và có đường khôi phục; MUST không cho sửa tên, đổi trạng thái hoặc mật khẩu trước khi khôi phục. Riêng ADMIN DELETED MUST đổi được role.

#### Scenario: Chi tiết bị mất
- **WHEN** API chi tiết trả 404
- **THEN** giao diện báo user không còn truy cập được, không mở form từ dữ liệu dòng cũ và tải lại danh sách.

#### Scenario: Xem tài khoản đã xóa
- **WHEN** chọn user DELETED
- **THEN** giao diện hiển thị chi tiết ở chế độ chỉ đọc cùng thao tác khôi phục được xác nhận riêng.

#### Scenario: Đổi role của ADMIN đã xóa
- **WHEN** mở ADMIN DELETED và chọn role khác
- **THEN** giao diện gửi PATCH chỉ với role_id; tên vẫn bị khóa.

### Requirement: Tạo user
Form tạo MUST gửi `POST /api/v1/users` với name, email, password, tenant_id và role_id; không gửi avatar/status hoặc trường ngoài hợp đồng. Role MUST chọn từ danh sách role của tenant đã chọn. Tên MUST trim, email MUST trim/hạ chữ, mật khẩu MUST dài 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt, khớp ô xác nhận và không được trim. Tạo thành công MUST lấy trạng thái ACTIVE từ backend và tải lại danh sách.

#### Scenario: Tạo thành công
- **WHEN** dữ liệu hợp lệ và backend xác nhận tạo
- **THEN** giao diện đóng/xóa dữ liệu form, báo thành công và quay về trang 1 với bộ lọc được xóa như mẫu tạo ở các trang hiện có.

#### Scenario: Chọn role theo tenant
- **WHEN** người quản trị chọn hoặc đổi tenant trong form tạo
- **THEN** ô role bỏ lựa chọn cũ và liệt kê role của tenant đó cùng role hệ thống ADMIN; chưa chọn tenant thì ô role bị khóa.

#### Scenario: Backend từ chối mật khẩu
- **WHEN** mật khẩu đủ 10 ký tự nhưng backend trả 400 vì chưa đủ 12 ký tự hoặc thiếu loại ký tự
- **THEN** form giữ dữ liệu và hiển thị thông báo lỗi chung.

#### Scenario: Tenant đầy hoặc trùng ADMIN/email
- **WHEN** backend trả 409 vì tenant/gói không đủ điều kiện, hết suất, ADMIN ACTIVE hoặc email trùng
- **THEN** form giữ dữ liệu để sửa, hiển thị thông báo theo mã lỗi và không báo tạo thành công.

### Requirement: Cập nhật thông tin và role
Form sửa MUST dùng `PATCH /api/v1/users/:id` và chỉ gửi trường thay đổi trong name và role_id. Email MUST hiển thị nhưng không sửa được. Không thay đổi MUST không gửi PATCH rỗng. Role null hiện có MUST không bị tự đổi khi chỉ sửa tên.

#### Scenario: Chỉ sửa tên
- **WHEN** người quản trị chỉ đổi tên
- **THEN** payload chỉ chứa name đã trim, giữ email/role/tenant hiện tại.

#### Scenario: Lỗi validation
- **WHEN** backend trả 400 hoặc 409
- **THEN** form hiển thị thông báo theo mã lỗi, giữ dữ liệu chưa lưu và cho sửa lại.

### Requirement: Không chuyển user sang tenant khác
Khi xem hoặc sửa user, ô tenant MUST bị khóa với mọi role và form MUST giải thích user không chuyển được sang tenant khác.

#### Scenario: Sửa user
- **WHEN** người quản trị mở chi tiết một user bất kỳ
- **THEN** ô tenant hiển thị tenant hiện tại, bị khóa và có lời giải thích.

### Requirement: Đổi trạng thái user
User ACTIVE/INACTIVE MUST có thao tác đổi trạng thái qua `PATCH /api/v1/users/:id/status`. Giao diện MUST hỏi xác nhận và chỉ coi trạng thái mới là đã lưu sau thành công; DELETED MUST không được gửi qua route status.

#### Scenario: Tenant vượt giới hạn user
- **WHEN** user thuộc tenant EXCEEDED
- **THEN** công tắc trạng thái bị khóa kèm lý do.

#### Scenario: Kích hoạt ADMIN bị xung đột
- **WHEN** kích hoạt ADMIN INACTIVE và API trả 409 vì đã có ADMIN ACTIVE khác
- **THEN** trạng thái hiển thị vẫn là INACTIVE và thông báo lý do theo mã lỗi.

### Requirement: Xóa mềm và khôi phục user
Giao diện MUST cho chọn tối đa 100 user trên trang; xóa mềm qua `POST /api/v1/users/bulk-delete` và khôi phục qua `POST /api/v1/users/bulk-restore` với `{ ids }`, đều sau khi xác nhận. Khôi phục từ chi tiết user MUST dùng cùng luồng với một ID. Giao diện MUST không mô tả xóa mềm là xóa vĩnh viễn.

#### Scenario: Xóa thành công
- **WHEN** xác nhận xóa user chưa bị xóa và backend thành công
- **THEN** giao diện báo xóa mềm, tải lại danh sách; user có thể tìm lại bằng status=DELETED.

#### Scenario: Lựa chọn gồm cả user đã xóa và chưa xóa
- **WHEN** các user đang chọn có cả DELETED và chưa DELETED
- **THEN** trang có cả nút xóa và nút khôi phục, mỗi nút ghi số user áp dụng và chỉ xử lý nhóm của mình.

#### Scenario: Khôi phục bị từ chối
- **WHEN** tenant/gói không đủ điều kiện, hết suất hoặc trùng ADMIN ACTIVE làm API trả 409
- **THEN** không user nào trong lô được khôi phục, dialog vẫn mở với thông báo lỗi và không báo thành công.

### Requirement: Đặt mật khẩu trực tiếp
Giao diện MUST có dialog riêng gửi `{ newPassword }` qua `PATCH /api/v1/users/:id/password` cho user chưa DELETED, dài 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt, không yêu cầu mật khẩu cũ. Mật khẩu MUST không lưu bền vững hoặc ghi log, MUST được xóa khỏi state khi đóng/thành công. Giao diện MUST không tuyên bố session user đã bị thu hồi.

#### Scenario: Đặt mật khẩu thành công
- **WHEN** API xác nhận đặt mật khẩu
- **THEN** dialog đóng, xóa mật khẩu khỏi state, báo thành công và nêu mật khẩu áp dụng cho lần đăng nhập tiếp theo.

#### Scenario: Đóng hoặc gửi lỗi
- **WHEN** đóng dialog hoặc API từ chối yêu cầu
- **THEN** đóng dialog xóa trường mật khẩu; nếu dialog còn mở vì lỗi thì hiển thị lỗi, không báo thành công hoặc tự đóng form.

### Requirement: Phản hồi và khả năng truy cập
Mọi thao tác ghi MUST chặn gửi lặp trong khi chờ; lỗi 401/403/404/409 và lỗi mạng MUST được hiển thị phù hợp. Form/dialog MUST có label, thông báo lỗi, focus bàn phím và điều khiển đóng; bảng/bộ lọc MUST dùng được trên màn hình nhỏ. Feature mới MUST giữ nguyên hành vi API và state của các trang trước.

#### Scenario: Click lặp và lỗi mạng
- **WHEN** người quản trị gửi lặp khi request đang chạy hoặc request thất bại
- **THEN** chỉ một mutation đang chờ được thực hiện, giao diện báo trạng thái/lỗi và cho thử lại sau khi kết thúc.

#### Scenario: Màn hình nhỏ và bàn phím
- **WHEN** sử dụng trang, form hoặc dialog bằng bàn phím hay trên màn hình nhỏ
- **THEN** người quản trị truy cập được bộ lọc, hành động, lỗi và nút đóng/lưu với focus rõ ràng, không mất nội dung quan trọng.
