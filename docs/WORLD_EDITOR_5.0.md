# Mặc Kiếm Studio 5.0 — World Editor (mốc đầu tiên)

## Chạy local
- Chạy `node server.mjs` ở thư mục `mac-kiem-luu-van-5`, mở http://127.0.0.1:5280/studio/ hoặc nhấp đúp `start-studio.bat`.
- Game nền vẫn ở http://127.0.0.1:5280/?admin=1. Dữ liệu bản nháp/phiên bản local không tự động áp dụng vào game nền.
- Cổng 4271, dự án GitHub/Firebase cũ và save người chơi không thay đổi. Cloudflare chưa triển khai.

## Dùng trình chỉnh sửa
1. Chọn 1 trong 38 map cũ hoặc Tạo map (ID duy nhất, kích thước 480–6000 px). Map cũ giữ kích thước để không phá collider/cổng.
2. Kho ảnh: tìm/chọn cây, đá, công trình hoặc nhập PNG/WebP (tối đa 8 MB, 8192 px mỗi chiều và 24 MP). Asset upload định danh SHA-256, tái sử dụng khi trùng nội dung, lưu ở assets/studio/. Chọn ảnh để đặt hoặc làm nền; kéo thả được. Thay nền phải dùng collider tự vẽ, thao tác có xác nhận.
3. Dùng Chọn để di chuyển, cọ rải để đặt nhiều cảnh vật, zoom/con lăn, tay kéo, xoay/lật ngang/độ trong/nhuộm/điểm neo, lớp nền thấp/Y-sort/tiền cảnh. Tạo collider chân từ cảnh vật hoặc vẽ hình chữ nhật/tròn. Tick "Phi kiếm được bay qua" chỉ thay luật bay. Collider gốc giữ nguyên nếu dùng nền cũ.
4. Đặt và sửa cổng, điểm đến, tạo cổng về, NPC dùng chức năng gốc, tài nguyên linh thảo, điểm sinh quái từ 112 mẫu hiện có, số lượng/bán kính. Mẫu quái sử dụng chỉ số runtime gốc; không nhân STAT_SCALE lần hai. Không cho quái ở safe zone. Trang Viên, phó bản Cổ Mộ, Lôi Đài hạn chế thay đổi cơ chế riêng; cổng Trang Viên từ làng được bảo vệ.
5. Thời tiết tự động hoặc cố định; ngày/đêm có lựa chọn riêng. Kiểm tra dùng mask của GameWorld thật, kiểm tra điểm vào, cổng và điểm đáp, cả ID/tham chiếu/tỷ lệ.
6. Tab Vật phẩm rơi: chọn toàn map hoặc mẫu quái. Bật bảng tự định nghĩa, thêm món, tỷ lệ % độc lập từ 0–100, số lượng min/max. Bảng riêng quái ưu tiên bảng map; nếu không có thì dùng luật gốc. Bảng tùy chỉnh thay vật phẩm/trang bị rơi gốc (kể cả vật liệu boss mặc định), không thay EXP/Nguyên Bảo/phần thưởng quest. Có mô phỏng 1.000 lượt. Chỉ áp dụng sandbox, không phải roll phía máy chủ online. Không bật bảng trống trừ khi thực sự muốn loại toàn bộ rơi đồ tùy chỉnh.
7. Ctrl+Z/Y, Ctrl+S hoặc nút tương ứng. Lưu bản nháp vào .studio-data/world.json; lịch sử 12 bản, 40 thao tác undo trong phiên. Tệp được ghi atomically có revision chống ghi đè giữa tab. Menu … hỗ trợ xuất/nhập JSON, khôi phục bản nháp từ lịch sử, mở bản xuất bản. JSON giữ ID ảnh; khi chuyển máy sao chép cả assets/studio/ và .studio-data/ nếu cần lịch sử.
8. Chạy thử dùng GameWorld thật cùng va chạm/render/AI/combat với profile riêng trong bộ nhớ. WASD, phím mũi tên, chạm map; F bay/hạ cánh, J công; 1–4 kỹ năng. Chọn map để teleport thử, hiện collider, hồi máu. NPC tương tác ghi log trong phòng thử (chưa mở đầy đủ modal game). Quay lại Editor để tiếp tục.
9. Xuất bản local có xác nhận và validate; phiên bản released độc lập với draft. Chạy released từ menu …; không tự động deploy hoặc đổi game đang chạy.

## Các file
- studio/index.html, world.css, world.js: giao diện tiếng Việt, thao tác canvas.
- studio/preview.html, preview.js: phòng thử.
- src/studioWorldModel.js: schema v1, catalog adapter, bảng loot, kiểm tra.
- src/studioWorldRender.js: ảnh nền/cảnh vật chung.
- src/studioTerrainValidation.js: validator theo mask GameWorld.
- studio-api.mjs, server.mjs: API loopback, lưu revision/history, nhập ảnh.
- src/world.js, state.js: adapter chỉ kích hoạt khi sandbox áp map; giữ save thử nghiệm trong bộ nhớ.
- scripts/studio-world-test.mjs, scripts/studio-api-test.mjs: regression.

## Kiểm thử
```powershell
node --experimental-vm-modules scripts/studio-world-test.mjs
node scripts/studio-api-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
node --experimental-vm-modules scripts/collision-test.mjs
node scripts/validate-world-catalog.mjs
node scripts/connection-guard-test.mjs
node scripts/spark-online-test.mjs
```

## Chưa triển khai
- TMX/TSX, cắt atlas thành sprite, collider đa giác, tile brush nâng cao, sương khám phá/đường đi vẽ tay, biên tập phó bản theo đợt, hoạt ảnh môi trường, tự động ẩn tán che nhân vật, live minimap editor.
- Monster Editor tạo mẫu mới/AI/Boss, Animation/Skill/VFX/Character Editor và thiết kế trang phục đầy đủ vẫn là mốc sau.
- Loot chỉ hỗ trợ vật phẩm có ID hiện có và trang bị ngẫu nhiên, xác suất độc lập; chưa có pool trọng số, điều kiện chi tiết, pity, grant có thẩm quyền server.
- Cloudflare, multiplayer mới, tài khoản mới, quyền admin online, deployment và save production chưa được triển khai. Server Studio chỉ loopback; không dùng làm admin online.

