# Proposal

## Why

FE hiện xử lý lỗi phân tán theo status, thông điệp BE và nhiều helper khác nhau, khiến thông báo thiếu nhất quán và dễ sai khi hợp đồng thay đổi. Cần thống nhất thông báo thân thiện theo mã lỗi và triển khai trước mã riêng cho đăng nhập và quản lý gói.

## What Changes

- Thay luồng xử lý thông báo lỗi API hiện tại trên toàn bộ FE bằng `getErrorMessage(code)` chung, có fallback cho mã thiếu hoặc chưa được nhận diện.
- Tách mã và bảng thông báo của từng feature (login, packages, tenants, users, tenant-registrations, tenant-rbac) theo hợp đồng BE; lỗi chung, lỗi mạng và timeout có mã và thông báo chung.
- Hiển thị lỗi tải danh sách trong vùng danh sách; lỗi API của form và modal hiển thị bằng toast. Validation do FE quản lý riêng.
- Phối hợp hợp đồng BE cho mã và thông báo thân thiện của lỗi 400, 401, 403, 404, 429 và 500–599; ưu tiên mã đặc thù feature khi có.
- **BREAKING**: Các nơi gọi helper xử lý lỗi cũ phải chuyển sang hợp đồng nhận code mới.

## Capabilities

### New Capabilities

- `api-error-feedback`: Phản hồi lỗi API thân thiện và nhất quán trên FE theo mã lỗi.

### Modified Capabilities

Không có.

## Impact

- FE: API client, shared errors, login, package, các feature còn lại, tài liệu và kiểm thử.
- BE: hợp đồng lỗi chung và kiểm thử liên quan cần được xác nhận hoặc cập nhật; OpenSpec này nằm trong root FE, nên thay đổi BE cần được thực hiện theo phạm vi OpenSpec của BE.
- Không đổi endpoint, payload, nghiệp vụ, thứ tự gọi API hay hành vi phân quyền.
