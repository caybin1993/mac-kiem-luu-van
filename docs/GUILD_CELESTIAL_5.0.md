# Đại hội Tứ Giới — Studio 5.0

## Sử dụng
Mở /studio/guild-studio.html trong cùng tab, thành lập tông, duyệt đủ thành viên, cống hiến và thăng Linh Môn. Kết minh trong Thiên Hạ Tranh Phong. Chọn **Đại hội Tứ Giới** trên thanh điều hướng hoặc từ NPC Đại điện. Trang: /studio/guild-celestial.html.

## Luật thử nghiệm
- Mùa theo tháng lịch UTC+7, bốn vòng Nhân Giới, Ngoại Vực, Linh Giới, Ma Giới. Mỗi ngày một vòng, cần cấp tông 2, 4 thành viên, liên minh, Tông chủ/Phó tông chủ, 10 quỹ. Trận 5v5 dùng GameWorld và Lôi Đài thật, mỗi giới có màu trận và sức mạnh đối phương tăng 3,5%/vòng; 90 giây, 70 điểm, trấn ba kỳ. Điểm mùa thắng 3/hòa 1/thua 0. Điều kiện đóng góp cá nhân như Đại chiến. Thưởng trận thắng như đại chiến; thưởng mùa 40 quỹ + 3 linh lực mỗi trận thắng, nhận một lần sau đủ 4 vòng hoặc đã hết tháng. 4 thắng Tứ Giới Quán Quân, 3 thắng Thiên Hạ Kiệt Xuất, 1–2 thắng Liên Giới Chiến Tướng. Lượt hủy vẫn tính vòng, không thưởng.
- Thánh Địa Tứ Linh: bản đồ riêng 960x680, ba đài, vật thể và cảnh quan tận dụng PNG sẵn có. Chọn **Đến linh đài** để đi bộ (có va chạm và tìm đường), Đả tọa 8 giây/đài theo thứ tự trong 60 giây. Cần cấp 2, mỗi thành viên 1 lượt/ngày, phí 5 quỹ. Thắng +3 linh lực kho chung và +6 chiến công, không cộng XP nhân vật. Ngự kiếm/đánh thường bị khóa tại Thánh địa.
- Tông chủ/phó chủ khế ước một trong 3 thần thú (không đổi trong bản thử), 3 linh lực + 20 quỹ, nuôi cấp 2/3 bằng 5/10 linh lực và 20/40 quỹ. Hồi 25 giây, kích hoạt trong Đại hội: Thanh Ngọc Linh Hồ hồi 12–20% HP đội; Xích Diệm Kỳ Lân sát thương vùng tối đa 3 địch; Hàn Nguyệt Tiên Hạc sát thương và làm chậm. Dùng sprite cũ và vòng linh lực. Không tính sát thương thần thú vào đóng góp cá nhân.
- Bí thuật học riêng: Thanh Linh Hộ Mạch (cấp 2, 45 chiến công, 4 linh lực), Vạn Kiếm Trấn Thiên (cấp 3, 90 chiến công, 7 linh lực), Thiên Địa Phong Ấn (cấp 4, 150 chiến công, 10 linh lực). Nội môn/Chân truyền hoặc chức vụ khác đệ tử thường; tự động mang chiêu học sau cùng vào giải mùa, 20 giây hồi. Hồi máu, sát thương vùng, làm chậm thực. Giữ nguyên 12 chiêu hệ binh khí.
- Dữ liệu mới tùy chọn guild.celestial trong sessionStorage Studio; dùng chung vé guildContest và chặn mọi thao tác tranh chấp khi có trận. Tông Môn cũ không cần migrate; không ghi save thật. Không có đấu với người chơi thật, BXH toàn máy chủ hoặc trạng thái mùa phía máy chủ. 4 vòng dùng chung đấu trường, chưa có 4 bản đồ đấu trường độc lập.

## Tệp
src/guildCelestial.js (quy tắc), guildSanctumMap.js (map), guildAscension.js (vé và quyết toán), guildContest.js (runtime, hiệu ứng, cooldown), world.js (không cấp XP đả tọa trong contest).
studio/guild-celestial.html/js/css, preview.html/js, guild-studio.html, guild-ascension.html/js, guild-hq-preview.js.
Kiểm thử: node --experimental-vm-modules scripts/guild-celestial-test.mjs. VM dùng bước thời gian game, đi bộ thực tới 3 đài, đả tọa, kiểm 6 năng lực, trận 5v5 và quyết toán. Ba vòng cuối sử dụng báo cáo mẫu để kiểm tra sổ mùa, không phải chơi liên tục 4 ngày. Trình duyệt đã mở trang, Thánh địa và vòng đầu, kiểm hủy không thưởng. Chưa kiểm FPS điện thoại thật, chưa phát hành online.
