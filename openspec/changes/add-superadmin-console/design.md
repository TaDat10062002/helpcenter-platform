# Design

## Context

Frontend dùng React Router và Axios có `withCredentials`; luồng login lấy danh tính session trước khi chuyển tới `/admin`. Backend lưu session trong Redis và `/auth/me` trả danh tính cùng role; API hồ sơ, mật khẩu và đăng xuất đã tồn tại. Xem proposal.md về phạm vi.

## Goals / Non-Goals

**Goals:** Kiểm tra danh tính trước khi render các route admin, tái sử dụng session và API hiện có, hỗ trợ giao diện responsive và bàn phím.

**Non-Goals:** Xây dựng nghiệp vụ gói, hệ thống cấp quyền mới, hoặc thay đổi điều kiện đăng nhập chung cho các loại nhân sự.

## Decisions

1. Dùng `/admin` làm điểm vào và một route bao ngoài kiểm tra `/auth/me` sau login và khi khởi tạo truy cập. Chỉ render layout khi role đúng `SUPERADMIN`; có trạng thái chờ, từ chối quyền, và lỗi kết nối có thể thử lại. Cookie HTTP-only và backend là nguồn xác thực; không lưu role trong localStorage để tự cấp quyền. Phương án chỉ dựa vào trạng thái login trong bộ nhớ không tồn tại sau reload.
2. Phân biệt lỗi 401 với lỗi mạng/server: 401 về login, lỗi khác hiện thông báo và cho thử lại. Role khác hoặc null hiện thông báo không có quyền và bị chặn truy cập admin; nếu vừa đăng nhập ở form này thì frontend gọi logout để kết thúc session. Chỉ chuyển vào admin sau khi đã xác nhận role `SUPERADMIN`. Không thay đổi điều kiện đăng nhập chung của backend. Các route API nghiệp vụ tương lai phải kiểm tra quyền ở server vì route frontend không phải ranh giới bảo mật.
3. Layout dùng nested route, sidebar có điều khiển đóng mở và menu hồ sơ ở navbar; sidebar có năm mục Quản lý gói, Quản lý tenant, Quản lý gói thuê, Quản lý user, Quản lý role; trang `/admin` là placeholder, không giả lập dữ liệu hoặc chức năng. Dùng component shadcn sẵn có hoặc bổ sung theo cấu hình dự án, đảm bảo focus, nhãn và kích thước màn hình nhỏ.
4. Gọi API cập nhật tên, đổi mật khẩu và logout theo hợp đồng hiện có. Cập nhật danh tính hiển thị sau khi lưu tên; đổi mật khẩu thành công xóa trạng thái frontend và về login vì server hủy session. Logout thành công cũng xóa trạng thái và về login. Lỗi được hiển thị, không báo thành công giả.
5. Áp dụng validation mật khẩu theo hợp đồng backend thực tế; DTO yêu cầu 12–128 ký tự, có chữ thường, chữ hoa và ký tự đặc biệt. Form đăng nhập kiểm tra đủ các điều kiện này; form đổi và đặt lại mật khẩu mới chỉ kiểm tra độ dài 10–128, phần còn lại do backend từ chối và hiện lỗi chung.

## Risks / Trade-offs

- [Danh tính `/me` có thể được cache 60 giây] → Quyền thay đổi có thể phản ánh chậm; không coi kiểm tra frontend thay cho kiểm tra quyền API.
- [Form mật khẩu mới lỏng hơn backend] → Mật khẩu 10–11 ký tự hoặc thiếu loại ký tự chỉ bị từ chối sau khi gửi, với thông báo lỗi chung.

## Migration Plan

Không cần migration dữ liệu. Triển khai frontend tương thích API hiện có; rollback bằng cách hoàn nguyên frontend. Kiểm tra cấu hình cookie và API trong môi trường triển khai.

