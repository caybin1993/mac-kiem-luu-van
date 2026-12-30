# Âm thanh chiến đấu — Mặc Kiếm Studio 5.0

Ngày 2026-12-30, chỉ local. Kế thừa Web Audio và các thiết lập âm thanh sẵn có. Không thay nhạc nền; không thêm sample ngoài hay gửi dữ liệu mạng.

## Hệ thống
- `src/combatAudio.js`: 13 chất âm binh khí, hồ sơ kỹ năng theo ID, hình thức tấn công, hệ số cấp bậc và nhịp liên kích. 8 mặt nền, ba biến thể mỗi mặt. Boss theo ID, 4 giai đoạn (niệm phép, xuất chiêu, cuồng nộ, tiêu diệt); 15 cảnh giới × bắt đầu, thành công, thất bại độ kiếp.
- `src/audio.js`: `CombatSfxEngine` dùng chung SFX gain và nút âm lượng cũ, giới hạn 12 luồng mới, ưu tiên cảnh giới/Boss/chiêu trên tiếng bước chân, cache LRU 28 mẫu mono 16 kHz (tối đa khoảng 2,96 MB PCM). Khi tắt âm hoặc ẩn tab dừng mẫu đang phát, không làm thay đổi âm môi trường hoặc nhạc nền. Các âm UI cũ vẫn dùng đường phát cũ.
- `src/world.js`: phát âm sau khi kỹ năng vượt qua điều kiện mở khóa/MP/hồi chiêu; tiếng bước chân chỉ khi thật sự di chuyển, không khi ngự kiếm, đả tọa, lướt hoặc bị tiêu diệt. Dùng mặt nước, cầu gỗ, sân lát từ dữ liệu map nếu có; các nền còn lại theo biome. Boss xa hơn 640 đơn vị không phát, gần hơn có suy giảm âm và stereo. Gắn âm cảnh giới vào luồng đột phá/độ kiếp.
- `src/studioCombatRuntime.js`: Boss và chiêu chỉnh trong Studio cũng phát khi thực sự thi triển. Tiếng Boss được giới hạn theo vị trí; không tạo sự kiện mạng mới.
- `studio/audio.html`: phòng nghe thử bản nháp, chọn binh khí và chiêu, bề mặt, Boss và cảnh giới, điều chỉnh âm lượng riêng, dừng, kiểm tra toàn bộ. Nếu API không truy cập được thì hiển thị catalog mặc định và thông báo. Đây là phòng nghe/kiểm thử, không phải công cụ chỉnh tham số âm thanh hoặc lưu vào bản nháp.

## Kiểm thử
- `node scripts/combat-audio-test.mjs`: bản nháp rev 37 có 13 binh khí, 156 chiêu, 36 Boss × 4, 8 bề mặt × 3, 15 cảnh giới × 3, tổng 382 mẫu khác nhau, hữu hạn và có tín hiệu. Kiểm tra trần 12 luồng, LRU 28, ưu tiên, stereo/mono, dừng và nhận diện bề mặt.
- PASS `node scripts/spatial-audio-test.mjs` (288 tổ hợp), `node scripts/map-audio-mixer-test.mjs` (576 tổ hợp), `node --check` cho các JS sửa.
- Chưa chạy smoke GameWorld tổng thể và chưa nghe trực tiếp trên trình duyệt/điện thoại: lần trước server và smoke bị môi trường auto-review chặn bởi cảnh báo telemetry không thuộc phạm vi local. Không chạy lại bằng cách khác. Chưa đo CPU/pin/FPS thực tế.
- Không thay dữ liệu lưu nhân vật, chỉ số, tỷ lệ rơi, world.json hoặc phiên bản online.
