# Hoạt ảnh riêng cho 10 Boss — Mặc Kiếm Studio

## Sử dụng

- Vào **Studio → Hoạt ảnh**, chọn tên một trong 10 Boss. Các mẫu có lưới 3 cột × 6 hàng, mỗi ô 128 × 128 px.
- Chọn **Di chuyển / Tấn công / Niệm chiêu / Trúng đòn / Tử vong** để xem trước; nút đổi hướng lật ngang. Đứng chờ và xuất hiện dùng tư thế gốc của bộ mới.
- Có thể sửa thứ tự khung, FPS, lặp, điểm neo như mẫu hoạt ảnh khác. Lưu bản nháp rồi thử bằng Studio; xuất bản local nếu muốn dùng bản chỉnh sửa. Không cần sửa mã nguồn hoặc dữ liệu save.
- Trong game, Boss tự đổi hoạt ảnh theo trạng thái hiện tại. Hoạt ảnh không thay đổi số lần đánh, sát thương, thời gian niệm, hitbox, phần thưởng hoặc logic nhiệm vụ. Tùy chỉnh hoạt ảnh trực tiếp của mẫu Boss cũng chỉ thay hình ảnh, không chuyển AI sang chế độ quái tùy chỉnh.

## Cấu trúc tài nguyên

`assets/monsters/boss-anim/<customAssetKey>.png`: hàng 0 đứng chờ, 1 di chuyển, 2 tấn công, 3 niệm phép, 4 trúng đòn, 5 bị tiêu diệt. Mỗi hành động có 3 tư thế nguyên bản; chuỗi đi bộ lặp 4 bước bằng khung giữa. Cùng điểm chân, lật X, không xoay nhân vật. Các hiệu ứng kỹ năng lan rộng hiện có vẫn do hệ combat vẽ.

Ảnh nguồn có thể đặt trong `.studio-data/boss-anim-source/` để tái tạo bằng `node scripts/build-boss-animation-sheets.mjs .studio-data/boss-anim-source`.

Kiểm thử: `node scripts/boss-animation-test.mjs`, `node --experimental-vm-modules scripts/boss-runtime-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`. Chỉ cập nhật local.
