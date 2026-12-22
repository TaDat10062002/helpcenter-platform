# Design

## Context

Xem proposal để biết động cơ. Axios hiện chuyển lỗi thành `ApiError`; các feature dùng `showError`, `getErrorMessage(error)` và một số helper dựa trên status hoặc message BE. Package và các form còn đọc validation từ BE. BE đã khai báo mã chung trong exception filter, nhưng thông báo hiện chưa đồng nhất theo yêu cầu.

## Goals / Non-Goals

**Goals:** Một cách tra cứu thông báo theo code, bảng mã và message thuộc feature, chuyển toàn bộ nơi sử dụng, giữ hành vi phiên và phục hồi.

**Non-Goals:** Không thay đổi API nghiệp vụ, logic state, quy tắc validation FE hoặc thêm dependency.

## Decisions

1. `getErrorMessage(code)` nhận code dạng chuỗi có thể thiếu; tra cứu các bảng thông báo chung và bảng của login, packages, tenants, users, tenant-registrations, tenant-rbac, sau đó trả thông báo mặc định. Dùng một registry kết hợp các bảng feature, tránh đặt các message nghiệp vụ trong shared. Không dùng message thô hay suy luận từ status để hiển thị.
2. Tầng API trích xuất code từ response lỗi, phân biệt mạng và timeout bằng mã FE; giữ dữ liệu kỹ thuật tối thiểu cần cho các nhánh nghiệp vụ hiện hữu, bao gồm status khi cần. Axios reject với status lỗi; không giả định mọi `success: false` đều đi qua nhánh thành công. Hủy request được nhận biết để bỏ qua trước khi hiện thông báo. Không phụ thuộc vào tên lớp lỗi cũ.
3. Mỗi feature có `errors/error-codes.ts` và `errors/error-messages.ts` theo code BE; code chưa có trong bảng thì dùng fallback. Không tạo mã nghiệp vụ bằng cách phân tích message tiếng Anh.
4. Nơi gọi quyết định vị trí hiển thị: vùng danh sách cho lỗi tải danh sách, toast một lần cho API liên quan form/modal; khi modal đang mở, toast hiện trong modal qua `ModalErrorToaster` để không bị lớp phủ che. Các trường form chỉ sử dụng validation FE. Các nhánh như làm mới sau 404 và kiểm tra session phải được giữ độc lập với nội dung thông báo.
5. BE đã có `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `TOO_MANY_REQUESTS`, `INTERNAL_SERVER_ERROR`; bảo toàn ưu tiên code feature cho 4xx và che chi tiết 5xx. Cần phối hợp bổ sung hoặc điều chỉnh message chung thân thiện và kiểm thử hợp đồng trong BE. FE không lấy message BE làm nguồn hiển thị.

## Risks / Trade-offs

- [Các feature khác mất thông báo đặc thù đang suy luận từ message] → Dùng fallback thân thiện; chỉ bổ sung bảng feature khi có hợp đồng code đáng tin cậy.
- [Mã chưa được triển khai đồng thời trên BE] → Fallback an toàn; kiểm thử hợp đồng và phối hợp triển khai BE.
- [Thay helper ảnh hưởng session, hủy request hoặc retry] → Kiểm thử các luồng này và giữ status cần thiết mà không dùng status để chọn message.
- [OpenSpec root FE giới hạn implementation vào FE] → Phần BE là dependency phối hợp riêng trong root BE, không coi task FE hoàn tất là bằng chứng BE đã được cập nhật.

## Migration Plan

Xác nhận hợp đồng BE, bổ sung bảng code/message và helper mới, chuyển toàn bộ call site theo nhóm feature rồi loại bỏ luồng cũ khi không còn sử dụng. Cập nhật tài liệu, chạy kiểm thử FE và xác minh hợp đồng BE. Khi cần rollback, hoàn nguyên FE theo một thay đổi thống nhất; fallback cho phép FE hoạt động trong lúc hai phía triển khai lệch thời điểm.
