# Spec Delta

## Purpose

Đảm bảo người dùng nhận được thông báo lỗi API dễ hiểu và nhất quán trong các chức năng của ứng dụng.

## ADDED Requirements

### Requirement: Thông báo lỗi theo mã
FE MUST chọn thông báo thân thiện theo code lỗi, với danh mục riêng của từng feature (login, packages, tenants, users, tenant-registrations, tenant-rbac) phù hợp hợp đồng BE và danh mục chung cho lỗi dùng chung.

#### Scenario: Lỗi đăng nhập có mã đã biết
- **WHEN** API đăng nhập trả code lỗi đã được định nghĩa
- **THEN** FE hiển thị thông báo thân thiện tương ứng với code đó

#### Scenario: Lỗi package có mã đã biết
- **WHEN** API package trả code lỗi đã được định nghĩa
- **THEN** FE hiển thị thông báo tương ứng mà không dựa vào câu chữ message của BE

#### Scenario: Mã lỗi chung
- **WHEN** API trả một code lỗi chung cho 400, 401, 403, 404, 429 hoặc 500–599
- **THEN** FE chọn thông báo thân thiện tương ứng với code đó

### Requirement: Fallback và lỗi kết nối
FE MUST cung cấp thông báo mặc định khi code vắng mặt hoặc chưa được nhận diện, và thông báo phù hợp cho lỗi mạng và timeout.

#### Scenario: Code không có trong hợp đồng FE
- **WHEN** API trả lỗi không có code hoặc code chưa được FE nhận diện
- **THEN** FE hiển thị thông báo lỗi mặc định thân thiện mà không hiển thị message thô của BE

#### Scenario: Không nhận được response
- **WHEN** request thất bại do lỗi kết nối hoặc timeout
- **THEN** FE hiển thị thông báo tương ứng với loại lỗi

#### Scenario: Request được hủy chủ động
- **WHEN** request bị hủy chủ động
- **THEN** FE không hiển thị lỗi cho request đó

### Requirement: Vị trí hiển thị lỗi
FE MUST hiển thị lỗi tải danh sách trong vùng danh sách và lỗi API liên quan form hoặc modal bằng toast.

#### Scenario: Tải danh sách thất bại
- **WHEN** request tải danh sách thất bại
- **THEN** thông báo xuất hiện trong vùng danh sách và người dùng có thể thử lại theo khả năng hiện có

#### Scenario: API của modal thất bại
- **WHEN** API liên quan form hoặc modal thất bại
- **THEN** FE hiển thị một toast lỗi và không báo thao tác thành công

### Requirement: Validation phía FE
FE MUST quản lý validation của form tại FE và không gán chi tiết validation từ response BE vào các trường form.

#### Scenario: BE trả chi tiết validation
- **WHEN** API form trả lỗi kèm chi tiết validation của BE
- **THEN** FE xử lý lỗi API theo code và toast, không dùng chi tiết đó làm lỗi từng trường

### Requirement: Giữ hành vi nghiệp vụ hiện có
Việc thay đổi thông báo lỗi MUST giữ nguyên endpoint, payload, luồng gọi API, phân quyền và các hành vi phục hồi không liên quan đến hiển thị lỗi.

#### Scenario: Bản ghi không còn tồn tại
- **WHEN** một thao tác gặp lỗi bản ghi không còn tồn tại và luồng hiện tại cần tải lại danh sách
- **THEN** FE vẫn thực hiện tải lại theo hành vi hiện có
