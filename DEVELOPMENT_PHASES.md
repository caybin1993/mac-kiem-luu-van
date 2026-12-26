# Vạn Binh Vấn Đạo – Nâng cấp lõi, tu tiên và Tiên Hội online

## Giai đoạn 1
- Làng Thê Hà: sông/cây có cờ flyPassable, nhà vẫn chặn cả hai chế độ; test đã cập nhật tọa độ theo bản đồ 1800x1800 mới. 84 tuyến cổng kiểm tra được.
- CP tính sau cộng hưởng bộ và bonus tu tiên. STAT_SCALE giữ nguyên, không nhân chồng.
- Bế quan offline: offlinePendingSec giữ phần chưa nhận, tối đa 8 giờ; capture một lần khi đọc save, autosave không xóa thưởng.
- Cloud: giao dịch Firestore so sánh revision và activeSessionId, tự lưu 20 giây, lưu cục bộ riêng tài khoản, không ghi bản test Admin lên Cloud. Lỗi đồng bộ giữ bản cục bộ; cần xác thực với Firebase thật. Không còn mật khẩu Admin hard-code/bypass: dùng URL local ?admin=1.
- HUD: Hợp kích, Kiếm khí, Vũ dực với số hồi chiêu/khóa khi thiếu điều kiện.
- Rương Lôi Đài dùng rollGear chuẩn schema.

## Giai đoạn 2
Menu Tu Hành: Linh Sủng, Huyết Mạch, Thiên Phú.
- 3 linh sủng: mở theo cảnh giới, triệu hồi/nghỉ, tự hỗ trợ đánh và tăng EXP, tối đa Lv.10. Sprite nhỏ pixel vẽ bằng Canvas, chưa có atlas hoạt ảnh riêng.
- 3 huyết mạch, tối đa 5 tầng, mỗi lượt kích hoạt một loại. 5 nhánh Thiên Phú, tối đa 5 điểm/nhánh, +2 điểm/mốc cảnh giới.
- Bách Công: 2 đan hồi phục cao cấp, 1 đan Tu Vi, 3 linh phù; dùng nguyên liệu từ Trang Viên. Linh Phù dùng từ Túi Đồ.
- Đại Địa Đồ: Cổ Mộ Tàng Kiếm 3 độ khó, Tinh Anh / Huyền Cảnh có boss trận pháp riêng, thưởng x2/x3. Dữ liệu cũ được giữ.

## Giai đoạn 3 (beta có backend, chưa triển khai)
Tiên Hội mở từ Cài đặt, chat, Lôi Đài hoặc hồ sơ đạo hữu. Không giả lập chức năng online khi thiếu kết nối.
- Tổ đội 4 người, lời mời/nhận/từ chối/rời, chuyển đội trưởng (chưa có đồng bộ PvE chung hoặc chia loot).
- Luận Kiếm: hai tài khoản thật, chiến đấu theo lượt (không phải đánh thời gian thực trên Canvas). Server tính HP/MP, lượt, hạn lượt, kết quả, điểm xếp hạng.
- Bảng hạng server: hạng PvP, thắng/thua; một trận tính hạng đối với một đối thủ mỗi ngày.
- Tông môn người chơi 20 người, tạo/gia nhập/rời, chuyển chủ.
- Tiên Thị: escrow vật phẩm server, giá, mua/hủy, tự hoàn vật phẩm hết hạn. Kho Tiên Tệ và 3 vật phẩm online độc lập với kho PvE cục bộ để tránh nhân bản vật phẩm. Chưa kết nối kinh tế/đồ PvE.
- Backend `functions/index.js` + `functions/online-core.js`: xác thực Firebase Auth, giao dịch Firestore nguyên tử; client không đọc/ghi document onlineWorldPrivate. Beta giới hạn 80 tài khoản trong một thế giới, cần tách shard/document để scale production. Chưa có quy mô máy chủ lớn, chống gian lận PvE toàn diện, chiến đấu PvP realtime, đội săn boss chung.
- Không triển khai tự động hoặc ghi dữ liệu cloud thật. Người quản trị cần kiểm tra đúng Firebase project, quyền, billing và rules trước khi deploy. Cài Firebase CLI / dependencies trong môi trường được cấp mạng, kiểm thử Emulator, sau đó triển khai callable `onlineGame` vùng asia-southeast1 đúng project. Lệnh tham khảo (điền project ID thuộc quyền quản trị):

    cd functions
    npm install
    cd ..
    firebase deploy --only functions:onlineGame --project YOUR_PROJECT_ID

  Kiểm tra rules hiện hành trước khi cập nhật riêng; không ghi đè rules production ngoài ý muốn. Mở 2 trình duyệt với 2 tài khoản khác nhau trong bản thường (không dùng admin=1), vào Tiên Hội và xác nhận lời mời, trận đấu, bảng hạng, giao dịch.

## Kiểm tra cục bộ
    node scripts/validate-world-catalog.mjs
    node --experimental-vm-modules scripts/collision-test.mjs
    node --experimental-vm-modules scripts/smoke-test.mjs
    node --experimental-vm-modules scripts/depth-test.mjs
    node --test functions/test.mjs

Node syntax check toàn bộ JS/MJS. Các bài test chạy với save trong bộ nhớ/transaction giả lập; không đụng tới save của người dùng. Chưa kiểm chứng cloud production, auth thật, mobile vật lý hoặc tải nhiều người chơi.

## Bản 4.1 thử nghiệm local — Thiên Đạo Ký

- Mở qua Nhiệm Vụ → Sổ Thiên Đạo. Không đổi 7 tab đáy hay bố cục HUD khi chiến đấu.
- Sơn Hải Yêu Phổ: tự đồng bộ từ 112 mục quái trong catalog, phân biệt theo map + catalogId. 3 mốc mỗi loại; thường 1/10/30, boss 1/3/6. Không tính quái trong thí luyện, phó bản hay lôi đài.
- Truy nã: mỗi ngày 2 quái thường và 1 boss từ địa vực đủ điều kiện đã mở; mục tiêu cố định trong ngày, không reroll khi đổi map hoặc reload.
- Tuần lịch: 6 thử thách (hạ quái, boss, hái linh thảo, vượt phó bản, tháp, Yêu Vương); làm mới 00:00 thứ Hai giờ Việt Nam.
- 12 thành tựu/danh hiệu: nhận phần thưởng một lần, danh hiệu đeo/gỡ chỉ trang trí trong thông tin nhân vật, không đổi CP.
- Save migration: thêm trường chronicle, không xóa dữ liệu cũ; beastKills cũ không dùng hồi tố theo map vì thiếu thông tin địa vực. Các thành tựu tổng hợp vẫn dùng số liệu cũ. Giữ nguyên STAT_SCALE, collision, formatNumber và đăng nhập/cloud hiện hữu.
- Tệp chính: src/chronicle.js, src/chronicleUI.js, src/state.js, src/world.js, src/modals.js, styles/hud-ornate.css.
- Kiểm thử: node scripts/chronicle-test.mjs, node --experimental-vm-modules scripts/smoke-test.mjs, node --experimental-vm-modules scripts/collision-test.mjs, node --experimental-vm-modules scripts/depth-test.mjs, node scripts/validate-world-catalog.mjs, node scripts/spark-online-test.mjs. Đã đạt tất cả các bài kiểm thử logic trên. Script scripts/chronicle-layout-test.mjs dùng Chromium để xác minh 20 tổ hợp viewport/tab; lần chạy trong sandbox gặp lỗi GPU Chromium trước khi render, cần chạy lại ngoài sandbox hoặc kiểm tra thực tế.
- Bản phát triển nội bộ, chưa xuất bản Firebase. Thời gian và phần thưởng hiện do client xử lý, chưa phải hệ thống chống gian lận có máy chủ xác thực.

## Bản 4.2 thử nghiệm local — Luyện Khí & Thiên Kiếp
- Bách Công → Luyện Khí Các: tinh luyện riêng từng món đồ thừa để nhận Linh Tinh thay vì Ngọc; có bước xác nhận, đồ khóa/đang mặc không thể tinh luyện. Phân giải cũ vẫn giữ nguyên.
- Khảm 3 loại linh văn công/sinh lực/phòng thủ cho 7 ô trang bị; 5 bậc, mỗi bậc +0,4%, có khóa cảnh giới và chi phí Linh Tinh, Huyền Thiết, Minh Vân Sa, Ngọc. Có thể đổi loại bằng Ngọc, giữ bậc. Chỉ có hiệu lực khi trang bị, vũ khí phụ 30% cộng hưởng, giới hạn mỗi nhóm +12%. CP tính từ chỉ số cuối cùng, không nhân chồng STAT_SCALE.
- Tu Hành → Thiên Kiếp: 3 cấp lôi kiếp tùy cảnh giới và 3 đợt tấn công theo từng lượt. Cảnh báo vòng sét trước khi đánh, tối đa 6 vòng đồng thời. Chờ toàn bộ sét cuối giải quyết mới vượt kiếp. Xếp hạng 1–3 sao theo số lần trúng sét, thưởng Linh Tinh lần đầu mỗi cảnh giới. Trúc Cơ Đan giữ giảm 45% sát thương; thất bại/rời bản đồ không mất Tu Vi, đan đã dùng không hoàn lại. Lịch sử và lần đang thử lưu riêng; reload giữa kiếp tính là gián đoạn.
- Tệp: src/forgeTribulation.js, src/forgeTribulationUI.js, src/state.js, src/world.js, src/modals.js; scripts/forge-tribulation-test.mjs và smoke-test mở rộng. Save cũ mặc định không có linh văn/lịch sử, không đổi CP.
- Chưa triển khai lên Firebase; kinh tế và độ khó là thông số thử nghiệm local, cần playtest dài hạn. Kiểm tra markup bằng Node, chưa xác nhận trực quan trên thiết bị thật.
