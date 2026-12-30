# Tông Môn tự lập và tranh đoạt lãnh địa (30/12/2026)

## Cách thử

Mở `/studio/guild-studio.html`, đặt tên và chọn truyền thừa trong 6 Tông Môn cũ. Duyệt ít nhất 3 ứng viên AI để đưa đội vào GameWorld. Bổ nhiệm thành viên, đổi vai thử quyền, cống hiến, nâng cấp công trình, chọn chiến trường/cảnh giới/binh khí rồi vào trận. Khi đã chiếm được lãnh địa, có thể chọn Thủ lãnh địa. Quay về trang quản lý bằng liên kết ở panel chiến sự.

## Quy tắc thử nghiệm

- Một Tông Môn tự lập trong phiên tab, 250 linh phiếu thử, phí 100, quỹ dự kiến ban đầu 40. Tông chủ, tối đa một Phó tông chủ, hai Trưởng lão, đệ tử. Tông chủ bổ nhiệm; phó được quản lý đệ tử, xây và dẫn trận; trưởng lão duyệt đơn/đánh Boss; mọi thành viên cống hiến. Chuyển vai là chức năng giả lập kiểm tra quyền, không phải mạo danh tài khoản online.
- Tái sử dụng 24 ứng viên AI của sáu tông cũ. 6 chỗ ban đầu, đến 14 chỗ ở Đại điện 5. Chỉ duyệt đơn hợp lệ; rời rồi gia nhập lại giữ lịch sử ví/đóng góp để tránh nhận lại tiền thử.
- Cống hiến tối đa 50 linh phiếu/ngày/người (UTC+7), bội số 10; ví thử không dùng tiền thật. Đại điện 1–5, Hộ sơn đại trận 0–4 (5% HP đồng môn AI/cấp chỉ ở trận thủ), Tàng Bảo Các 1–5 (5% quỹ xây dựng thắng trận mỗi cấp vượt 1). Hai công trình phụ không vượt Đại điện. Quỹ không tự sinh khi idle.
- Dùng 8 chiến trường Tứ Giới, 6 Boss hộ môn, AI của GameWorld, điểm 60% đóng góp chiến đấu + 40% giữ cờ; yêu cầu giữ ít nhất 3 giây và có điểm chiến đấu của phe. Cần ít nhất 3 đồng môn để lập đội. Trận lãnh địa/thủ dùng chung 2 lượt/ngày, Boss 3 lượt/ngày. Chỉ thắng có đóng góp cá nhân mới ghi lãnh địa riêng/quỹ guild; nếu đối thủ đoạt đất, mất quyền thủ. Timeout/hủy không cấp thưởng và không tự đổi chủ quyền. Kho phe/chiến công cũ vẫn riêng, quỹ xây dựng mới được cấp cùng lúc khi quyết toán một lần.
- Trận local giữ nguyên kỹ năng, save và chỉ số người chơi. Phần thưởng và tài nguyên chỉ là mẫu thử trong sessionStorage `mklv_studio_sect_war_v1`, thêm trường tùy chọn `guildStudio` (version 1) vào cấu trúc cũ. Lưu lại cùng ticket/kết quả để không quyết toán hai lần. Lịch sử cũ không bị ghi đè. Không có backend; dữ liệu frontend có thể chỉnh sửa, không được đưa cơ chế xác thực này vào production. Để triển khai online cần server-authoritative membership, claims, deadlines, combat contribution, atomic transactions và anti-replay.

## Kiểm thử

- `node --experimental-vm-modules scripts/sect-guild-test.mjs`: 8 chiến trường thực + 6 Boss hộ môn, trấn cờ/tranh chấp, đổi thưởng, 24 ứng viên, quyền chức vụ, tổ đội đã tuyển, giới hạn quỹ và rời/gia nhập, xây dựng, chiến thắng/defense HP bonus, mất đất, hủy trận/không thưởng, đọc lại session và không ghi save.
- `raid-calendar-test.mjs` (8 bản đồ), `world-raid-test.mjs` (6 dạng), `boss-encounter-world-test.mjs` (6 trial) và `smoke-test.mjs` đều PASS ở môi trường local. `node --check` các JS thay đổi PASS.
- Trình duyệt Studio: tạo tên thử, duyệt 3 thành viên, cống hiến, vào Hàn Nguyệt Cốc thật, đọc tên đồng môn và lệnh Trấn cờ, quay lại quản lý. Đóng tab thử và mở trang chưa tạo để người dùng tự kiểm tra. CSS responsive; chưa đo FPS hoặc thử điện thoại vật lý. Không cập nhật GitHub/Firebase.
