# Thời tiết động — Mặc Kiếm Studio 5.0

Bổ sung hiệu ứng trực quan cho 48 bản đồ theo bảy nhóm địa hình: ôn hòa 16, sông hồ 6, hàn địa 3, tầng mây 7, hoang mạc 1, hỏa vực 6, hang động 9. Bảy dạng: trời quang, mưa, giông sét, sương mù, tuyết, tro lửa và bụi cát.

- World Editor: thanh "Thời tiết" cho phép xem trước; chọn "Ngày đêm" độc lập để kiểm tra ánh sáng. URL hỗ trợ `wx=rain|thunder|mist|snow|ash|dust|clear` và `light=dawn|day|dusk|night`. Chọn bản đồ phù hợp.
- Thuộc tính → Thiên tượng → Thời tiết hình ảnh: chọn tự động theo địa hình hoặc cố định loại hình ảnh, lưu bằng cơ chế bản nháp hiện có. "Thiên tượng (chỉ số)" vẫn là hệ thống gốc.
- Tự động bám chu kỳ 90 giây mỗi pha trong game (360 giây đầy đủ); Studio xem nhanh 24 giây. Chuyển tiếp 8 giây ở game. Chim/bướm tìm chỗ trú hoặc giảm xuất hiện, đom đóm giảm ánh sáng khi thời tiết khắc nghiệt.
- Không mưa/tuyết trong hang, không mưa ở hỏa vực, không mưa ở hàn địa. Giông hỏa vực có tro thay mưa. Hiệu ứng dưới nhãn chiến đấu. Sấm sét là hình ảnh, chưa bổ sung âm thanh.
- Không thêm tài nguyên ảnh phải tải, không tạo mảng hạt theo khung hình, chỉ vẽ trong khung nhìn, dùng stamp sương lưu đệm. Game tối đa 44 hạt + 3 vùng sương + 1 tia sét, Studio 62 + 4 + 1; ánh chớp tối đa 5,5% độ đậm và tắt khi giảm chuyển động.
- Không thay đổi chỉ số thiên tượng, tỉ lệ rơi, chiến đấu, cấu trúc save nhân vật hoặc bản nháp cũ. Không xuất bản online.

Kiểm thử biệt lập (không API mạng / ghi save): `node --experimental-vm-modules scripts/map-weather-test.mjs` — PASS 48 lần dựng bản đồ thật, 576 tổ hợp khí hậu/chuyển tiếp, 7 dạng thời tiết, 128 lượt kiểm tra sét; đạt trần 44/62. Browser: Hàn Nguyệt Cốc ban đêm tuyết, Làng Thê Hà hoàng hôn giông sét, đổi xem trước giữ nguyên bản nháp 37. Chưa đo FPS trên điện thoại thật.
