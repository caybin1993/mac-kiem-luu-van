# KIỂM KÊ CHỨC NĂNG MẶC KIẾM LƯU VÂN

**Căn cứ:** quét các mô-đun JS, cấu hình, Rules, HTML và script kiểm thử dự án local. Không khẳng định Firebase production đã nhận các thay đổi.

**Tổng:** 76 mục, gồm các hệ thống đã có mã và mục đề xuất chưa làm.

- Hoạt động local: 57
- Có mã online: 10
- Thử nghiệm / chưa hoàn thiện: 9
- Chưa triển khai: 0

**Trạng thái:** hoạt động local = có logic và đường UI; có mã online = có kết nối/logic nhưng chưa xác nhận production; thử nghiệm = đang dang dở hoặc cần xác thực/máy chủ; chưa triển khai = đề xuất.

## Cổng quản trị

- Admin 2.0: /admin.html — đăng nhập Firebase; một số thao tác vẫn mock.
- Điều hành: /game-ops.html — bản nháp localhost, tạo sự kiện, sửa thông báo, tỷ lệ săn quái, mục danh mục chức năng tìm kiếm/lọc. Khi admin xác thực role thật mới chuyển chế độ online; không deploy hoặc ghi dữ liệu online trong quá trình kiểm kê.
- Game: Cài đặt → Sự kiện máy chủ; Admin Test sử dụng riêng bản nháp local. Trình quản trị không ghi/truy cập trực tiếp save người khác.
- Ưu tiên bảo mật: PvE/CP/giờ/loot client; RTDB enemy/PvP và world_boss có rules ghi rộng, giftcode và nhận mail còn cần transaction backend. Không phát hành kinh tế cạnh tranh trước khi sửa.

## Lõi game

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Tạo nhân vật | Hoạt động local | Tên, giới tính, trang phục, hai binh khí khởi đầu, hồ sơ mặc định. | `src/main.js`, `src/state.js`, `src/wardrobe.js`, `src/sprites.js` | Chưa có nhiều nhân vật trên cùng một tài khoản. | Admin Test |
| Điều khiển nhân vật | Hoạt động local | Bàn phím, chạm/click, tự tìm đường, Đạp Vân né đòn. | `src/main.js`, `src/world.js`, `src/navigation.js` | Cần kiểm tra thiết bị thật, gamepad chưa có. | Admin Test |
| Va chạm chạy/bay | Hoạt động local | Walk chặn nước/nhà/cây, slide; fly vượt vật thấp, giữ biên và tìm chỗ hạ cánh. | `src/collision.js`, `src/terrainColliders.js`, `src/world.js` | Cần kiểm tra mọi bản đồ mới khi thêm địa hình. | Admin Test |
| Chiến đấu PvE | Hoạt động local | Đánh thường, kỹ năng, chí mạng, né, HP/MP, hồi chiêu, hạ quái, hồi sinh. | `src/world.js`, `src/state.js`, `src/advancedSkills.js` | Tính sát thương và phần thưởng còn ở client; chưa chống gian lận server. | Admin Test; hệ số sự kiện |
| Tự động săn quái và chính tuyến | Hoạt động local | Tự chọn mục tiêu, tìm đường, nhặt đồ, chuyển map theo nhiệm vụ. | `src/world.js`, `src/main.js`, `src/navigation.js` | Đường đi và hành vi tự động cần playtest dài; không chạy server offline thực. | Admin Test |
| Chỉ số và lực chiến | Hoạt động local | Công, thủ, HP/MP, bạo kích, xuyên giáp, hồi phục, cộng hưởng, CP từ chỉ số cuối. | `src/state.js`, `src/gearStats.js`, `src/progressionFeedback.js` | CP client không phải chỉ số xếp hạng đáng tin cậy; cần kiểm chứng kinh tế online. | Admin Test |
| Tự hồi và đan dược | Hoạt động local | Ngưỡng HP/MP, chọn đan theo bậc, cooldown tiêu hao nguyên liệu. | `src/autoHeal.js`, `src/world.js`, `src/modals.js` | Chưa có chính sách autoheal do máy chủ xác thực. | Admin Test |
| Đả tọa, trọng thương, hồi thôn | Hoạt động local | Thiền hồi phục, trở về làng, ngất/hồi sinh. | `src/world.js`, `src/main.js` | Cần cân bằng hình phạt thất bại và thời gian hồi. | Admin Test |

## Thế giới

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Bản đồ và cổng | Hoạt động local | 38 map, 84 portal, vùng an toàn/instance, 5 map mở rộng gần nhất. | `src/data.js`, `src/worldCatalog.js`, `src/frontier.js`, `src/spiritRealm.js`, `src/world.js` | Chưa có trình biên tập map/portal trên admin; cần validate khi mở rộng. | Admin Test; catalog |
| Đại địa đồ | Hoạt động local | Các giới, atlas, liên kết tuyến, điều hướng và vị trí nhân vật. | `src/atlas.js`, `src/spiritAtlas.js`, `src/modals.js` | Chưa có công cụ dựng địa đồ trực tuyến. | Admin Test |
| Quái vật và boss | Hoạt động local | 112 mục quái catalog, vai trò/AI, boss có kỹ năng, respawn, 16 loot table. | `src/data.js`, `src/worldCatalog.js`, `src/world.js`, `src/spiritCombat.js`, `src/frontier.js` | Không có editor spawn/loot động; AI và kết quả phía client. | Admin Test; hệ số sự kiện |
| Thời tiết và cảnh quan | Hoạt động local | Chu kỳ thời tiết ảnh hưởng game, môi trường, hiệu ứng map, làng và NPC. | `src/data.js`, `src/mapAmbience.js`, `src/settlementArt.js`, `src/frontierIllustration.js`, `src/spiritArt.js` | Chưa điều khiển thời tiết theo lịch server. | Catalog |
| NPC và nhiệm vụ phụ | Hoạt động local | Tương tác với NPC, hội thoại, nhận/hoàn thành nhiệm vụ, dấu nhiệm vụ. | `src/npcSideQuests.js`, `src/world.js`, `src/modals.js`, `src/arena.js` | Chưa có hội thoại phân nhánh/công cụ chỉnh nội dung. | Catalog |

## Tiến triển

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Cảnh giới, đột phá | Hoạt động local | 15 cảnh giới, Tu Vi, đột phá, tăng chỉ số; hiệu ứng và hồi phục khi thành công. | `src/data.js`, `src/world.js`, `src/state.js`, `src/modals.js` | Chưa xác thực tăng cảnh giới phía server. | Admin Test |
| Thiên Kiếp | Hoạt động local | 3 cấp lôi kiếp, 3 đợt, né vùng báo trước; 1–3 sao, lịch sử, thưởng một lần, hủy khi rời map. | `src/forgeTribulation.js`, `src/forgeTribulationUI.js`, `src/world.js` | Cần playtest độ khó; thời gian và phần thưởng client. | Admin Test |
| Luyện thể, ngũ hành, Đạo Cơ | Hoạt động local | Nâng chỉ số luyện thể, linh châu ngũ hành, bonus theo cảnh giới. | `src/state.js`, `src/data.js`, `src/modals.js` | Chưa có cấu hình server hoặc nhánh build sâu. | Catalog |
| Công pháp và loadout | Hoạt động local | Công pháp chính/phụ, preset, đổi binh khí/bộ kỹ năng. | `src/state.js`, `src/data.js`, `src/modals.js`, `src/skillLoadout.js` | Chưa rà lại mọi tương tác giữa bonus; không có editor admin. | Admin Test |
| Bế quan offline | Hoạt động local | Lưu thời gian vắng mặt, tích lũy tối đa, nhận Tu Vi riêng. | `src/state.js`, `src/main.js`, `src/modals.js` | Dùng giờ client; cần đồng hồ server và chống tua giờ. | Admin Test |
| Linh sủng | Hoạt động local | Chọn triệu hồi, nhận EXP khi hạ quái, hỗ trợ chiến đấu, tăng cấp. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js`, `src/world.js` | Chưa có trứng, ấp, tiến hóa/phẩm chất/kỹ năng riêng đầy đủ. | Catalog; Admin Test |
| Huyết mạch | Hoạt động local | Thức tỉnh, nâng tầng, chọn huyết mạch hoạt động và tăng chỉ số. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js`, `src/state.js` | Cần thêm hiệu ứng và cây huyết mạch. | Catalog |
| Thiên phú | Hoạt động local | Điểm theo cảnh giới, các nhánh cộng chỉ số, reset. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js` | Cần thêm nhánh chiến thuật và cân bằng build. | Catalog |
| Tông môn NPC | Hoạt động local | Gia nhập, đóng góp, cấp/rank, pháp trận, boss và đấu tông môn dạng PvE. | `src/sect.js`, `src/gameplayDepth.js`, `src/modals.js` | Khác tông môn người chơi; chưa có chiến tranh guild thời gian thực. | Catalog |

## Binh khí

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| 13 hệ binh khí | Hoạt động local | Song binh, hai vũ khí, đổi vũ khí, 13 hệ, chỉ số/hiệu ứng riêng. | `src/data.js`, `src/state.js`, `src/weaponVfx.js`, `src/world.js` | Balance PvP và từng build chưa được đo với người chơi thật. | Admin Test |
| 130 kỹ năng và mở khóa | Hoạt động local | 10 chiêu mỗi binh khí, mở theo cảnh giới/thuần thục; chiêu cuối có điều kiện kép. Chiêu 7 có bí tịch tiến hóa. | `src/data.js`, `src/legends.js`, `src/advancedSkills.js`, `src/world.js`, `src/inheritance.js` | Chưa có bí tịch cho các chiêu còn lại hoặc VFX sprite riêng. | Admin Test |
| Thanh kỹ năng Song Binh | Hoạt động local | 10 ô gán, kiểm tra học/loại vũ khí, phím 1–0, đổi/khôi phục; cooldown theo skillId. | `src/skillLoadout.js`, `src/main.js`, `src/modals.js` | Cần thử thao tác kéo-thả trên thiết bị thật và PvP. | Admin Test |
| Thuần thục và hợp kích | Hoạt động local | Tăng thông thạo khi đánh, combo đổi vũ khí, hợp kích/kỹ năng phi kiếm/vũ dực. | `src/state.js`, `src/gameplayDepth.js`, `src/world.js` | Chưa có hệ mastery riêng từng chiêu và cân bằng server. | Admin Test |
| Tiến hóa ngoại hình vũ khí | Hoạt động local | Lv.1–10, điều kiện mastery và vật liệu Boss để rèn Lv.6–10, chọn cấp đã mở. | `src/weaponLevels.js`, `src/world.js`, `src/modals.js` | Chưa có đường tiến hóa riêng cho mọi vật phẩm ngoài hệ hiện có. | Admin Test |

## Trang bị

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Túi đồ | Hoạt động local | Lọc/tìm, xem, so sánh, khóa, dùng vật phẩm, mở rộng sức chứa. | `src/state.js`, `src/modals.js`, `src/itemArt.js` | Chưa có kho chung/túi server authoritative. | Admin Test |
| Trang bị và gợi ý đồ tốt | Hoạt động local | 7 ô, vật phẩm ngẫu nhiên/phẩm cấp, mặc/tháo, kiểm tra điều kiện, CP, prompt tự đóng. | `src/state.js`, `src/data.js`, `src/gearStats.js`, `src/progressionFeedback.js`, `src/modals.js` | Chưa có định danh vật phẩm server chống nhân bản. | Admin Test |
| Cường hóa theo ô | Hoạt động local | Cường hóa từng ô, nguyên liệu/Nguyên Bảo, tỷ lệ, mốc an toàn và bonus. | `src/enhanceSystem.js`, `src/state.js`, `src/modals.js` | Tỷ lệ xử lý client; cần nhật ký và server xác thực. | Admin Test |
| Tẩy luyện, khắc ấn, bộ trang bị | Hoạt động local | Tái tạo thuộc tính, khắc ấn, bonus bộ và so sánh thống kê. | `src/state.js`, `src/gearStats.js`, `src/gameplayDepth.js`, `src/modals.js` | Chưa lưu giao dịch/tỷ lệ có thể kiểm toán server. | Admin Test |
| Phân giải, tinh luyện | Hoạt động local | Đồ thừa đổi Nguyên Bảo; Luyện Khí Các đổi Linh Tinh, tránh đồ khóa/đang mặc. | `src/state.js`, `src/forgeTribulation.js`, `src/forgeTribulationUI.js` | Chưa ghi audit kinh tế server. | Admin Test |
| Khảm linh văn | Hoạt động local | 3 hệ công/HP/thủ, 5 bậc/ô, khóa cảnh giới, đổi loại, vũ khí phụ cộng hưởng. | `src/forgeTribulation.js`, `src/forgeTribulationUI.js`, `src/state.js` | Chưa xác thực server/tùy chỉnh chi phí admin. | Admin Test |
| Phi kiếm | Hoạt động local | 10 phi kiếm, mở/nâng cấp, ngự kiếm, di chuyển và trail/chiêu chủ động. | `src/data.js`, `src/flightSwords.js`, `src/state.js`, `src/world.js`, `src/itemArt.js` | Chưa có thị trường hoặc trang bị máy chủ xác thực. | Admin Test |
| Vũ dực | Hoạt động local | 10 vũ dực, mở/nâng cấp, hiệu ứng và kỹ năng chủ động. | `src/data.js`, `src/wingVfx.js`, `src/state.js`, `src/world.js` | Cần kiểm tra cân bằng giá và thiết bị thấp. | Admin Test |

## Kinh tế & nghề

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Hai tiền tệ | Hoạt động local | Linh Ngọc và Nguyên Bảo, gộp Ngân Bảo cũ; săn quái/phân giải ra Nguyên Bảo, giá nâng cấp mới. | `src/state.js`, `src/world.js`, `src/data.js`, `src/modals.js` | Cần sổ cái server; tên trường jadeRate cũ được giữ tương thích hệ số Nguyên Bảo. | Hệ số săn quái; Admin Test |
| Loot và rương | Hoạt động local | Rơi đồ, vật liệu, tiền, lọc nhặt, rương và loot theo Boss/map. | `src/world.js`, `src/worldCatalog.js`, `src/state.js`, `src/data.js` | Chưa có drop editor server/kiểm soát chống farm và nhân bản. | Admin Test; catalog |
| Luyện đan | Hoạt động local | Công thức cơ bản/cao cấp, tiêu hao thảo dược tiền, dùng đan hồi phục/tu luyện/độ kiếp. | `src/data.js`, `src/cultivationDepth.js`, `src/state.js`, `src/modals.js` | Chưa có nghề luyện đan cấp độ, phẩm chất và tỉ lệ thành công sâu. | Catalog |
| Linh phù | Hoạt động local | Chế tạo và kích hoạt linh phù hỗ trợ combat. | `src/cultivationDepth.js`, `src/state.js`, `src/world.js` | Chưa có hệ nghề phù sư/hiệu ứng toàn diện. | Catalog |
| Trang viên 12 luống | Hoạt động local | Trồng, tưới, thu hoạch, mở luống/nâng cấp, suối tự động, kỳ ngộ, tăng trưởng offline. | `src/garden.js`, `src/world.js`, `src/main.js`, `src/modals.js` | Chưa có sản xuất nhiều dây chuyền và tăng trưởng theo server. | Admin Test |

## Nhiệm vụ

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Chính tuyến | Hoạt động local | 25 nhiệm vụ, tiến độ theo map/quái/herb, thưởng, tự làm. | `src/data.js`, `src/state.js`, `src/world.js`, `src/modals.js` | Thêm chương tiếp theo và điều kiện/lore; chưa có trình biên tập quest. | Admin Test |
| Nhật khóa | Hoạt động local | Nhiệm vụ ngày và nhận thưởng một lần theo tiến độ. | `src/data.js`, `src/state.js`, `src/modals.js` | Client reset ngày; cần server xác thực. | Catalog |
| Sơn Hải Yêu Phổ | Hoạt động local | 112 loại theo map, 336 mốc, ghi hạ quái ngoài thế giới. | `src/chronicle.js`, `src/chronicleUI.js`, `src/world.js` | Không hồi tố kill map cũ thiếu định danh; chưa sync server xác thực. | Catalog |
| Truy nã và tuần lịch | Hoạt động local | 3 truy nã/ngày, 6 tuần lịch, giờ Việt Nam, thưởng có khóa lặp. | `src/chronicle.js`, `src/chronicleUI.js`, `src/world.js` | Giờ client, giới hạn cấp và nhiệm vụ cần cân bằng. | Catalog |
| Thành tựu và danh hiệu | Hoạt động local | 12 thành tựu, trang bị/tháo danh hiệu trang trí; không đổi CP. | `src/chronicle.js`, `src/chronicleUI.js`, `src/modals.js` | Danh hiệu chưa hiện công khai đồng bộ ở mọi màn. | Catalog |

## Thử thách

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Cổ Mộ Tàng Kiếm | Hoạt động local | Phó bản nhiều đợt, nhiều độ khó, phần thưởng và ghi số lượt vượt. | `src/expansion.js`, `src/cultivationDepth.js`, `src/world.js`, `src/modals.js` | Chưa có instance tổ đội authoritative, vé/lượt server. | Admin Test |
| Trấn Ma Tháp | Hoạt động local | Leo tầng, boss theo tầng, giới hạn thời gian, thưởng và tiến độ tuần. | `src/world.js`, `src/modals.js`, `src/chronicle.js` | Chưa có bảng xếp hạng tháp đáng tin cậy và tầng thiết kế riêng. | Admin Test |
| Yêu Vương (thử thách cá nhân) | Hoạt động local | Boss có kỹ năng tidal ring/thời gian, thưởng và thử thách tuần. | `src/world.js`, `src/modals.js` | Khác Boss thế giới online; chưa có lượt/lockout server. | Admin Test |
| Lôi đài NPC | Hoạt động local | Đánh đối thủ mô phỏng, vé, hạng, shop thưởng; FEATURE_TEST_ARENA hiện false. | `src/arena.js`, `src/world.js`, `src/data.js`, `src/modals.js` | Một số đường vào bị cờ thử nghiệm khóa; cần xác nhận khi phát hành. | Admin Test |

## Trực tuyến

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Đăng ký / đăng nhập | Có mã online | Firebase Auth, tên nhân vật, phiên người chơi; tài khoản admin được kiểm tra role. | `src/firebaseService.js`, `src/main.js`, `src/firebaseConfig.js`, `firestore.rules` | Cần kiểm tra hai tài khoản thật, session và đăng nhập khi mạng lỗi. | Quyền admin |
| Lưu local / Cloud | Có mã online | Lưu hồ sơ local, migration, Cloud theo UID và revision/phiên; tách Admin Test. | `src/state.js`, `src/firebaseService.js`, `src/main.js`, `firestore.rules` | Owner có thể tự ghi save: không chống chỉnh tài nguyên; cần backend authoritative. | Backup cần quyền an toàn |
| Bạn bè và xem nhân vật | Có mã online | Tìm theo mã, kết bạn/xóa, xem public profile. | `src/firebaseService.js`, `src/social.js`, `src/modals.js` | Chưa có chặn/duyệt báo cáo đầy đủ và kiểm chứng quyền riêng tư. | Catalog |
| Đồng bộ vị trí, FX | Có mã online | RTDB cùng map, vị trí/hướng/anim/đòn hiệu ứng; dữ liệu Firestore hồ sơ. | `src/rtdbPositions.js`, `src/firebaseService.js`, `src/main.js`, `database.rules.json` | Cần test mạng trễ, cleanup phiên; client gửi vị trí tự khai. | Catalog |
| Tổ đội Tiên Hội | Có mã online | Lời mời, nhận/từ chối, tổ đội 4, thành viên; đồng bộ quái và chia loot boss qua RTDB. | `src/sparkOnline.js`, `src/onlineHub.js`, `src/rtdbMobs.js`, `src/world.js`, `database.rules.json` | Chia thưởng/quái còn thiếu xác thực và chống nhận trùng server. | Catalog |
| Luận kiếm theo lượt | Có mã online | Spark duel hai người, lượt, năng lượng, kết quả và bộ quy tắc Firestore. | `src/sparkOnline.js`, `src/onlineHub.js`, `firestore.rules` | Chưa xác minh live với 2 tài khoản; không phải combat Canvas realtime. | Catalog |
| PvP realtime phòng | Thử nghiệm / chưa hoàn thiện | Tạo mã phòng, tham gia, 90 giây, đánh/chiêu/hộ thể, thưởng kết quả. | `src/arenaPvp.js`, `src/arena.js`, `database.rules.json` | RTDB pvpRooms cho mọi tài khoản ghi; kết quả/thưởng client, không đủ an toàn production. | Catalog |
| Bảng xếp hạng | Có mã online | Các bảng từ publicProfiles và Tiên Hội, CP/tài nguyên/PvP tùy mode. | `src/onlineFeatures.js`, `src/onlineHub.js`, `src/sparkOnline.js`, `src/modals.js` | CP và tài nguyên tự khai; cần ranking server và phân trang. | Thống kê |
| Tông môn người chơi | Có mã online | Tạo/gia nhập/rời, thành viên từ Tiên Hội Spark. | `src/sparkOnline.js`, `src/onlineHub.js`, `firestore.rules` | Chưa có lãnh thổ, chiến tông môn thực, guild vault bảo mật. | Catalog |
| Giao dịch Tiên Thị | Thử nghiệm / chưa hoàn thiện | UI Tiên Hội; backend beta Functions có market riêng (kho online tách biệt), đường Spark hạn chế. | `src/onlineHub.js`, `src/sparkOnline.js`, `functions/online-core.js`, `functions/index.js` | Chưa mở giao dịch PvE thực, cần escrow server và triển khai Functions khi phù hợp. | Catalog |
| World Boss lịch giờ | Thử nghiệm / chưa hoàn thiện | Boss theo giờ, session, bảng sát thương, đánh qua Firestore, công tắc thử. | `src/worldBoss.js`, `src/modals.js`, `src/main.js`, `src/admin.js`, `firestore.rules` | Client/signed bất kỳ có thể ghi world_boss; cần kiểm soát sát thương, chia thưởng và chống gian lận. | Boss TG & Giftcode |
| Chat thế giới và GM | Có mã online | Chat có cooldown/giới hạn, ghim, thông báo hệ thống, UI World Chat V2. | `src/onlineFeatures.js`, `src/modals.js`, `src/social.js`, `src/admin.js`, `firestore.rules` | Mute/moderation và chống spam cần thực thi server; còn hai mô hình chat. | World Chat & GM |
| Thư và nhận thưởng | Thử nghiệm / chưa hoàn thiện | Hộp thư GM, toàn server/cá nhân, nhận đơn hoặc nhận tất cả. | `src/onlineFeatures.js`, `src/modals.js`, `src/admin.js`, `firestore.rules` | Cần giao dịch nhận thưởng nguyên tử server; tránh nhận trùng trên đa thiết bị. | GM thư |
| Giftcode | Thử nghiệm / chưa hoàn thiện | Mã mặc định và giftcode online, giới hạn/lịch và quà. | `src/onlineFeatures.js`, `src/state.js`, `src/data.js`, `src/admin.js`, `firestore.rules` | Rules usedCount/usedBy chưa kiểm soát đủ; một số UI admin dùng mock. | Boss TG & Giftcode |
| Điểm danh và quà online | Hoạt động local | Điểm danh, quà theo thời gian chơi, chấm đỏ phúc lợi. | `src/onlineFeatures.js`, `src/main.js`, `src/modals.js`, `src/state.js` | Giờ và phần thưởng do client; cần claim server. | Catalog |
| Báo lỗi / góp ý | Có mã online | Gửi ticket, trang quản trị đọc/đánh dấu và trả lời theo UI. | `src/onlineFeatures.js`, `src/modals.js`, `src/admin.js`, `firestore.rules` | Cần xác minh round-trip thật, phân trang, chống spam. | Báo lỗi & Góp ý |

## Vận hành

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Trang quản trị 2.0 | Thử nghiệm / chưa hoàn thiện | Thống kê, anti-cheat, backup, ticket, chat GM, boss và giftcode; một phần dùng mock. | `admin.html`, `src/admin.js`, `styles/admin.css`, `firestore.rules` | Mock không phải dữ liệu người chơi thật; không mở quyền đọc/ghi save hàng loạt để tránh lộ dữ liệu. | Admin chính |
| Admin Test trong game | Hoạt động local | Tùy chỉnh profile thử, tài nguyên, map, full kỹ năng, god/MP/CD; save riêng. | `src/adminTest.js`, `src/state.js`, `src/main.js` | Không phải quyền quản trị server; không được ghi Cloud. | Admin Test |
| Cài đặt và lịch sự kiện | Hoạt động local | Tên máy chủ, thông báo bảo trì, tỷ lệ săn quái, lịch bắt đầu/kết thúc, bật/tắt/sửa/xóa. | `game-ops.html`, `src/adminOps.js`, `src/gameOps.js`, `src/main.js`, `src/world.js`, `firestore.rules` | Bản nháp local đã nối; live cần cấp role, deploy rules sau kiểm thử; không cưỡng chế bảo trì, không chống tua giờ. | Quản lý sự kiện |
| Thống kê và anti-cheat | Thử nghiệm / chưa hoàn thiện | Đọc public profile/presence khi có quyền; cảnh báo dựa biến động, một phần demo. | `src/admin.js`, `src/firebaseService.js`, `firestore.rules` | Không phải phát hiện gian lận tin cậy, thiếu lịch sử server, cần cơ chế cấm thực thi backend. | Thống kê & Anti-Cheat |
| Backup / restore và xử lý tài khoản | Thử nghiệm / chưa hoàn thiện | UI xuất/nhập JSON/snapshot và thao tác mock. | `src/admin.js`, `firestore.rules` | Owner-only save; cần Admin SDK có xác thực, nhật ký và xác nhận; không tự mở quyền ghi players. | Người chơi & Backup |

## Giao diện

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| HUD, camera và mobile | Hoạt động local | HUD màn dọc/ngang/cận cảnh, minimap, 7 tab, quest/log, kỹ năng, cooldown, formatNumber. | `index.html`, `styles/theme.css`, `styles/hud-classic.css`, `styles/hud-ornate.css`, `src/main.js`, `src/fieldLabels.js` | Cần hình ảnh kiểm tra desktop/điện thoại thật, thiết bị cấu hình thấp. | Admin Test |
| Sprite, hiệu ứng, animation | Hoạt động local | Nhân vật 3/4 có hướng/flipX, quái map atlas, vũ khí, phi kiếm/wing, VFX, fallback Canvas. | `src/assets.js`, `src/sprites.js`, `src/skillVfx.js`, `src/mythicVfx.js`, `src/mythicSprites.js`, `src/elementalVfxArt.js`, `assets/` | Cần kiểm tra chất lượng tất cả tài nguyên và hiệu năng mobile. | Catalog |
| Âm thanh, tùy chọn, preview skill | Hoạt động local | Nhạc/SFX, cài âm lượng, xem thử skill và trang phục. | `src/audio.js`, `src/skillPreview.js`, `src/wardrobe.js`, `src/modals.js` | Cần thử autoplay và tối ưu tải âm thanh trên mobile. | Catalog |

## Hạ tầng

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Hosting, rules, backend thử nghiệm | Thử nghiệm / chưa hoàn thiện | Server Node local, Firebase hosting config và rules; callable onlineGame và core có mã. | `server.mjs`, `firebase.json`, `firestore.rules`, `database.rules.json`, `functions/index.js`, `functions/online-core.js` | Chưa xác minh bản production và Emulator; không deploy trong lần này. | Quản trị phát hành |
| Kiểm thử hồi quy và dữ liệu | Hoạt động local | Smokes, collision, catalog, chronicle, forge, depth, layout fixture, Spark/Functions tests. | `scripts/`, `functions/test.mjs` | Cần CI thật, kiểm thử live nhiều tài khoản, browser mobile, load test. | Catalog |

## Tu hành

| Chức năng | Trạng thái | Đang làm được | File | Chưa hoàn thiện | Quản trị |
|---|---|---|---|---|---|
| Bí tịch & truyền thừa | Hoạt động local | 13 bí quyển chiêu 7, boss rơi tàn trang, hợp thành, 3 nhánh 5 tầng, đổi nhánh; 6 truyền thừa, nhận ấn từ phó bản/Yêu Vương; lưu hồ sơ và tác động combat/chỉ số. | `src/inheritance.js`, `src/inheritanceUI.js`, `src/state.js`, `src/world.js`, `src/advancedSkills.js`, `src/modals.js`, `src/adminTest.js` | Chưa có xác thực phần thưởng từ máy chủ, VFX mới riêng, điều chỉnh catalog bằng Game Ops hoặc bí tịch cho chiêu khác. | Admin Test local; Tàng Kinh Các |

## Kiểm thử và phát hành

- Chạy node --check, smoke-test, validate-world-catalog, collision-test, depth-test, forge-tribulation-test, chronicle-test, game-ops-test và mock Functions/Spark. Kiểm tra kết quả tại terminal; không tương đương kiểm thử cloud production.
- Chưa thực thi deploy Firebase. Cần kiểm thử Emulator, thử hai tài khoản thật, và kiểm tra UX trên thiết bị thật.
