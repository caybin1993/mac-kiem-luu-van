# Mặc Kiếm Studio 5.0 · Trình biên tập chiến đấu

## Mở Studio
- http://127.0.0.1:5280/studio/
- Yêu quái: /studio/combat.html?view=monster
- Hoạt ảnh: /studio/combat.html?view=animation
- Kỹ năng: /studio/combat.html?view=skill

## Quy trình làm nội dung
1. Hoạt ảnh: chọn một trong 24 mẫu từ 6 sprite sheet có sẵn, nhân bản; hoặc tạo mới và nhập PNG/WebP. Chọn số cột/hàng, điểm neo và hướng nguồn. Chọn một trong 7 trạng thái, bấm các ô để thêm khung theo thứ tự; chỉnh FPS/lặp. Khung 0 là ô đầu tiên. Nhấn Lưu bản nháp trước khi chuyển tab.
2. Kỹ năng: **130 chiêu gốc của 13 binh khí có thể chỉnh sửa trực tiếp** (`name`, `desc`, `color`, `power`, `cd`, `mp`, `radius`, `slow`, `healPct`, `leech`, `guard`, `maxTargets`, `width`) qua cơ chế ghi đè an toàn `combat.skillOverrides` — giữ nguyên ID gốc, hoạt ảnh, combo, hiệu ứng VFX & cooldown trong game khi chạy thử sandbox, có nút **Khôi phục gốc** và tự động ghi lịch sử/so sánh diff. Bạn vẫn có thể nhân bản hoặc tạo mới kỹ năng vùng đánh Studio riêng (gắn tối đa 4 chiêu vào thanh thử).
3. Yêu quái: nhân bản một trong 112 mẫu cũ. Sửa HP/ATK/DEF/EXP/linh thạch ở đơn vị chỉ số thực tế của GameWorld (không nhân STAT_SCALE lại), tốc độ, tầm phát hiện, tầm đuổi, hồi sinh, kích thước, hoạt ảnh, tối đa 8 kỹ năng mỗi giai đoạn. Boss có ngưỡng HP và hệ số sát thương giai đoạn 2. Không gán chiêu thì dùng đòn mặc định theo loại quái.
4. Thêm điểm sinh quái vào một bản đồ không an toàn; trong World Editor chọn lại vị trí/số lượng/bảng rơi, hoặc bấm Đấu thử để mở võ đài tạm trong bộ nhớ.
5. Kiểm tra, lưu nháp, xuất JSON hoặc xuất bản local. Phòng thử dùng GameWorld thật, hồ sơ sandbox, không lưu tiến trình, không kết nối game online. Bản phát hành local vẫn chưa tự áp dụng vào game chính.

## Kỹ thuật
Schema v1 cũ không thay đổi: thêm tùy chọn combat = {version:1,monsters:{},animations:{},skills:{},playerSkillIds:[]}. Mỗi editor lưu chung revision của toàn dự án, chống ghi đè nhầm từ tab cũ. Tài nguyên nhập mới dùng chung kho ảnh hiện hữu. Mẫu gốc được bảo vệ, không tự sửa.
- src/studioCombatModel.js: catalog, factory, validation, chuyển runtime, hình học vùng đánh và cắt frame.
- src/studioCombatRuntime.js: hoạt ảnh point-sampled, AI quái, cast + cooldown + né đòn, VFX cũ với giới hạn 10 trường hiệu ứng, skill thử của nhân vật.
- studio/combat.html, combat.css, combat.js: UI tiếng Việt.
- studio/world.js, src/studioWorldModel.js, src/studioTerrainValidation.js: map/spawn/loot và kiểm tra tham chiếu.
- studio/preview.*: arena, thanh kỹ năng, HUD cooldown.
- studio-api.mjs: kiểm tra cấu trúc combat và tính hợp lệ khi xuất bản.

## Giới hạn hiện tại
- 24 preset cũ chỉ dùng các khung đã có, không tự sinh động tác Hurt/Death/Spawn riêng. Nhập sheet mới để tác giả bổ sung.
- Các bản sao kỹ năng gốc chuyển sang mô hình một lần sát thương theo vùng; không tự sao chép toàn bộ logic buff, triệu hồi, projectile, combo nhiều hit hoặc bí tịch. Kỹ năng gốc vẫn giữ nguyên.
- Hoạt ảnh tạo được gán cho quái/Boss. Có thể xem/cắt ảnh nhân vật trong editor nhưng chưa thay bộ hoạt ảnh nhân vật chính hoặc trang phục runtime.
- Không hỗ trợ phát hành online, sửa save thật hoặc thay đổi schema server; cần bước tích hợp server-authoritative riêng.

## Test
node --experimental-vm-modules scripts/studio-world-test.mjs
node scripts/studio-api-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
node --experimental-vm-modules scripts/collision-test.mjs

