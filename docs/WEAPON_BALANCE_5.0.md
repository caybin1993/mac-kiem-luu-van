# Cân bằng chiến đấu 5.0 — bản nháp 23

Mở `http://127.0.0.1:5280/studio/weapon-balance.html` hoặc từ trang Ngũ Hành, Tổng quan và Phòng kiểm thử. Không cập nhật Firebase/GitHub.

## Thiết kế

- 13 binh khí giữ nguyên vai trò, tốc độ, tầm đánh, ID và trang bị. Đánh thường có hệ số riêng để kiểm soát DPS theo vai trò; 130 chiêu có các hệ số sát thương, hồi chiêu, MP, hồi phục, khống chế. Không thay đổi tài nguyên VFX hay số đợt đánh của Studio.
- Hệ số chỉ được áp dụng khi chạy bản nháp/cấu hình Studio trong sandbox. Không ghi hệ số vào hồ sơ người chơi, không đổi CP, không nhân thêm STAT_SCALE.
- PvE dùng luật Ngũ Hành, giới hạn khắc hệ boss và cơ chế Linh Căn hiện hành; Song Binh giữ cộng hưởng hiện có. PvP local giảm sát thương xuống 45% (nhân hệ số riêng vũ khí), chiêu thức thêm 75%, hồi phục 30%, thời gian khống chế/hộ thân 38%; khắc hệ +5% / bị khắc -3%, một đòn tối đa 14% HP mục tiêu, cách chiêu ít nhất 1 giây. Tắt cộng hưởng Song Binh trong PvP local; Song/Dị Linh Căn vẫn tăng chỉ số nền.
- Cấu hình đầy đủ và có giới hạn; có undo/redo, nhập/xuất JSON, kiểm tra, lưu nháp và xuất bản local có xác nhận. ID kỹ năng vẫn như cũ.

## Phòng kiểm thử

- Dùng trang bị chuẩn trống (không affix ngẫu nhiên), cùng cảnh giới, thuần thục, Linh Căn và thuật toán chọn chiêu cố định. Có thể chỉnh hành chính/phụ, thời gian và cảnh giới; khi chưa đủ điều kiện, Song/Dị tự về Đơn Linh Căn.
- 52 bài PvE: 13 binh khí × đích trung tính, khắc hệ, bị khắc và boss. Mục tiêu huấn luyện tiếp tục nhận sát thương để đo DPS, không đại diện vòng đời quái thật. Có MP, CD, hồi máu, khống chế, HP còn lại.
- 182 trận PvP: 91 cặp (gồm tự đấu) × áp sát và thay đổi khoảng cách. Mỗi binh khí có 24 trận khác hệ. Cảnh báo nếu thắng hoặc thua ít nhất 20/24. So sánh trước/sau và thử cả Đơn/Song/Dị, xuất JSON.
- Mô phỏng kỳ vọng sát thương (không random crit) kiểm tra tương đối; chưa mô phỏng đường đi, né chiêu, nhiều mục tiêu và AI đầy đủ, không phải PvP giữa người chơi thật. Cần kiểm tra thực chiến thêm, đặc biệt các hệ xạ thủ, hồi phục và các cặp cộng hưởng. VFX/hiệu ứng thực tế mang logic riêng; kết quả không bảo đảm tỉ lệ thắng production.
- Vào Chạy game thử và chọn bản nháp để thử thông số trong GameWorld. Chỉ xuất bản local khi người quản trị duyệt toàn bộ bản nháp.

## Kiểm thử tự động

```powershell
node scripts/weapon-balance-test.mjs
node --experimental-vm-modules scripts/weapon-balance-runtime-test.mjs
node --experimental-vm-modules scripts/element-system-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
```

Hai test mới kiểm tra đủ 13/130, xác thực cấu hình, giới hạn PvP, trạng thái Linh Căn, tự đấu hòa, tính lặp lại, tung thực tế 130 chiêu, MP/CD và không ghi save.
