# 30/12/2026 — NPC riêng từng thành và nhiệm vụ địa phương

## NPC

- Vẽ 29 sprite chibi riêng, 80×96 RGBA: 20 NPC dịch vụ cho Chiếu Xuyên Trấn, Hà Lĩnh Thành, Vân Khê Thành, Thiên Khuyết Tiên Thành; 7 Tiếp Dẫn Sứ khác nhau, 2 NPC Ma Môn Quan. Giữ 11 NPC riêng đã có của Làng Thê Hà/U Minh Ma Thành.
- Hai atlas gốc được lưu trong `assets/npcs-city/`; có script `scripts/prepare-city-npcs.ps1` để tái tạo các sprite. Không đổi ID NPC, vị trí, chức năng cửa hàng, rèn, tu hành, luyện đan, lôi đài hoặc va chạm.
- `src/cityNpcArt.js` ánh xạ theo ID địa phương và vai trò; `src/arena.js`, `src/world.js` render ảnh, tên, vai trò và dấu nhiệm vụ. Tên hiển thị đồng bộ trong bản đồ và thoại NPC.
- Tiếp Dẫn Sứ tại thành mở thoại nhiệm vụ địa phương ở game thường; Studio giữ hội thoại nháp riêng. Ma Môn Quan có hội thoại và nhiệm vụ riêng, không dùng nhầm chuỗi của làng.

## Rà soát NPC và Tổng đàn Tông Môn

- Kiểm kê 44 bản đồ game gốc và 48 bản đồ trong từng bản Studio local. 38 điểm xuất hiện của Tuần Du Đạo Nhân dùng hình riêng của cùng nhân vật. Sáu NPC tại Tổng đàn, bản đồ được tạo khi mở phòng thử, trước đây dùng sprite người chơi.
- Vẽ sáu PNG RGBA 80 × 96 cho Chấp sự Đại điện, Trưởng lão Tàng Kinh, Đan sư, Quản sự Linh Điền, Hộ pháp Trấn Sơn và Thủ kho Tông Môn. Mỗi người có trang phục và đạo cụ theo vai trò. Cùng một ảnh được dùng trên bản đồ và bảng dịch vụ. ID, tọa độ và các dịch vụ vẫn lấy từ dữ liệu hiện có.
- NPC thiếu ảnh riêng dùng hình NPC dựng sẵn trong lúc ảnh tải hoặc khi gặp NPC mới. Nhánh vẽ người chơi đã được bỏ khỏi vòng vẽ NPC.
- Kiểm thử phòng Tổng đàn local ở 390 × 844 và 844 × 390 bằng hồ sơ Studio trong bộ nhớ. Xác nhận cả sáu ảnh được vẽ trên bản đồ, chạm từng NPC mở đúng công trình và ảnh trong bảng dịch vụ tải đúng. Kiểm tra cú pháp, guild-hq-test, city-orders-world-test, feature-icons-test và smoke test đều đạt.

### Hoạt ảnh NPC Tổng đàn

- Sáu NPC có nhịp đứng chờ và nhịp trò chuyện riêng. Chấp sự nghiêng ngọc lệnh và làm nổi dòng trong sổ, Trưởng lão lật trang kinh, Đan sư lắc nhẹ bình và đẩy bọt khí, Quản sự khẽ lay nhánh thảo dược, Hộ pháp nghiêng pháp ấn tỏa linh quang, Thủ kho lắc chìa khóa rồi rà sổ kho.
- Tạo khung từ các lớp đạo cụ của sprite gốc, giữ điểm chân và tỷ lệ. NPC đang trò chuyện và ảnh trong bảng dịch vụ dùng cùng đồng hồ. Ra khỏi tầm NPC hoặc mở trận thủ Tổng đàn sẽ kết thúc hoạt ảnh thoại. Tùy chọn giảm chuyển động của trình duyệt dùng ảnh đứng tĩnh.
- Kiểm thử trên Chrome local tại 390 × 844 và 844 × 390 với hồ sơ Studio riêng. Cả sáu NPC đổi khung ở hai trạng thái, ảnh trong bảng dịch vụ chuyển động, vùng đặt chân giống nhau giữa các khung, và rời đi thì kết thúc thoại. Kiểm tra cú pháp, guild-hq-test, city-orders-world-test và smoke test đều đạt.

### Đệ tử Pháp Trận

- Thay hình tròn và tam giác giữ chỗ của Đệ Tử Hộ Pháp và Đồng Môn Trợ Trận bằng hai sprite kiếm khách pixel có sẵn, áo lam và áo vàng. Mỗi người vẽ theo thứ tự chiều sâu riêng và quay trái phải theo hướng di chuyển. Giữ nguyên số đệ tử, quỹ đạo và cơ chế trợ chiến.
- Bản tiếp theo dùng hai bộ ảnh riêng trong `assets/sect-disciples/`. Đệ Tử Hộ Pháp mặc giáp ngọc, nâng rồi đẩy pháp ấn. Đồng Môn Trợ Trận mặc áo ngà, buộc dải đỏ, lấy đà rồi vung kiếm. Mỗi bộ có sáu khung với điểm chân cố định. Nhịp bước dựa trên quãng đường thực tế. Đòn trúng ở khung ra chiêu, với ấn ngọc hoặc kiếm khí riêng. Giữ hệ số sát thương, tầm đánh và nhịp hồi chiêu cũ.
- Chrome local tại Hải Kính Lưu Ly đã ghi nhận đủ cả sáu khung và hai hiệu ứng trong giao tranh ở 390 × 844 và 844 × 390. Hồ sơ thử dùng bộ nhớ. Kiểm tra logic xác nhận sát thương trùng khung ra chiêu, không đánh mục tiêu đã chết hoặc trong vùng an toàn.
- Gỡ đệ tử đi theo khỏi bản local theo yêu cầu. Người chơi không còn được hai đệ tử tự đánh quái ngoài bản đồ. Giữ dữ liệu Tông Môn, Pháp Trận và nguyên liệu ảnh đã tạo trong dự án.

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
