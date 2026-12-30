# Sinh hoạt và thủ Tổng đàn Tông Môn — 5.0 (30/12/2026)

## Dùng trong Studio
- /studio/guild-studio.html: thành lập tông, tuyển đệ tử AI, chuyển vai, bổ nhiệm, phân nhiệm, nhận nhiệm vụ/bổng lộc, truyền công.
- /studio/preview.html?kind=draft&hq=1&map=studio_guild_hq: đi đến NPC Đại điện (nhiệm vụ, bổng lộc), Tàng Kinh Các (truyền công), Hộ Sơn Đại Trận (mở thủ Tổng đàn).
- Cùng tab lưu trạng thái Tông Môn phiên thử. Tab khác có phiên riêng. Không ghi save nhân vật, không kết nối mạng game.

## Sinh hoạt
| Nhiệm vụ | Điều kiện | Chiến công | Linh phiếu |
| --- | --- | ---: | ---: |
| Đồng tâm kiến thiết | Cống hiến 10 | 5 | 4 |
| Dưỡng linh điền | Thu hoạch một luống | 8 | 6 |
| Đan hương nhập môn | Thu một mẻ đan | 10 | 8 |
| Sư môn tương trợ | Tham gia truyền công hoàn tất | 8 | 5 |
| Hộ sơn vệ đạo | Thắng một trận thủ Tổng đàn | 15 | 10 |

Tự đặt ngày mới theo UTC+7. Mỗi nhiệm vụ nhận một lần/ngày/thành viên, không tốn lượt nếu bấm sớm. Bổng lộc sau khi nhận ít nhất một nhiệm vụ: đệ tử 12, trưởng lão 20, phó tông chủ 24, tông chủ 28 linh phiếu thử; một lần/ngày không phụ thuộc việc đổi chức vụ. Dữ liệu ngày giữ tối đa 14 ngày có thao tác. Cống hiến vẫn theo hạn mức cũ.

Tông chủ có thể phân nhiệm tối đa một Trưởng lão Truyền Công và một Trưởng lão Hộ Sơn. Khi mất chức/ra tông, nhiệm vụ chức vụ bị gỡ. Tông chủ và phó tông chủ có thể thực hiện cả hai quyền. Truyền công: 8 quỹ, 15 giây, 120 tu vi mẫu vào sổ đệ tử, một lượt cho/nhận mỗi ngày; không truyền cho bản thân, không cộng cảnh giới thật. Chỉ người truyền hoặc người nhận hoàn tất; thành viên rời tông giữa lượt thì hủy lượt không hoàn quỹ.

## Trận thử
- Hộ Sơn Đại Trận mở một lượt mỗi ngày theo giờ VN, 120 giây, ba đợt 3/4/3 quái: Yêu Lang, Yêu Viên, Yêu Hùng và Hắc Nham Yêu Vương (dùng sprite/hoạt ảnh quái cũ).
- HP quái theo công nhân vật thử, sát thương chuẩn hóa theo HP/thủ. HP trận tâm 100 + 20/cấp hộ trận, hồi cho người chơi 25% HP và 35% MP giữa đợt. Quái không bị chặn tiến tới và tấn công trận tâm. HUD hiện thời gian, đợt, HP trận tâm, số quái hạ và điểm đỏ trên sơ đồ. Nút Công/Chiêu 1/2 chỉ hiện khi thủ.
- Thắng khi hạ đủ 10 quái trước khi trận tâm/nhân vật bị hạ hoặc hết giờ; +35 quỹ, +25 chiến công, +12 linh phiếu trong kho thử và tiến độ nhiệm vụ. Hủy/thoát/hết giờ/thua không thưởng; reload phiên đang chiến đấu xử lý bỏ lượt, chống chơi lại cùng vé. Không sinh loot, XP, số kill hoặc vật phẩm nhân vật thật.
- Đây là sự kiện mở thủ công, không phải đợt online tự động; chưa có tổ đội nhiều người thực hoặc quyết toán server.

## File
src/guildDaily.js (tiến trình, quyền, sổ truyền công, vé và quyết toán); src/guildDefense.js (GameWorld, 3 đợt, trận tâm, VFX); src/guildStudio.js, src/guildHeadquarters.js, src/sectWar.js, src/world.js (hook cô lập); studio/guild-daily-ui.js, guild-studio.*, guild-hq-preview.js, guild-hq.css (giao diện).

## Kiểm thử
- guild-daily-test: PASS — năm nhiệm vụ, ngày mới, nhận lặp, phân nhiệm, thời gian truyền công, 10 quái qua damageEnemy thật, sát thương trận tâm, thất bại/hết giờ và không ghi save.
- guild-defense-playtest: PASS — 13/13 binh khí ở cảnh giới khởi đầu với thao tác đánh thường, chiêu, tìm đường qua GameWorld, không sửa HP hoặc ép chết quái. Một lượt chạy tự động theo thao tác thường thắng trong 13–24 giây; không phải benchmark người chơi thật.
- guild-hq-test, sect-guild-test, smoke-test và node --check: PASS.
- UI trình duyệt: thành lập tông mẫu, cống hiến, nhận nhiệm vụ/bổng lộc, truyền công 15 giây, dẫn đến NPC, mở trận, thử Công/Chiêu, thất bại không thưởng, không lỗi console. Sau đó cân bằng giảm sát thương và kiểm thử 13 hệ. Chưa đo điện thoại thật, chưa triển khai GitHub/Firebase.