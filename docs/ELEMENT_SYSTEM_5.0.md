# Ngũ Hành, Linh Căn và Song Binh (local)

Studio: `/studio/elements.html`. Lưu bản nháp rồi mở Chạy game thử → bản nháp. Phiên chạy thử độc lập không ghi tiến trình. Bản phát hành local chỉ thay đổi khi xác nhận xuất bản; không đẩy GitHub/Firebase.

## Ngũ Hành
Tên hệ cũ, ID, kỹ năng, VFX và yêu cầu trang bị không thay đổi. Hành chính mặc định: Kim (kiếm, trảo), Mộc (cung, thương, phiến), Thủy (trượng, tán, phiên), Hỏa (đao, cầm, liêm), Thổ (quyền, bút). 130 kỹ năng kế thừa hành binh khí, có thể chỉnh riêng. Quái nhận dạng theo ID/tên/kind; quái chưa nhận ra vô hệ, có thể gán chính xác theo ID trong Studio.

Khắc: Kim → Mộc → Thổ → Thủy → Hỏa → Kim. PvE +15% nếu khắc, -5% nếu bị khắc, Boss tối đa +10% mặc định. Sau giảm phòng thủ, không nhân thêm STAT_SCALE. Sát thương quái lên người dựa vào Linh Căn. Tương khắc/cộng hưởng không áp dụng trong đấu trường; Linh Căn vẫn là chỉ số nền.

## Linh Căn
Chọn khi tạo nhân vật hoặc Tu Hành (một lần, không khóa vũ khí). Kim: +3 điểm xuyên giáp; Mộc: +5% HP; Thủy: +5% MP; Hỏa: +2 điểm bạo kích; Thổ: +5% DEF. Công thức áp dụng trước STAT_SCALE và theo giới hạn chỉ số hiện có. Save cũ thêm `lingGen: 'none'` khi chuẩn hóa; không tự tăng CP hoặc đổi hệ. Chỉ lưu lựa chọn, không lưu bonus tính toán.

## Cộng hưởng
Đổi sang binh khí tương sinh rồi tung chiêu mới đánh trúng trong 4 giây; kích hoạt một lần ở đòn đầu trúng mục tiêu, hồi 12 giây. Không kích hoạt do chuyển trong khu an toàn, đòn đánh thường, đòn bắn trước khi đổi binh khí, chiêu chỉ hồi máu. Khi chuyển map, hết cửa sổ và hộ thân; hồi cộng hưởng còn tiếp tục trong phiên chơi. Các hiệu ứng: Kim-Thủy +8% sát thương & +5% MP; Thủy-Mộc +5% HP; Mộc-Hỏa +12% sát thương; Hỏa-Thổ -12% sát thương nhận 5 giây; Thổ-Kim +8% sát thương & -8% sát thương nhận 5 giây. Hướng đổi vũ khí không làm thay đổi cặp. Không ghi trạng thái tạm vào save.

## Studio
6 tab: cân bằng, binh khí, Linh Căn, cộng hưởng, kỹ năng, quái/Boss. Mô phỏng ma trận, kiểm tra toàn bộ bản nháp và ID, giới hạn tham số, hoàn tác/làm lại, nhập/xuất JSON, bảo vệ xung đột phiên bản, lưu bản nháp. Mặc định áp dụng cho game local thường; cấu hình tùy chỉnh của Studio được áp dụng trong phiên chạy thử tương ứng.

## Kiểm thử
`node --experimental-vm-modules scripts/element-system-test.mjs` và `node --experimental-vm-modules scripts/smoke-test.mjs`; `node scripts/studio-api-test.mjs`; `node scripts/guest-onboarding-test.mjs`. Kiểm tra cân bằng PvP thực tế và phân hệ nâng cao (song linh căn, dị linh căn, tẩy linh căn) chưa thuộc phạm vi bản này.
