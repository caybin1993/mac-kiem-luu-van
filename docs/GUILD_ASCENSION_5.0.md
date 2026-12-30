# Thiên Hạ Tranh Phong — phát triển Tông Môn 5.0

## Mở và thử
- Mở http://127.0.0.1:5280/studio/guild-studio.html, lập tông, duyệt đơn AI, cống hiến và chọn **Thăng cấp · Nội môn · Liên minh · Đại chiến**.
- Trang riêng: /studio/guild-ascension.html. Có đường dẫn từ Đại điện Tổng đàn. Mở các bước trong cùng tab vì dữ liệu thử thuộc sessionStorage, không phải nhân vật thật.
- Cấp cảnh giới và binh khí được chọn để kiểm thử. Vào Lôi Đài dùng WASD hoặc chạm đất, Công và các phím chiêu thức. Đấu 5v5 có lệnh Trấn ba kỳ, Hợp kích, Giữ Trung kỳ. Rời trận giữa chừng sử dụng Dừng trận (không thưởng).

## Quy tắc thử
| Cấp | Đại điện | Thành viên | Tổng chiến công | Phí quỹ | Thắng nội môn | Thắng đại chiến |
|---|---:|---:|---:|---:|---:|---:|
| Khai Sơn | 1 | 1 | 0 | 0 | 0 | 0 |
| Linh Môn | 1 | 4 | 40 | 50 | 0 | 0 |
| Huyền Tông | 2 | 6 | 160 | 120 | 2 | 0 |
| Thiên Tông | 3 | 8 | 340 | 240 | 4 | 1 |
| Thánh Tông | 4 | 10 | 650 | 400 | 6 | 3 |

- Mỗi cấp sau Khai Sơn tăng sức chứa 2 người, ngoài nâng cấp Đại điện. Tông chủ thăng cấp. Nội môn: cấp 2, 30 chiến công, 1 trận thắng. Chân truyền: cấp 3, 90 chiến công, 3 trận thắng và 120 tu vi truyền công mẫu. Tông chủ/phó tông chủ xét khi đủ chỉ tiêu. Hai phẩm danh cộng 4/8 linh phiếu bổng lộc với đệ tử, không cộng thêm lực chiến.
- Kết minh một trong 5 tông AI còn lại: cấp tông 2, chiến công đồng môn 40–80 tùy tông, 15 quỹ, đợi 10 giây. Giải trừ không hoàn lại phí và không tái kết minh trong ngày. Đồng minh gửi một viện quân.
- Nội môn 1v1 trong 60 giây; tối đa ba lượt/ngày, mỗi đối thủ một lượt, thắng +8 chiến công và +5 linh phiếu.
- Đại chiến 5v5: người điều khiển + 3 đồng môn + 1 viện quân; 5 AI đối phương. 90 giây hoặc đạt 70 điểm, 1 điểm/giây/cờ độc chiếm, hạ AI +4, hạ người điều khiển +5 cho đối phương; AI hồi sinh sau 6 giây. Người chơi phải gây sát thương ít nhất 8% sinh lực tối đa mẫu của mình hoặc giữ kỳ trực tiếp 5 giây mới được thưởng thắng. Mỗi tông 1 lượt/ngày, 12 quỹ, thắng +70 quỹ, +35 chiến công, +15 linh phiếu. Không thưởng quái/tu vi/rơi đồ trong đấu trường.
- Giờ giới hạn tính UTC+7. Một vé hoạt động, không tái dùng, khóa các thao tác quản lý gây thay đổi trạng thái trong trận. Hủy vẫn tính lượt và phí nếu đã khai chiến.
- Lôi Đài dùng nền đấu trường sẵn có; loại bỏ va chạm trang trí kế thừa trong trận thử (không đổi bản đồ chính), giữ biên và điều hướng. AI đi theo đường hợp lệ, tranh cờ và tung vùng báo đòn trước khi gây sát thương.

## Tích hợp
- src/guildAscension.js: quy tắc, quyền, điều kiện, danh phận, ngoại giao, vé và quyết toán.
- src/guildContest.js: thực thi đấu trường GameWorld, AI, cờ, ghi kết quả, hiển thị cảnh báo.
- src/world.js: vòng lặp, va chạm/đòn đánh, kết quả và render.
- src/guildStudio.js, guildDaily.js, sectWar.js: tương thích cấp tông/bổng lộc và khóa thao tác.
- studio/guild-ascension.html/js/css, guild-studio.html/js, guild-daily-ui.js, guild-hq-preview.js, preview.html/js: giao diện và thử nghiệm.
- script: node --experimental-vm-modules scripts/guild-ascension-test.mjs.

## Phạm vi
Mọi phần thưởng, liên minh, người chơi AI chỉ nằm trong phiên Studio; không sửa schema save nhân vật, không đọc/ghi tài khoản online. Các ngưỡng/thời gian/chi phí là cấu hình thử để tiếp tục cân bằng; chưa có matchmaking, đấu PvP người thật, đồng bộ liên minh, quyền hay chống gian lận phía máy chủ. AI dùng mẫu binh khí, không phải trang bị thật của đệ tử. Không phát hành GitHub hoặc Firebase.
