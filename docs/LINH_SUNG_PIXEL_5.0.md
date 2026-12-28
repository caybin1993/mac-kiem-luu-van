# Linh sủng pixel art 5.0 — 28/12/2026

## Phạm vi

- Vẽ riêng Thanh Linh Hồ (ba đuôi xanh ngọc), Hàn Nguyệt Hạc (lông trắng, xanh băng), Xích Ngọc Kỳ Lân (vảy đỏ, sừng kim, bờm lửa) bằng các mảng pixel thủ công. Giữ đúng ba ID `jadeFox`, `frostCrane`, `emberKirin` đã tồn tại; không thêm loài, sửa loại quái hoặc thay đổi giá, chỉ số, giới hạn cảnh giới, EXP, lượt đánh và dữ liệu lưu.
- Mỗi loại có atlas RGBA nền trong suốt 288 × 64, bốn ô 72 × 64: đứng yên, bước A, bước B, thi triển. Ảnh đại diện dùng ô đầu tiên. Tái tạo chính xác bằng `node scripts/build-pet-art.mjs`, nguồn và PNG nằm trong dự án.
- `src/petSprites.js` tải ảnh theo nhu cầu, sử dụng hướng ngang (flipX) và chọn khung theo thời gian, trạng thái chuyển động cùng hồi chiêu hiện có. Kích thước vẽ 53–57 đơn vị bản đồ, lệch trái 39 đơn vị thay cho 30 để hạn chế che nhân vật. Chỉ đổi hiển thị, không thêm đối tượng va chạm, không đổi AI hay vị trí thực. Giữ hình cũ làm dự phòng nếu ảnh chưa tải.
- Bảng Tu Hành → Linh Sủng hiển thị ảnh riêng, màu tên và trạng thái đang triệu hồi; giữ nguyên các nút và listener thật. CSS giới hạn vào thẻ linh sủng, phù hợp màn dọc/ngang.
- Xem trước không ghi hồ sơ tại `http://127.0.0.1:5280/scripts/pet-preview.html` (có thể thêm `?w=320`). Các nút triệu hồi trên trang minh họa bị vô hiệu hóa; nút xem tư thế và đổi hướng thao tác thật trên canvas.

## Kiểm thử local

- `node --check` các mô-đun/script mới và sửa; `node scripts/pet-art-test.mjs`: kiểm đủ ảnh/atlas, 12 khung riêng biệt, alpha và mép ô, ảnh đại diện, trạng thái khung và flipX.
- `node --experimental-vm-modules scripts/depth-test.mjs`: đạt, gồm pet XP/chỉ số và migration save.
- `node --experimental-vm-modules scripts/smoke-test.mjs`: đạt.
- Trình duyệt local: fixture dùng markup thật và hàm vẽ thật với bề rộng 320px, nhìn thấy đủ ba thẻ, đã thử bước đi, thi triển và đổi hướng. Không ghi hồ sơ đang chơi. Chưa kiểm thử trên điện thoại vật lý hoặc multiplayer production.
- Không triển khai online, không tác động backend.

## Mốc 2 — Hoạt ảnh 4 hướng và linh sủng tự vận động (28/12/2026)

- Mở rộng atlas mỗi loài thành 432 × 192: 3 hàng góc nhìn (ngang, trước/xuống, sau/lên), 6 cột (đứng, bước A, bước B, thi triển, cử động nhẹ, nghỉ), tổng 54 khung riêng. Hướng trái dùng flipX của hàng ngang; mặt trước và sau được vẽ riêng, không dùng flipY. Hồ ly có đuôi vẫy/chớp mắt; hạc vỗ cánh; kỳ lân bờm, sừng và tư thế cúi nghỉ.
- `src/petMotion.js` giữ trạng thái hiển thị trong WeakMap theo phiên GameWorld, không thêm trường vào save hoặc đối tượng đồng bộ. Khi đứng yên, linh sủng chọn điểm quanh chủ trong bán kính khoảng 54–69 đơn vị bản đồ, bước tới, dừng ngắn; sau ba chặng nghỉ lâu hơn. Ba loài có nhịp và tốc độ riêng. Khi chủ di chuyển hoặc chiến đấu, chuyển sang theo sau lệch vai, tăng nhịp chân theo tốc độ. Khi thi triển đọc hồi chiêu hiện có; không thay đổi sát thương, tầm đánh, mục tiêu, chỉ số hoặc tần suất đánh.
- Tái sử dụng CollisionField walk/fly của bản đồ, kiểm điểm và đoạn đi với bán kính 10; thử né ngang khi gặp vật cản. Nếu chuyển map, đổi linh sủng, đổi trường va chạm hoặc cách chủ quá 250 đơn vị, tái đặt gần chủ ở vị trí hợp lệ; nếu không có chỗ thì tạm ẩn. Không thay đổi quy tắc walk/fly và hạ cánh của người chơi. Linh sủng là sprite phụ, không cản người chơi.
- Cập nhật chuyển động trong GameWorld.update sau khi tính di chuyển người chơi; đưa sprite vào danh sách Y-sort riêng để có thể chạy ở trước/sau nhân vật và vật thể. Duy trì hình dự phòng khi atlas chưa tải.
- Preview `/scripts/pet-preview.html?w=320` dùng chính bộ điều khiển, CollisionField và renderer của game: chọn từng linh sủng, tự đi quanh dấu vàng, theo chủ hoặc thi triển; hàng dưới trình bày đủ bốn hướng. Chỉ xem thử, không đọc/ghi hồ sơ. Dấu vàng là đại diện chủ nhân, không phải nhân vật thật.
- Kiểm thử: `node --check`; `node scripts/pet-art-test.mjs` (54 khung riêng, alpha, 4 hướng, 6 tư thế); `node scripts/pet-motion-test.mjs` (tự đi đủ hướng, nghỉ, theo chủ, vật cản, biên, map, walk/fly, triệu hồi/thu hồi, save bất biến); depth-test, collision-test, mobile-landscape-test và smoke-test đạt. Xem trực tiếp fixture ở bề rộng 320px bằng trình duyệt, thử chọn cả ba loài và các chế độ. Chưa kiểm thử điện thoại vật lý hoặc multiplayer production.

## Mốc 3 — Tạo hình tiên thú cao chi tiết (28/12/2026)

- Thay toàn bộ hình khối đơn giản bằng ba bộ tranh sprite nguyên bản được tạo riêng với ImageGen, dùng atlas trước làm tham chiếu cho tư thế và hướng, không lấy ảnh/quái từ nguồn khác. Thanh Linh Hồ: lông bạch ngọc, giáp ngọc thanh, đuôi cuộn linh khí. Hàn Nguyệt Hạc: cổ thon, lông băng nguyệt xanh bạc, cánh tầng lông và họa tiết vàng. Xích Ngọc Kỳ Lân: dáng lân thanh thoát, vảy xích kim, sừng vàng và bờm/đuôi mây lửa.
- Nguồn RGBA 1774 × 887 giữ tại `assets/pets/source/`. `scripts/build-pet-premium-art.mjs` xác định ranh ô theo lõi alpha từng hàng/cột, làm sạch alpha nhiễu, căn tâm và đường chân với cùng tỉ lệ trong từng loài, đóng gói mỗi atlas 864 × 384 (18 ô 144 × 128), ảnh đại diện ô đầu 144 × 128. Giữ cả sáu tư thế và góc nhìn riêng mặt trước/sau, lật X cho hướng trái. Dùng nearest-neighbor trong game; bộ nguồn cũ `build-pet-art.mjs` chỉ xuất vào thư mục legacy nếu chạy, không ghi đè atlas mới.
- Tăng kích thước ô vẽ lên 77–81 đơn vị thế giới để phần cơ thể thực sau chừa lề đủ rõ, không thay bán kính va chạm, đường đi, AI, tầm đánh, chỉ số hoặc save. Thêm một vòng linh quang mảnh và tối đa 5 hạt trang trí theo màu loài; không phát sinh thực thể, hiệu ứng sát thương hoặc lượt cập nhật online. Tăng nhẹ cột ảnh trong bảng triệu hồi; không sửa các nút và cơ chế.
- Preview dùng renderer thật, tăng vùng vẽ để không cắt đầu/sừng/cánh với bộ khung lớn hơn. Kiểm tra trên trang preview 320px cả ba loài, tự đi quanh, theo chủ và thi triển. Bộ thử sprite, chuyển động, depth và smoke-test đều đạt; chưa kiểm thử điện thoại vật lý hoặc multiplayer production, không phát hành online.

## Mốc 4 — Chiến đấu, sinh lực và hồi sinh (28/12/2026)

- Thay đòn hỗ trợ dùng chung bằng bộ chiến đấu độc lập trong `src/petCombat.js`, cấu hình `src/petCombatConfig.js`. Linh sủng tự ưu tiên mục tiêu của chủ, phản kích quái vừa gây sát thương, bảo vệ chủ hoặc hỗ trợ auto-hunt trong phạm vi 215 đơn vị. Dùng CollisionField hiện có, tiến vào tầm skill, kiểm đường đánh, quay hướng trước khi tụ lực. Không thay đổi ID, giá, cấp hoặc atlas ba loài.
- Mỗi chiêu có thời gian tụ lực và hồi chiêu riêng, khoảng cách tối thiểu 2,6 giây giữa các lần thi triển; gây sát thương khi đến mốc va chạm, không chỉ trình diễn. Chiêu vùng giới hạn 3 mục tiêu, mục tiêu phụ nhận 60% sát thương; chiêu băng làm chậm, boss giảm thời gian chậm. Tấn công dùng hệ nguyên tố của thú, công kích dựa trên chỉ số đã scale của chủ và cấp thú. Không nhân STAT_SCALE thêm lần nữa, không tăng combo, mastery, hút máu hay tiêu hao cộng hưởng của chủ; thưởng tiêu diệt đi qua luồng game thật.

| Linh sủng | Kỹ năng 1 | Kỹ năng 2 | Kỹ năng 3 | Hồi sinh |
|---|---|---|---|---|
| Thanh Linh Hồ | Thanh Hồ Trảo (3s) | Linh Diễm Phi Châu (6s) | Tam Vĩ Thanh Liên (10s) | 30s |
| Hàn Nguyệt Hạc | Băng Vũ Trảm (3s) | Hàn Nguyệt Tiễn (6,5s) | Thiên Hạc Băng Trận (11s) | 35s |
| Xích Ngọc Kỳ Lân | Xích Lân Xung (3,2s) | Phần Diễm Long Tức (6,5s) | Kỳ Lân Chấn Địa (11s) | 45s |

- HP tối đa bằng HP tối đa đã scale của chủ nhân × (0,50/0,46/0,67 + mỗi cấp sau cấp 1 tăng 0,022/0,022/0,026 tương ứng). Hệ số giảm sát thương riêng 0,90/0,94/0,78 và phòng ngự cơ sở từ chủ. Quái thường, boss, quái Studio và thủy triều boss đánh theo vị trí thật; có thể chọn thú sống gần hơn. HP tái sinh 2,5%/giây ngoài giao chiến sau 5 giây không nhận đòn, 8%/giây ở vùng an toàn. Khi tử trận, thú biến mất, không chiến đấu/nhận EXP, xuất hiện đầy máu sau đúng thời hạn. Giữ bonus liên kết thụ động cũ của thú đang chọn để không làm thay đổi đột ngột chỉ số chủ.
- Save bổ sung `depth.pets[id].hpRatio` và `reviveAt` (Unix ms). Save cũ mặc định đầy HP. Mốc tử trận/hồi sinh lưu ngay trong hồ sơ local hiện tại; đổi thú, đổi map và tải lại không xóa mốc. Cooldown, mục tiêu, pose và cast chỉ tồn tại trong phiên GameWorld; chưa có cơ chế xác thực timestamp trên server. Không kích hoạt pet combat ở nơi an toàn, Lôi Đài, khi chủ gục hoặc đang chuyển cảnh nhiệm vụ.
- Chín hoạt ảnh `src/petCombatVfx.js` dùng đúng thời gian cast: trảo ngọc, linh châu, liên trận; băng vũ, băng tiễn, băng trận; sừng lao, long tức, hỏa trận chấn địa. Ghép khung tụ lực/thi triển nguyên bản, động tác lao/bay/dậm chân, linh quang tử trận/hồi sinh. Hai lượt render dưới đất/trước đối tượng, tối đa 10 hiệu ứng riêng.
- Thanh HP trên đầu, HUD khi triệu hồi và bảng Tu Hành → Linh Sủng có sinh lực, trạng thái, thời gian hồi sinh, ba chiêu/hồi chiêu thật; làm mới chữ và thanh 5 lần/giây, không dựng lại bảng. Preview local không ghi hồ sơ: `/scripts/pet-combat-preview.html` — đổi thú, tự đánh, xem riêng chiêu, nhận đòn, thử tử trận.
- Kiểm thử local: node --check; pet-combat-test (9 chiêu, VFX, mốc hit, AoE, tử trận/hồi sinh đúng hạn, reload/đổi thú); pet-combat-world-test (GameWorld, target AI, trừ HP thật, save, render); pet-art, pet-motion, depth, studio-vfx-world, smoke-test và mobile-landscape. Chưa xác nhận trực quan trong trình duyệt lượt này do lỗi phiên kết nối; chưa kiểm thử thiết bị vật lý hoặc multiplayer production. Không triển khai cloud.
