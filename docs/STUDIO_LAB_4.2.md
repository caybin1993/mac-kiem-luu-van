# Mặc Kiếm Studio — Giai đoạn 4.2: phòng kiểm thử nội dung

Đường dẫn: http://127.0.0.1:5280/studio/lab.html. Mở từ Tổng quan → Phòng kiểm thử 4.2.

## 1. Lộ trình bản đồ
- Đọc graph cổng có hướng từ bản nháp đã lưu hoặc bản phát hành local, tìm tuyến ít cổng nhất bằng BFS.
- Chọn nguồn, đích, cảnh giới, CP; lọc theo khuyến nghị nếu bật. Hiển thị tọa độ cổng và điểm đến, liên kết vào World Editor và phòng chạy thử.
- Hiển thị cổng một chiều, đích thiếu và map chưa đến được bằng cổng. Không tự sửa thiết kế. Cổ Mộ Tàng Kiếm và Lôi Đài Luận Kiếm là map đặc biệt truy cập qua chức năng riêng.
- Kiểm tra chuỗi nhiệm vụ tùy chỉnh theo prerequisite, phát hiện tham chiếu thiếu hoặc chu trình. Không giả định đã kiểm tra toàn bộ chuỗi nhiệm vụ kế thừa.
- Graph chỉ xét kết nối cổng, không phải tìm đường A* hay kiểm tra yêu cầu mở khóa thực tế; kiểm tra va chạm ở phòng chạy thử.

## 2. Mô phỏng vật phẩm rơi
- Chọn map, quái, 1–100.000 lần hạ, seed 32-bit và thời điểm sự kiện giờ Việt Nam.
- Tái sử dụng rollStudioLoot và contentRates; bảng riêng quái ưu tiên bảng map, bảng rỗng là không rơi món tùy chỉnh, tỷ lệ tối đa 100%, event không nhân chồng.
- Kết quả số lượt/món rơi, số lượng, kỳ vọng, P ít nhất một lần, số lượt trung bình để có một lần rơi, số lượt không rơi. Xuất CSV.
- Seed tái lập, chỉ mô phỏng bảng rơi Studio; cơ chế gốc có boss/thời tiết/lần đầu và không bị giả định tỷ lệ. Tiền thưởng Nguyên Bảo, XP và loot nhận qua nhặt đồ không nằm trong báo cáo.
- Liên kết sửa bảng rơi mở đúng map và scope quái trên bản nháp, không sửa bản phát hành.

## 3. Đấu trường thử nghiệm
- Chọn 15 cảnh giới, 13 hệ binh khí, thuần thục 1–12, quái gốc/tùy chỉnh, trang bị tùy chỉnh tương thích, kỹ năng Studio dùng được bởi người chơi, thời lượng 10–180 giây và chế độ điều khiển tay / auto.
- Profile cùng buildLabProfile ở ước tính và GameWorld, cùng Phi Kiếm hồ ly mặc định, loại trang bị khởi đầu ngẫu nhiên, tự dùng đan tắt. Chỉ số ban đầu đọc computeStats, không nhân thêm STAT_SCALE. Trong trận các cơ chế game thật (combo, tăng thuần thục, kỹ năng, hồi phục tự nhiên) vẫn hoạt động.
- Kiểm tra revision trước khi tạo arena sao chép trong bộ nhớ. Chờ nút Bắt đầu, tự dừng sau khi hạ mục tiêu/bị hạ/hết thời gian, hoặc dừng tay. Báo cáo JSON ghi phiên bản, cấu hình, chỉ số đầu/cuối và kết quả.
- DPS đo bằng chênh lệch HP thực nhận của mục tiêu, không tính sát thương dư. FPS từ requestAnimationFrame, khung chậm >50 ms, thời gian simulation có giới hạn delta 50 ms; HP tối thiểu lấy theo frame. Không thay thế tải test nhiều client/server.
- Không ghi save, không phát hành bản nháp, không truy cập cloud.

## Kiểm thử
- scripts/studio-lab-test.mjs: graph, nhiệm vụ, loot có seed/event, profile, báo cáo.
- scripts/studio-world-test.mjs: build hồ sơ, thực chiến auto trong GameWorld, HP/ATK, ghi sát thương và không ghi save.
- Kiểm thử lại dashboard/API, smoke-test, collision-test và node --check.
- Browser: mở route Làng Thê Hà → Trang Viên (1 cổng); mô phỏng bảng rơi kế thừa hiển thị đúng giới hạn; trận auto Sương Lang hạ mục tiêu, có báo cáo. Đồng bộ lại CP Phi Kiếm, màn cấu hình xác nhận CP 12.551 trùng CP lúc chạy.

