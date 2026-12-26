# Firebase Spark (miễn phí)

## Backend
- Firestore Rules đã thêm bốn bộ sưu tập riêng: sparkInvites, sparkParties, sparkGuilds, sparkDuels.
- Authentication và Realtime Database giữ nguyên dự án mac-kiem-luu-van. Save nhân vật cũ dùng quyền chủ tài khoản như trước.
- Tiên Hội sử dụng src/sparkOnline.js thay vì gọi Cloud Functions; không đăng ký Blaze.
- Cập nhật cloud tự động theo chu kỳ 90 giây, Tiên Hội làm mới mỗi 30 giây (có nút làm mới).
- Luận kiếm giao hữu theo lượt, không có điểm thưởng PvP; CP công khai chỉ để tham khảo. Giao dịch Tiên Thị bị khóa vì chưa có máy chủ kiểm soát kho tài sản.
- Đây là phiên bản thử nghiệm: cần kiểm tra hai tài khoản thực tế, thêm phân trang/lọc lịch sử lời mời và luận kiếm khi dữ liệu lớn. Không bật thưởng có giá trị dựa trên dữ liệu client.

## Kiểm thử
```powershell
node scripts/spark-online-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
node --experimental-vm-modules scripts/collision-test.mjs
node --experimental-vm-modules scripts/depth-test.mjs
```

## Hosting miễn phí
Gói firebase-hosting-spark.zip ở thư mục chứa dự án chỉ gồm tài nguyên game công khai và firebase.json cho Hosting.
Giải nén trong một thư mục mới trên Cloud Shell rồi chạy:
```sh
firebase deploy --only hosting --project mac-kiem-luu-van
```
Không chạy firebase deploy chung (sẽ thử triển khai Functions). Không nâng cấp billing.

## Bản vá giao diện web 4.0.1
- Toàn cảnh (wide) chỉ thay đổi camera; không đổi khung game thành 16:9. Màn ngang vẫn chọn được trong Cài đặt.
- Tệp sửa: styles/theme.css, styles/hud-ornate.css. Đã cập nhật bản staging Firebase.
- Kiểm thử hình học trực tiếp trong Chrome bằng fixture không dùng save: 8/8 kích thước (1440x900, 1280x720, 720x1280, 390x844, 360x640, 320x568; 1280x720 và 667x375 ở chế độ ngang), không tràn khung kiểm tra.
- Tạo fixture bằng node scripts/hud-layout-test.mjs --fixture rồi mở địa chỉ file được in ra trong Chrome. Chế độ tự động headless phụ thuộc trình duyệt và quyền chạy GPU.
- Firebase Hosting: phát hành thành công, kiểm tra SHA-256 hai CSS trực tiếp từ website trùng bản cục bộ. Gói Spark và Firestore không thay đổi.
