# Khắc phục dữ liệu sau cập nhật Antigravity — 27/12/2026

- Chỉ sửa bản nháp Studio 19 → 20; bản xuất bản local 19 giữ nguyên. Không triển khai Firebase, Cloudflare hoặc GitHub. Không chỉnh VFX mới, combat, bảng rơi, chỉ số quái/boss hay nhiệm vụ.
- Sao lưu đầy đủ: `.studio-data/antigravity-repair-rev19/world.json`.
- Khởi động lại server 5280 để nạp định nghĩa bản đồ mới, loại lỗi kiểm tra kích thước Vụ Trà Bình do tiến trình cũ còn giữ dữ liệu cũ.
- Sửa 26 tọa độ đến, gồm 24 vị trí va chạm và 2 điểm trở về Vụ Trà Bình sai hướng; sửa 9 điểm xuất hiện; bổ sung 2 cổng chiều về Linh Lộ Cốc–Vân Mộc Khê và Thiên Khuyết Tiên Đảo–Cửu Tiêu Lăng Vân Đài. Vị trí được chọn theo collider chạy bộ thực, có khoảng cách với vùng kích hoạt cổng.
- Khôi phục NPC Tuần Du Đạo Nhân tại Vụ Trà Bình bằng ID/hội thoại cũ từ lịch sử. 20 bản đồ bị thay đổi tọa độ/NPC/cổng; hình ảnh, kích thước, vùng va chạm và nội dung giữ nguyên.
- `scripts/repair-antigravity.mjs`: mặc định chạy kiểm tra; `--apply` lưu qua API với kiểm tra revision, sao lưu và xác nhận release không đổi. Chạy lại revision 20 không còn thay đổi.
- `scripts/antigravity-portal-test.mjs`: 48 bản đồ, 132 cổng, thực hiện 28 lượt chuyển cảnh mới/chỉnh sửa bằng GameWorld.update, không snap hay bật trở lại cổng, không ghi save. PASS.
- PASS: node --check các script sửa, smoke-test (bao gồm 130 kỹ năng), collision-test, studio-local-run-test, studio-regions-test, studio-balance-runtime-test (38 map/214 mẫu).
- Studio audit revision 20: 0 lỗi, 0 cảnh báo; mở thực tế game Vụ Trà Bình trên trình duyệt thành công; nhân vật hiển thị, Console không ghi lỗi trong lúc kiểm tra.
- Vấn đề cân bằng riêng chưa xử lý: 17 map lệch CP benchmark, audit cân bằng có 79 vấn đề thời gian hạ/sát thương/phần thưởng; test studio-balance-test vẫn báo lỗi CP (7960 so với 10581 tại Trúc Ảnh Lâm). Không tự ý cân bằng lại vì yêu cầu đợt này chỉ sửa cổng và đồng bộ vận hành. Chưa kiểm thử online hoặc mobile thật.
