# Kiểm tra tính năng quản lý packages — 16/11/2026

## Kết quả theo checklist

`tasks.md` hiện có 13/15 mục hoàn thành về triển khai. Các mục 6.1 và 6.2 vẫn mở vì chưa có session SUPERADMIN để chạy luồng thật trên UI với BE.

| Mục | Kết quả kiểm tra | Bằng chứng / giới hạn |
|---|---|---|
| 1.1 Types và contract | Đạt ở mức mã | `npm run build` qua TypeScript; đối chiếu summary/detail, pagination, payload với controller và DTO BE. |
| 1.2 Services API | Đạt ở mức giả lập | Adapter Axios xác nhận GET catalog, GET list/detail, POST, PUT, PATCH và DELETE đúng method, path, query, body; `withCredentials: true`. |
| 1.3 Danh mục quyền | Đạt ở mức mã và giả lập | Catalog API thay mock; kiểm tra giữ thứ tự nhóm từ API, sắp quyền trong nhóm theo `displayOrder`, chọn quyền không trùng; lỗi catalog khóa lưu. |
| 2.1 Danh sách | Đạt ở mức mã | Trang dùng `usePackagesList`; có loading, empty, error và thử lại; không import dữ liệu mẫu. |
| 2.2 Tìm/lọc | Đạt ở mức giả lập | Query kết hợp `code` + `status`; đổi tiêu chí về trang 1, bỏ chọn cũ; giả lập hai GET trả ngược thứ tự xác nhận request cũ bị hủy và không ghi đè. |
| 2.3 Phân trang | Đạt ở mức mã | Dùng metadata BE, chọn trên trang hiện tại, ngày tạo theo `vi-VN`, về trang hợp lệ khi xóa trang cuối. Chưa bấm thử trên UI thật. |
| 2.4 Sắp xếp | Đạt ở mức mã | Không còn điều khiển sort cục bộ; giữ thứ tự `items` từ BE. |
| 3.1 Tạo | Đạt ở mức mã và giả lập | POST gửi payload theo DTO; form có validation, lỗi trường/409 giữ dữ liệu, thành công tải lại danh sách. Chưa thử POST thật. |
| 3.2 Chi tiết | Đạt ở mức render giả lập | GET bằng `id`; ACTIVE mở modal chỉ xem, các input/textarea bị disabled và không có nút lưu; INACTIVE có form sửa; 404 không dùng summary để mở modal. |
| 4.1 Cập nhật | Đạt ở mức mã và giả lập | PUT gửi `description: null` và `permissionCodes: []` khi xóa; lỗi giữ form, thành công tải lại danh sách. Chưa thử PUT thật. |
| 4.2 Trạng thái | Đạt ở mức mã và giả lập | PATCH chỉ gửi `{status}`; Switch ở cột Hành động phản ánh status BE, khóa khi chờ, không cập nhật lạc quan. Chưa thử PATCH thật. |
| 5.1 Chọn xóa | Đạt ở mức render giả lập | Checkbox ACTIVE bị disabled; chỉ INACTIVE vào danh sách xóa; dialog nêu xóa vĩnh viễn. |
| 5.2 Xóa | Đạt ở mức giả lập | Giả lập DELETE tuần tự, 409/404 và kết quả từng phần; giữ gói thất bại nếu còn ở trang, tải lại và điều chỉnh trang. Chưa thử DELETE thật. |
| 6.1 Tích hợp BE | Chưa hoàn tất | Build FE và 16 kiểm thử packages BE đạt. BE `localhost:5000` trả HTTP 401 khi không có session; chưa có xác nhận luồng thật với SUPERADMIN. |
| 6.2 Lỗi/chậm/lặp trên UI | Chưa hoàn tất | Kiểm tra mapping 401/403, mạng lỗi/timeout, hủy GET cũ và guard chống gửi lặp trong mã. Chưa chạy các tình huống này trên trình duyệt có session. |

## Các lệnh đã chạy

- `npm.cmd run build` trong `frontend`: đạt.
- `openspec.cmd validate integrate-package-management-frontend --strict`: đạt.
- `npm.cmd test -- src/modules/packages/packages.controller.spec.ts src/modules/packages/packages.repository.spec.ts` trong `backend`: 16/16 đạt.
- Kiểm tra bằng Vite SSR và adapter Axios: contract bảy lời gọi API, cookie, payload PUT/PATCH, trạng thái form/bảng, DELETE tuần tự có kết quả từng phần, 403 và thứ tự request GET chậm: đạt.
- `GET http://localhost:5000/api/v1/packages?page=1&limit=1` không có session: HTTP 401.

## Kiểm tra thực tế còn cần

Đăng nhập bằng tài khoản SUPERADMIN trên môi trường dev rồi thử lần lượt: catalog; danh sách/tìm/lọc/chuyển trang; POST; GET detail ACTIVE/INACTIVE; PUT sau khi đưa gói về INACTIVE; PATCH hai chiều; DELETE một và nhiều gói, gồm gói đang được tenant dùng. Với DevTools, kiểm tra 401/403, offline/timeout, làm chậm GET rồi đổi bộ lọc nhanh, và bấm lặp lúc POST/PUT/PATCH/DELETE đang chờ. Chỉ đánh dấu 6.1 và 6.2 hoàn thành sau các bước này.

## Thay đổi sau lần kiểm tra này

Kết quả ở trên là của lần kiểm tra ban đầu. Code hiện tại đã khác ở các điểm sau, chưa kiểm lại trên trình duyệt:

- Query danh sách dùng `items_per_page` và `search` (mã hoặc tên) thay cho `limit` và `code`.
- Xóa dùng một request `DELETE /packages/bulk` và báo theo `count`, không còn DELETE tuần tự.
- Công tắc trạng thái hỏi xác nhận, cập nhật ngay và trở lại trạng thái cũ khi API lỗi.
- Lỗi hiển thị theo mã lỗi, không gắn vào từng trường từ `ApiError.details`.
