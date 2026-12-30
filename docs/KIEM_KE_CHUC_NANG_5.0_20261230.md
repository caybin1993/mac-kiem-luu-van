# KIỂM KÊ TOÀN DỰ ÁN MẶC KIẾM LƯU VÂN 5.0 — 30/12/2026

Kiểm kê tĩnh mã nguồn và các tài liệu/test hiện có; không kết nối Firebase, không chỉnh gameplay hay save. Mỗi mục phân theo chức năng, không phải số màn hình. LOCAL = có logic/luồng game local; ONLINE-CODE = có mã kết nối nhưng chưa xác minh trực tuyến; THỬ/CHƯA ĐỦ = giới hạn/cờ khóa/test; STUDIO = nháp/phòng thử; CHƯA TRIỂN KHAI = chỉ kế hoạch. Không đồng nghĩa mọi hành vi đã được playtest.

## Tổng quan

197 module JS trong src, 30 trang HTML Studio, 101 file test.mjs trong scripts. 48 map khi hợp nhất, 132 cổng, 13 hệ, 156 kỹ năng hoạt động theo bundle (130+26); 15 cảnh giới, 10 ô trang bị, 10 phi kiếm, 10 vũ dực, 25 chính tuyến gốc.

Snapshot bundle: 48 map; 206 mẫu catalog Studio; 36 boss catalog; 124 quest; 45 thoại. Bản nháp revision 37, released 19; draft 48 map, 206 mẫu catalog. Catalog khác số ID spawn hiện dùng, không cộng các con số này.

Tổng 120 mục (gồm 1 kế hoạch), LOCAL: 74; ONLINE-CODE: 10; THỬ/CHƯA ĐỦ: 12; STUDIO: 23; CHƯA TRIỂN KHAI: 1.

**Cảnh báo cấu hình:** src/firebaseConfig.js hiện chứa thông tin cấu hình Firebase không rỗng, trái ghi chú bàn giao cũ. Các chế độ local/guest có chặn; cần xác minh module import/đích backend trước khi login hoặc deploy. Không công bố giá trị cấu hình, không truy cập dữ liệu thật. Không có bằng chứng Cloudflare hoạt động.

## Lõi game

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 1. Tạo nhân vật & đa nhân vật | LOCAL | 6 nhân vật khởi đầu (4 ô/tài khoản, tự migrate bản lưu cũ, chuyển/xóa nhân vật trong game & Cloud), tên, giới tính, trang phục, song binh. | `src/starterCharacters.js`, `src/main.js`, `src/state.js`, `src/firebaseService.js`, `src/wardrobe.js`, `src/sprites.js` | Mặt nghiêng Hỏa Tu & 2 sheet Tử Tiêu hiện đổi màu HSL (4 sheet AI mới đã gắn). |
| 2. Điều khiển nhân vật | LOCAL | Bàn phím, chạm/click, tự tìm đường, Đạp Vân né đòn. | `src/main.js`, `src/world.js`, `src/navigation.js` | Cần kiểm tra thiết bị thật, gamepad chưa có. |
| 3. Va chạm chạy/bay | LOCAL | Walk chặn nước/nhà/cây, slide; fly vượt vật thấp, giữ biên và tìm chỗ hạ cánh. | `src/collision.js`, `src/terrainColliders.js`, `src/world.js` | Cần kiểm tra mọi bản đồ mới khi thêm địa hình. |
| 4. Chiến đấu PvE | LOCAL | Đánh thường, kỹ năng, chí mạng, né, HP/MP, hồi chiêu, hạ quái, hồi sinh. | `src/world.js`, `src/state.js`, `src/advancedSkills.js` | Tính sát thương và phần thưởng còn ở client; chưa chống gian lận server. |
| 5. Tự động săn quái và chính tuyến | LOCAL | Tự chọn mục tiêu, tìm đường, nhặt đồ, chuyển map theo nhiệm vụ. | `src/world.js`, `src/main.js`, `src/navigation.js` | Đường đi và hành vi tự động cần playtest dài; không chạy server offline thực. |
| 6. Chỉ số và lực chiến | LOCAL | Công, thủ, HP/MP, bạo kích, xuyên giáp, hồi phục, cộng hưởng, CP từ chỉ số cuối. | `src/state.js`, `src/gearStats.js`, `src/progressionFeedback.js` | CP client không phải chỉ số xếp hạng đáng tin cậy; cần kiểm chứng kinh tế online. |
| 7. Tự hồi và đan dược | LOCAL | Ngưỡng HP/MP, chọn đan theo bậc, cooldown tiêu hao nguyên liệu. | `src/autoHeal.js`, `src/world.js`, `src/modals.js` | Chưa có chính sách autoheal do máy chủ xác thực. |
| 8. Đả tọa, trọng thương, hồi thôn | LOCAL | Thiền hồi phục, trở về làng, ngất/hồi sinh. | `src/world.js`, `src/main.js` | Cần cân bằng hình phạt thất bại và thời gian hồi. |
| 77. Chơi khách và hướng dẫn | LOCAL | Chơi offline, hồ sơ khách, nhắc đăng ký, chọn nhân vật local. | `src/main.js`, `src/state.js`, `src/starterCharacters.js` | Luồng chuyển tài khoản và giữ tiến độ cloud cần kiểm chứng. |
| 78. Auto Farm chỉnh nâng cao | LOCAL | Cấu hình tự săn, ưu tiên mục tiêu, nhặt đồ, tự hồi và hành vi di chuyển. | `src/autoFarm.js`, `src/world.js`, `src/modals.js` | Cần đo farm dài, không có farm offline server. |
| 79. Combo, tăng lực chiến và nhặt đồ | LOCAL | Hiệu ứng combo, thay đổi CP, thông báo trang bị tốt, phản hồi đánh trúng. | `src/combatFeedbackUI.js`, `src/combatFeedbackVfx.js`, `src/gearPromptUI.js`, `src/progressionFeedback.js` | Cần đo khả năng đọc khi đông quái. |

## Thế giới

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 9. Bản đồ và cổng | LOCAL | 48 bản đồ sau khi nạp RELEASE35 (44 bản đồ gốc, 45 cấu hình map trong bundle, hợp nhất thành 48); 132 mục cổng. | `src/data.js`, `src/demonRealm.js`, `src/worldCatalog.js`, `src/frontier.js`, `src/spiritRealm.js`, `src/world.js`, `src/release35Data.js`, `src/studioWorldModel.js`, `src/realmAtlas.js` | Cần thử toàn bộ tuyến thực trên thiết bị; chỉnh sửa Studio đã có nhưng không đồng bộ bản đồ online. |
| 10. Đại địa đồ | LOCAL | Các giới, atlas, liên kết tuyến, điều hướng và vị trí nhân vật. | `src/atlas.js`, `src/spiritAtlas.js`, `src/modals.js` | Chưa có công cụ dựng địa đồ trực tuyến. |
| 11. Quái vật và boss | LOCAL | 196 mục WORLD_MONSTERS gốc; 198 ID spawn trong bundle; AI, hồi sinh, boss nhiều pha, 16 bảng loot gốc. | `src/data.js`, `src/demonRealm.js`, `src/extraMonsters.js`, `src/archetypeSprites.js`, `src/worldCatalog.js`, `src/world.js`, `src/spiritCombat.js`, `src/frontier.js`, `src/bossEncounter.js`, `src/bossAnimationSheets.js` | Catalog Studio và catalog gốc khác phạm vi. Một số quái còn dùng sprite chung/placeholder; AI và lượt thưởng client. |
| 12. Thời tiết và cảnh quan | LOCAL | Ngày đêm, thời tiết, cảnh vật, cá/chim/bướm, đèn, nước, sương và khí hậu riêng theo map. | `src/data.js`, `src/mapAmbience.js`, `src/settlementArt.js`, `src/frontierIllustration.js`, `src/spiritArt.js`, `src/mapWeather.js`, `src/mapDaylight.js`, `src/mapMotion.js`, `src/mapEcology.js`, `src/authoredSceneMotion.js` | Chưa đo FPS trên điện thoại thật hoặc đồng bộ thời tiết server. |
| 13. NPC và nhiệm vụ phụ | LOCAL | NPC, hội thoại, nhiệm vụ phụ; Studio có 124 nhiệm vụ địa vực và 45 hội thoại. | `src/npcSideQuests.js`, `src/world.js`, `src/modals.js`, `src/arena.js`, `src/studioRegionUI.js`, `src/studioContentRuntime.js`, `src/studioContentModel.js` | Nhiệm vụ tùy chỉnh còn phụ thuộc phiên thử/cổng áp dụng; chưa có tiến trình máy chủ. |
| 88. Bản đồ Tứ Giới và địa vực | LOCAL | Nhân Giới, Ngoại Vực, Linh Giới, Ma Giới; dẫn đường, nhóm map và hướng đi qua thành. | `src/worldHierarchy.js`, `src/worldHierarchyUI.js`, `src/realmAtlas.js`, `src/demonRealm.js` | Kiểm thử từng tuyến, vị trí và dữ liệu khi bổ sung map. |
| 89. Quái chibi Thính Tùng Nguyên | LOCAL | 5 mẫu, 15 sprite đứng/chạy/đánh, boss riêng, chỉ lật ngang, fallback. | `src/pineMonsterSheets.js`, `src/world.js`, `assets/monsters/pine-chibi` | Chưa chơi trực tiếp đủ 5 loại trong mọi trạng thái. |
| 90. Hoạt ảnh Boss | LOCAL | Sprite chuyển động, tụ lực, đánh, đổ gục, hiển thị theo pha và cảnh báo. | `src/bossAnimationSheets.js`, `src/bossEncounter.js`, `src/legacyBossSkills.js` | Chưa có bộ hình riêng hoàn chỉnh cho mọi boss. |

## Tiến triển

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 14. Cảnh giới, đột phá | LOCAL | 15 cảnh giới, Tu Vi, đột phá, tăng chỉ số; hiệu ứng và hồi phục khi thành công. | `src/data.js`, `src/world.js`, `src/state.js`, `src/modals.js` | Chưa xác thực tăng cảnh giới phía server. |
| 15. Thiên Kiếp | LOCAL | 3 cấp lôi kiếp, 3 đợt, né vùng báo trước; 1–3 sao, lịch sử, thưởng một lần, hủy khi rời map. | `src/forgeTribulation.js`, `src/forgeTribulationUI.js`, `src/world.js` | Cần playtest độ khó; thời gian và phần thưởng client. |
| 16. Luyện thể, ngũ hành, Đạo Cơ | LOCAL | Nâng chỉ số luyện thể, linh châu ngũ hành, bonus theo cảnh giới. | `src/state.js`, `src/data.js`, `src/modals.js`, `src/elementSystem.js`, `src/elementAffinityVfx.js` | Ngũ hành mở rộng đã có Linh Căn Đơn/Song/Dị và tương khắc PvE. Chưa xác thực server. |
| 17. Công pháp và loadout | LOCAL | Công pháp chính/phụ, preset, đổi binh khí/bộ kỹ năng. | `src/state.js`, `src/data.js`, `src/modals.js`, `src/skillLoadout.js` | Chưa rà lại mọi tương tác giữa bonus; không có editor admin. |
| 18. Bế quan offline | LOCAL | Lưu thời gian vắng mặt, tích lũy tối đa, nhận Tu Vi riêng. | `src/state.js`, `src/main.js`, `src/modals.js` | Dùng giờ client; cần đồng hồ server và chống tua giờ. |
| 19. Linh sủng | LOCAL | 3 linh sủng, đi quanh/theo chủ, 4 hướng, mỗi con 3 kỹ năng thật, HP, tử trận và hồi sinh 30/35/45 giây. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js`, `src/world.js`, `src/petCombat.js`, `src/petCombatConfig.js`, `src/petCombatVfx.js`, `src/petMotion.js`, `src/petSprites.js` | Chưa có trứng/ấp, hệ phẩm chất/tiến hóa sâu hoặc xác thực HP/thời gian trên server. |
| 20. Huyết mạch | LOCAL | 3 huyết mạch, nâng tầng, chọn hoạt động, ảnh riêng, VFX hộ thể. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js`, `src/state.js`, `src/bloodlineVisual.js` | Cân bằng/chuyên hóa sâu và xác thực server còn thiếu. |
| 21. Thiên phú | LOCAL | Điểm theo cảnh giới, các nhánh cộng chỉ số, reset. | `src/cultivationDepth.js`, `src/cultivationDepthUI.js` | Cần thêm nhánh chiến thuật và cân bằng build. |
| 22. Tông môn NPC | LOCAL | Gia nhập, đóng góp, cấp/rank, pháp trận, boss và đấu tông môn dạng PvE. | `src/sect.js`, `src/gameplayDepth.js`, `src/modals.js` | Khác tông môn người chơi; chưa có chiến tranh guild thời gian thực. |
| 83. Linh Căn nâng cao | LOCAL | Đơn/Song/Dị Linh Căn, tẩy căn, ngũ hành tương khắc và cộng hưởng PvE. | `src/elementSystem.js`, `src/rootUI.js`, `src/elementAffinityVfx.js` | Không áp tương khắc lên đấu trường; phí/giờ client. |
| 84. Cân bằng cảnh giới và lực chiến | LOCAL | Ngưỡng Tu Vi, đường cong chỉ số mềm, CP và cấu hình sức mạnh theo bundle. | `src/realmProgression.js`, `src/powerCurve.js`, `src/weaponBalance.js`, `src/release35Data.js` | Thời gian Phi Thăng là mô phỏng; chưa đo hành trình người thật. |

## Binh khí

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 23. 13 hệ binh khí | LOCAL | Song binh, hai vũ khí, đổi vũ khí, 13 hệ, chỉ số/hiệu ứng riêng. | `src/data.js`, `src/state.js`, `src/weaponVfx.js`, `src/world.js` | Balance PvP và từng build chưa được đo với người chơi thật. |
| 24. 156 kỹ năng và mở khóa | LOCAL | 130 kỹ năng cơ sở + 26 chiêu bổ sung đang bật trong RELEASE35; tối đa 12/hệ; học, tàn trang, tu luyện chiêu. | `src/data.js`, `src/legends.js`, `src/advancedSkills.js`, `src/world.js`, `src/inheritance.js`, `src/skillProgression.js`, `src/release35Data.js`, `src/skillAim.js` | 104 mẫu bổ sung lưu trong kho archivedExtras, không tính đang sử dụng. Chưa cân bằng PvP người thật hoặc VFX riêng cho mọi chiêu. |
| 25. Thanh kỹ năng Song Binh | LOCAL | 10 ô gán, kiểm tra học/loại vũ khí, phím 1–0, đổi/khôi phục; cooldown theo skillId. | `src/skillLoadout.js`, `src/main.js`, `src/modals.js` | Cần thử thao tác kéo-thả trên thiết bị thật và PvP. |
| 26. Thuần thục và hợp kích | LOCAL | Tăng thông thạo khi đánh, combo đổi vũ khí, hợp kích/kỹ năng phi kiếm/vũ dực. | `src/state.js`, `src/gameplayDepth.js`, `src/world.js` | Chưa có hệ mastery riêng từng chiêu và cân bằng server. |
| 27. Tiến hóa ngoại hình vũ khí | LOCAL | Lv.1–10, điều kiện mastery và vật liệu Boss để rèn Lv.6–10, chọn cấp đã mở. | `src/weaponLevels.js`, `src/world.js`, `src/modals.js` | Chưa có đường tiến hóa riêng cho mọi vật phẩm ngoài hệ hiện có. |
| 80. Ngắm kỹ năng | LOCAL | Giữ kéo, chỉ hướng/phạm vi, điểm ngắm và thi triển. | `src/skillAim.js`, `src/skillAimControls.js`, `src/world.js` | Cần thử đa điểm chạm điện thoại. |
| 81. Học và nâng tầng kỹ năng | LOCAL | Luật lĩnh ngộ, tàn trang Boss, năm tầng thực chiến; cấu hình 156 chiêu đang bật. | `src/skillProgression.js`, `src/inheritanceUI.js`, `src/release35Data.js` | 104 chiêu lưu kho không hoạt động; cân bằng 13 hệ cần chơi thử. |
| 82. Binh khí rơi và ngoại hình | LOCAL | Mẫu binh khí săn được, lựa chọn hình vũ khí, đeo sau lưng và phi vũ khí. | `src/weaponLoot.js`, `src/weaponAppearance.js`, `src/weaponFlight.js`, `src/weaponLevels.js` | Tỷ lệ và quyền sở hữu cần server. |

## Trang bị

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 28. Túi đồ | LOCAL | Lọc/tìm, xem, so sánh, khóa, dùng vật phẩm, mở rộng sức chứa. | `src/state.js`, `src/modals.js`, `src/itemArt.js` | Chưa có kho chung/túi server authoritative. |
| 29. Trang bị và gợi ý đồ tốt | LOCAL | 10 ô trang bị, đồ ngẫu nhiên/phẩm cấp, điều kiện, mặc/tháo, gợi ý đồ tốt tự đóng, bảng so sánh. | `src/state.js`, `src/data.js`, `src/gearStats.js`, `src/progressionFeedback.js`, `src/modals.js`, `src/equipmentSystem.js`, `src/gearPromptUI.js` | Chưa định danh vật phẩm và giao dịch chống nhân bản server. |
| 30. Cường hóa theo ô | LOCAL | Cường hóa từng ô, nguyên liệu/Nguyên Bảo, tỷ lệ, mốc an toàn và bonus. | `src/enhanceSystem.js`, `src/state.js`, `src/modals.js` | Tỷ lệ xử lý client; cần nhật ký và server xác thực. |
| 31. Tẩy luyện, khắc ấn, bộ trang bị | LOCAL | Tái tạo thuộc tính, khắc ấn, bonus bộ và so sánh thống kê. | `src/state.js`, `src/gearStats.js`, `src/gameplayDepth.js`, `src/modals.js` | Chưa lưu giao dịch/tỷ lệ có thể kiểm toán server. |
| 32. Phân giải, tinh luyện | LOCAL | Đồ thừa đổi Nguyên Bảo; Luyện Khí Các đổi Linh Tinh, tránh đồ khóa/đang mặc. | `src/state.js`, `src/forgeTribulation.js`, `src/forgeTribulationUI.js` | Chưa ghi audit kinh tế server. |
| 33. Khảm linh văn | LOCAL | 3 hệ công/HP/thủ, 5 bậc/ô, khóa cảnh giới, đổi loại, vũ khí phụ cộng hưởng. | `src/forgeTribulation.js`, `src/forgeTribulationUI.js`, `src/state.js` | Chưa xác thực server/tùy chỉnh chi phí admin. |
| 34. Phi kiếm | LOCAL | 10 phi kiếm, mở/nâng cấp, ngự kiếm, di chuyển và trail/chiêu chủ động. | `src/data.js`, `src/flightSwords.js`, `src/state.js`, `src/world.js`, `src/itemArt.js` | Chưa có thị trường hoặc trang bị máy chủ xác thực. |
| 35. Vũ dực | LOCAL | 10 vũ dực, mở/nâng cấp, hiệu ứng và kỹ năng chủ động. | `src/data.js`, `src/wingVfx.js`, `src/state.js`, `src/world.js` | Cần kiểm tra cân bằng giá và thiết bị thấp. |
| 85. Bộ trang bị ngũ hành | LOCAL | 6 bộ và 36 mẫu cấu hình bundle, màu sắc/trang phục theo bộ, thuộc tính và bonus. | `src/equipmentSystem.js`, `src/gearSetVisual.js`, `src/gearCostume.js`, `src/gearElementUI.js` | Chưa xác thực loot và nâng cấp trên máy chủ. |
| 86. Ngoại trang Bảo Các | THỬ/CHƯA ĐỦ | 6 ngoại trang (3 phi kiếm, 3 cánh); mua, sở hữu, chọn màu/hình, xác nhận và rollback bằng Tiên Ngọc test. | `src/baoCac.js`, `src/baoCacUI.js`, `assets/bao-cac` | Không cộng sức mạnh; không mua/nạp thật ngoài môi trường test. |

## Kinh tế & nghề

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 36. Tiền tệ | LOCAL | Linh Ngọc và Nguyên Bảo cho kinh tế game; thêm ví Tiên Ngọc riêng chỉ Bảo Các. | `src/state.js`, `src/world.js`, `src/data.js`, `src/modals.js`, `src/baoCac.js` | Tiên Ngọc chỉ nạp/mua thử trong Admin Test/Studio; chưa thanh toán thật/sổ cái server. |
| 37. Loot và rương | LOCAL | Rơi đồ, vật liệu, tiền, lọc nhặt, rương và loot theo Boss/map. | `src/world.js`, `src/worldCatalog.js`, `src/state.js`, `src/data.js` | Chưa có drop editor server/kiểm soát chống farm và nhân bản. |
| 38. Luyện đan | LOCAL | Công thức cơ bản/cao cấp, tiêu hao thảo dược tiền, dùng đan hồi phục/tu luyện/độ kiếp. | `src/data.js`, `src/cultivationDepth.js`, `src/state.js`, `src/modals.js` | Chưa có nghề luyện đan cấp độ, phẩm chất và tỉ lệ thành công sâu. |
| 39. Linh phù | LOCAL | Chế tạo và kích hoạt linh phù hỗ trợ combat. | `src/cultivationDepth.js`, `src/state.js`, `src/world.js` | Chưa có hệ nghề phù sư/hiệu ứng toàn diện. |
| 40. Trang viên 12 luống | LOCAL | Trồng, tưới, thu hoạch, mở luống/nâng cấp, suối tự động, kỳ ngộ, tăng trưởng offline. | `src/garden.js`, `src/world.js`, `src/main.js`, `src/modals.js` | Chưa có sản xuất nhiều dây chuyền và tăng trưởng theo server. |
| 87. Nạp Tiên Ngọc thử | THỬ/CHƯA ĐỦ | 4 gói thử, ví độc lập, ghi lịch sử giao dịch và kiểm tra số dư. | `src/baoCac.js`, `src/baoCacUI.js` | Không có cổng thanh toán VND, webhook, sổ cái hay giao dịch server. |

## Nhiệm vụ

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 41. Chính tuyến | LOCAL | 25 nhiệm vụ, tiến độ theo map/quái/herb, thưởng, tự làm. | `src/data.js`, `src/state.js`, `src/world.js`, `src/modals.js` | Thêm chương tiếp theo và điều kiện/lore; chưa có trình biên tập quest. |
| 42. Nhật khóa | LOCAL | Nhiệm vụ ngày và nhận thưởng một lần theo tiến độ. | `src/data.js`, `src/state.js`, `src/modals.js` | Client reset ngày; cần server xác thực. |
| 43. Sơn Hải Yêu Phổ | LOCAL | Ghi chiến tích theo ID quái bản đồ, các mốc Yêu Phổ và thưởng. | `src/chronicle.js`, `src/chronicleUI.js`, `src/world.js`, `src/questHub.js` | Không dùng số 112 trong tài liệu cũ làm tổng hiện tại; chưa đồng bộ đáng tin cậy server. |
| 44. Truy nã và tuần lịch | LOCAL | 3 truy nã/ngày, 6 tuần lịch, giờ Việt Nam, thưởng có khóa lặp. | `src/chronicle.js`, `src/chronicleUI.js`, `src/world.js` | Giờ client, giới hạn cấp và nhiệm vụ cần cân bằng. |
| 45. Thành tựu và danh hiệu | LOCAL | 12 thành tựu, trang bị/tháo danh hiệu trang trí; không đổi CP. | `src/chronicle.js`, `src/chronicleUI.js`, `src/modals.js` | Danh hiệu chưa hiện công khai đồng bộ ở mọi màn. |
| 91. Nhiệm vụ địa vực Studio | STUDIO | 124 cấu hình nhiệm vụ (thăm địa vực/trừ quái/thu thảo/trấn boss), 45 hội thoại. | `src/studioRegions.js`, `src/studioRegionUI.js`, `src/studioContentRuntime.js`, `studio/regions.html` | Tiến trình và thưởng tùy chỉnh cần kiểm chứng ở game thường; sandbox không ghi save chính. |

## Thử thách

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 46. Cổ Mộ Tàng Kiếm | LOCAL | 3 độ khó, 3 đợt, map kiếm mộ riêng, 3 quái chibi, 3 chiêu boss, cảnh báo và phần thưởng. | `src/expansion.js`, `src/cultivationDepth.js`, `src/world.js`, `src/modals.js`, `src/tombDungeon.js`, `src/swordTombMap.js`, `src/dungeonAtmosphere.js` | Chưa party instance authoritative và cân bằng chiến đấu dài hạn. |
| 47. Trấn Ma Tháp | LOCAL | Leo tầng, boss theo tầng, giới hạn thời gian, thưởng và tiến độ tuần. | `src/world.js`, `src/modals.js`, `src/chronicle.js` | Chưa có bảng xếp hạng tháp đáng tin cậy và tầng thiết kế riêng. |
| 48. Yêu Vương (thử thách cá nhân) | LOCAL | Boss có kỹ năng tidal ring/thời gian, thưởng và thử thách tuần. | `src/world.js`, `src/modals.js` | Khác Boss thế giới online; chưa có lượt/lockout server. |
| 49. Lôi đài NPC | THỬ/CHƯA ĐỦ | Đánh đối thủ mô phỏng, vé, hạng, shop thưởng; FEATURE_TEST_ARENA hiện false. | `src/arena.js`, `src/world.js`, `src/data.js`, `src/modals.js` | Một số đường vào bị cờ thử nghiệm khóa; cần xác nhận khi phát hành. |
| 92. Thiên Lôi Yêu Vương | LOCAL | Boss riêng, kỹ năng lôi, cảnh báo, cuồng nộ, thử thách 150 giây. | `src/thunderBoss.js`, `src/world.js`, `src/eventBoard.js` | Không phải boss server chung; chưa thử nhiều client. |
| 93. Thiên Cơ Lệnh - bảng sự kiện | LOCAL | 4 lịch luân phiên giờ, 4 hoạt động thường trực, tham gia, tiến độ và nhận thưởng. | `src/eventBoard.js`, `src/eventBoardUI.js` | Giờ máy, chưa xác thực nhận thưởng server. |
| 94. Không khí phụ bản | LOCAL | 6 preset môi trường, 7 giai đoạn, linh văn, thời tiết, nhạc và chuyển cảnh theo trial. | `src/dungeonAtmosphere.js`, `studio/dungeons.html` | Chưa đo FPS/âm thanh thiết bị thật. |
| 95. Chiến thuật Boss phụ bản | LOCAL | Hộ trận, phá giáp, triệu hồi, né vùng, 6 hồ sơ ba pha. | `src/bossEncounter.js`, `src/world.js`, `studio/boss-encounters.html` | Cân bằng mọi binh khí và đội người thật chưa xác nhận. |
| 96. Tranh đoạt Boss thế giới thử | STUDIO | 6 biến thể, 2 đội AI, đóng góp, xếp hạng, quỹ thưởng mô phỏng. | `src/worldRaid.js`, `studio/world-raids.html` | Không đấu người thật hoặc cấp vật phẩm chính. |
| 97. Lịch Boss và Chiến Công Các | STUDIO | 8 lượt/ngày giờ Việt Nam, map thực, đi điểm danh và đổi thưởng phiên thử. | `src/raidCalendar.js`, `studio/raid-calendar.html`, `src/worldRaid.js` | Không đồng bộ lịch và kho thưởng server. |

## Trực tuyến

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 50. Đăng ký / đăng nhập | ONLINE-CODE | Firebase Auth, tên nhân vật, phiên người chơi; tài khoản admin được kiểm tra role. | `src/firebaseService.js`, `src/main.js`, `src/firebaseConfig.js`, `firestore.rules` | Firebase hiện chứa cấu hình không rỗng. Chế độ local/guest chặn nhiều đường kết nối; không xác nhận đăng nhập thật hoặc môi trường đích. Không thử online trong kiểm kê. |
| 51. Lưu game local và Cloud | ONLINE-CODE | Lưu local, phiên bản schema/migration; adapter Cloud theo UID; tách Admin Test và sandbox Studio. | `src/state.js`, `src/firebaseService.js`, `src/main.js`, `firestore.rules`, `src/releaseRuntime.js` | Cloud chưa kiểm chứng; dữ liệu client có thể sửa, cần server authoritative. |
| 52. Bạn bè và xem nhân vật | ONLINE-CODE | Tìm theo mã, kết bạn/xóa, xem public profile. | `src/firebaseService.js`, `src/social.js`, `src/modals.js` | Chưa có chặn/duyệt báo cáo đầy đủ và kiểm chứng quyền riêng tư. |
| 53. Đồng bộ vị trí, FX | ONLINE-CODE | RTDB cùng map, vị trí/hướng/anim/đòn hiệu ứng; dữ liệu Firestore hồ sơ. | `src/rtdbPositions.js`, `src/firebaseService.js`, `src/main.js`, `database.rules.json` | Cần test mạng trễ, cleanup phiên; client gửi vị trí tự khai. |
| 54. Tổ đội Tiên Hội | ONLINE-CODE | Lời mời, nhận/từ chối, tổ đội 4, thành viên; đồng bộ quái và chia loot boss qua RTDB. | `src/sparkOnline.js`, `src/onlineHub.js`, `src/rtdbMobs.js`, `src/world.js`, `database.rules.json` | Chia thưởng/quái còn thiếu xác thực và chống nhận trùng server. |
| 55. Luận kiếm theo lượt | ONLINE-CODE | Spark duel hai người, lượt, năng lượng, kết quả và bộ quy tắc Firestore. | `src/sparkOnline.js`, `src/onlineHub.js`, `firestore.rules` | Chưa xác minh live với 2 tài khoản; không phải combat Canvas realtime. |
| 56. PvP realtime phòng | THỬ/CHƯA ĐỦ | Tạo mã phòng, tham gia, 90 giây, đánh/chiêu/hộ thể, thưởng kết quả. | `src/arenaPvp.js`, `src/arena.js`, `database.rules.json` | RTDB pvpRooms cho mọi tài khoản ghi; kết quả/thưởng client, không đủ an toàn production. |
| 57. Bảng xếp hạng | ONLINE-CODE | Các bảng từ publicProfiles và Tiên Hội, CP/tài nguyên/PvP tùy mode. | `src/onlineFeatures.js`, `src/onlineHub.js`, `src/sparkOnline.js`, `src/modals.js` | CP và tài nguyên tự khai; cần ranking server và phân trang. |
| 58. Tông môn người chơi | ONLINE-CODE | Tạo/gia nhập/rời, thành viên từ Tiên Hội Spark. | `src/sparkOnline.js`, `src/onlineHub.js`, `firestore.rules` | Chưa có lãnh thổ, chiến tông môn thực, guild vault bảo mật. |
| 59. Giao dịch Tiên Thị | THỬ/CHƯA ĐỦ | UI Tiên Hội; backend beta Functions có market riêng (kho online tách biệt), đường Spark hạn chế. | `src/onlineHub.js`, `src/sparkOnline.js`, `functions/online-core.js`, `functions/index.js` | Chưa mở giao dịch PvE thực, cần escrow server và triển khai Functions khi phù hợp. |
| 60. World Boss lịch giờ | THỬ/CHƯA ĐỦ | Boss theo giờ, session, bảng sát thương, đánh qua Firestore, công tắc thử. | `src/worldBoss.js`, `src/modals.js`, `src/main.js`, `src/admin.js`, `firestore.rules` | Client/signed bất kỳ có thể ghi world_boss; cần kiểm soát sát thương, chia thưởng và chống gian lận. |
| 61. Chat thế giới và GM | ONLINE-CODE | Chat có cooldown/giới hạn, ghim, thông báo hệ thống, UI World Chat V2. | `src/onlineFeatures.js`, `src/modals.js`, `src/social.js`, `src/admin.js`, `firestore.rules` | Mute/moderation và chống spam cần thực thi server; còn hai mô hình chat. |
| 62. Thư và nhận thưởng | THỬ/CHƯA ĐỦ | Hộp thư GM, toàn server/cá nhân, nhận đơn hoặc nhận tất cả. | `src/onlineFeatures.js`, `src/modals.js`, `src/admin.js`, `firestore.rules` | Cần giao dịch nhận thưởng nguyên tử server; tránh nhận trùng trên đa thiết bị. |
| 63. Giftcode | THỬ/CHƯA ĐỦ | Mã mặc định và giftcode online, giới hạn/lịch và quà. | `src/onlineFeatures.js`, `src/state.js`, `src/data.js`, `src/admin.js`, `firestore.rules` | Rules usedCount/usedBy chưa kiểm soát đủ; một số UI admin dùng mock. |
| 64. Điểm danh và quà online | LOCAL | Điểm danh, quà theo thời gian chơi, chấm đỏ phúc lợi. | `src/onlineFeatures.js`, `src/main.js`, `src/modals.js`, `src/state.js` | Giờ và phần thưởng do client; cần claim server. |
| 65. Báo lỗi / góp ý | ONLINE-CODE | Gửi ticket, trang quản trị đọc/đánh dấu và trả lời theo UI. | `src/onlineFeatures.js`, `src/modals.js`, `src/admin.js`, `firestore.rules` | Cần xác minh round-trip thật, phân trang, chống spam. |

## Vận hành

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 66. Trang quản trị 2.0 | THỬ/CHƯA ĐỦ | Thống kê, anti-cheat, backup, ticket, chat GM, boss và giftcode; một phần dùng mock. | `admin.html`, `src/admin.js`, `styles/admin.css`, `firestore.rules` | Mock không phải dữ liệu người chơi thật; không mở quyền đọc/ghi save hàng loạt để tránh lộ dữ liệu. |
| 67. Admin Test trong game | LOCAL | Tùy chỉnh profile thử, tài nguyên, map, full kỹ năng, god/MP/CD; save riêng. | `src/adminTest.js`, `src/state.js`, `src/main.js` | Không phải quyền quản trị server; không được ghi Cloud. |
| 68. Cài đặt và lịch sự kiện | LOCAL | Tên máy chủ, thông báo bảo trì, tỷ lệ săn quái, lịch bắt đầu/kết thúc, bật/tắt/sửa/xóa. | `game-ops.html`, `src/adminOps.js`, `src/gameOps.js`, `src/main.js`, `src/world.js`, `firestore.rules` | Bản nháp local đã nối; live cần cấp role, deploy rules sau kiểm thử; không cưỡng chế bảo trì, không chống tua giờ. |
| 69. Thống kê và anti-cheat | THỬ/CHƯA ĐỦ | Đọc public profile/presence khi có quyền; cảnh báo dựa biến động, một phần demo. | `src/admin.js`, `src/firebaseService.js`, `firestore.rules` | Không phải phát hiện gian lận tin cậy, thiếu lịch sử server, cần cơ chế cấm thực thi backend. |
| 70. Backup / restore và xử lý tài khoản | THỬ/CHƯA ĐỦ | UI xuất/nhập JSON/snapshot và thao tác mock. | `src/admin.js`, `firestore.rules` | Owner-only save; cần Admin SDK có xác thực, nhật ký và xác nhận; không tự mở quyền ghi players. |

## Giao diện

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 71. HUD, camera và mobile | LOCAL | HUD màn dọc/ngang/cận cảnh, minimap, 7 tab, quest/log, kỹ năng, cooldown, formatNumber. | `index.html`, `styles/theme.css`, `styles/hud-classic.css`, `styles/hud-ornate.css`, `src/main.js`, `src/fieldLabels.js` | Cần hình ảnh kiểm tra desktop/điện thoại thật, thiết bị cấu hình thấp. |
| 72. Sprite, hiệu ứng, animation | LOCAL | Nhân vật 3/4 có hướng/flipX, quái map atlas, vũ khí, phi kiếm/wing, VFX, fallback Canvas. | `src/assets.js`, `src/sprites.js`, `src/skillVfx.js`, `src/mythicVfx.js`, `src/mythicSprites.js`, `src/elementalVfxArt.js`, `assets/`, `src/displayLayout.js`, `src/landscapeHudLayout.js`, `src/minimapProjection.js` | Cần kiểm tra chất lượng tất cả tài nguyên và hiệu năng mobile. |
| 73. Âm thanh, tùy chọn, preview skill | LOCAL | Nhạc/SFX, cài âm lượng, xem thử skill và trang phục. | `src/audio.js`, `src/skillPreview.js`, `src/wardrobe.js`, `src/modals.js`, `src/playerActions.js`, `src/pineMonsterSheets.js`, `src/bossAnimationSheets.js` | Cần thử autoplay và tối ưu tải âm thanh trên mobile. |
| 109. Âm thanh môi trường và không gian | LOCAL | Preset theo bản đồ, thời tiết, giờ, neo nguồn âm và stereo theo vị trí. | `src/mapAudio.js`, `src/spatialAudio.js`, `studio/audio.html` | Chưa nghe thử mọi map/thiết bị vật lý. |
| 110. Âm thanh chiến đấu và nhạc thích ứng | LOCAL | SFX theo binh khí/chiêu/boss/cảnh giới, nhạc thay theo trạng thái, giới hạn luồng. | `src/combatAudio.js`, `src/adaptiveMusic.js`, `src/musicThemes.js`, `studio/audio.html` | Chưa QC nghe thật toàn bộ. |

## Hạ tầng

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 74. Hosting, rules, backend thử nghiệm | THỬ/CHƯA ĐỦ | Server Node local, Firebase hosting config và rules; callable onlineGame và core có mã. | `server.mjs`, `firebase.json`, `firestore.rules`, `database.rules.json`, `functions/index.js`, `functions/online-core.js`, `src/mapAudio.js`, `src/spatialAudio.js`, `src/combatAudio.js`, `src/adaptiveMusic.js` | Cần kiểm tra nghe trên điện thoại thật, autoplay và hiệu năng. |
| 75. Kiểm thử hồi quy và dữ liệu | LOCAL | Smokes, collision, catalog, chronicle, forge, depth, layout fixture, Spark/Functions tests. | `scripts/`, `functions/test.mjs` | Cần CI thật, kiểm thử live nhiều tài khoản, browser mobile, load test. |
| 120. Cloudflare backend mới | CHƯA TRIỂN KHAI | Mục tiêu Workers/D1/Durable Objects/WebSocket được ghi trong tài liệu. | `docs/HAN_DOI_5.0.md` | Chưa thấy hạ tầng Cloudflare chạy, không tự phát hành. |

## Tu hành

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 76. Bí tịch & truyền thừa | LOCAL | 13 bí quyển chiêu 7, boss rơi tàn trang, hợp thành, 3 nhánh 5 tầng, đổi nhánh; 6 truyền thừa, nhận ấn từ phó bản/Yêu Vương; lưu hồ sơ và tác động combat/chỉ số. | `src/inheritance.js`, `src/inheritanceUI.js`, `src/state.js`, `src/world.js`, `src/advancedSkills.js`, `src/modals.js`, `src/adminTest.js` | Chưa có xác thực phần thưởng từ máy chủ, VFX mới riêng, điều chỉnh catalog bằng Game Ops hoặc bí tịch cho chiêu khác. |

## Tông môn Studio

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 98. Thành lập tông môn | STUDIO | Tạo tên, duyệt 24 ứng viên AI, chức vụ, quỹ cống hiến, xây công trình. | `src/guildStudio.js`, `studio/guild-studio.html` | Dữ liệu sessionStorage, không tài khoản thật. |
| 99. Tranh đoạt lãnh địa | STUDIO | 8 chiến trường, 6 boss hộ môn, trấn cờ, chiến công, chiếm và thủ địa. | `src/sectWar.js`, `src/guildStudio.js`, `studio/sect-war.html` | Chỉ AI, chưa có lãnh địa chung máy chủ. |
| 100. Tổng đàn | STUDIO | Map riêng, sáu công trình/NPC, đường đi, các dịch vụ kinh tế mẫu. | `src/guildHeadquarters.js`, `src/guildHeadquartersArt.js`, `studio/guild-hq-preview.js` | Không cấp vật phẩm/tu vi vào save thật. |
| 101. Sinh hoạt và bổng lộc | STUDIO | 5 nhiệm vụ ngày, nhận bổng lộc, phân nhiệm trưởng lão, truyền công. | `src/guildDaily.js`, `studio/guild-daily-ui.js` | Quan hệ thành viên mẫu, giờ máy. |
| 102. Thủ tổng đàn | STUDIO | 3 đợt 10 yêu thú, trận tâm, quyết toán và điều kiện đóng góp. | `src/guildDefense.js`, `studio/guild-studio.js` | Chưa phòng thủ guild người thật. |
| 103. Thiên Hạ Tranh Phong | STUDIO | 5 cấp tông môn, ngoại/nội/chân truyền, liên minh AI, 1v1, 5v5. | `src/guildAscension.js`, `src/guildContest.js`, `studio/guild-ascension.html` | Chưa PvP thật và leaderboard server. |
| 104. Đại hội Tứ Giới | STUDIO | Mùa tháng, 4 vòng 5v5, điểm và danh hiệu, thưởng phiên thử. | `src/guildCelestial.js`, `src/guildContest.js`, `studio/guild-celestial.html` | Chưa mùa đa người thật hoặc 4 sân độc lập. |
| 105. Thánh Địa Tứ Linh, thần thú, bí thuật | STUDIO | 3 linh đài, 3 thần thú 3 cấp, 3 bí thuật có tác dụng thực chiến. | `src/guildSanctumMap.js`, `src/guildCelestial.js`, `src/guildContest.js` | Mọi tài nguyên chỉ trong phiên thử. |
| 106. Động phủ | STUDIO | 3 cấp, tĩnh thất, linh điền, đan phòng và thu hoạch. | `src/guildRetreat.js`, `src/guildRetreatMaps.js`, `studio/guild-retreat.html` | Chu kỳ 20-30 giây chỉ là tốc độ thử. |
| 107. Sư đồ và truyền thừa | STUDIO | Lời mời hai bên, truyền công, sao chép bí thuật, giải trừ. | `src/guildRetreat.js`, `studio/guild-retreat.html` | Vai mẫu, không tài khoản thật. |
| 108. Bí cảnh Tông Môn | STUDIO | 5 tầng, 3 lượt/ngày, hai đợt quái/boss, bí thuật phụ và quyết toán. | `src/guildRetreat.js`, `src/guildRetreatMaps.js`, `studio/guild-retreat.html` | Chưa cân bằng mọi binh khí và thưởng chính. |

## Studio

| STT / Chức năng | Trạng thái | Làm được | Tệp chính | Còn thiếu |
|---|---|---|---|---|
| 111. Dashboard và quản lý phiên bản | STUDIO | Tổng quan, tra cứu tài nguyên và cấu hình, chỉnh hàng loạt, validate, lịch sử, khôi phục, xuất bản local. | `studio/dashboard.html`, `studio/dashboard.js`, `src/studioDashboardModel.js`, `studio-api.mjs` | Không phải admin phân quyền/multi-user online. |
| 112. World Editor | STUDIO | Map, cổng, collider, spawn, NPC, vật thể, tài nguyên, hiệu ứng cảnh; lưu nháp/preview. | `studio/index.html`, `studio/world.js`, `src/studioWorldModel.js`, `src/studioWorldRender.js` | Cần kiểm tra toàn bộ map khi sửa; chưa xuất bản cloud. |
| 113. Combat Editor | STUDIO | Quái, chỉ số, AI, skill, hoạt ảnh, hitbox/cảnh báo, thử thực chiến. | `studio/combat.html`, `studio/combat.js`, `src/studioCombatModel.js`, `src/studioCombatRuntime.js` | Chưa server authoritative/hỗ trợ tất cả hành vi chuyên biệt. |
| 114. Content Editor | STUDIO | Nhân vật, trang phục, vật phẩm, công thức, quest, thoại, loot và sự kiện cấu hình. | `studio/content.html`, `studio/content.js`, `src/studioContentModel.js`, `src/studioContentRuntime.js` | Một số nội dung chỉ phòng thử, không có backend. |
| 115. Slicer và VFX Editor | STUDIO | Cắt sprite, khung/neo, xem clip, chỉnh hiệu ứng/nhịp, lưu và nhập xuất. | `studio/slicer.html`, `studio/vfx-editor.html`, `src/studioSlicerModel.js`, `src/studioVfxModel.js`, `src/studioVfxRuntime.js` | Chưa có công cụ đồ họa chuyên dụng hoàn chỉnh cho mọi kiểu FX. |
| 116. Cân bằng và phòng Lab | STUDIO | Mô phỏng chỉ số, DPS, TTK, quái và tỷ lệ loot, kiểm thử cấu hình và PvP mô phỏng. | `studio/balance.html`, `studio/lab.html`, `studio/weapon-balance.html`, `src/studioBalanceModel.js`, `src/weaponBalanceLab.js`, `src/farmBalanceAudit.js` | Kết quả mô phỏng không thay thế playtest. |
| 117. Quản lý kỹ năng/linh căn/cảnh giới/trang bị | STUDIO | Chỉnh điều kiện, chi phí, chỉ số, nguồn rơi, ma trận hệ và quy tắc tiến triển. | `studio/study.html`, `studio/elements.html`, `studio/realm.html`, `studio/equipment.html`, `src/skillProgression.js` | Cần đồng bộ phát hành; không tự áp bản nháp vào save chính. |
| 118. Trình chỉnh HUD, âm thanh và preview | STUDIO | Xem trước dọc/ngang, chỉnh presentation, nghe âm thanh, xem huyết mạch/nhân vật. | `studio/screen.html`, `studio/audio.html`, `studio/bloodlines.html`, `studio/player-actions.html`, `src/studioScreenRuntime.js` | Chưa QA mọi kích thước và thiết bị. |
| 119. Phòng chạy thử sandbox và nhiều client local | STUDIO | Chọn snapshot/base/draft/released, map, chỉ số, profile riêng; mô phỏng peer. | `studio/run.html`, `src/studioLocalRun.js`, `src/studioPeerLab.js`, `studio/preview.html` | Không ghi save chính, không phải multiplayer production. |

## Ưu tiên

1. Tách cấu hình online/local, kiểm soát endpoint, chưa bật sản xuất.
2. Backend xác thực combat, tiền/loot/trang bị, session, nhận thưởng một lần và đồng bộ guild/PvP.
3. Hoàn thiện/đưa từng hệ Studio sang game chính có phiên bản và migration; cân bằng và kiểm thử.
4. Tạo hình quái còn dùng chung, hoạt ảnh, UX mobile, FPS, thử tiến trình đủ các cảnh giới.

## Kiểm thử chạy lại trong lần kiểm kê 30/12/2026

- PASS: node --experimental-vm-modules scripts/smoke-test.mjs.
- PASS: scripts/guild-retreat-test.mjs (động phủ, sư đồ, 5 bí cảnh, trận thực VM, cách ly save).
- PASS: scripts/pine-chibi-test.mjs (5 quái, 15 sprite, render, không đổi nhiệm vụ/chỉ số).
- PASS: scripts/bao-cac-test.mjs (Tiên Ngọc test, chặn ngoài môi trường kiểm thử, rollback, 6 ảnh).
- Đã xác minh mọi đường dẫn tệp trong 120 mục đều tồn tại. Chưa chạy toàn bộ 101 test, chưa kiểm tra UI trực quan trong lượt này, không xác minh multiplayer/đăng nhập/payment production. Chỉ đọc cấu hình, không gọi Firebase.

