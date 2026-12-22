# Tasks

## 1. Hợp đồng và tra cứu lỗi

- [x] 1.1 Đối chiếu danh sách code auth, package và code chung với BE; ghi nhận phụ thuộc message BE cần hoàn thiện trong root BE và xác minh danh sách code trong kiểm thử hợp đồng hiện có.
- [x] 1.2 Tạo code và message riêng cho login và package, bảng lỗi chung cùng `getErrorMessage(code)`; kiểm thử mọi code, code thiếu, code lạ, mạng và timeout.
- [x] 1.3 Chuyển tầng API sang cung cấp code cho luồng mới, giữ thông tin cần thiết cho session và phục hồi, bỏ qua hủy chủ động; kiểm thử response lỗi, mạng, timeout và hủy request.

## 2. Chuyển các feature

- [x] 2.1 Chuyển login, quên mật khẩu và đặt lại mật khẩu sang tra cứu code và toast; kiểm thử lỗi xác thực và giữ nguyên điều hướng, phân quyền.
- [x] 2.2 Chuyển toàn bộ package, gồm tải danh sách, chi tiết, form, trạng thái và xóa; kiểm thử các code package, toast modal, lỗi danh sách và hành vi làm mới.
- [x] 2.3 Chuyển admin, auth, tenants, users và tenant registrations sang luồng mới; kiểm thử lỗi danh sách, toast modal, hủy request và các nhánh session hoặc làm mới cần giữ.
- [x] 2.4 Loại bỏ việc dùng chi tiết validation BE cho lỗi trường trong các form và giữ validation FE hiện có; kiểm thử validation FE và toast khi API từ chối.

## 3. Hoàn tất chuyển đổi

- [x] 3.1 Xóa helper và cách map lỗi cũ không còn dùng; cập nhật `docs/api-error-handling.md` theo hợp đồng mới và kiểm tra không còn call site cũ.
- [x] 3.2 Chạy kiểm thử, lint và build FE phù hợp; kiểm tra tích hợp code chung, fallback, vị trí hiển thị và không có toast trùng.
- [x] 3.3 Xác nhận kết quả phối hợp BE cho message thân thiện 400, 401, 403, 404, 429 và 500–599, ưu tiên code feature và bảo mật 5xx bằng bằng chứng kiểm thử BE; nếu chưa có, ghi rõ phụ thuộc chưa hoàn tất.
