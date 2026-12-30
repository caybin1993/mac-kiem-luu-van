# Âm thanh môi trường — Mặc Kiếm Studio 5.0

## Nội dung
48 cấu hình riêng trong src/mapAudio.js, gồm 2 lớp địa hình với cường độ riêng, chim ban ngày/dế ban đêm tùy sinh cảnh và lớp thời tiết. 23 chất âm tổng hợp nguyên bản: nước suối/thác/hồ/biển, gió mái ngói/rừng/núi/lạnh, lá, hang, giọt nước, tinh thạch, cát, dung nham, lửa, chim, dế, mưa, giông, sương, tuyết, tro, bụi, sấm. Không dùng nhạc nền mới hoặc thu âm ngoài. Tiếng sấm dùng cùng stormPulse và trễ 0,22s so với pha chớp, không lặp cùng chu kỳ.

## Cách dùng
- Game: Menu → Âm thanh (hoặc Cài đặt) → Âm thanh môi trường. Mặc định 32%; 0% tắt, nút tắt âm chung vẫn hoạt động. Thiết lập lưu chung với các mức âm lượng trình duyệt, không đổi save nhân vật.
- Studio World Editor: chọn map, ngày đêm, thời tiết và bấm Nghe cảnh. Thanh 35% chỉ điều chỉnh nghe thử; bấm lại để dừng. Tên cấu hình và tooltip các lớp đang phát xuất hiện trên thanh công cụ.
- Thuộc tính → Thiên tượng → Âm cảnh: Theo bản đồ hoặc chọn 1 trong 48 preset; Âm lượng cảnh (%) từ 0–100. Dùng các nút lưu/hoàn tác/kiểm tra/xuất bản local hiện có. Bản nháp cũ thiếu trường vẫn mặc định tự động / 100%.
- Phòng Chạy thử map: Nghe cảnh, sau đó dịch chuyển sang map khác để kiểm tra chuyển âm. Không ghi vào tài khoản hoặc mở nhạc nền mới.

## Kỹ thuật và tối ưu
Web Audio dùng chung bức tranh thời tiết và ánh sáng. Tạo mẫu mono 16 kHz, dài 8 giây, lưu đệm tối đa 12 mẫu (~6,1 MB dữ liệu PCM chưa tính overhead; mẫu sấm 3,4 giây). Tối đa 5 lớp mục tiêu + 2 lớp đang chuyển tiếp, 1 hiệu ứng sấm. Cập nhật cách nhau ít nhất 0,22 giây; chuyển âm bằng gain tự động, không tái tạo mẫu mỗi frame. Không có tải tài nguyên hoặc truyền mạng mới. Khi ẩn tab dừng các lớp âm môi trường; không thay đổi âm lượng hệ điều hành. Không thay đổi nhạc nền, SFX, chỉ số chiến đấu, dữ liệu người chơi hoặc giao tiếp online.

## Kiểm thử
- PASS node --check tất cả JS đã chỉnh.
- PASS scripts/map-audio-mixer-test.mjs: 48 profile, 576 tổ hợp, 23 mẫu PCM hữu hạn, giới hạn 7/7 luồng, cache 12, chống lặp sấm, dừng khi tab ẩn.
- Browser local: Làng Thê Hà ban ngày chim, ban đêm dế, thêm mưa; đổi lựa chọn nghe thử vẫn hiện bản nháp 37. Phòng chạy thử Làng Thê Hà → Nghịch Lưu Hạp giữ nút nghe bật; tắt thành công.
- scripts/map-audio-test.mjs mở rộng kiểm thử GameWorld 48 map: đã phát hiện và sửa lỗi callback dừng sấm có thể xóa tham chiếu trước disconnect. Lượt chạy lại bị auto-review chặn vì cảnh báo telemetry môi trường; chưa xác nhận toàn bộ. Không chạy lại smoke test tổng thể. Chưa đo CPU/pin hoặc nghe thẩm định trên điện thoại thật.
- Chỉ local, không cập nhật GitHub/Firebase.
