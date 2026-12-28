# Trau chuốt HUD phía trên — 27/12/2026

- Phạm vi: chỉ khung chân dung, tên, lực chiến, Linh Ngọc/Nguyên Bảo, Tự Hồi, HP/MP/Tu Vi, cảnh giới và minimap.
- Tái sử dụng frame pixel 9-slice và icon/sprite hiện có. Tông nền mực ngọc, viền đồng, góc khảm, thanh chỉ số màu phân bậc sắc nét; nhãn bên trái và số bên phải. Thu gọn huy hiệu, đồng bộ minimap.
- File: `styles/hud-top-polish.css`, `index.html`, `src/main.js`. Chỉ tách chữ Tu Vi ra khỏi giá trị hiển thị; giữ formatNumber(), tooltip và phép tính cũ.
- Không đổi dữ liệu, ID, save, combat, map hoặc chức năng online; không triển khai lên GitHub/Firebase.
- Kiểm thử: node --check src/main.js và smoke-test.mjs đều thành công; thử thực tế bản nháp 20 ở màn dọc (khung game 448px), không tràn các khung HUD/nhãn; mở được Thông Tin Nhân Vật & Tự Hồi và Đại Địa Đồ. Chưa kiểm tra trên điện thoại vật lý.
