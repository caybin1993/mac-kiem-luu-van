# Ngày đêm sinh động — Mặc Kiếm Lưu Vân 5.0
Ngày 29/12/2026 — chỉ local.

- Giữ chu kỳ thời tiết cũ gồm 4 lượt × 90 giây (6 phút), và không sửa weather buff, rơi đồ ban đêm, save, cổng hoặc va chạm. Ánh sáng theo đồng hồ hiện có, 18 giây chuyển bình minh/hoàng hôn; 4 mốc bình minh, ban ngày, hoàng hôn, ban đêm. Cài đặt ngày/đêm riêng của bản đồ được tôn trọng. Các hang/cảnh ma vẫn giữ sắc trầm cả ngày với độ tối bổ sung.
- Ba bảng màu đêm (xanh chàm, tím tiên giới, đỏ tím ma giới). Tông ấm lúc bình minh/hoàng hôn. Lớp phủ tối tối đa 30%; áp lên cảnh và nhân vật trước projectile/VFX nổi và tên nhân vật để bảo toàn độ rõ.
- Đèn có sprite tắt/sáng, hòa dần khi trời tối và halo 3 màu tái sử dụng (canvas gradient 96×96 tạo một lần). Chim có neo nghỉ gần cây/công trình trong bán kính 420 nếu tìm thấy, thu quỹ đạo về neo và mờ dần; khi không có neo hợp lệ, chim chỉ mờ dần. Đây là hoạt ảnh nghỉ trực quan, chưa phải tổ chim vật lý. Bướm ngừng xuất hiện khi đêm xuống. Đom đóm neo thực vật ở map thích hợp, không sinh tùy tiện trong hang, tuyết, dung nham; giới hạn 12 đom đóm + 5 đèn sáng trong vùng nhìn game.
- Game và Studio dùng chung renderer. World Editor thêm bộ chọn xem trước 4 mốc và tự động (chu kỳ mô phỏng 24 giây), bộ lọc riêng đom đóm; không ghi thiết lập preview vào bản nháp. Nút Cảnh động/reduced-motion dừng chuyển động nhưng vẫn giữ ánh sáng tĩnh. Tham số Studio `light=night` hay `light=dusk` giúp mở cảnh trực tiếp.
- HUD tooltip thiên tượng hiển thị tên pha mới; giữ nguyên các cơ chế cũ. Xóa fallback đom đóm phân bố tùy ý ở map không có sinh cảnh phù hợp.
- Kiểm thử riêng `scripts/map-daylight-test.mjs` dùng VM không fetch/network/save. Kiểm tra 48 bản đồ và thực thi GameWorld.render tại hoàng hôn/ban đêm, chuyển mốc, ghi đè ngày/đêm, anchor nghỉ, cull, ngân sách, ánh sáng tĩnh. Chưa đo FPS trên điện thoại thật; chưa kiểm thử multiplayer hoặc toàn bộ gameplay online.
- Studio xác nhận trực tiếp bộ chọn 4 mốc, chuyển hoàng hôn/ban đêm và lọc đom đóm ở Làng Thê Hà.
- Mã: src/mapDaylight.js, src/mapMotion.js, src/mapEcology.js, src/mapAmbience.js, src/world.js, src/main.js; studio/world.js, studio/index.html, studio/world.css. Không triển khai GitHub/Firebase.

Kết quả VM: PASS 48/48 bản đồ render thực tế ở hoàng hôn và ban đêm; 520 neo đom đóm ở 12 map, 11 map đèn, 561 neo chim nghỉ; tối đa quan sát 12 nhóm chiếu sáng. Giới hạn thiết kế 17 nhóm game. PASS kiểm tra pha, ghi đè, cull, pause và dữ liệu không đổi.
