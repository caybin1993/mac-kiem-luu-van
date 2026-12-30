# Hoạt ảnh môi trường — Mặc Kiếm Studio 5.0

## Phạm vi
- 48 profile riêng theo địa danh, 13 chủ đề: hoa, rừng, đầm, sông, tinh thể, tử tinh, kim quang, tuyết, lửa, mây, biển, vực âm, huyết vực.
- src/mapMotion.js: lớp hiệu ứng môi trường độc lập, thời gian 20 bước/giây, không dùng mạng, không tạo thêm dữ liệu đồng bộ hay save. Mỗi vật thể có pha dựa trên vị trí.
- src/seamlessTerrain.js: tách cây, hoa, trúc, tinh thể ra khỏi ảnh nền cache khi atlas đã sẵn sàng; giữ nguyên điểm chân, kích cỡ, cách chọn ảnh, collider, bố cục và thứ tự ngẫu nhiên. GameWorld vẽ cùng Y-sort với nhân vật. Dấu ấn có cây lay hoặc ánh linh quang tùy hình.
- src/tiledBiome.js: áp dụng gió vào các sprite cây, bụi trà, khóm lau tách nền, giữ nguyên cây tĩnh nếu vượt ngân sách. Nước của biome cũ tiếp tục chảy.
- Các mặt nước mới dùng đúng collider nước hiện có; thác nhỏ có dải nước, mép đá và bọt theo thời gian. Không xây thác ở vùng khô. Các ảnh nền vẽ liền cảnh cũ không sửa pixel nền, chỉ thêm lớp hạt và dấu ấn động, không bóc tách từng cây khỏi ảnh.
- studio/world.js: dùng renderer chung, hiện chủ đề động ở thông tin map, nút Cảnh động Bật/Tắt chỉ ảnh hưởng xem trước, không sửa bản nháp hoặc bản xuất bản. Nhận diện cây và tinh thể đặt thủ công theo tên tài nguyên.
- Game: tối đa 22 vật thể vật liệu lay/phát sáng mỗi lượt render, các vật thể khác vẫn vẽ tĩnh; cull theo camera, tối đa 18 hạt mới, 3 vùng nước, 1 thác. Studio tối đa 28 hạt, 4 vùng nước, làm mới khoảng 12,5 lần/giây, dừng khi tab khuất hoặc đang kéo thả. Tôn trọng tinh chỉnh hệ điều hành prefers-reduced-motion. Không hạ tốc độ mô phỏng hoặc đồng bộ nhân vật.
- Không cần ảnh mới, tái sử dụng atlas và sprite từ kho hiện có. Giữ nguyên collision, ID, cổng, quái, Boss, world.json, save.

## Xác nhận
- PASS node --check các module thay đổi.
- PASS scripts/map-motion-test.mjs: 48 profile, 48 map có scene runtime, 1.996 sprite vật liệu có thể chuyển động trong tổng số map (không đồng thời), 6 map cây vật liệu, 6 map tinh thể vật liệu, 12 map nước, 4 map thác; cache scene ổn định khi render 2 lần, giới hạn hạt, culling, tĩnh khi tắt, giảm chuyển động, va chạm và save không đổi.
- Kiểm tra Studio trên trình duyệt local: Đài Ấn Tịch Dương, Nguyệt Kính Hồ, Linh Lộ Cốc; nút bật/tắt hoạt động, không có lỗi console ghi nhận. Đã giữ lại map ban đầu.
- Chưa xác nhận kết quả nhóm hồi quy seamless-terrain-test/smoke-test do cảnh báo telemetry ngoài dự án. Chưa đo FPS thực trên điện thoại hoặc thử online.
- Chỉ thay đổi mã nguồn local; chưa push hoặc deploy.