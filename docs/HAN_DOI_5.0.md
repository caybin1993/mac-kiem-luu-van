# Hồ sơ bàn giao — Mặc Kiếm Lưu Vân 5.0 / Mặc Kiếm Studio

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

