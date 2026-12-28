# VFX diện rộng – 27/12/2026

## Nội dung
- Lớp Canvas mới cho 13 hệ binh khí: hình thái riêng, thi triển và dư âm theo thời gian. Vòng tròn, đường thẳng và hình quạt phủ phạm vi kỹ năng hiện có; liên kết chỉ đánh dấu mục tiêu đã chọn. Đạn và hồi phục giữ tài nguyên chuyên biệt trước đây.
- Tuyệt kỹ có nhịp sáng khớp đợt sát thương sẵn có (0/0,70s hoặc 0/0,85/1,55s). Không thêm đòn đánh hoặc sửa chỉ số, tầm thực, cooldown, MP, điều kiện học, combat, save hoặc luồng online.
- Tận dụng atlas nguyên tố và linh thú có sẵn, không sử dụng tài nguyên bên ngoài. Tối đa 20 điểm hiệu ứng cho một lớp toàn phần, tối đa 3 lớp toàn phần đồng thời; lớp còn lại tối đa 4 điểm bổ sung. Không cam kết FPS trên điện thoại chưa kiểm thử.
- Phòng thử tại /studio/vfx.html: 130 kỹ năng gốc, chọn binh khí, xem trước, dừng/tiếp tục, tốc độ 1/0,5/0,25, tua và bật/tắt chỉ báo phạm vi. Chỉ trình diễn, không ghi bản nháp hay save. Kỹ năng/timeline tùy chỉnh của Studio tiếp tục kiểm tra trong game sandbox, không bị ghi đè.
- Điều chỉnh tâm hiệu ứng mặc định khi không có đích về 70 đơn vị như logic combat. Không thay đổi cơ chế kéo nhắm và bay binh khí.

## Tệp
src/grandSkillVfx.js, src/skillVfx.js, src/skillPreview.js,
studio/vfx.html, studio/vfx.js, studio/vfx.css, studio/dashboard.html, studio/combat.html,
scripts/grand-vfx-test.mjs. Bản sao file cũ tại .studio-data/vfx-backup-20261227.

## Kiểm thử
- node --check: JS mới/chỉnh sửa.
- node scripts/grand-vfx-test.mjs: 130 kỹ năng, 52 tuyệt kỹ, 13 hệ, 6 dạng; 780 thời điểm × hai lớp, dữ liệu không đổi, tọa độ hữu hạn và giới hạn hiệu ứng.
- node --experimental-vm-modules scripts/skill-aim-test.mjs: PASS.
- Xem thử trên trình duyệt local với tuyệt kỹ kiếm/đao, tua và bật/tắt phạm vi, không lỗi Console tại thời điểm thử.
- Không phát hành online. Chưa đo FPS trên điện thoại thật.
