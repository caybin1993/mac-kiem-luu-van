# Hồ sơ bàn giao — Mặc Kiếm Lưu Vân 5.0 / Mặc Kiếm Studio

## Vạn Hoa Tụ Phong

- Làm mới chiêu `fa4` của Đào Hoa Phiến từ nhịp mở quạt và bạo phát trong clip tham khảo. Vòng vàng đánh dấu vùng tác động. Quạt mở theo hướng ngắm, tiếp theo là hai vòng cánh hoa lan ở 0,32 và 0,65 giây.
- Chia hệ số sát thương hiện có theo tỷ lệ 42% và 58%, kiểm tra mục tiêu trong vùng tại từng nhịp. Giữ ID, Linh Lực, hồi chiêu và bán kính. Phiên bản chiêu có hiệu ứng hoặc dòng thời gian tùy chỉnh trong Studio vẫn đi theo cấu hình đã lưu.
- Thử tại Hải Kính Lưu Ly bằng hồ sơ riêng trên Chrome local 390 × 844 và 844 × 390. Dùng Đào Hoa Phiến, mở kỹ năng trong bảng Test rồi tung chiêu ở ô 4. Xác nhận cả hai nhịp gây sát thương.
- Bổ sung hiệu ứng phóng cánh hoa, quét hình quạt, xoáy hoa, hộ thể và bão hoa cho chín chiêu gốc còn lại cùng hai bí tịch của hệ Quạt. Đuôi hiệu ứng chiêu thường dịu trong 0,22 giây khi nối chiêu, kể cả vào Vạn Hoa Tụ Phong. Các nhịp Truyền Thuyết vẫn bám thời điểm đánh cũ. Bản này thay phần hiển thị, giữ điều kiện học, sát thương, hồi phục, Linh Lực và hồi chiêu.
- Kiểm tra 12 chiêu và chuỗi Đào Hoa Toàn Phong → Vạn Hoa Tụ Phong tại Hải Kính Lưu Ly trên Chrome local ở 390 × 844 và 844 × 390. Hai bí tịch dùng bộ quy tắc kỹ năng hiện hành gắn vào hồ sơ thử trong bộ nhớ. Smoke test đạt.
- Tăng kích thước cánh hoa, độ tương phản viền và thời gian thấy hiệu ứng. Vạn Hoa Tụ Phong có thêm hoa sáu cánh tại tâm mỗi nhịp. Liên kết chơi thử có `demo=dao-hoa` mở sẵn kỹ năng trong hồ sơ Studio bản gốc dùng Đào Hoa Phiến. Xác nhận chạm ô 1, 2 và 4 ở hai hướng màn hình trên Chrome local.
- Nâng hiệu ứng Đào Hoa Phiến với dải gió có thân màu và mép phát sáng, quầng sáng cục bộ và tia theo hướng cánh hoa bay. Vạn Hoa Tụ Phong tách nhịp tím và hồng kim, giữ mốc sát thương 0,32 và 0,65 giây. Xác nhận chạm ô 2 rồi ô 4, hai nhịp và thu hiệu ứng tại Hải Kính Lưu Ly trên Chrome local ở 390 × 844 và 844 × 390. Smoke test đạt.
- Vạn Hoa Tụ Phong nay mở nan quạt trong 0,30 giây, giữ quạt mở đến lúc phóng ở 0,38 giây và gây sát thương ở 0,54 và 0,90 giây. Bão hoa xoáy mở ra rồi hạ sáng đến khi tan. Bán kính và công thức sát thương giữ theo phiên bản trước. Số sát thương của mỗi nhịp được cộng thành một nhãn nhỏ ở rìa vùng xoáy. Chrome local 390 × 844 và 844 × 390 đã kiểm tra thao tác chạm, đủ hai nhịp, hai nhãn ra khỏi tâm và bão tan hoàn toàn. Smoke test đạt.
- Vẽ bộ sáu sprite pixel RGBA riêng ở `assets/vfx/dao-hoa-phien-atlas.png`. Cán quạt dùng cùng điểm neo giữa hai tư thế mở. Cánh hoa bay dùng cho đòn phóng và đường gió, lốc ngọc dùng cho chiêu hộ thân, lốc hồng và hoa nở dùng cho chiêu diện rộng. Ảnh ghép vào nhịp hiện có, phần vẽ cũ dự phòng lúc ảnh chưa sẵn sàng. Chrome local ở 390 × 844 và 844 × 390 đã xác nhận cả sáu ô ảnh được vẽ khi chạm chiêu 1, 2 và 4, vẫn hiện hai số sát thương và bão tan hết. Smoke test đạt.
- Thêm cánh đào tụ về cán quạt, vệt phóng bám theo đường bay, đốm sáng trên các vòng gió và tàn hoa rơi sau khi bão tan. Hiệu ứng kết thúc ở 2,30 giây, hai nhịp sát thương giữ ở 0,54 và 0,90 giây. Đã thử chạm ô 4 tại Hải Kính Lưu Ly ở 390 × 844 và 844 × 390 bằng hồ sơ Studio riêng.

## Hiệu ứng binh khí

- Thanh Từ Kiếm và Xích Sa Đao dùng hai bộ ảnh pixel riêng, mỗi bộ sáu hình. Kiếm có kiếm khí lam, kiếm vũ và tử điện. Đao có đao khí lửa, hỏa trụ và Viêm Long. Phần vẽ cũ được dùng nếu ảnh chưa tải. Đao Ba có vệt bay bám đạn và hiệu ứng nổ tại điểm trúng.
- Bổ sung vệt, dấu pixel và nhịp tan theo kiểu chiêu cho 90 kỹ năng gốc của 9 hệ Trượng, Cung, Thương, Tán, Liêm, Quyền, Cầm, Hồn Phiên và Trảo. Các kỹ năng nhiều nhịp giữ mốc đánh hiện có. Bộ VFX của Lưu Vân Bút được giữ nguyên. Bản này sửa lớp hiển thị, giữ dữ liệu save và quy tắc giao tranh.
- Mở phòng thử riêng bằng `/?admin=1&studio=base&map=glassTideBasin&weapon=spear&mastery=12&demo=vfx`. Thay `weapon` để thử binh khí khác. Phiên này mở sẵn kỹ năng và dùng hồ sơ trong bộ nhớ.
- Thử bốn ô chiêu của cả 9 hệ tại Hải Kính Lưu Ly, 72 lượt mỗi vòng, bằng GameWorld trên Edge với khung 390 × 844 và 844 × 390. Bộ đo giữ cùng cảnh và so hai lớp ảnh có/không VFX ở cùng thời điểm. Chuyển quầng, đợt chấn động và hình lớn xuống sau hàng sprite, giữ đầu đạn và nét pixel ở phía trước. Thêm viền tối mảnh để vệt nhỏ nổi trên nền đá. Hiệu ứng do Studio tùy chỉnh và bộ Lưu Vân Bút giữ đường vẽ riêng. Bảng đo dùng hồ sơ mới trong bộ nhớ tại `/scripts/school-vfx-review.html?admin=1`.

## Hướng dẫn ba nhiệm vụ đầu

- Nhân vật vừa tạo mở bảng Chính Tuyến sau khi vào bản đồ. Ba bước lấy tiến độ trực tiếp từ nhiệm vụ Sương Lang, Linh Thảo và Bạch Lang Vương. Chạm mục tiêu chính tuyến trên HUD để mở lại hướng dẫn.
- Dẫn đường sử dụng lộ trình qua cổng hiện có. Trong khu nhiệm vụ, nút hướng dẫn chọn quái hoặc cụm thảo còn sẵn gần nhất. Người chơi có thể tự đánh, tự di chuyển hoặc chọn chế độ Tự Động Làm. Phần thưởng do hệ thống chính tuyến cấp tự động.
- Không thêm trường vào hồ sơ. Có thể mở hướng dẫn bằng phiên Studio riêng tại `/?admin=1&studio=base&map=village&huongdan=1`.

## 1. Mục tiêu và trạng thái

Người dùng muốn xây dựng bản game thế hệ mới từ chính Mặc Kiếm Lưu Vân, giữ nguyên tài nguyên, nội dung và trải nghiệm cũ, nhưng chuyển sang kiến trúc dữ liệu và bộ công cụ chỉnh sửa trực quan bằng tiếng Việt. Không làm tổn hại bản 4.2.1 đang hoạt động. Không sao chép game khác hoặc tài nguyên có bản quyền của bên khác.

- Nguồn sao chép: `C:\Users\caybi\Documents\Codex\2026-12-26\new-chat-4\van-binh-van-dao-next`.
- Commit nguồn: `1ffb868c76eaf914f92cbb16817f3ab356966d81` (4.2.1, bản vá hạn mức Firebase).
- Bản mới: `C:\Users\caybi\Documents\Codex\2026-12-26\new-chat-4\mac-kiem-luu-van-5`.
- Sao chép 558 tệp được Git theo dõi, bao gồm 419 tệp trong `assets/`, khoảng 82,41 MiB trước chỉnh sửa tách môi trường. Không sao chép `.git`, cache `.firebase` hoặc save người chơi.
- Mã gameplay cũ vẫn là nền chạy thử. Cloudflare, bộ Studio 5.0 và hệ thống dữ liệu mới **chưa được triển khai**; tất cả tính năng Studio trong các trao đổi trước là quy hoạch, không phải module đã có.
- Tách môi trường: cổng 5280, cấu hình Firebase trống, workflow GitHub cũ vô hiệu, lệnh deploy-firebase cũ vô hiệu, không có đích deployment cũ. LocalStorage được tách theo origin/port. Vào local bằng `?admin=1` và nút kiểm thử; đây là sandbox, không phải xác thực online production.

## 2. Hiện trạng đã xác nhận từ mã nguồn

38 bản đồ trong `ZONES`; 112 mẫu quái trong `WORLD_MONSTERS` gồm 30 boss; 13 loại binh khí × 10 kỹ năng (130); 15 cảnh giới; 10 phi kiếm và 10 vũ dực; 16 bảng loot trong `WORLD_LOOT_TABLES` (không có nghĩa toàn bộ loot cũ đã chuẩn hóa). Kết quả kiểm thử và kiểm kê cập nhật theo mã thực tế; không đếm lại boss như một loại quái ngoài 112.

| Hệ thống | File đọc trước khi sửa |
|---|---|
| Vòng lặp Canvas, chiến đấu, camera, sinh quái và loot | `src/world.js`, `src/main.js` |
| Dữ liệu, chỉ số, save, vật phẩm, nhiệm vụ | `src/data.js`, `src/state.js`, `src/gearStats.js`, `src/progressionFeedback.js` |
| Bản đồ, cổng, vùng an toàn Trang Viên, cây cối, khí quyển | `src/worldCatalog.js`, `src/atlas.js`, `src/collision.js`, `src/terrainColliders.js`, `src/navigation.js`, `src/settlementArt.js`, `src/mapAmbience.js`, `src/garden.js`, `src/frontier*.js`, `src/spirit*.js` |
| Sprite/ảnh, hoạt ảnh, hiệu ứng | `src/assets.js`, `src/sprites.js`, `src/itemArt.js`, `src/skillVfx.js`, `src/mythicVfx.js`, `src/mythicSprites.js`, `assets/` |
| Binh khí, kỹ năng, bí tịch, truyền thừa | `src/weaponLevels.js`, `src/advancedSkills.js`, `src/legends.js`, `src/skillLoadout.js`, `src/skillPreview.js`, `src/inheritance.js`, `src/inheritanceUI.js` |
| Phi kiếm/cánh; túi đồ, ngoại hình | `src/flightSwords.js`, `src/wingVfx.js`, `src/wardrobe.js`, `src/modals.js` |
| Giao diện và trang quản trị hiện có | `index.html`, `styles/theme.css`, `admin.html`, `game-ops.html`, `src/admin.js`, `src/adminOps.js`, `src/gameOps.js`, `src/featureCatalog.js` |
| Online và bảo mật cũ (tham khảo/adapter) | `src/firebaseService.js`, `src/firebaseConfig.js`, `src/rtdbPositions.js`, `src/rtdbMobs.js`, `src/onlineFeatures.js`, `src/onlineHub.js`, `src/social.js`, `src/arenaPvp.js`, `src/worldBoss.js`, `src/connectionGuard.js`, `functions/`, `firestore.rules`, `database.rules.json` |
| Tài liệu cũ/kiểm thử | `PROJECT_CONTEXT.md`, `FEATURE_AUDIT_VI.md`, `DEVELOPMENT_PHASES.md`, `scripts/` |

## 3. Điều kiện kỹ thuật không được phá vỡ

- Giữ chuyển động mượt, nhất là người chơi gặp nhau. Adapter RTDB cũ gửi tối đa khoảng 15 Hz (`SEND_INTERVAL_MS=66`), smoothing 11, snap 150 px, extrapolation tối đa 110 ms, dt giới hạn 50 ms. Giữ thuật toán/kiểm thử làm baseline; transport mới WebSocket phải so sánh qua replay và test hai client với độ trễ/jitter. Không dùng D1 để ghi tọa độ liên tục.
- Chạy bộ chặn nhà, cây, đá, nước sâu và biên, trượt dọc collider; ngự kiếm vượt vật thể được phép, không vượt biên/nhà cấm; hạ cánh snap vị trí hợp lệ. Cổng Làng Thê Hà–`trang_vien`, cầu/bậc thang, 12 luống và cổng ngọc hoạt động.
- Giữ `formatNumber()`, `STAT_SCALE` chỉ áp đúng một lần; ID bản đồ, vật phẩm, binh khí, quái, kỹ năng ổn định; schema có version/migration. Không tự thay đổi cân bằng sức mạnh cũ ở bước tách dự án.
- Giữ đồ họa 16-bit pixel art, nearest-neighbor, RGBA trong suốt, không làm mờ icon/HUD, mặt trước/3-4 ngang + flipX. Màn dọc 720×1280 và mobile nhỏ; ưu tiên thao tác chạm.
- Phân biệt nội dung tĩnh, dữ liệu save, trạng thái realtime. Máy chủ phải có thẩm quyền đối với giao dịch, phần thưởng hiếm, PvP, boss, thao tác admin và giá trị kinh tế; client chỉ render/dự đoán. Không đưa secrets vào frontend.

## 4. Kiến trúc đích và Cloudflare

Game 5.0 dùng tài khoản và dữ liệu mới, không cần migration save Firebase. Giữ phiên bản 4.2.1 bên ngoài dự án, không deploy lên địa chỉ cũ. Dự kiến Cloudflare Static Assets/Pages lưu giao diện; Workers cung cấp API; D1 lưu tài khoản, save, cấu hình, inventory, lịch sử; Durable Objects + WebSocket đồng bộ phòng/bản đồ, AI quái/boss online và AOI; R2 cho ảnh upload nếu người dùng chấp thuận điều kiện sử dụng/billing, còn lúc phát triển dùng tài nguyên tĩnh/local. Gói miễn phí có quota, phải kiểm tra tài liệu chính thức trước khi provisioning; không tự nâng gói trả phí. Cơ chế phiên chơi, reconnect, autosave, idempotency, optimistic concurrency, bảo mật tài khoản và server-side authorization phải được xây dựng trước online cạnh tranh.

Không giả định Cloudflare có sẵn hệ thống xác thực người chơi: thiết kế xác thực an toàn, dùng dịch vụ xác thực hoặc triển khai password hashing/session chuẩn, rate limiting/recovery. Không lưu mật khẩu thô. Dùng tách môi trường dev/staging/production và secrets bên máy chủ. Không publish cho đến khi người dùng duyệt.

## 5. Mặc Kiếm Studio — 100% tiếng Việt, dễ dùng

Giao diện desktop ưu tiên chỉnh sửa kéo thả: trái kho tài nguyên, giữa canvas xem trước, phải thuộc tính, dưới lớp và dòng thời gian, trên lưu bản nháp/hoàn tác/chạy thử/kiểm tra/xuất bản. Chế độ đơn giản mặc định + nâng cao khi cần, label có chú thích đơn vị. Quản trị mobile cơ bản. Tách trang `/studio/` khỏi game; quyền admin xác thực server khi online. Xây dựng data-driven, giao diện là công cụ thực, dùng được chứ không chỉ là mock.

### Quy hoạch đầy đủ 60 chức năng (gộp thành nhóm, không tạo 60 trang rỗng)

1. **Thế giới và bản đồ (8):** thiết kế bản đồ, địa hình, cây cối/cảnh quan, vùng va chạm, truyền tống trận, thời tiết, ngày/đêm, phó bản/bí cảnh. Tận dụng tất cả map/cây/đá/nhà cũ; nhập PNG/WebP, ảnh nền, sprite sheet, atlas, kéo thả, resize, rotate, flip, opacity, tint, điểm neo, nhân bản, cọ rải, layer, Y-sort, ẩn tán che nhân vật; đặt NPC, quái, Boss, tài nguyên, cổng. Thiết lập va chạm walk/fly và preview, hình tròn/đa giác. TMX/TSX và hoạt ảnh môi trường là nâng cao, không giả làm nếu chưa hỗ trợ. AOI vận chuyển, minimap, sương mù khám phá, tự tìm đường, tài nguyên và vùng đặc biệt. Ảnh dùng lại bằng ID, không sao chép file theo từng placement.
2. **Nhân vật và ngoại hình (9):** thiết kế nhân vật, ghép lớp, trang phục, nhuộm màu, tủ đồ, hào quang, phi kiếm, cánh, linh thú. Layer áo/tóc/phụ kiện/vũ khí/áo choàng nếu sprite tách được; ảnh nguyên khối cần sprite đồng bộ đủ frame, không chỉ phủ tùy tiện. Tủ đồ/Vạn Y Các, thử đồ, huyễn hóa giữ chỉ số, hiệu ứng khi đi bộ/bay/đả tọa/chiến đấu, đồng bộ chỉ ID/cấu hình khi đổi.
3. **Chiến đấu và hoạt ảnh (11):** yêu quái, Boss, hoạt ảnh chuyển động, hoạt ảnh trang phục, kỹ năng, ghép khối kỹ năng, VFX, timeline, hành vi chiến đấu, cân bằng sức mạnh, phòng thử nghiệm. Cắt spritesheet theo lưới/điểm neo/frames/FPS, idle/walk/run/fly/attack/cast/skill/hurt/death/spawn; flipX, hitbox; kỹ năng dùng chung cho người chơi/quái/boss/pet, điều kiện cự ly/MP/CD/cảnh giới/bí tịch, hình tròn/quạt/đường/vòng, pre-cast telegraph, mốc gây sát thương, projectile, combo, nhiều giai đoạn Boss, hiệu ứng khống chế. Tái sử dụng kho chiêu thức 13×10, VFX rồng/phượng/kiếm khí. Ghép khối với whitelist và validate, không chạy code tùy ý của người dùng. Sandbox thử đánh thật, DPS, chiến đấu nhiều client, FPS/ping.
4. **Vật phẩm và kinh tế (12):** binh khí, trang bị, vật phẩm, phẩm chất, rơi theo bản đồ, rơi theo quái, mô phỏng tỷ lệ, hiệu ứng rơi, luyện đan, luyện khí, cường hóa/tiến hóa, kinh tế. Bảng rơi định nghĩa bằng itemId, mapId/monsterId, tỷ lệ 0–100% (hỗ trợ số thập phân), số lượng min/max, điều kiện quest/cảnh giới/thời tiết/sự kiện/lần đầu, giới hạn ngày và pity nếu bật. Hỗ trợ tỷ lệ độc lập (có thể nhiều món) và chọn có trọng số nếu định nghĩa rõ; bảng override riêng cho quái ưu tiên bảng map, tránh cộng đôi ngoài ý muốn; không áp dụng loot cho safe-zone. Preview xác suất/expected value; server roll và cấp thưởng transaction/idempotent; audit nhận món hiếm, chỉnh hàng loạt. Tách loại vật phẩm, session, trạng thái sở hữu/khóa/giao dịch.
5. **Nội dung và giao diện (10):** NPC, hội thoại, nhiệm vụ, cảnh giới, sự kiện, lịch tự động, thiết kế UI/HUD, âm thanh, kho PNG, trợ lý AI. Quest graph có điều kiện, phần thưởng và mở map; event giờ Việt Nam, ngày/đêm, thông báo; HUD kéo thả và preview mobile; âm thanh người dùng cung cấp hoặc tạo gốc, preset và âm lượng; Asset Manager import kèm metadata/hash/tag/thumbnail/kiểm tra định dạng; AI tùy chọn chỉ tạo bản nháp, không gọi API có phí nếu chưa đồng ý.
6. **Quản trị và vận hành (10):** người chơi, bang hội, thư/phần thưởng, nhật ký admin, phát hiện gian lận, kiểm tra lỗi, hiệu năng, Cloudflare, sao lưu/phục hồi, phiên bản/xuất bản. Quản lý account và hồ sơ, khóa/mở khóa, dịch chuyển an toàn, giao dịch và lịch sử; tổ đội, PvP thật, bảng xếp hạng, tông môn người chơi và giao dịch; log server, p95 ping, jitter, fps, quota 70/85/95%, lượng người/map, budget. Không cấp quyền bừa bãi; khôi phục nội dung tách khỏi phục hồi save người chơi. Draft → validate → test → staging → xác nhận → publish atomically → rollback.

## 6. Giai đoạn triển khai có tiêu chí nghiệm thu

| Mốc | Việc làm | Nghiệm thu |
|---|---|---|
| 0 | Sao chép, cô lập, kiểm kê, baseline | Bản cũ không đổi; bản mới đủ asset và smoke-test |
| 1 | Chuẩn hóa kho dữ liệu, schema có ID/version, validators, adapter game, test | Import/read/export vòng kín; game load dữ liệu chuẩn không đổi chỉ số |
| 2 | Studio tiếng Việt thật và kho PNG, World Editor trên một map thí điểm | Kéo thả/tạo/sửa/xóa; save draft, undo/redo; chạy thử cùng renderer/collision; cổng và Trang Viên không lỗi |
| 3 | Nhân vật, quái, Boss, hành vi, trang phục, hoạt ảnh, kỹ năng/VFX timeline | Dùng sprite cũ, xem preview, cast và hit frame đúng, hiệu ứng có budget; combat sandbox |
| 4 | Bảng loot map/quái, vật phẩm, crafting, nhiệm vụ, sự kiện, HUD/audio | Validate tỷ lệ, min/max/reference; simulation; thử nghiệm kinh tế, quest; mobile UI |
| 5 | Cloudflare dev/staging: auth, D1, WebSocket rooms/AOI, server-authoritative gameplay và admin | 2+ client điều khiển/chuyển map/reconnect; save riêng; test bảo mật; đo lưu lượng thực; tài khoản mới |
| 6 | Tổ đội, PvP, boss thế giới, bang hội, giao dịch, xếp hạng, giám sát, backup và rollback | Test giao dịch chống cấp trùng, tài nguyên, nhiều client tải; fail-safe khi quota/network lỗi |
| 7 | QA tổng thể, người dùng duyệt | Desktop/mobile, smoke, tests, lỗi UX và multiplayer; chỉ phát hành khi được yêu cầu |

Không đồng thời viết lại toàn bộ 60 công cụ, ưu tiên end-to-end một nhóm hoạt động rồi mở rộng. Mỗi mốc có log thay đổi, bài test và tiêu chí nghiệm thu; báo trung thực điểm chưa triển khai.

## 7. Lệnh kiểm thử và chạy thử

Trong thư mục dự án mới (Node.js):

```powershell
node server.mjs
# http://127.0.0.1:5280/?admin=1
# Chọn Vào game kiểm thử local.
node --experimental-vm-modules scripts/smoke-test.mjs
node --experimental-vm-modules scripts/collision-test.mjs
node scripts/validate-world-catalog.mjs
node scripts/connection-guard-test.mjs
node scripts/spark-online-test.mjs
```

Các test còn lại xem `scripts/` và `functions/test.mjs`. Các trang preview/test browser có thể còn tham chiếu port 4271, nên kiểm tra và điều chỉnh trong bản mới trước khi chạy, tuyệt đối không điều khiển game cũ. Không đổi luật Firebase, không push/deploy từ dự án mới lên remote cũ.

## 8. Prompt bắt đầu cuộc trò chuyện mới

> Tôi muốn tiếp tục phát triển dự án **Mặc Kiếm Lưu Vân 5.0 – Mặc Kiếm Studio** ở thư mục `C:\Users\caybi\Documents\Codex\2026-12-26\new-chat-4\mac-kiem-luu-van-5`. Đọc `AGENTS.md` và `docs/HAN_DOI_5.0.md` trước, kiểm tra mã hiện tại và làm theo từng giai đoạn. Đây là bản sao độc lập từ 4.2.1; giữ nguyên game cũ, tận dụng 100% tài nguyên còn phù hợp, làm trang Studio 100% tiếng Việt có công cụ tạo bản đồ từ PNG, quái/Boss, nhân vật, hoạt ảnh, kỹ năng/VFX, trang phục, loot theo map và từng quái, quản trị online. Giữ mượt movement, va chạm walk/fly, và gameplay cũ. Mục tiêu Cloudflare mới, không sử dụng tài khoản hoặc save Firebase cũ, chưa deploy hoặc bật phí. Hãy bắt đầu từ kiểm kê/schema dữ liệu và kho tài nguyên, xây theo từng module thực sự hoạt động và kiểm thử; không chỉ tạo mock UI, không báo đã hoàn thành nếu mới thiết kế.

## Bản nháp 27 — Săn binh khí theo nguồn (28/12/2026)

- 117 mẫu cố định: 13 hệ × 9 phẩm chất; dùng icon tiến hóa Lv.1–9 có sẵn, không thay sprite tiến hóa trên nhân vật. Danh mục nằm trong `equipment.weaponLoot`; mỗi mẫu có ID, hệ, phẩm, chỉ số theo bậc quái hoặc bậc cố định, hệ số, ảnh, điều kiện map/quái/nguồn và trọng số.
- Tỷ lệ mặc định mỗi lần hạ quái: thường 3%, tinh anh 12%, boss map 30%, boss phó bản 50%, Yêu Vương thử thách 70%, boss map cảnh giới 14 là 100% (vẫn chọn phẩm có trọng số, không bảo đảm Vô Thượng). Bảo hiểm tương ứng 70/20/8/5/3/1 lượt; chỉ trong phiên chơi thử, theo nguồn/cảnh giới, không ghi save. 65% ưu tiên chọn từ hai hệ đang mang (ngoài nhánh này vẫn có thể rơi đúng hệ).
- Giới hạn phẩm theo cảnh giới map, quái thường thấp hơn 2 phẩm, tinh anh thấp hơn 1 phẩm, tối thiểu trần Tinh Lương, Boss theo trần cảnh giới; chọn tối đa ba phẩm gần trần. Phó bản dùng cảnh giới yêu cầu độ khó, Yêu Vương thử thách dùng cảnh giới map. Không phát sinh lượt săn trong đấu trường/vùng an toàn/tháp. Bảng loot vật phẩm và trang bị cũ không bị xóa; lượt gear ngẫu nhiên khi có nguồn săn hợp lệ chỉ sinh giáp/phụ kiện, vật phẩm quest chỉ định vẫn giữ nguyên.
- Song Binh: món đúng hệ vào đúng ô, không đổi cường hóa, kỹ năng, tiến hóa Lv.1–10; tẩy chỉ số được, phẩm cao hơn phải săn mới. Save cũ không bị ghi lại. Chỉ kích hoạt trong Studio sandbox, chưa xuất bản local hay online.
- Equipment Editor có tab Săn binh khí, lọc hệ/phẩm, sửa mẫu, ảnh, nguồn, bảng tỷ lệ và mô phỏng 10.000 lượt, undo/redo và kiểm tra JSON.
- Test: `node scripts/weapon-loot-test.mjs`, `node --experimental-vm-modules scripts/weapon-loot-runtime-test.mjs`, equipment-test, skill-progression-test và smoke-test. Bản phát hành vẫn 19. Backend xác thực loot online chưa triển khai.


## Bản nháp 28 — Ngoại hình binh khí săn được

- 117 mẫu có sprite nhân vật mặc định theo phẩm (ảnh tiến hóa có sẵn Lv.1–9); tùy chỉnh riêng `worldAsset`, `worldScale`, `vfxStyle`, `vfxColor`, `vfxIntensity`. Ảnh icon và sprite trên người có thể độc lập. Validator và kho tài nguyên nhận cả hai.
- Khi trang bị đúng hệ Song Binh, renderer đọc ngoại hình theo món đang cầm; follower, đeo sau lưng, wardrobe, vũ khí bay và nhân vật trang phục động Studio dùng cùng cấu hình. Hiệu ứng phẩm: linh quang, linh diệp, tinh thể, phù văn, diễm quang, nhật hoàn, tinh hà, thiên lôi, vạn tượng; giới hạn 12 hạt, vùng an toàn tối đa 3, vệt bay tối đa 8 điểm. Giữ flipX, không đổi sát thương, hitbox, tầm đánh, cấp cường hóa, tiến hóa và kỹ năng.
- Equipment Editor → Săn binh khí → Ngoại hình trên nhân vật: xem thử động 3 trạng thái, hai hướng, tiến hóa 1–10; tải sprite riêng, sửa màu/kiểu/cường độ/kích thước. Nút Chạy game với binh khí này đưa mẫu đã chọn vào ô chính của hồ sơ sandbox mới theo bản nháp, không ghi save. Chỉ 4 hệ có cơ chế vũ khí bay hiện tại (Kiếm/Đao/Thương/Liêm), các hệ còn lại giữ hoạt ảnh tấn công cũ với hào quang mới.
- Kiểm thử: weapon-appearance-test, equipment-test, weapon-loot-test/runtime, skill-progression-runtime, syntax và smoke-test; xem preview trên trình duyệt và chạy phiên game bản nháp 28. Bản phát hành local vẫn 19, không deploy online.


## Bản nháp 29 — Sửa và cân bằng trang bị (local)

- Đồng bộ Song Binh giữa ô trang bị, 2 hệ, kỹ năng và vị trí đang cầm; hoán đổi món thật, cường hóa thuộc ô. Tháo tay phụ và tải lại không sinh đồ mới. Save cũ thiếu hẳn ô phụ mới được di trú một lần; món lệch hệ được đưa vào túi, không xóa.
- So sánh CP sử dụng đúng ô và cấu hình Linh Căn/Studio. Điều kiện hệ binh khí xét theo món; trang bị chung chấp nhận một trong hai hệ. 117 mẫu săn quái và ngoại hình theo phẩm áp dụng cả game local thường bằng cấu hình mặc định trong mã nguồn; bản nháp riêng không tự động áp vào save thường.
- 13 hệ có hai dòng chỉ số ưu tiên riêng (80% chọn cặp Công + một dòng ưu tiên), vẫn giữ ngẫu nhiên. Tẩy luyện và tiến phẩm dùng đúng hệ; chỉ số món đã có không tự roll lại. Giữ cấp cường hóa, save cũ không có gearBalanceVersion dùng đường cường hóa cũ; hồ sơ mới dùng đường 1–3,4 từ +0 đến +50. Mở thưởng bộ phẩm 5–8, giới hạn Hỗn Nguyên ngẫu nhiên từ cảnh giới 8, ưu tiên boss. Bảo hiểm săn binh khí lưu cùng profile theo nguồn và cảnh giới, không tăng nhịp ghi cloud. Túi đầy phân giải theo giá trị vật phẩm thay vì cố định +5.
- Studio: Equipment Editor → Kiểm thử 13 hệ. Bản nháp 29: hệ số PvP Quyền Sáo 0,91 → 1,20; Cung 1,20 → 0,95; Thương 0,96 → 0,85. Chỉ áp dụng trong cấu hình thử nghiệm Studio; chưa thay hệ số combat game thường hoặc online. Phát hành local vẫn 19.
- Kiểm thử: 9 nhóm kỹ thuật, 234 tổ hợp vũ khí/phẩm/ô, 13 bộ cùng cấp, 156 trận PvP cách đánh gần/di động; chạy 4 mốc cảnh giới × 3 loại linh căn, không có cảnh báo cực đoan 20/24 thắng/thua ở các kịch bản đã thử. Song/Dị Linh Căn chưa đủ cảnh giới vẫn tuân thủ khóa hiện hành. Mô phỏng không thay thế PvP online thật.
- Lệnh: node scripts/equipment-audit-test.mjs; node scripts/equipment-test.mjs; node scripts/weapon-loot-test.mjs; node scripts/weapon-appearance-test.mjs; node --experimental-vm-modules scripts/weapon-loot-runtime-test.mjs; node --experimental-vm-modules scripts/smoke-test.mjs. Đã kiểm thử giao diện Studio, không deploy GitHub/Firebase.

## Giao diện thuộc tính trang bị — local (29/12/2026)

- Dùng chung mô hình chỉ đọc gearElementUI.js cho game và Equipment Editor: binh khí lấy hệ từ bảng weaponElements, trang bị thuộc bộ lấy element của bộ; không suy hệ theo tên hay phẩm chất. Vô hệ có nhãn chi tiết nhưng không chèn badge vào ô nhỏ.
- Badge nhỏ ở góc icon, màu không ghi đè viền phẩm chất. Bộ lọc Ngũ Hành bên cạnh sắp xếp phẩm chất; không thêm ô tìm kiếm. Lọc theo hệ không ghi save, không đổi CP, vật phẩm hay cấp cường hóa. Bảng mặc/so sánh hiển thị hệ, Song Binh, Linh Căn và số món đang mặc/mốc 2/4/6; popup gợi ý trang bị cũng dùng nhãn chung.
- Studio lọc được cả 36 mẫu trang bị và 117 mẫu binh khí theo hệ, dùng dữ liệu bản nháp kể cả bộ/hệ tùy chỉnh. Không sửa bản nháp dữ liệu 29 hoặc bản phát hành local 19, chỉ cập nhật mã giao diện. Không deploy online.
- Kiểm thử: node scripts/gear-element-ui-test.mjs, gear-prompt-ui-test, equipment-test, equipment-audit-test, smoke-test, node --check; xác nhận trực tiếp lọc hệ Hỏa hiển thị 6 mẫu giáp và 27 mẫu binh khí trong Studio, lọc và mở so sánh trong game sandbox không lưu tiến trình.

### 2026-12-29 — Ngoại hình bộ Ngũ Hành (local)
- Atlas gốc: assets/gear/sets/source-atlas.png; 36 thiết kế gốc, 9 biến thể phẩm chất mỗi món, 324 icon PNG RGBA 48×48. Script scripts/build-element-set-art.mjs tái tạo tài nguyên. Không ghi đè icon cũ.
- src/gearSetVisual.js định tuyến icon theo hệ/phẩm chất, giữ ảnh riêng do Studio nhập; aura theo bộ chủ đạo khi mặc 2/4/6 món, tối đa 12 hạt (4 ở chế độ nhẹ), không tăng chỉ số hay sửa save. Giữ sprite nhân vật/hoạt ảnh cũ.
- Equipment Editor > Ngoại hình bộ: xem 6 bộ, chọn 9 phẩm chất, 2/4/6 món, xem aura hoạt động và so sánh đạo bào. Không đổi revision bản nháp/phát hành.
- Kiểm thử scripts/gear-set-visual-test.mjs, gear-element-ui-test, equipment-test, gear-prompt-ui-test và smoke-test đều pass. Studio local xác nhận icon tải 48px và chọn phẩm chất Vô Thượng. Chưa deploy GitHub/Firebase.

### 2026-12-29 — Trang phục mặc trên nhân vật (local)
- src/gearCostume.js: 6 chất liệu và 9 phẩm chất, hoa văn răng hổ/vảy ngọc/tinh thể/lông vũ/thạch giáp/phù văn. Đạo bào quyết định hệ và phẩm, phụ kiện cùng bộ bổ sung điểm nhấn. Tháo đạo bào bộ khôi phục sprite gốc. Giữ nguyên kênh alpha, khung hình, sprite gốc và tư thế; cache LRU tối đa 16 MiB, không ghi ảnh mới vào save.
- src/sprites.js, world.js, wardrobe.js: dùng khung hình thực tế đang được chọn (đứng/chạy/đánh/đả tọa/trúng đòn/gục/ngự kiếm), cùng transform flipX, bob, yên kiếm, lunge, hit flash; không thay combat, collider, level, CP, 156 chiêu hay dữ liệu trang bị.
- Equipment Editor > Ngoại hình bộ: 6 nhân vật, 6 bộ, 9 phẩm, 1/2/4/6 món, 7 động tác, hướng, nút so sánh bản gốc, chạy game với bộ đang chọn. Preview chỉ tải bộ sprite nhân vật đã chọn. Sandbox local-run kiểm tra ID/rarity/cảnh giới/revision, cấp trang bị và cho mượn phi kiếm cấp 1 trong bộ nhớ; không đọc/ghi save, không sửa draft 29 hay release 19.
- Giới hạn: dùng mặt nạ màu/vị trí trên sprite hiện tại, không phải 324 bộ sprite vẽ tay với silhouette mới; nhân vật Hàn Sương chưa có ảnh sau lưng riêng, dùng fallback ngang; sprite tùy chỉnh của Character Editor và đồng bộ ngoại hình multiplayer chưa mở rộng. Không cập nhật online.
- Kiểm thử: gear-costume-test (217 khung gốc, 2406 lượt phối chất liệu, kiểm tra alpha, CP, save, sandbox), gear-set-visual-test, player-actions-test, studio-local-run-test, equipment-test, syntax và smoke-test PASS. Studio trình duyệt đã chọn Xích Phượng Vô Thượng, Hàn Sương, Đả Tọa/Ngự Kiếm; vào game thử và xác nhận đủ 6 món trong hành trang.

### 2026-12-29 — Kiểu dáng trang phục riêng và đồng bộ nhiều người (local)
- src/gearCostumeCut.js: sáu đường cắt pixel riêng (giáp vai Bạch Hổ, vạt lá Thanh Long, tinh thể Huyền Băng, lông vũ Xích Phượng, bản giáp Huyền Vũ, vạt phù văn Hỗn Nguyên); tăng nét viền theo 9 phẩm, giữ mặt/tóc, chân và hoạt ảnh gốc. Dùng mặt nạ động và lớp pixel bổ sung, không phải bộ sprite vẽ tay riêng từng phẩm. Tư thế ngã giữ dáng gốc; nhân vật tùy chỉnh vẫn dùng fallback cũ.
- src/appearanceSync.js: mã ngoại hình phiên bản 1 (ID nhân vật, hệ, phẩm, 5 cờ phụ kiện, hệ/phẩm/mốc aura); không gửi ảnh, URL, túi đồ, CP hay dữ liệu save. src/rtdbPositions.js gửi mã tại nút appearance riêng khi thay đổi, không ghép vào gói vị trí 66ms; có khôi phục khi kết nối lại và dọn phòng. src/firebaseService.js cập nhật metadata qua heartbeat sẵn có; thống nhất phiên bản module ở các nơi import. src/world.js dùng cùng bộ vẽ trang phục cho người chơi khác, aura nhẹ.
- database.rules.json và firestore.rules bổ sung kiểm tra mã ngoại hình, chỉ là file local, chưa áp dụng máy chủ. Hai client phải chạy bản mới; client cũ dùng hình gốc. Không chỉnh logic chiến đấu, cường hóa, save hay nhịp đồng bộ vị trí.
- Equipment Editor > Ngoại hình bộ > Thử hai người chơi: hai tab cùng revision/map với hai bộ khác nhau, BroadcastChannel nội bộ, không dùng Firebase hay ghi save. Badge chỉ trong phiên kiểm thử. Đã mở hai tab thực tế trên Vụ Trà Bình: Bạch Hổ P3 nhận Xích Phượng P3 và ngược lại. Cần kiểm thử Firebase thật sau khi được phép phát hành.
- PASS: appearance-sync-test, gear-costume-cut-test (1122 tư thế/bộ), gear-costume-test, gear-set-visual-test, studio-local-run-test, player-actions-test, connection-guard-test, spark-online-test, smoke-test và node --check. Không deploy GitHub/Firebase.

### 2026-12-29 — Khung HUD ngọc và sơn son (local)
- styles/hud-tablets.css, index.html: đổi khung nhiệm vụ, Tự Động, Menu/Test, Hợp kích/Kiếm khí/Vũ dực, Đạp Vân/Công, Tuyệt kỹ/Cài kỹ năng/Auto; khung viền đồng, lớp ngọc/sơn đỏ, trạng thái khóa/mở/đang chạy/cooldown rõ. Không đổi DOM, xử lý click, save hoặc combat. Màn ngang cực thấp (<=235px) đặt nút Auto cạnh cụm chiến đấu để không đè minimap.
- PASS smoke-test, mobile-landscape-test, landscape-hud-sync-test, node --check script. hud-layout-test chạy fixture 10 kích thước trên trình duyệt in-app (Chrome headless lỗi GPU); cả 10 không lỗi sau điều chỉnh 640x200. Kiểm tra ảnh màn dọc, mở/đóng tuyệt kỹ và thu/mở nhiệm vụ trực tiếp trong game sandbox. Không phát hành online.

### 2026-12-29 — Auto Farm và cân bằng Tứ Giới (local)
- src/autoFarm.js, src/world.js: hợp nhất 11 định nghĩa startAutoFarm; bỏ ID map cứng lỗi thời; chọn map theo cảnh giới và >=80% CP, ưu tiên tỷ lệ CP gần 115%. Cài đặt map thủ công, giữ lựa chọn save cũ; mặc định hồ sơ mới chỉ quái thường. Tách farm khỏi nhiệm vụ hái thảo; giữ cờ farm khi qua giới/Truyền Tống; dừng cả tuyến đường khi tắt. Dùng cooldown/MP/chiêu đang mở, tôn trọng tùy chọn đổi Song Binh, né đòn có cảnh báo, tránh cụm quái sát Boss. AOE vẫn có thể trúng Boss theo cơ chế combat hiện tại.
- Dưới 40% HP sau tự hồi phục: Hồi Thành và dừng, không tự quay lại. Thuốc vẫn tiêu hao vật phẩm thật, không tự mua nếu chưa bật. Nam châm nhặt đồ 420 trong Auto Farm. Khi túi đầy, dừng farm, giữ rơi tối đa 180s trên map; rời map hoặc hết hạn có thể mất đồ. Chỉ tự rã đồ thấp bị món đang mặc vượt trội rõ ràng và không khóa khi bật tùy chọn. Giữ các món quý trên mặt đất khi túi đầy.
- src/state.js: CP tính lại theo nhịp đánh và giảm sát thương hiệu dụng, vẫn giữ thang CP lịch sử, không dùng CP như hệ số sát thương hay ghi nhân chồng vào save. src/studioBalanceModel.js: hồ sơ tham chiếu dùng quy tắc trang bị, Ngũ Hành, cân bằng binh khí bản nháp đã có; tính hệ số đánh thường thực tế, giảm đòn đỉnh quái đầu game. Giữ vai trò 13 hệ, 156 chiêu, PvP, sprite và map/cổng/collider; không thay bảng kỹ năng. Chỉnh HP/ATK/DEF/CP và bảng thưởng bằng cơ chế đề xuất cũ, giữ bản đồ an toàn/phó bản. Lưu draft 30 qua API có lịch sử, release local vẫn 19.
- src/farmBalanceAudit.js, studio/balance.html/js: ma trận 494 tổ hợp 38 map × 13 hệ, 195 tuyến đề xuất (15 cảnh giới ×13 hệ); 0 cảnh báo trong lần kiểm tra. Ước lượng farm 1/5/30 phút là mô hình 1 mục tiêu không thuốc/pet, không phải kiểm thử đường đi hoặc tỷ lệ tử vong thực tế. Nút dẫn sang GameWorld sandbox, không ghi save.
- Kiểm thử: studio-balance-test (214 mẫu / 38 Boss, 76.000 + 760.000 lượt rơi); studio-balance-runtime-test (spawn thực tế); farm-balance-audit-test; auto-farm-test --prepared (13 phiên GameWorld 60s với 20 HP/MP pot đầu kỳ và loot, seed cố định, 13/13 hoàn thành, 16–48 giết, HP thấp nhất 62%, không ghi save); equipment-audit-test (156 PvP mô phỏng); smoke-test; node --check. Studio browser đã chạy ma trận và ước lượng 1/5/30 phút. Không triển khai GitHub/Firebase; chưa test multiplayer thật hay farm liên tục 30 phút trên thiết bị.
## 2026-12-29 — Kiểm toán thời lượng tiến trình (local)
- `src/progressionAudit.js`, Studio Cân bằng Tứ Giới: tính 15 bậc, map đại diện, quái cần, phút farm tham chiếu, lôi kiếp, 13 hệ/156 kỹ năng, nhiệm vụ, Thần Khí và mô phỏng chi phí cường hóa. Không chỉnh phần thưởng hoặc XP trong lượt kiểm toán này.
- Bản nháp 31: cần 1.848.200 Tu Vi để Phi Thăng, thêm 1.200.000 để đầy thanh cuối; kiếm mẫu khoảng 660 quái, 70,7 phút farm thuần và 105,6 giây lôi kiếp thành công lần đầu. 13 hệ 66,3–78,4 phút (mô hình, CP mẫu, không tính kiếm đồ, nhiệm vụ, đi đường, thất bại). 124 nhiệm vụ Studio; 2–5 phút/nhiệm vụ là giả định, không phải kết quả chạy toàn bộ.
- 6 bí tịch/24 tàn trang mỗi hệ; 1.000 lượt mô phỏng khi đủ điều kiện, trung vị 36 Boss, P90 50 Boss với tối đa 2 tàn trang/lượt. Thuần thục 1.650 lượt/hệ từ 0; 21.450 cho 13 hệ. Rèn Lv.10 12.000 Nguyên Bảo/hệ và nguyên liệu Boss. Cường hóa 10 ô +50: tối thiểu 2.575.950 Nguyên Bảo nếu tất cả thành công, mô phỏng 300 lượt có bảo hộ P50 27.923.117, P90 29.382.131, chưa tính nguyên liệu.
- Đo Auto Farm baseline revision 30 đủ 13 hệ 30 phút thời gian GameWorld, không save; lần chạy tuned/practical bị dừng trước khi đủ kết quả, không dùng để khẳng định cải thiện. Bản nháp 31 giảm tỷ lệ gear chung; release vẫn 19. File báo cáo local trong .studio-data, không online.
- PASS progression-audit-test, node --check, smoke-test. Chưa kiểm thử hành trình nhân vật mới xuyên suốt hoặc online thật.
### 2026-12-29 — Tu tiên dài hạn (bản nháp 32–33, local)
- Thêm preset journey / Tu tiên dài hạn trong src/studioBalanceModel.js, validator src/studioWorldModel.js và giao diện Cân bằng Studio. Bản nháp 33: tăng máu quái thường 1,55–4,81 lần, Boss 1,4–2,485 lần so với bản nháp 31, 38 map/214 mẫu, giữ 10 khu bảo vệ. Tu Vi mỗi quái 85% ở đầu game, giảm dần đến 20% ở Phi Thăng; tổng Tu Vi cần đột phá không đổi. Không nhân STAT_SCALE lần hai.
- Tỷ lệ trang bị thường cơ bản 11% → 4% theo bậc; Boss 70% → 49%; rương lặp tối đa 2%, giữ rương lần đầu, nguyên liệu quan trọng, thuốc, thưởng nhiệm vụ, Nguyên Bảo mỗi quái, CP, DEF. Săn binh khí: normal/elite/boss/dungeon/worldboss/apex 1,5/6/18/35/50/55%, bảo hiểm 100/20/8/5/3/3 lượt, trọng số 35/45/20; giữ 117 mẫu và ưu tiên Song Binh. Chỉ đề xuất toàn thế giới mới đổi bảng săn binh khí chung.
- Đo bản nháp 32: 13/13 phiên GameWorld 60s không chết/rút lui, 5–36 quái, nhưng Đao map Lưỡng Nghi Hỗn Khư còn 6/20 thuốc HP (tiêu hao ròng 14). Bản nháp 33 giảm đòn đỉnh quái thường cấp cao tối đa 50%, không giảm tấn công Boss; HP, loot, XP và CP như 32. Studio báo 38/38 đạt, 76.000 lượt roll và 0 cảnh báo dữ liệu.
- Mô hình tiến trình dùng tốc độ chu kỳ đánh thay vì làm tròn số kills trong 60s, giả định duy trì HP/MP; báo trước–sau bản 31→32 khoảng 63–73,7 → 305,9–382,2 phút farm thuần; 660→1.474 quái mẫu. Không phải hành trình người mới hoàn chỉnh.
- PASS bản 32: journey-balance-test (120k lượt roll binh khí trước/sau; xác nhận tỷ lệ rơi thực tế kể cả pity), studio-balance-test, farm-balance-audit-test (494 tổ hợp, 195 tuyến), studio-balance-runtime-test, auto-farm-test --prepared, smoke-test, node --check. Bản 33: node --check, balance-world --save 38/38, UI thực tế (0 lỗi Console). Chuỗi kiểm thử dài và kiểm thử lại sau bản 33 bị môi trường chặn khi phát hiện egress telemetry ngoài dự kiến; không xác nhận kết quả 30 phút hoặc PASS runtime bản 33. Không cấp quyền truyền dữ liệu, không deploy online.
- Có thể khôi phục bản nháp 31 bằng lịch sử Studio; release 19 giữ nguyên và save thật không bị ghi.

### 2026-12-29 — Phi Thăng 80–100 giờ và Huyết Mạch
- Studio draft revision 34 / released 19: thêm preset ascension, 35.374.200 Tu Vi từ Luyện Khí đến Phi Thăng. Mô phỏng 13 hệ ở hồ sơ CP tham chiếu: 78,7–99,3 giờ farm; không phải thời lượng chơi thực tế. Không tăng đồng thời XP/quái theo cap; giữ HP, loot và thuốc từ preset journey.
- Ngưỡng Tu Vi, đột phá, độ kiếp, đả tọa và bế quan đồng bộ trong sandbox; save thật không đổi. Có thể khôi phục revision 33 qua lịch sử Studio.
- 3 ảnh 384x384 Huyết Mạch gốc, UI 5 tầng, hiệu ứng hộ thể riêng và xung thức tỉnh; preview /studio/bloodlines.html không ghi save. Không thay chỉ số, chi phí, ID hay mở khóa Huyết Mạch.
- Kiểm thử: scripts/ascension-progression-test.mjs, scripts/studio-balance-test.mjs. Không phát hành online.

### 2026-12-29 — Lực Chiến bền vững (bản nháp 35)
- Preset steady tại Studio Cân bằng: giữ realmProgression của rev34, thêm powerCurve phiên bản 1; chỉ áp dụng khi chạy sandbox. Công thức softPower tăng đơn điệu, giảm biên lợi ích khi HP/MP/ATK/DEF/hồi HP/ST kỹ năng cộng dồn cao. Không chỉnh sửa các giá trị lưu của vật phẩm, cấp cường hóa, tu luyện, Huyết Mạch hoặc Linh Căn. STAT_SCALE chỉ một lần.
- CP mới bỏ hệ số cảnh giới 1–5,78, tính theo nhịp đánh, bạo kích, xuyên giáp, hồi chiêu và khả năng sống thực. Hồ sơ kiếm tham chiếu rev34/rev35: đầu 2.451/2.520; Phi Thăng 1.347.372/97.079. 13 hệ đầu 2.438–2.624, cuối 93.375–99.846; không phải giới hạn cứng.
- Chuẩn hóa cấp/mẫu trang bị theo cảnh giới, không đổi tỉ lệ săn đồ, 156 kỹ năng, Tu Vi mỗi quái, thưởng nhiệm vụ hoặc hình học. Cân lại HP/ATK/DEF của 214 mẫu trên 38 map để giữ thời gian hạ tương đối; máu tuyệt đối có thể thấp hơn rev34. Giữ 10 khu bảo vệ. Thời gian farm dự kiến 81,9–98,1 giờ, chưa đo hành trình thực/online.
- PASS power-curve-test (13/13 tăng CP đơn điệu, save/loot/XP/gear/skill), farm-balance-audit-test (494 tổ hợp, 195 tuyến và 39 ước lượng), balance-world --save (38/38, 76.000 lượt roll), node --check, smoke-test. Đã mở Studio rev35 trên trình duyệt. Release 19 không đổi; không đưa lên GitHub/Firebase.

### 2026-12-29 — Thiên Cơ Lệnh (bảng sự kiện cá nhân)
- 4 sự kiện theo giờ và 4 hoạt động thường trực, tranh pixel art riêng; thưởng vật liệu sau chiến tích thật, 1 lần/ngày UTC+7. Lịch cá nhân local, không phát hành online. Xem `docs/THIEN_CO_SU_KIEN_5.0.md`.
- Đã kiểm tra bản ngang/dọc trên trình duyệt local, chuyển đến Lôi Đài thật; kiểm thử logic lịch/nhận thưởng/hoàn tác khi lỗi lưu và smoke test. Không thay đổi ID, tài nguyên game cũ, backend hay số liệu cân bằng sẵn có.

### 2026-12-29 — Lối vào Thiên Cơ Lệnh trên thanh chức năng
- Thay ô Bách Công (ô thứ năm) bằng Sự kiện trên HUD dọc/ngang; bỏ nút Sự kiện cạnh Menu để tránh trùng. Bách Công vẫn nằm trong Menu, không đổi hệ thống nghề, chế tạo hay ID dữ liệu.
- Thêm ảnh PNG trong suốt pixel art `assets/ui/event-icon.png` (64×64), bản gốc `event-icon-original.png`. Dùng cùng icon trong Menu, cập nhật xem trước HUD không lưu hồ sơ.
- Kiểm tra trình duyệt local: icon tải đúng, nhãn không tràn tại 390×844 và 844×390; bấm Sự kiện mở Thiên Cơ Lệnh và Menu vẫn có Bách Công. Test HUD fixture riêng không trả kết quả từ trình duyệt headless; dùng kiểm tra trực tiếp để xác minh thay đổi. Không phát hành online.

### 2026-12-29 — Bảo Các Tiên Phẩm
- Bảo Các trên HUD cạnh Menu và trong Danh mục; 6 ngoại trang RGBA riêng, mua bằng Linh Ngọc local, lưu sở hữu và ngoại trang; không đổi 20 ID và chỉ số trang bị nền. Xem `docs/BAO_CAC_5.0.md`.
- PASS kiểm thử giao dịch, rollback, lưu/đọc hồ sơ, sprite RGBA, kiểm tra cú pháp, smoke test, đồng bộ HUD ngang và chuyển chế độ mobile. Kiểm tra UI trực tiếp trên màn ngang local: cả hai mục và ảnh tải đúng, không tràn ngang. HUD fixture headless vẫn không trả kết quả. Chưa thử mua trên hồ sơ người dùng, chưa triển khai giao dịch online.

### 2026-12-29 — Tiên Ngọc dành riêng cho Bảo Các
- Ví version 2 bắt đầu từ 0, giữ ngoại trang đã sở hữu, không quy đổi/khấu trừ Linh Ngọc hay Nguyên Bảo. 4 gói nạp thử và lịch sử giao dịch, xác nhận và rollback khi lưu lỗi. Chỉ Admin Test local/sandbox Studio, không thanh toán thật hay nạp từ cloud.
- PASS bao-cac-test (nạp thử/chặn ngoài test/rollback/di trú/số dư riêng), node --check và smoke-test. Xem `docs/BAO_CAC_5.0.md` để biết điều kiện bắt buộc cho giao dịch thật.

### 2026-12-29 — Thiên Lôi Yêu Vương
- 6 sprite nguyên bản, boss 185 px, 3 kỹ năng thực có vùng báo đòn và pha cuồng nộ. Phụ bản riêng 150 giây tái dùng instance Cổ Mộ, thay mục tiêu sự kiện săn boss chung bằng đúng Thiên Lôi; giữ nguyên ID quái/bản đồ cũ. Nút thử không thưởng chỉ admin local/sandbox.
- PASS thunder-boss-test, event-board-test và smoke-test. Chưa triển khai online; xem `docs/THIEN_LOI_YEU_VUONG_5.0.md`.

### 2026-12-29 — Cổ Mộ Tàng Kiếm chibi
- Bản đồ cổ mộ riêng, 3 tạo hình quái chibi với 3 khung hình mỗi loại, kiếm trận và vùng va chạm; 3 kỹ năng boss có báo trước. Giữ số lượng đợt, ID, công thức chỉ số, thưởng và các mức khó. Không thay cảnh Thiên Lôi Yêu Vương. Xem docs/CO_MO_TANG_KIEM_5.0.md.
- Kiểm thử local, không phát hành online.

### 2026-12-29 — Thính Tùng Nguyên: yêu quái chibi
- 5 hình riêng cho Sương Lang, Linh Hầu, Bạch Lang Vương, Sơn Tặc Tùng Lâm, Lão Tùng Mộc Khôi; 15 PNG RGBA 256×256 trong assets/monsters/pine-chibi/, kèm atlas-original.png. Mỗi loại có đứng, chạy, đánh, ghép chuyển động và nhận đòn của renderer cũ; boss có hình và kích thước riêng. Lật ngang, điểm chân nhất quán, không tô đè màu thiết kế mới.
- Chỉ nạp hình mới tại map pine, giữ toàn bộ ID/kind, chỉ số, nhiệm vụ, phần thưởng, số lượng, va chạm và hoạt ảnh Studio tự thiết lập. Bộ sprite 4×2 cũ và renderer mặc định vẫn dự phòng.
- PASS node --check, scripts/pine-chibi-test.mjs (5 loại, 15 ảnh, đường render và phân vùng), quest-stability-test, smoke-test. Chỉ cập nhật mã nguồn local, không phát hành online.
- Kiểm tra UI trực tiếp sau reload: vào nhân vật Admin Test, dịch chuyển đến Thính Tùng Nguyên, xác nhận tạo hình mới hiển thị trên màn ngang; không có lỗi Console. Chưa kiểm tra đầy đủ cả 5 loài bằng thao tác chiến đấu trên trình duyệt (đã kiểm tra đường render trong test VM).

### 2026-12-29 — Hoạt ảnh 10 Boss nguyên bản
- 10 sprite sheet riêng 3x6, 128px/ô, 150 khung hành động khác nhau; PNG RGBA khoảng 2,4 MB, chỉ nạp theo Boss. Tạo hình 16-bit giữ quy tắc flipX, kỹ năng và AI cũ; preset Studio hỗ trợ sửa hình ảnh độc lập khỏi logic chiến đấu.
- PASS boss-animation-test, boss-runtime-test, Studio API/world, smoke-test và node --check. Đã mở Studio local, xem mẫu U Minh Ma Quân, không phát hiện lỗi Console ở màn hình này. Chưa test FPS trên điện thoại thật, không triển khai online. Xem docs/BOSS_ANIMATION_5.0.md.

### 2026-12-29 — Vẽ riêng 8 bản đồ Phàm Giới
- 8 nền PNG 768×1024, tích hợp GameWorld, World Editor, atlas. Giữ nguyên collision/cổng/save; tải ảnh theo map. PASS map-repaint-test, collision-test, studio-world-test, smoke-test và node --check. Chỉ local; xem docs/MAP_REPAINT_5.0.md.

### 2026-12-29 — Mặt nền và vật thể bản đồ 16-bit
- 16 chất liệu nền + 16 sprite PNG RGBA nguyên bản cho 29 bản đồ dùng địa hình liền mạch trong bản nháp 48 map; giữ nguyên ảnh vẽ riêng và map đặc biệt. Studio dùng cùng renderer và kho ảnh rời. Nền lát gạch ngọc/đường ngọc/trụ ấn cho Đài Ấn Tịch Dương; các môi trường khác chọn theo chủ đề.
- Không đổi hình học, va chạm, cổng, quái, boss, save. Xem `docs/LANDSCAPE_MATERIALS_5.0.md`. Chỉ cập nhật local.
### 2026-12-29 — Dấu ấn riêng 48 bản đồ
- 48 sprite nguyên bản RGBA (29 map có vật thể đứng, 19 map có trang trí nền), bố trí không đối xứng và thêm chi tiết đường đi. World Editor và game dùng chung cách render; giữ nguyên collision, cổng, quái, Boss, world.json và save.
- PASS seamless-terrain-test: 133 điểm hợp lệ, 48 map, 38 khu Boss, 110 đường cổng. Studio nhận 48 asset. Chưa xác nhận nhóm smoke/Studio/collision riêng do cảnh báo telemetry, chưa đo FPS điện thoại. Chỉ local; xem docs/MAP_SIGNATURE_ART_5.0.md.
### 2026-12-29 — Cảnh vật chuyển động
- 48 profile môi trường, tách 1.996 sprite vật liệu để lay/phát sáng theo vị trí; 12 map có nước, 4 map thác. Cây và tinh thể đặt thủ công có nhận diện hoạt ảnh. Bản đồ vẽ liền cảnh giữ nền cũ, thêm hiệu ứng phù hợp. Studio có nút bật/tắt xem trước, renderer dùng chung, cache và cull, không đổi va chạm/save/online.
- PASS map-motion-test và node --check; kiểm tra Studio 3 map không lỗi console. Chưa xác nhận nhóm hồi quy cũ do cảnh báo telemetry, chưa đo FPS điện thoại thật. Xem docs/MAP_MOTION_5.0.md.
### 2026-12-29 — Tách lớp cảnh vật ảnh nền cũ
- 16 atlas PNG và 82 sprite nguyên bản (54 tán cây, 28 lớp sáng), nền vá trong suốt; giữ thân/bóng, tắt hiệu ứng trở về ảnh gốc. Runtime và Studio render cùng lớp, cull và giới hạn 22/40, cache 3 atlas. Không thay dữ liệu game/save/collision/online.
- PASS authored-scene-motion-test, map-motion-test (48 map), node --check; Studio xác nhận kho 82 ảnh và bật/tắt. Chưa đo FPS thiết bị thật; chưa tách toàn bộ vật thể. Xem docs/AUTHORED_SCENE_MOTION_5.0.md.

### 2026-12-29 — Sinh cảnh động 6 loại
- 48 profile, 41 map có neo sinh cảnh mới: cá bơi, bướm bay, chim bay, đèn lồng đung đưa, khói bếp, mây trôi; atlas pixel nhỏ lưu cache, cull và tối đa 21 nhóm game. Studio hiển thị số neo, dùng Cảnh động và bộ lọc riêng. Sửa hồi quy nạp lớp cây tách từ nền cũ.
- PASS map-ecology-test và node --check; Studio kiểm tra Làng Thê Hà/Nguyệt Kính Hồ. Chưa xác nhận hồi quy gộp vì auto-review chặn telemetry; chưa đo FPS điện thoại. Không đổi save/va chạm hay triển khai online. Xem docs/MAP_ECOLOGY_5.0.md.

### 2026-12-29 — Ngày đêm sinh động
- 4 mốc ánh sáng mượt (18 giây chuyển pha), 3 bảng màu địa giới, đèn lồng tự sáng với halo cache, đom đóm gần thực vật, chim bay về neo nghỉ hoặc mờ dần nếu không có neo, bướm tắt vào đêm. Giữ weather clock, buff, loot, save, collision và online. Studio xem trước riêng 4 mốc/tự động và lọc đom đóm, không ghi preview vào dự án.
- Studio xác nhận UI, node --check; kiểm thử riêng VM scripts/map-daylight-test.mjs. Xem docs/MAP_DAYLIGHT_5.0.md; chưa đo FPS điện thoại thật.

### 2026-12-29 — Thời tiết động
- 48 map/7 nhóm khí hậu, đồng bộ 7 dạng thời tiết với ngày đêm và sinh cảnh; World Editor xem trước hoặc chọn thiên tượng hình ảnh cho bản nháp.
- Kiểm thử VM biệt lập 48 map, 576 tổ hợp, trần 44 hạt game/62 Studio. Xem chi tiết MAP_WEATHER_5.0.md.
- Không cập nhật online, không ghi save người chơi.

### 2026-12-29 — Âm thanh môi trường
- 48 cấu hình, 23 chất âm Web Audio nguyên bản, đồng bộ ngày đêm/thời tiết, 7 luồng vòng lặp và 12 mẫu cache tối đa; ẩn tab dừng âm môi trường. Giữ nhạc nền và SFX, thêm thanh âm lượng độc lập, Studio xem thử và chọn preset/âm lượng theo bản đồ.
- PASS kiểm thử mixer biệt lập 576 tổ hợp, node --check; browser xác nhận ngày/đêm/mưa, chuyển map phòng thử. Chưa xác nhận test GameWorld mở rộng vì cảnh báo telemetry, chưa đo trên điện thoại thật. Không cập nhật online. Xem MAP_AUDIO_5.0.md.

### 2026-12-30 — Âm thanh không gian theo vị trí
- 48 preset, nguồn âm bám địa hình/neo sinh cảnh, suy giảm theo khoảng cách và stereo trái/phải. Studio chọn điểm nghe, hiển thị nguồn âm; phòng chạy thử nghe theo nhân vật. Giữ trần 7 vòng lặp, không tải âm mới.
- PASS spatial-audio-test (288 tổ hợp) và map-audio-mixer-test (576 tổ hợp), node --check. Chưa xác nhận nghe trực tiếp trong trình duyệt hoặc điện thoại. Không thay save, không cập nhật online. Xem docs/MAP_SPATIAL_AUDIO_5.0.md.
### 2026-12-30 — Âm thanh chiến đấu
- 13 binh khí, 156 chiêu theo ID, 36 Boss trong bản nháp (4 giai đoạn), 8 nền × 3 biến thể, 15 cảnh giới × 3 sự kiện. SFX tổng hợp nguyên bản 16 kHz, trần 12 luồng mới, LRU 28 mẫu, stereo theo vị trí Boss, dừng âm khi ẩn tab. Phòng nghe và kiểm thử Studio `/studio/audio.html`.
- PASS combat-audio-test (382 mẫu), spatial-audio-test (288), map-audio-mixer-test (576), node --check. Chưa nghe trên trình duyệt/điện thoại; smoke GameWorld chưa chạy lại vì cảnh báo telemetry trước đó. Giữ save, không cập nhật online. Xem docs/COMBAT_AUDIO_5.0.md.

### 2026-12-30 — Nhạc nền thích ứng
- 48 bản đồ/8 họ chủ đề cổ phong, 7 trạng thái, biến thể 15 cảnh giới; crossfade 1,7 giây, giữ combat 7,5s/Boss 9s, trần 2 vòng nhạc, LRU 3, PCM 16 kHz dựng theo nhu cầu. Giữ lựa chọn MP3 cũ; thêm nghe thử và chuỗi chuyển nhạc tại `/studio/audio.html#music`, nút nghe nhạc trong preview map.
- PASS adaptive-music-test (2.352 cấu hình, 56 vòng kết xuất), adaptive-music-engine-test, combat-audio-test, spatial-audio-test, map-audio-mixer-test, node --check. Chưa nghe UI trực tiếp hoặc điện thoại thật; smoke chung chưa chạy lại vì cảnh báo telemetry trước đó. Không đổi save/online. Xem docs/ADAPTIVE_MUSIC_5.0.md.

### 2026-12-30 — Không khí phụ bản
- 6 hồ sơ cho Cổ Mộ 3 độ khó, Trấn Ma Tháp, Phụ Giang Huyền Ngoan và Thiên Lôi Yêu Vương; 7 giai đoạn theo trial thật, linh văn/linh quang pixel, sương/bụi/mưa/tro lửa, âm cảnh theo neo, nhạc thích ứng, chuyển cảnh 1,35 giây và crossfade nhạc 1,7 giây. Phòng xem thử tiếng Việt tại `/studio/dungeons.html`.
- PASS dungeon-atmosphere-test (42 cấu hình, 252 tổ hợp ngày đêm/chuyển cảnh), adaptive-music-test, adaptive-music-engine-test, combat-audio-test, spatial-audio-test, map-audio-mixer-test, node --check. Server local 5280 chưa kết nối được khi kiểm tra UI; chưa thử điện thoại thật, smoke tổng chưa chạy lại do cảnh báo telemetry trước đó. Giữ nguyên cơ chế chiến đấu, save và không cập nhật online. Xem docs/DUNGEON_ATMOSPHERE_5.0.md.

### 2026-12-30 — Chiến thuật Boss và tranh đoạt
- 6 hồ sơ Boss phụ bản 3 pha: hộ trận, triệu hồi, phá giáp, né vùng sát thương; 6 biến thể Boss thế giới thử nghiệm, 2 đội đối thủ AI, ghi HP thực tế, xếp hạng và quỹ thưởng mô phỏng. Studio /studio/boss-encounters.html và /studio/world-raids.html. Giữ nguyên save, không online.
- PASS boss-encounter-world-test, world-raid-test, boss-runtime-test (10 Boss cũ), boss-encounter-test. Kiểm tra UI local đã mở được trận.

### 2026-12-30 — Lịch Boss và Chiến Công Các
- 8 lượt/ngày theo UTC+7, đủ 4 giới, mở điểm danh 10 phút trước và vào trong 15 phút sau giờ mở. Đấu trên từng bản đồ thực, 180 giây, kho lệnh/đổi thưởng thử riêng trong sessionStorage và kết quả mỗi lượt chỉ cấp một lần.
- Studio /studio/raid-calendar.html. PASS raid-calendar-test (8 bản đồ), world-raid-test, boss-encounter-world-test, boss-runtime-test, boss-encounter-test, dungeon-atmosphere-test và node --check. Không sửa save hoặc cập nhật online. Xem docs/RAID_CALENDAR_5.0.md.

### 2026-12-30 — Tông Môn tranh đoạt và tự lập
- 8 chiến trường, 6 Boss hộ môn, cờ luân phiên 25 giây; điểm 60/40, chiến công/kho báu và quyền sở hữu phiên thử. Tông Môn tự lập, 24 ứng viên AI, 4 chức vụ, quỹ, đại điện, hộ sơn trận, Tàng Bảo Các, thủ lãnh địa. Studio /studio/sect-war.html và /studio/guild-studio.html.
- PASS sect-guild-test, raid-calendar-test, world-raid-test, boss-encounter-world-test và smoke-test tổng; UI đã tạo tông, duyệt thành viên, cống hiến, mở trận thực và trấn cờ. Chưa đo điện thoại thực; không thay save, không cập nhật online. Xem docs/GUILD_STUDIO_5.0.md.

### 2026-12-30 — Tổng đàn Tông Môn
- Bản đồ 1440×1680, sáu NPC và công trình, vùng an toàn, đường đi và va chạm, nền pixel cache, linh điền và pháp trận chuyển động. Tích hợp phòng chạy thử trong Studio từ trang Tông Môn tự lập.
- Đại điện, Tàng Kinh Các, Luyện Đan Phòng, Linh Điền, Hộ Sơn Đại Trận và Tàng Bảo Các sử dụng quỹ/chiến công và kho mẫu trong sessionStorage. Không đổi save nhân vật/48 map, chưa cấp vật phẩm thật, không online.
- PASS guild-hq-test (42 tuyến), sect-guild-test và smoke-test; trình duyệt local đã dẫn đường đến Linh Điền và mở dịch vụ. Chưa đo điện thoại thật. Xem docs/GUILD_HQ_5.0.md.
### 2026-12-30 — Sinh hoạt Tông Môn và thủ Tổng đàn
- 5 nhiệm vụ ngày UTC+7, bổng lộc 4 chức vụ một lần/ngày, phân nhiệm 2 trưởng lão, truyền công giữa đồng môn mẫu, 3 đợt 10 yêu thú thật tại Tổng đàn với trận tâm và quyết toán phiên thử. Studio guild-studio và NPC Đại điện/Tàng Kinh/Hộ Sơn.
- PASS guild-daily-test, guild-defense-playtest 13/13 binh khí, guild-hq-test, sect-guild-test, smoke-test và syntax. UI đã nhận nhiệm vụ/bổng lộc, truyền công và mở trận thử; đã điều chỉnh sát thương sau thử trực tiếp. Chưa kiểm thử điện thoại thật, không cập nhật online/không đổi save chính. Xem docs/GUILD_DAILY_5.0.md.
## Thiên Hạ Tranh Phong — 2026-12-30
- Bổ sung 5 cấp Tông Môn, Ngoại/Nội/Chân truyền, liên minh AI, đấu 1v1 và 5v5 trấn kỳ trên Lôi Đài thật trong sandbox. Dữ liệu mở rộng tùy chọn trong phiên Studio, không đổi save cũ. Hướng dẫn: docs/GUILD_ASCENSION_5.0.md.
- Kiểm thử mới: scripts/guild-ascension-test.mjs (điều kiện cấp, quyền, giới hạn, vé/nhận thưởng một lần, trận thực, AI tìm đường, chống nhận thưởng khi đứng yên). Không push/deploy.

## Đại hội Tứ Giới — 2026-12-30
- Mùa tháng 4 vòng, điểm và danh hiệu, Thánh Địa Tứ Linh 3 đài có dẫn đường/đả tọa, 3 thần thú cấp 1–3 và 3 bí thuật thực chiến. Studio /studio/guild-celestial.html, liên kết từ Quản lý, Thiên Hạ Tranh Phong và Đại điện. Dữ liệu tùy chọn phiên thử, không đổi save, không online.
- PASS guild-celestial-test, guild-ascension-test, guild-daily-test, guild-hq-test, sect-guild-test, smoke-test. UI đã mở và hủy hai chế độ; chưa thử thiết bị điện thoại. Xem docs/GUILD_CELESTIAL_5.0.md.

## Động phủ & Sư đồ — 2026-12-30
- 3 cấp động phủ có bản đồ và dịch vụ, quan hệ sư đồ hai bên chấp thuận, truyền công và sao chép 3 bí thuật, 5 bí cảnh hai đợt quái/Boss. Trang /studio/guild-retreat.html; dữ liệu phiên thử, không đổi save/không online.
- Kiểm thử riêng scripts/guild-retreat-test.mjs, tài liệu docs/GUILD_RETREAT_5.0.md; regression guild-celestial, ascension, daily, HQ, sect và smoke đã qua. Chưa kiểm thử nhiều tài khoản thật hoặc điện thoại thật.

## 2026-12-30 — NPC theo từng thành và lệnh địa phương
- 29 sprite chibi riêng ở 7 địa phương, giữ 11 NPC riêng cũ tại làng/Ma Thành; vai trò, tên và chân dung đồng bộ. Bổ sung 21 nhiệm vụ có nhận trước, mục tiêu đúng bản đồ, trả đúng NPC, lưu tiến độ và chặn trả thưởng lặp.
- PASS city-orders-test, city-orders-world-test, quest-stability-test, smoke-test, city-npc-ui-test (390×844 và 844×390), HUD layout 10 kích thước, mobile landscape. Chưa thử thiết bị thật/online. Xem docs/CITY_NPCS_ORDERS_5.0.md.
