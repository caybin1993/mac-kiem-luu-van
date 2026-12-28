# Chạy game cục bộ — Studio 5.0

Mở `http://127.0.0.1:5280/studio/run.html` hoặc chọn **Chạy game cục bộ** trên Tổng quan. Trong World Editor, nút **Chạy game** kiểm tra/lưu bản nháp đang sửa rồi mở cấu hình với map hiện tại.

- Chọn Bản nháp Studio, Bản xuất bản local (nếu đã có) hoặc Game gốc.
- Chọn map, cảnh giới (tự động theo map hoặc chỉ định), binh khí, thuần thục, nhân vật và màn dọc/ngang.
- Mở game cục bộ, sau khi tài nguyên được nạp nhấn Vào game kiểm thử.
- Sử dụng HUD và các menu gameplay thật. Nút Test trong quest bar hoặc F8/Cài đặt mở Admin Test: hồi phục, dịch chuyển, tăng chỉ số, cấp vật phẩm, mở kỹ năng và thử các nội dung Studio tùy chỉnh.
- Quay về Studio hoặc tạo lại phiên thử từ Admin Test.

## Phân tách môi trường

Chỉ kích hoạt với loopback + `admin=1&studio=draft|released|base`. Game chạy với hồ sơ mới trong bộ nhớ, không đọc save chính/admin cũ, không autosave, không gọi đăng nhập hoặc claim session, không đồng bộ online. Vẫn sử dụng cùng renderer, va chạm, combat, UI và model Studio. Không áp snapshot mới giữa phiên; nếu revision đã thay đổi trước khi mở, yêu cầu chọn lại. Không tự xuất bản. Tải lại tạo phiên mới.

Các hệ thống chỉ dành cho máy chủ (PvP thật/online, chat, thư, xếp hạng, session cloud) không được kiểm thử bằng chế độ này. Nội dung NPC hội thoại/cửa hàng tùy chỉnh chưa liên kết đầy đủ với các NPC game thật, vẫn dùng phòng thử nội dung.

Các file: `studio/run.html`, `studio/run.js`, `studio/run.css`, `src/studioLocalRun.js`, `src/main.js`, `src/adminTest.js`, `styles/studio-local-run.css`.

Kiểm thử: `node scripts/studio-local-run-test.mjs`, `node --experimental-vm-modules scripts/studio-world-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`.
