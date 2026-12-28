# Giai đoạn 4 · Nội dung & kinh tế (Mặc Kiếm Studio 5.0)

Mở tại http://127.0.0.1:5280/studio/content.html. Các tab cùng dùng bản nháp có revision với World và Combat Editor. Mẫu gốc chỉ đọc, bản nhân bản được chỉnh độc lập. Có tạo mẫu thực hành (chỉ thêm vào bản nháp sau xác nhận), hoàn tác, nhập/xuất JSON, lịch sử khôi phục, kiểm tra và xuất bản local. Không triển khai cloud.

## Quy trình
1. Tạo vật phẩm: nguyên liệu, đan HP/MP/Tu Vi hoặc trang bị. Chọn icon cũ, hoặc nhập PNG/WebP. Chỉ số trang bị là chỉ số gốc, engine áp STAT_SCALE đúng một lần; loại đan hồi theo phần trăm, đan Tu Vi cộng số điểm.
2. Bảng rơi: chọn map săn quái và toàn map hoặc một mẫu quái trên map. Bật tùy chỉnh, thêm món với tỷ lệ phần trăm (thập phân), min/max. Bảng quái thay bảng map, bảng trống thay luật gốc bằng không rơi; phần thưởng XP/Nguyên Bảo vẫn giữ. Mô phỏng 10.000 lượt (tỷ lệ gốc, chưa nhân sự kiện) và trung bình số món. World Editor dùng chung bảng này.
3. Chế tạo: định nghĩa nguyên liệu, đầu ra, chi phí Nguyên Bảo, tỷ lệ thành công và cảnh giới. Bản mẫu công thức cũ chuyển chi phí sang Nguyên Bảo, không đổi công thức gốc. Phòng thử trừ nguyên liệu/chi phí một lần; kiểm tra túi trước khi chế tạo. Thất bại tiêu hao nguyên liệu.
4. Nhiệm vụ: tiêu diệt quái đúng map, thu thập vật phẩm qua nhặt/thu hái, đến map; cảnh giới/tiền đề; thưởng Tu Vi/Nguyên Bảo/vật phẩm/trang bị. Nhận thủ công, theo dõi, nhận thưởng một lần. Kiểm tra tham chiếu và chu trình tiền đề.
5. Sự kiện: giờ Việt Nam, thông báo, hệ số Tu Vi, Nguyên Bảo, tỷ lệ rơi Studio; thời gian tối đa 30 ngày, có bật/tắt; cùng loại lấy max chứ không nhân chồng.
6. Nhân vật/trang phục: mẫu nam/nữ, màu đạo bào, tóc, binh khí và cảnh giới thử, ngoại hình cánh không cộng lực chiến. Gán bộ hoạt ảnh chính diện/ngang tạo bằng Animation Editor; sprite toàn thân thay phần nhân vật khi chạy bộ, khi bay dùng renderer gốc.
7. HUD/âm thanh: cấu hình ẩn/hiện minimap, log, nút chạm, cỡ chữ HUD, âm lượng nhạc/hiệu ứng hiện có trong phòng thử; không lưu âm lượng game chính.

## Chạy thử và dữ liệu
Nút Chạy thử tự kiểm tra bản nháp, lưu nếu cần, mở profile trong bộ nhớ. Thanh Nội dung & kinh tế cho phép cấp mẫu thử, dùng đan, mặc trang bị, chế tạo, nhận/hoàn thành nhiệm vụ, xem hệ số sự kiện. Không nối tài khoản, không ghi save thật. Bản nháp hiện có không bị ghi đè bởi kiểm thử tự động.
- src/studioContentModel.js: schema tùy chọn project.content version 1, validation, bảng item, mô phỏng và lịch sự kiện.
- src/studioContentRuntime.js: cấp/dùng đồ, trang bị, chế tạo, nhiệm vụ và render sprite nhân vật.
- studio/content.*: editor tiếng Việt; studio/preview.*: bảng kiểm thử.
- src/studioWorldModel.js, studio/world.js: bảng rơi dùng chung và tham chiếu custom item.
- studio-api.mjs: xác thực schema, revision, draft/release, lịch sử.

## Phạm vi chưa hoàn thiện
Không phải bộ công cụ kinh tế server-authoritative, không có transaction online, tài khoản, giao dịch, pity, hạn mức ngày hay loot trọng số. Chuỗi nhiệm vụ mới chỉ 3 loại mục tiêu, chưa có hội thoại/NPC graph. HUD mới cấu hình cơ bản, chưa kéo thả tự do; không tạo nhạc mới. Hiệu ứng trang phục tùy chỉnh chưa ghép layer áo/tóc/vũ khí từ các sheet nguyên khối, chuyển bay dùng sprite gốc. Sự kiện chưa spawn Boss/phó bản theo lịch. Cần giai đoạn 5 tích hợp backend mới, không tự publish.

