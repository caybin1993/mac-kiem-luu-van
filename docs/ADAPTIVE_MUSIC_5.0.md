# Nhạc nền thích ứng — Mặc Kiếm Studio 5.0

Ngày 2026-12-30 · Chỉ cập nhật local.

## Thiết kế
- `src/musicThemes.js` giữ nguyên tám bộ âm giai, hợp âm, mô-típ và chất nhạc thủ công sẵn có trong audio.js. `src/adaptiveMusic.js` phối lại chúng theo 48 bản đồ (tám họ chủ đề, mỗi bản đồ có biến thể tiết tấu/nhịp rải), không tải nhạc mới. Bảy trạng thái: du ngoạn, giao chiến, Boss, Boss cuồng nộ, độ kiếp, đột phá thành công, độ kiếp thất bại. Ba trạng thái cảnh giới có biến thể theo đủ 15 mốc; không tải hay dựng trước toàn bộ vòng nhạc; chỉ dựng cấu hình đang cần.
- `src/world.js` cập nhật nhạc mỗi 0,35 giây; combat theo thực sự gây/nhận sát thương, Boss đang giao tranh chứ không chỉ vì có Boss trên map. Giữ nhạc giao chiến 7,5 giây, Boss 9 giây từ sự kiện gần nhất nếu còn sống và trong phạm vi. Kết quả đột phá thành công giữ 7 giây (Phi Thăng 10), thất bại 6 giây. Ưu tiên độ kiếp > kết quả > Boss > giao chiến. `src/studioCombatRuntime.js` nối Boss tùy chỉnh.
- `src/audio.js` chế độ thích ứng mặc định cho cấu hình cũ, thêm lựa chọn nhạc nền MP3 cũ không sửa file. Âm lượng, bật/tắt, lựa chọn lưu riêng trong thiết lập trình duyệt hiện có; không tác động save nhân vật. Dừng vòng nhạc khi tắt âm hoặc ẩn tab, giữ SFX và âm môi trường riêng biệt.
- Chuyển nhạc tuyến tính 1,7 giây (fade đầu 0,6 giây), giữ vị trí tương đối trong câu nhạc khi cùng map, yêu cầu mới nhất được ưu tiên, các yêu cầu cũ đang dựng bị hủy. Tối đa hai nguồn vòng lặp, 3 mẫu cache LRU, PCM mono 16 kHz tối đa 16,8 giây/mẫu (~3,23 MB cache chưa tính overhead và nguồn chuyển tiếp). Dựng bất đồng bộ chia thành nhóm 5 sự kiện, không chạy trình tổng hợp mỗi frame, bỏ bộ convolution thường trực của engine cũ. Không có âm thanh tải thêm qua mạng ở chế độ thích ứng.

## Studio
- `/studio/audio.html#music`: chọn map/trạng thái/cảnh giới, nghe nhạc, thay đổi khi đang nghe, chạy chuỗi minh họa 7 trạng thái cách nhau 6,5 giây, dừng và kiểm tra 336 cấu hình cơ bản. Âm lượng nghe thử độc lập; không ghi bản nháp. Đây là phòng nghe và kiểm tra, không phải trình biên tập bản nhạc.
- `/studio/preview.html`: nút Nhạc thích ứng, dùng luồng GameWorld thực tế, không ghi thiết lập người chơi.

## Kiểm thử
- PASS `node scripts/adaptive-music-test.mjs`: 48 × 7 trạng thái, tổng 2.352 cấu hình với tất cả 15 cảnh giới, 56 vòng PCM từ 8 họ chủ đề × 7 trạng thái; kiểm tra tín hiệu, biên độ, điểm nối, độ trễ/hysteresis trạng thái, chuyển tiếp tối đa 2 nguồn, LRU 3, hủy render, kết xuất async đồng nhất.
- PASS `node scripts/adaptive-music-engine-test.mjs`: mock SoundEngine public API, đổi bản đồ/trạng thái, ẩn/hiện, nhạc cũ, tắt/mở âm lượng, dừng và lưu thiết lập biệt lập.
- PASS combat-audio-test (382 mẫu), spatial-audio-test (288), map-audio-mixer-test (576), node --check.
- Chưa xác nhận nghe trực tiếp UI trình duyệt và điện thoại thật, chưa đo CPU/FPS/pin. Lượt trước server/smoke tổng quát bị auto-review chặn bởi cảnh báo kết nối telemetry ngoài phạm vi local; không chạy lại bằng cách khác. Không cập nhật GitHub/Firebase, không sửa save, chỉ số, chiến đấu hay world.json.
