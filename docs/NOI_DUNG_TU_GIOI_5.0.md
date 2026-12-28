# Nội dung Tứ Giới – bản nháp 16 (27/12/2026)

Mở http://127.0.0.1:5280/studio/regions.html . Màn hình tổng quan theo 48 bản đồ, có lọc giới, tìm kiếm và mở trực tiếp editor đang dùng; chỉnh rồi lưu, chạy thử theo revision. Không xuất bản local/online tự động.

## Nội dung đã tích hợp
- 124 nhiệm vụ Studio: 10 thăm địa vực, 38 trừ quái, 38 thu linh thảo, 38 trấn Boss. Nhiệm vụ Boss yêu cầu hoàn thành nhiệm vụ trừ quái cùng địa vực; yêu cầu cảnh giới theo map. Thưởng được tính theo EXP/Nguyên Bảo quái gốc, nguyên liệu/đan hỗ trợ; chưa cân bằng qua playtest dài hạn.
- 45 NPC dẫn đường đặt gần điểm xuất hiện trên mặt đất hợp lệ, 45 cây hội thoại có nút nhận/trả nhiệm vụ. Bảng Nhiệm Vụ Địa Vực trong game để theo dõi hoạt động đang làm, nhiệm vụ tại map hiện tại và nhận thưởng. NPC và chính tuyến cũ còn nguyên. Hai Boss mới: Trà Sơn Thanh Viên Vương (sprite linh hầu) và Hồng Anh Hoa Linh Vương (sprite hoa yêu), có skill giai đoạn 1 / 2 khi HP còn 50%; tận dụng tài nguyên có sẵn.
- 38 map săn quái, 38 bảng loot cấp map và 38 bảng loot riêng Boss; 4 bảng custom map đã có của Antigravity giữ nguyên. Quái thường dùng bảng map nếu chưa tạo bảng riêng (có thể chỉnh từng con trong Content Editor). Giữ bảng rơi Tiên Lộ theo dữ liệu gốc, nguyên liệu tiến hóa binh khí bảo đảm theo vùng; có lựa chọn phẩm chất gear và cộng thưởng thời tiết. Tỷ lệ độc lập không cần cộng thành 100%. Vùng an toàn và các map khóa đặc biệt (trang_vien, swordTomb, loi_dai) không bị thêm quái, NPC hoặc loot trái quy tắc. Ba map đặc biệt dùng bảng nhiệm vụ địa vực.
- Dữ liệu: .studio-data/world.json, revision 16; releaseRevision vẫn 0. Backup revision 14: .studio-data/region-backup-20261227/world.json. Có thể khôi phục qua lịch sử phiên bản. Không sửa save, bản đồ gốc, tài nguyên ảnh/cổng/va chạm hay logic chính tuyến.

## File
src/studioRegions.js, scripts/expand-regions.mjs: tạo nội dung bổ sung idempotent; chỉ ghi khi chỉ định --save và đúng revision, validate trước khi lưu.
src/studioRegionUI.js, src/modals.js, src/world.js: nhiệm vụ và tương tác NPC trong phòng thử, bảng loot thực tế và phẩm chất.
src/studioWorldModel.js, studio/world.js, studio/content.js: schema và lựa chọn hội thoại, chỉnh tỷ lệ/phẩm chất.
studio/regions.html, regions.js, regions.css: trang quản lý liên kết World/Monster/Content/Run. Thêm liên kết từ các editor và Dashboard.

## Kiểm tra
- Kiểm tra syntax 153 JS/MJS, 0 lỗi; kiểm tra lại module sau chỉnh nguồn sprite.
- studio-regions-test, quest-stability-test, smoke-test, studio-world-test, studio-lab-test, studio-api-test, studio-local-run-test, collision-test và studio-dashboard-test đều PASS.
- Catalog Yêu Phổ draft 214 mục (gồm 38 Boss địa vực). API audit revision 16: 0 lỗi, 1 cảnh báo cổng một chiều nineHeavens → heavenIsle vốn có ở dữ liệu gốc (giữ nguyên).
- Trình duyệt thực: mở dashboard Tứ Giới, vào game draft 15, nhận/hoàn thành Vấn Lộ Làng Thê Hà, kiểm tra Tu Vi/Nguyên Bảo, hội thoại Tiếp Dẫn Sứ và chặn nhận trùng; 0 lỗi Console trong các thao tác đã thử. Revision 16 chỉ chỉnh source sprite/tên Boss mới, kiểm thử dữ liệu đạt.
- Giới hạn: nhiệm vụ Studio hiện là sandbox không lưu tiến trình dài hạn; chưa có kinh tế server-authoritative, online/multi-user, chưa playtest toàn bộ 124 nhiệm vụ hay 38 Boss xuyên suốt. Đây là bộ nội dung nền có thể chỉnh sửa và cải thiện, không phải cân bằng cuối.
