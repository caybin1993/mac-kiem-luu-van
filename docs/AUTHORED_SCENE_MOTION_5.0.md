# Tách lớp cảnh vật từ ảnh nền cũ
Ngày 29/12/2026 — chỉ local.

- 16 nguồn ảnh vẽ liền cảnh, 82 vùng chọn nguyên bản: 54 tán cây, 28 vùng tinh quang/hỏa quang. Thân cây, bóng đổ, cấu trúc đá và nền gốc vẫn cố định.
- Nền chuẩn giữ nguyên. Atlas RGBA chứa sprite và lớp vá trong suốt cho tán cây; hiệu ứng sáng giữ nền tĩnh, chồng ánh sáng theo nhịp. Mặt nền bị che được ước lượng từ ảnh gần đó hoặc atlas vân nền bổ sung.
- Runtime chỉ render trên ảnh nguồn tương ứng, bỏ qua nền do người dùng thay, tránh vùng lặp ghép mờ, chỉ phản chiếu ngang. Giới hạn 22 lớp trong vùng nhìn game, 40 trong Studio, tối đa 3 atlas nạp theo nhu cầu. Tắt chuyển động khôi phục ảnh gốc hoàn toàn. Không gửi dữ liệu mạng.
- Kho Studio nhận 82 PNG có tên tiếng Việt; nút Cảnh động dùng chung renderer với game. Tán cây có thể tái sử dụng như cảnh vật riêng.
- Chưa tách mọi cây/công trình trong từng ảnh; đây là các vùng tiêu biểu. Lớp sáng không phải hoạt ảnh vật thể đầy đủ. Chưa đo FPS trên điện thoại thật.
- Kiểm thử: scripts/authored-scene-motion-test.mjs (82 vùng, 16 ảnh) và scripts/map-motion-test.mjs (48 map), node --check. Studio local đã xác nhận 82 tài nguyên, 8 mẫu ở Làng Thê Hà và bật/tắt cảnh động.
- Tái tạo atlas: scripts/build-authored-scenes.ps1, dữ liệu scripts/authored-scene-cuts.json. Không thay ảnh gốc, map ID, world.json, save, combat, va chạm và cổng. Không push hoặc deploy.
