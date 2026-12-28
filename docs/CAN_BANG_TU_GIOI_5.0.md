# Cân bằng Tứ Giới — Studio 5.0

Ngày 27/12/2026 · bản nháp 17 · bản phát hành 0 (không đẩy online).

## Nội dung
- 48 bản đồ, 38 bản đồ chiến đấu (214 mẫu quái, gồm 38 Boss), 10 khu an toàn/đặc biệt giữ nguyên cơ chế sinh quái.
- Chỉ số HP/ATK/DEF/Tu Vi/Linh thạch áp dụng theo từng map qua balance v1, sau lớp dữ liệu đã scale. Không nhân STAT_SCALE lần nữa. Không đổi ID, AI, kỹ năng, animation, vị trí spawn, collider, NPC hay portal.
- CP khuyến nghị bằng CP hồ sơ tham chiếu thực, không phải thay đổi điều kiện mở cổng.
- Hồ sơ kiểm thử dùng computeStats, affix thật với seed cố định; trang bị 0–6 ô theo cảnh giới, phẩm chất/tăng cường/thuần thục tăng dần. Kiếm là chuẩn mặc định; các binh khí khác dùng cho stress test.
- Mục tiêu đánh thường trung bình: quái thường khoảng 5–9 giây, nhanh/ranged/elite có hệ số riêng; Boss 34–69 giây. Đòn đỉnh nhận khoảng 3–5% HP (quái thường), 10–16% HP (Boss), tinh anh cao hơn quái thường.
- 124 nhiệm vụ địa vực: visit 8%, collect 4,5%, kill 7,5%, boss 10% mốc Tu Vi cảnh giới (làm tròn). Thưởng Linh thạch tăng theo cảnh giới. Không đổi chuỗi chính tuyến cũ, tiền/cơ chế shop hoặc save.
- 38 bảng rơi map và 38 bảng riêng Boss: điều chỉnh tỷ lệ cơ bản theo cảnh giới. Gear map 32–41,1%; Boss gear 100% khi có hàng gear độc lập. Giữ vật phẩm tiến hóa, điều kiện, lần đầu, pity, giới hạn, trọng số và số lượng. Các bảng tỷ lệ độc lập không bắt buộc tổng 100%.
- Studio /studio/balance.html: lọc cảnh giới, chọn mức khó, chọn binh khí/mẫu thử, audit, xem đề xuất chưa lưu, lưu dự thảo có revision check, xuất CSV, liên kết nội dung/chạy thử. Chỉ thay đổi bản nháp.

## Kiểm thử
- Trước 0/38, sau 38/38 đạt tất cả ngưỡng của mô hình chuẩn; 966 kiểm tra, 76.000 lượt mô phỏng (1.000 mỗi bảng); test thêm 760.000 lượt.
- scripts/studio-balance-test.mjs: xác nhận tính ổn định, idempotence, các giá trị runtime, dữ liệu gốc, preset và validation.
- scripts/studio-balance-runtime-test.mjs: chạy GameWorld thật, load đủ 38 map, 214 mẫu quái với giá trị mới chính xác, không lưu người chơi.
- Các test region, quest, world, lab, collision, local run, API, smoke pass; dùng --experimental-vm-modules cho script VM.
- Cảnh báo cũ: nineHeavens cổng tới Thiên Khuyết Tiên Đảo chưa có đường về. Không tự thay đổi tuyến.
- Giới hạn: mục tiêu là ước tính đánh thường một mục tiêu, không thay cho đo thực chiến có kỹ năng, né đòn, thuốc, tổ đội, tốc độ farm, kinh tế nhiều người. Bảng rơi có điều kiện không so xác suất với số lượt lặp thông thường.

## Sao lưu và chạy thử
Backup .studio-data/balance-backup-20261227/world.json (bản nháp 16), kèm file nguồn trước chỉnh sửa. Lịch sử Studio cũng lưu bản nháp trước đó.
- node scripts/studio-balance-test.mjs
- node --experimental-vm-modules scripts/studio-balance-runtime-test.mjs
- node scripts/balance-world.mjs (chỉ xem báo cáo); thêm --save mới lưu cân bằng chuẩn qua API local.
