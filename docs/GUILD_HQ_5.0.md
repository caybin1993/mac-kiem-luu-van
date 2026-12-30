# Tổng đàn Tông Môn — 5.0 (30/12/2026)

## Mở và trải nghiệm
- Studio: /studio/guild-studio.html → Vào Tổng đàn Tông Môn.
- Phòng chạy thử: /studio/preview.html?kind=draft&hq=1&map=studio_guild_hq.
- Dùng cùng tab để giữ hồ sơ Tông Môn thử nghiệm; không có Tông Môn thì được tham quan. Chọn công trình trên sơ đồ hoặc chạm NPC; nhân vật tự tìm đường, chỉ tương tác khi ở đủ gần.
- Bản đồ 1440×1680, nền pixel cache 720×840, sáu NPC, tái sử dụng sprite cây trúc, tùng, hoa anh đào, đèn ngọc, trụ và ấn. Vùng an toàn, không quái, không nối cổng bản đồ thường. Tường và nhà chặn di chuyển; hồ và luống có thể ngự kiếm qua.

## Sáu công trình
| Công trình | Chức năng trong bản thử |
| --- | --- |
| Đại điện | Quản lý, cống hiến, xây dựng theo quỹ |
| Tàng Kinh Các | Chép ba bí tịch mẫu bằng 15/35/60 chiến công; yêu cầu cấp Đại điện 1/2/3; không trừ chiến công tích lũy trên xếp hạng |
| Luyện Đan Phòng | Dùng 3/6 linh thảo, chờ 20/35 giây, nhận đan mẫu vào kho thử; một mẻ một lần |
| Linh Điền | Bốn luống; 5 tài nguyên thử/luống, 30 giây, thu 3 linh thảo |
| Hộ Sơn Đại Trận | Nâng cấp bằng quỹ, dùng cơ chế phòng thủ lãnh địa hiện có; có vòng trận động |
| Tàng Bảo Các | Nâng cấp kho và quỹ chiến thắng |

## Triển khai
- src/guildHeadquarters.js: mô hình map và kinh tế thử; src/guildHeadquartersArt.js: nền và cảnh động nhẹ.
- studio/guild-hq-preview.js, guild-hq.css, preview.html/js: dẫn đường, NPC, bảng dịch vụ, sơ đồ, điều khiển cảm ứng.
- studio/guild-studio.html, dashboard, index và sect-war: liên kết vào Tổng đàn.
- GameWorld và studioWorldRender chỉ dùng phần bổ sung khi ở map Tổng đàn thử nghiệm.
- Trạng thái tùy chọn nằm trong guildStudio.guild.headquarters của sessionStorage thử nghiệm cũ; không thêm dữ liệu bắt buộc vào save nhân vật hay sửa 48 bản đồ chính.
- Bí tịch/đan là mẫu thử, chưa cấp kỹ năng hay vật phẩm thật; chưa có đồng bộ nhiều người chơi. Chưa đo FPS trên điện thoại thật. Bản đồ không ghi đè World Editor draft, không triển khai GitHub/Firebase.

## Kiểm thử
- node --experimental-vm-modules scripts/guild-hq-test.mjs: PASS, 42 tuyến đi bộ thực tế giữa sơn môn và sáu NPC, tài nguyên, điều kiện vùng an toàn, thời gian chờ, không nhận trùng, phiên lưu thử.
- sect-guild-test.mjs và smoke-test: PASS. Trình duyệt local: vào map, chọn Linh Điền, nhân vật đi tới và mở dịch vụ; không có lỗi console trong lần thử.