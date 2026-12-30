# Không khí phụ bản — 30/12/2026

## Hồ sơ và phạm vi

| Hồ sơ | Nền được tái sử dụng | Linh quang / thời tiết | Âm cảnh |
| --- | --- | --- | --- |
| Cổ Mộ Tàng Kiếm – Thường | Cổ Mộ | Ấn ngọc xanh, sương/bụi nhẹ | Hang đá, tinh thạch |
| Cổ Mộ – Tinh Anh | Cổ Mộ | Kiếm ảnh vàng đồng, bụi/sương | Âm vang cổ điện |
| Cổ Mộ – Ác Mộng | Cổ Mộ | Ma văn tím, sương/tro | Vực sâu, hỏa âm |
| Trấn Ma Tháp | Long Miên Lĩnh | Phù ấn vàng, bụi | Vọng đá, tinh thạch |
| Phụ Giang Huyền Ngoan | Long Miên Lĩnh | Thủy văn lam, sương/mưa | Mặt nước, thủy triều |
| Thiên Lôi Yêu Vương | Cổ Mộ | Linh điện tím, sương và giông âm thanh | Khí xoáy, tinh thạch |

Tầng phổ thông của Tháp dùng giai đoạn quái thường; tầng chia hết cho 3 dùng Boss. Cổ Mộ giữ ba đợt cũ và điều kiện vào ba độ khó.

## Điều phối

- `src/dungeonAtmosphere.js`: sáu hồ sơ, bảy trạng thái (vào trận, giao tranh, nghỉ giữa đợt, Boss, cuồng nộ, thắng, thua). Stage đọc từ trial, đợt chờ, Boss phase 2 thật, tình trạng người chơi. Thông số hình ảnh và âm cảnh nội suy 1,35 giây.
- `src/world.js`: sử dụng frame cho thời tiết, ánh sáng, âm cảnh, nhạc và renderer. Gọi kết quả khi hoàn tất, xóa frame khi chuyển bản đồ; hết giờ/trọng thương không trì hoãn hồi thành. Nhạc kết quả trong thời gian ngắn rồi trở lại nhạc bản đồ.
- `src/adaptiveMusic.js`: chọn biến thể theo hồ sơ/giai đoạn từ họ nhạc nguyên bản của dự án, giữ crossfade 1,7 giây của hệ thống hiện tại và quyền chọn nhạc cổ điển của người chơi. Không thêm tệp nhạc tải ngoài.
- `src/mapWeather.js`, `src/mapAudio.js`: triệt sét ngẫu nhiên và tiếng sét trang trí trong phụ bản để không lẫn đòn Boss; khu vực kín không vẽ mưa giông. Triệt chim/côn trùng; sử dụng bốn neo âm thanh không gian, không thay đổi thời tiết làm buff gameplay.
- `src/main.js`: nhãn giai đoạn gọn trong HUD Cổ Mộ và thông tin khi xem tên phụ bản.

Không thay đổi bản đồ nền chính, va chạm, ID vật phẩm/quái, máu/sát thương, đợt quái, phần thưởng, save, hoặc điều kiện PvE/online. Họa tiết sàn là hiệu ứng trang trí, không phải vùng gây sát thương hoặc vật cản mới.

## Studio

`/studio/dungeons.html` (mục Phụ bản trong Tổng quan/Bản đồ/Âm thanh) là phòng xem thử, **không phải trình biên tập lưu/xuất bản cấu hình**. Chọn hồ sơ, xem từng giai đoạn, tự chạy chuỗi giai đoạn, bật/tắt âm cảnh/nhạc, kiểm tra 42 tổ hợp, mở trận thật trong hồ sơ sandbox. Canvas xem thử dùng trích cảnh nền cũ; trận thật dùng renderer GameWorld.

Đường dẫn thử: `/studio/preview.html?kind=draft&trial=nightmare&map=swordTomb&realm=14`. Tầng tháp: `trial=tower&floor=3`; các khóa khác: normal, elite, worldboss, thunder. Chỉ khởi tạo trial từ đường dẫn thử nếu profile có `_studioSandbox === true`.

## Ngân sách và kiểm thử

4 neo họa tiết/âm cảnh, 12 hạt động (0 khi giảm chuyển động), cull ngoài màn hình; độ tối tối đa 30%, lớp thời tiết hiện hữu tối đa 44 hạt/3 sương, không có sét trang trí. Mixer cũ tối đa 7 vòng âm, 5 mục tiêu; nhạc tối đa 2 vòng, cache 3. Không sinh thêm entity, không lưu trạng thái phụ bản trang trí.

- PASS `node scripts/dungeon-atmosphere-test.mjs`: 42 hồ sơ/giai đoạn, 252 tổ hợp ngày/đêm và nội suy, logic pha thật, reset, giới hạn và guard sandbox.
- PASS adaptive-music-test, adaptive-music-engine-test, combat-audio-test, spatial-audio-test, map-audio-mixer-test; node --check các module thay đổi.
- Chưa xem/nghe được giao diện thật: cổng local 5280 từ chối kết nối tại thời điểm kiểm tra. Chưa đo FPS/âm thanh trên điện thoại thật; kiểm thử smoke tổng chưa chạy lại do cảnh báo telemetry trước đó. Không cập nhật GitHub/Firebase.
