# Nâng cấp nhịp hiệu ứng chiến đấu — bản local

Tham khảo nguyên tắc thiết kế từ khu trình diễn binh khí của Bát Hoang Lục: nhận diện nhanh từng hệ, đọc được phạm vi và nhịp tấn công ASCII/Canvas. Không nhập hình ảnh, video, âm thanh, mã nguồn hoặc sao chép chiêu thức của game tham khảo.

- `src/grandSkillVfx.js`: 13 kiểu chuyển động riêng, đường nét pixel, vệt tiến công và điểm tiếp xúc; tái khởi phát theo mốc đòn có sẵn. Tâm và bán kính tác động không đổi; độ cao chỉ là trang trí. Tối đa 18 điểm mỗi lớp đầy đủ, 4 điểm khi giảm hiệu ứng. Các lớp hình linh thú và đạn hiện có được giữ lại.
- `studio/vfx-editor.js`: bổ sung lớp VFX phía trước nhân vật/quái khi xem chiêu gốc hoặc VFX nhiều lớp. Sprite tùy chọn và timeline hiện có vẫn hoạt động.
- `studio/vfx.html`, `studio/vfx.js`: Võ đài xem trước 156 chiêu mặc định (130 gốc, 26 bí tịch); dùng `vfxSlot` thực của bí tịch, không chỉnh save hay bản nháp đang có.
- `scripts/grand-vfx-test.mjs`: kiểm thử 156 chiêu, tính xác định, giới hạn tọa độ đường/vùng, cân bằng trạng thái Canvas và ngân sách hiệu ứng.

Kiểm tra: node --check, grand-vfx-test, studio-vfx-editor-test, studio-vfx-world-test, skill-progression-runtime-test, smoke-test đều PASS (các test VM dùng cờ `--experimental-vm-modules`). Võ đài local mở được, danh sách Kiếm có 12 chiêu, tua đến đợt 2 của tuyệt kỹ thành công, không có lỗi Console tại thời điểm xem. Chưa đo FPS trên thiết bị thật và chưa triển khai GitHub/Firebase.
