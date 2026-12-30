# Sinh cảnh chuyển động — Mặc Kiếm Lưu Vân 5.0
Ngày 29/12/2026 — local, không phát hành.

- 48 hồ sơ sinh cảnh theo địa danh; 41 bản đồ có vị trí thực tế cho ít nhất một loại mới. Các hang không có công trình phù hợp giữ hiệu ứng cũ, không sinh động vật tùy tiện.
- 6 loại: cá (3 khung, 2 màu), bướm (3 khung, 3 màu), chim (3 khung, 2 màu), đèn lồng (3 màu, đung đưa quanh neo), khói (2 khung, 2 màu), mây (2 màu, trôi nhẹ). Pixel art nhỏ tự dựng từ ma trận màu, gom vào một canvas atlas 384×128 tái sử dụng.
- Cá chỉ neo vùng va chạm nước và tránh phần cầu đã cắt; bướm gần nguồn thực vật; chim/mây chạy theo tọa độ thế giới; khói/đèn chỉ neo vào vùng công trình, vị trí mép mái ước lượng (không nhất thiết đúng ống khói vẽ sẵn). Không thêm cá vào dung nham/Ma giới.
- Game và Studio dùng chung createMapMotionScene/drawMapMotion, cull vùng camera, giới hạn nhóm hoạt ảnh mỗi khung 4 cá + 4 bướm + 3 chim + 5 đèn + 3 khói + 2 mây (tối đa 21 nhóm trong game; mỗi khói tối đa 3 hạt). Studio có thêm tối đa 2 nhóm mỗi loại để xem toàn map; tắt Cảnh động hoặc thiết bị bật reduced motion sẽ dừng. Bộ lọc Sinh cảnh chỉ tác động bản xem trước, không thay save.
- Sửa hồi quy World Editor: khai báo sourceReady, nạp đúng atlas nền cũ và áp lại lớp vá/sprite đã tách. Hiển thị số lượng neo sinh cảnh theo map bằng tiếng Việt.
- Kiểm thử chuyên biệt PASS: 48 profile, 41 map có neo, 11 map cá (281 neo), 18 map bướm (256 neo), 33 map chim (979 neo), 11 map đèn (148 neo), 6 map khói (29 neo), 39 map mây (1159 neo). Cực đại quan sát 18 nhóm ở thời điểm test, giới hạn thiết kế 21. Vị trí cá trong nước, đèn/khói trong công trình, tính xác định, cull, pause, không đổi va chạm/save.
- Studio kiểm tra giao diện Làng Thê Hà và Nguyệt Kính Hồ, xác nhận số neo và bật/tắt Cảnh động. Kiểm thử hồi quy gộp không lấy được kết quả do auto-review chặn kết nối telemetry. Chưa đo FPS điện thoại thật.
- Mã: src/mapEcology.js, src/mapMotion.js, studio/world.js, studio/index.html, studio/world.css; kiểm thử scripts/map-ecology-test.mjs.
