# Điều khiển ngắm chiêu và binh khí bay

Local 5.0, ngày 27/12/2026. Không thay đổi bản phát hành hoặc save.

- Chạm/click nhanh nút kỹ năng hoặc phím 1–0: giữ cách đánh tự động cũ.
- Giữ nút, kéo đến vùng combat: hiện tầm thi triển, hình vùng tròn/đường/quạt, tâm ngắm, chỉ báo ngoài tầm. Thả thực thi tại điểm giới hạn; quái phải thuộc vùng đánh. Riêng chiêu quanh bản thân/hồi phục không biến thành đòn tầm xa. Chiêu projectile có bắt mục tiêu theo tâm/đường ngắm.
- Nếu đã kéo, đưa về nút, thả ngoài khung, hủy pointer hoặc Escape: hủy, không MP/CD. Tự đánh tạm dừng trong khi ngắm.
- Kiếm/đao/thương/liêm dùng sprite binh khí đang trang bị, thay thế follower trong thời gian bay, vệt kiếm khí tối đa 8 điểm, xoay theo hướng đường bay, va chạm hình ảnh và thu hồi. Đây là lớp VFX; tuyệt đối không gọi damage lần hai. Đòn đánh vẫn đi theo hit timing hiện có.
- Chiêu legacy AoE trước đây quanh nhân vật khi chạm nhanh, nay có thể đặt vùng bằng cách kéo (điều chỉnh phạm vi chiến thuật có chủ ý). Kỹ năng advanced line/fan/chain/field và Studio replacement dùng logic hiện có với hướng/điểm thủ công.
- Test: node scripts/skill-aim-controls-test.mjs; node --experimental-vm-modules scripts/skill-aim-test.mjs; node --experimental-vm-modules scripts/smoke-test.mjs. Bản nháp 17 Vụ Trà Bình: kéo chiêu 1 và 2 có hiệu ứng, MP/CD đúng, kéo ngoài canvas hủy.
- Bản sao trước chỉnh sửa: .studio-data/aim-backup-20261227.
- Giới hạn: chưa có kiểm thử thiết bị cảm ứng vật lý, chưa triển khai đồng bộ vị trí đạn/VFX qua server online. Không đổi backend. Không sao chép tài nguyên game tham khảo.
