# Design

## Context

Xem `proposal.md` về lý do và `specs/tenant-registration-management-ui/spec.md` về hành vi cần đạt. FE hiện dùng React, TypeScript, Axios client `src/lib/api.ts` có cookie session, `ProtectedRoute` cho SUPERADMIN, React Hook Form và các UI component sẵn có. Màn hình tenant/package có service bóc `data.data`, hook danh sách phân trang và dialog. Backend đăng ký trả `{ items, pagination }` cho list; mỗi đăng ký có `tenantEmail` và đối tượng `package`. API tenant hiện không nhận/trả `packageId` nhưng FE vẫn gửi trường này.

## Goals / Non-Goals

**Goals:**
- Tổ chức tích hợp theo cấu trúc feature hiện có, giữ route quản trị được bảo vệ và dùng cùng một Axios client.
- Chỉ coi response backend là nguồn trạng thái cuối cùng; tránh hiện dữ liệu cũ như đã lưu khi request thất bại.
- Sửa contract FE tenant ở đúng type và nơi tạo payload để khôi phục tương thích API.

**Non-Goals:**
- Thay đổi quy tắc đăng ký hoặc kích hoạt hiện có, thanh toán hoặc tự đăng ký công khai. Giữ luồng kích hoạt ban đầu qua `/active`.
- Sửa logic trạng thái tenant/package ngoài phần payload `packageId` đã lỗi thời.

## Decisions

1. **Trang riêng và feature riêng.** Thêm route `/tenant-registrations` trong `ProtectedRoute`, mục sidebar `Quản lý gói thuê` và tiêu đề `Quản lý gói` trong `AdminLayout`, trang `pages/admin/tenant-registrations.tsx`. Đặt code ở `features/tenant-registrations/{components,hooks,services,types}` theo cấu trúc `tenants`. Người dùng đã chọn trang riêng; nhúng toàn bộ CRUD vào modal tenant sẽ làm màn hình tenant gánh thêm bộ lọc, phân trang và xóa đăng ký không liên quan tới chỉnh thông tin tenant.
2. **Service theo đúng contract.** Service có `list`, `findOne`, `create`, `update`, `deleteMany` với đường dẫn `/tenant-registrations`; bulk delete dùng `/tenant-registrations/bulk` và body `{ selectedIds }`. Mã hóa ID trên path, dùng envelope `{ success, message, data }`, query list từ UI gồm `page`, `items_per_page` (mặc định 5; chọn được 5, 25, 50, 100), `status?`, `search?`. Type đăng ký phản ánh `id`, `tenantId`, `tenantEmail`, `packageId`, `status`, timestamps và `package` tóm tắt. Giữ error mapping chung thay vì thêm client hoặc cơ chế xác thực riêng.
3. **Bộ lọc, tìm kiếm và lựa chọn tham chiếu.** Danh sách đăng ký hỗ trợ lọc theo tất cả trạng thái `PENDING`, `ACTIVE` hoặc chọn tất cả; ô tìm kiếm gửi `search` tới GET đăng ký sau debounce, backend tìm không phân biệt chữ hoa/thường trên email tenant hoặc mã/tên gói trước khi phân trang và đếm tổng. Không có bộ lọc tenant trong danh sách. Modal có đúng hai select Tenant và Gói, mỗi select gọi API list hiện có với `page=1&items_per_page=100&status=ACTIVE`, hiển thị tên/email hoặc mã/tên và giữ UUID làm giá trị gửi đi. Không có ô tìm kiếm, nút phân trang hoặc tải thêm khi cuộn trong modal. Khi chọn gói, mã, tên, mô tả và số người dùng tối đa hiện ở các trường chỉ đọc; tenant bị khóa khi sửa đăng ký, cả hai select bị khóa khi xem đăng ký `ACTIVE`. Bản ghi đang gắn với đăng ký vẫn hiển thị khi xem/sửa nếu nằm ngoài 100 kết quả ACTIVE và không phải lựa chọn mới. Backend xác nhận cuối cùng và có thể trả `400` nếu bản ghi bị xóa đồng thời.
4. **Luồng chi tiết và mutation.** Nút xem đặt trên email tenant theo mẫu bảng tenant, mở chi tiết qua GET theo ID. Form chi tiết `ACTIVE` chỉ đọc; `PENDING` được đổi gói bằng PUT chỉ chứa `packageId`. Nâng/hạ `ACTIVE` dùng endpoint riêng theo task tương ứng. Bảng cho chọn nhiều dòng `PENDING`; sau xác nhận, FE gửi một DELETE bulk với mảng ID. Backend xóa cứng bằng `deleteMany` có điều kiện `PENDING`, bỏ qua ID thiếu hoặc đã đổi trạng thái và trả `count`. FE báo số lượng xóa thực tế, tải lại danh sách và lùi trang khi cần. Chặn gửi lặp và không xóa dòng trước khi API xác nhận.
5. **Chỉnh payload tenant ở một chỗ.** Bỏ `packageId` khỏi `Tenant`, `TenantPayload` và payload tạo/sửa trong `tenant-form-dialog.tsx`; service tenant tiếp tục gửi payload đã nhận. Giữ nguyên ba trường form và các thao tác trạng thái/xóa/khôi phục. Đây là điều chỉnh cần thiết vì global validation backend từ chối trường ngoài DTO; giữ lại `packageId` như change tenant cũ sẽ khiến POST/PUT trả `400`.
6. **Chuyển gói ACTIVE.** Chỉ hiện nâng với `ACTIVE/HC_FREE` và hạ với `ACTIVE/HC_PRO`. Modal nâng bắt buộc chọn ngày bắt đầu/kết thúc hợp lệ; gửi `POST /tenant-registrations/:id/upgrade` với `{ started_at, ended_at }` dạng ISO 8601: ngày đã chọn kèm giờ, phút, giây lúc xác nhận theo múi giờ thiết bị; ngày kết thúc phải sau ngày bắt đầu. Modal hạ giữ UI cũ, gọi `/downgrade` không body; BE đặt ngày bắt đầu hiện tại và ngày kết thúc null. Tải lại danh sách sau thành công; giữ dữ liệu đã nhập và hiển thị lỗi khi thất bại.
7. **Kích hoạt ban đầu và phạm vi hiện hành.** Giữ nút kích hoạt cho `PENDING` và service gọi `POST /tenant-registrations/:id/active`. Chỉ `HC_PRO` hiển thị hai ô chọn ngày bắt buộc, gắn giờ như khi nâng gói; `HC_FREE` ẩn ô ngày, gửi `{}`, hiển thị ngày null là “Không áp dụng”.

## Risks / Trade-offs

- [Bộ chọn chỉ hiển thị tối đa 100 mục đầu và không có tìm kiếm hoặc phân trang trong modal] → Không thể chọn mục ngoài 100 kết quả đầu; đây là giới hạn của UI select theo yêu cầu hiện tại.
- [Đăng ký chuyển trạng thái hoặc bị xóa giữa lúc mở form và lưu] → Xử lý `404`/`409`, giữ dữ liệu chưa lưu và cho tải lại; không giả định kiểm tra FE thay thế kiểm tra backend.
- [Một phần ID đã đổi trạng thái trước khi bulk delete] → Backend chỉ xóa các bản ghi còn `PENDING`; FE so `count` với số đã chọn, báo kết quả một phần và tải lại danh sách.

## Migration Plan

1. Triển khai phần bỏ `packageId` khỏi payload tenant cùng feature đăng ký để FE tương thích backend hiện tại.
2. Build và kiểm tra các luồng với session SUPERADMIN, bao gồm tạo/sửa tenant, danh sách/chi tiết/tạo/đổi/xóa đăng ký và lỗi `400`/`404`/`409`.
3. Nếu cần rollback FE, dùng phiên bản tương thích contract tenant mới; không khôi phục payload `packageId` cũ khi backend đã bỏ trường này.
