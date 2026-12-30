# Lịch Boss giáng thế và Chiến Công Các 5.0

## Phạm vi
- Studio: /studio/raid-calendar.html, truy cập từ Boss thế giới hoặc Chiến thuật Boss.
- Tám lượt/ngày, UTC+7. Phàm Giới (08:00 Hàn Nguyệt Cốc, 12:00 Long Miên Lĩnh, 14:00 Xích Viêm Sơn); Ngoại Vực (16:00 Thanh Đồng Bí Cung, 18:00 Tử Tinh U Động); Ma Giới (20:00 U Minh Ma Uyên); Linh Giới (21:00 Mặc Không Tàn Các, 22:00 Tịch Chung Hỏa Lư). Tái sử dụng sáu hồ sơ Boss tranh đoạt và sprite đã có.
- Điểm danh từ T-10 phút; vào trận trong [T, T+15 phút), mỗi lượt chiến đấu 180 giây. Cảnh giới tối thiểu theo cấu hình. Đội thử 4/4 gồm người chơi + ba đồng hành; hai đối thủ AI.
- Dịch chuyển sandbox vào bản đồ thật theo lịch, vị trí Boss/đạo hữu chiếu xuống nền đi bộ hợp lệ. Khi không phải Phụ Giang dùng môi trường, thời tiết/âm thanh của bản đồ tương ứng; không ép bộ không khí riêng của bản đồ dragon. Giữ nguyên 6 hồ sơ Boss tranh đoạt miễn lịch và các phụ bản cũ.
- Điểm danh, lượt thử, kết quả, lệnh và kho thử dùng sessionStorage riêng mklv_studio_raid_calendar_v1, chỉ cùng tab. Tua đồng hồ trong Studio, không sửa giờ máy. Lượt đang thực hiện có thể tiếp tục (chạy lại trận từ đầu nếu tải lại); hủy/hết giờ không thưởng. Mỗi ngày+Boss chỉ quyết toán một lần trong phiên.
- Chiến Công Lệnh = 2 + phần nguyên của 10 × điểm cá nhân / HP Boss đã mất, tối đa 12, chỉ khi thắng và đủ điều kiện. Không cấp vật phẩm thật; cửa hàng đổi túi nguyên liệu và phiếu đổi quý vào kho thử, giới hạn ngày mô phỏng. Phiếu không sinh trang bị thật.
- Chỉ sáu diễn viên (người chơi, 5 AI), vùng hiệu ứng tối đa như hệ thống Boss cũ; bảng điểm cập nhật mỗi 0,45 giây và ngừng dựng khi hoàn tất. Lịch cập nhật theo phút, không polling máy chủ.
- Tất cả dữ liệu trên client có thể bị chỉnh sửa. Trước khi online phải có máy chủ xác thực giờ, UID, đội, quyền sở hữu, giao dịch và khóa phát thưởng nguyên tử. Không thay đổi dữ liệu production hoặc đẩy GitHub/Firebase.

## Kiểm thử
- node --check src/raidCalendar.js, src/world.js, studio/raid-calendar.js, studio/preview.js.
- scripts/raid-calendar-test.mjs: PASS 8 trận GameWorld theo 4 giới, mốc giờ UTC+7, điểm danh/khóa truy cập, nền đi bộ, nhận kết quả một lần, giới hạn shop, không ghi save.
- scripts/world-raid-test.mjs: PASS 6 biến thể.
- scripts/boss-encounter-world-test.mjs: PASS 6 phụ bản.
- scripts/boss-runtime-test.mjs: PASS 10 Boss cũ; boss-encounter-test và dungeon-atmosphere-test PASS.
- Smoke tổng chưa chạy lại do cảnh báo telemetry của lần kiểm thử trước. Trình duyệt xác nhận điểm danh 4/4, mở Kim Sa Thạch Vương đúng Thanh Đồng Bí Cung và quay lại lịch với lượt thử đang hoạt động. Chưa xác nhận FPS trên điện thoại thật.
