# Âm thanh không gian — Mặc Kiếm Studio 5.0

Ngày 2026-12-30. Tiếp nối âm môi trường 48 bản đồ, thêm nguồn âm theo vị trí thực trên bản đồ, cùng ngày đêm và thời tiết.

- `src/spatialAudio.js`: đọc vùng nước, thác, vật thể cây, tinh thể, lửa, dung nham và neo sinh cảnh; giảm âm theo khoảng cách, phân bố stereo trái/phải. Có nguồn không gian thì dùng khoảng cách, nếu không thì giữ âm nền của preset. Ngày đêm/thời tiết tiếp tục do mixer quyết định.
- `src/mapAudio.js`, `src/audio.js`, `src/world.js`: dùng chung mixer; không tạo nguồn phát riêng cho từng vật thể. Giới hạn 5 lớp mục tiêu, 7 vòng lặp cả chuyển tiếp, có fallback mono. Cache cảnh, giới hạn 24 neo mỗi lớp và 112 tổng. Không tải tệp âm thanh mới hoặc cập nhật mạng.
- `studio/world.js`, `studio/index.html`, `studio/world.css`: Nghe cảnh → chọn Tâm bản đồ đang xem, Điểm vào hoặc Toàn cảnh. Nguồn âm đánh dấu vị trí trên bản đồ. Kéo vùng nhìn để kiểm tra âm lượng theo khoảng cách. `studio/preview.js`: nghe theo vị trí nhân vật khi chạy thử.
- Không thay save, combat, va chạm hay cấu hình online. Chỉ local.

## Kiểm thử
- PASS `node scripts/spatial-audio-test.mjs`: 48 preset, 288 tổ hợp vị trí/ngày đêm, suy giảm, stereo pan, giới hạn nguồn phát và dừng sạch.
- PASS `node scripts/map-audio-mixer-test.mjs`: 576 tổ hợp, 23 chất âm, không quá 7 vòng lặp, chống lặp sấm, tắt khi ẩn tab; mixer không có StereoPanner vẫn chạy.
- PASS kiểm tra cú pháp JS. Chưa xác nhận trực quan hoặc nghe thử trong trình duyệt ở lượt này do kết nối local; chưa đo FPS/pin trên điện thoại thật.