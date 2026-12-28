# Hoạt ảnh nhân vật 5.0

- Bổ sung 3 atlas 5×2 riêng cho 6 ID khởi đầu; mỗi ID có hai tư thế đả tọa, trúng đòn, khuỵu xuống, nằm gục. Bản chạy 800×320 RGBA, khung 160×160, dùng nearest-neighbor.
- Giữ nguyên sprite idle, move, attack, trang bị, phi kiếm, cánh, flipX và logic hồi thành. Giữ hình gốc; fallback bộ cũ khi ảnh mới không tải được.
- Online RTDB tái sử dụng trường anim (meditate, hurt, defeat); không thêm trường hay thay đổi throttle, interpolation, save. Fallback Firestore chưa truyền ba trạng thái mới.
- Studio: /studio/player-actions.html xem cả sáu mẫu ở 6 trạng thái, đổi hướng và vũ khí. Không ghi save, không tạo dữ liệu gameplay.
- Kiểm thử: scripts/player-actions-test.mjs; smoke-test.mjs.
- Chưa triển khai lên GitHub/Firebase; chưa kiểm tra hai client online thực tế.
