# 30/12/2026 — NPC riêng từng thành và nhiệm vụ địa phương

## NPC

- Vẽ 29 sprite chibi riêng, 80×96 RGBA: 20 NPC dịch vụ cho Chiếu Xuyên Trấn, Hà Lĩnh Thành, Vân Khê Thành, Thiên Khuyết Tiên Thành; 7 Tiếp Dẫn Sứ khác nhau, 2 NPC Ma Môn Quan. Giữ 11 NPC riêng đã có của Làng Thê Hà/U Minh Ma Thành.
- Hai atlas gốc được lưu trong `assets/npcs-city/`; có script `scripts/prepare-city-npcs.ps1` để tái tạo các sprite. Không đổi ID NPC, vị trí, chức năng cửa hàng, rèn, tu hành, luyện đan, lôi đài hoặc va chạm.
- `src/cityNpcArt.js` ánh xạ theo ID địa phương và vai trò; `src/arena.js`, `src/world.js` render ảnh, tên, vai trò và dấu nhiệm vụ. Tên hiển thị đồng bộ trong bản đồ và thoại NPC.
- Tiếp Dẫn Sứ tại thành mở thoại nhiệm vụ địa phương ở game thường; Studio giữ hội thoại nháp riêng. Ma Môn Quan có hội thoại và nhiệm vụ riêng, không dùng nhầm chuỗi của làng.

## Nhiệm vụ địa phương

21 nhiệm vụ một lần, 3 mỗi nơi, không xóa 68 nhiệm vụ phụ cũ. Nhận tại NPC, sau đó mới tính tiến độ trên bản đồ chỉ định (thăm địa danh, hạ quái thường, hạ yêu vương, hái linh thảo). Không tính quái trong thử luyện, lôi đài hoặc sai bản đồ. Hoàn thành quay về đúng NPC để trả nhiệm vụ, nhận Tu Vi và Linh Ngọc. Thành chỉ hiển thị quest mới ở NPC có giao việc, và giữ chuỗi/dịch vụ cũ ở các NPC khác.

- `src/cityOrders.js`: dữ liệu, xác thực địa phương/NPC, tiến độ, nhận/trả một lần, hoàn tác khi không ghi được save.
- `src/cityOrdersUI.js`, `src/npcSideQuests.js`, `src/modals.js`, `styles/city-npcs.css`: thoại, chân dung, nút đi tới hoặc quay về NPC, Bảng Nhiệm Vụ → Phụ Tuyến.
- Lưu trong `profile.npcSideQuests.localOrders`, không sửa `claimed` hiện có. Tiến độ theo autosave game, nhận/trả lưu ngay; phòng Studio chỉ giữ phiên cô lập. Không kết nối máy chủ production, cân bằng thưởng chỉ là mức ban đầu cho thử nghiệm local.

## Kiểm thử

- `scripts/city-orders-test.mjs`: 29 ảnh và tên khác nhau, 21 nhiệm vụ/7 địa phương đúng mục tiêu, nhận/trả đúng NPC, tải lại save, thử lỗi ghi, chống nhận lặp.
- `scripts/city-orders-world-test.mjs`: GameWorld thực thi sự kiện đến bản đồ, hạ 6 quái, hái thảo, trả thưởng và render sprite ở bốn thành.
- `scripts/quest-stability-test.mjs` và smoke test tổng đã qua; không chỉnh dữ liệu lưu thật.
- `scripts/city-npc-ui-test.mjs` chạy Edge với sprite thật, mở thoại và bấm Nhận/Trả trên kích thước 390×844, 844×390; HUD layout 10 kích thước và mobile landscape đều đạt.
- Chưa thử thiết bị di động thật hoặc máy chủ nhiều người chơi.
