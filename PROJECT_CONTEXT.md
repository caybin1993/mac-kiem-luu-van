# PROJECT_CONTEXT — Vạn Binh Vấn Đạo (Màn Dọc)

> Tài liệu tổng quan kiến trúc, cấu trúc thư mục, hệ thống gameplay, format dữ liệu và quy tắc code của dự án tại `C:\Users\caybi\.gemini\antigravity\scratch\van-binh-van-dao-doc-edit`.

---

## 1. Cấu trúc thư mục & vai trò từng file

### Thư mục gốc
| File | Vai trò |
| --- | --- |
| `index.html` | Trang chủ HTML, chứa shell màn dọc (`#phone-shell`), màn hình đăng nhập/tạo nhân vật, canvas thế giới (`#world-canvas`), HUD trên/dưới, khung modal và nút điều khiển cảm ứng. |
| `server.mjs` | HTTP static server bằng Node.js (`node:http`), mặc định port `4271` ở bản thử 3.7 (hỗ trợ biến môi trường `PORT`), phục vụ MIME chuẩn cho `.html/.js/.css/.json/.png/.jpg/.svg`. |
| `start.bat` | Script khởi động nhanh server local trên Windows. |
| `README.md` | Hướng dẫn ngắn chạy dự án. |
| `PROJECT_CONTEXT.md` | Tài liệu ngữ cảnh dự án (file này). |

### Giao diện (`styles/`)
| File | Vai trò |
| --- | --- |
| `styles/theme.css` | Toàn bộ CSS giao diện dark-navy/cổ phong (HUD, Túi đồ, Popup so sánh & thông tin trang bị/vật phẩm, VFX tiến hóa vũ khí CSS `vfx-lv-6..10`, Auto-Heal popup, Dư Đồ, modal). |

### Mã nguồn game (`src/`) — ES Modules thuần
**Core & vòng lặp game**
| File | Vai trò |
| --- | --- |
| `src/main.js` | Điểm vào (`entry point`): khởi tạo UI đăng nhập/tạo nhân vật, bind HUD, joystick/phím tắt, nút `Tự Hồi`, mở modal, khởi chạy `GameWorld`. |
| `src/world.js` | Engine game Canvas 2D (`GameWorld`): vòng lặp `update()`/`render()`, di chuyển, va chạm vật cản, tải map (`4×4` cho map Phàm Giới mở rộng), sinh quái/hồi sinh, chiến đấu, `playerDamage()` (né tránh/giảm ST), `damageEnemy()` (bạo kích/ST bạo/phá giáp/hút máu), auto-hunt, rơi đồ, camera, thời tiết, độ kiếp, Trấn Ma Tháp. |
| `src/state.js` | Quản lý trạng thái & lưu game (`localStorage`): `createDefaultProfile()`, `loadProfile()`, `saveProfile()`, `computeStats()` (cộng đủ 14 chỉ số), `calcGearCompare()`, `equipFromBag()`, `unequipToBag()`, cường hóa/tẩy luyện/khắc ấn/khóa/phân giải, mở rộng túi, nhiệm vụ, luyện đan, phi kiếm, vũ dực, điểm danh, admin test mode (`?admin=1`). |
| `src/data.js` | Dữ liệu tĩnh trung tâm: `DAO_NAME_POOL`, `WEAPONS` (13 hệ × 10 chiêu), `REALMS` (15 cảnh giới), `WUXING_ORBS`, `ZONES` (Phàm Giới + Ngoại Vực + Linh Giới, có `expandHuntingMaps` mở rộng diện tích `1.4×` & mật độ quái), `WEATHER_CYCLE`, `GEAR_SLOTS`, `RARITIES`, `rollGear()`, `ALCHEMY_RECIPES`, `QUEST_CHAIN`, `GIFT_CODES`, `MOUNTS`, `WINGS`, `CONG_PHAP`, `DAO_FOUNDATION_PERKS`, `DAILY_TASKS`, `CHECKIN_REWARDS`. |
| `src/audio.js` | Tổng hợp âm thanh Web Audio API (hit, pickup, thunder, nhạc nền, toggle âm). |
| `src/assets.js` | Preload ảnh map, sprite nhân vật/quái và bản đồ Ngoại Vực. |
| `src/itemArt.js` | Map URL icon pixel-art cho trang bị, vật phẩm, linh châu, phi kiếm, vũ dực, vũ khí, UI. |
| `src/navigation.js` | Tìm đường A*/grid (`Navigator`) né vật cản cho auto-hunt và di chuyển tự động. |

**Hệ thống trang bị, túi đồ & nâng cấp**
| File | Vai trò |
| --- | --- |
| `src/gearStats.js` | Định nghĩa **14 chỉ số RPG** (`GEAR_STAT_DEFS`), hàm `rollGearAffixes()` sinh ngẫu nhiên tổ hợp chỉ số khác nhau cho cùng loại trang bị (2–6 dòng theo phẩm cấp), `formatGearStats()` và `calcGearItemScore()`. |
| `src/wardrobe.js` | Giao diện 2 cột `Trang Bị & Hành Trang` (`wardrobePanel`, `wardrobeMarkup`), vẽ nhân vật preview (`drawWardrobeAvatar`), hiển thị 14 chỉ số nhân vật, badge `▲`/`▼` so sánh trên ô trang bị. |
| `src/modals.js` | Render toàn bộ popup/modal: `Vạn Binh Các` (chuyển binh khí + tiến hóa Lv.1–10 + gán chiêu), `Tu Hành`, `Túi Đồ` (popup thông tin cho **mọi ô**: trang bị chưa mặc so sánh 2 cột / 1 cột, trang bị đang mặc, và vật phẩm tiêu hao/nguyên liệu), `Ngự Kiếm & Vũ Dực`, `Bách Công Phường`, `Nhiệm Vụ`, `Dư Đồ`, cùng ủy quyền cho `autoHeal` và `admin`. |
| `src/progressionFeedback.js` | Hàng đợi gợi ý mặc đồ mạnh hơn (`GearPromptQueue`) và theo dõi thông báo tăng Lực chiến (`CombatPowerTracker`). |
| `src/autoHeal.js` | Hệ thống **Tự Hồi Phục** độc lập cho cả **HP & MP** (`10–95%` ngưỡng, 3 bậc đan Tiểu/Trung/Đại, tùy chọn tự mua bằng Linh Ngọc, cooldown riêng 3s mỗi loại) và UI popup. |

**Binh khí, kỹ năng & VFX**
| File | Vai trò |
| --- | --- |
| `src/weaponLevels.js` | Quản lý **10 cấp tiến hóa hình dáng** (`lv1..lv10.png`) cho cả **13 hệ binh khí** (`130` sprite), cache ảnh, cấp mở khóa & cấp hiển thị. |
| `src/weaponVfx.js` | Module VFX Canvas 2D thuần 60 FPS `renderWeaponVFX(ctx, x, y, level, elementType, opts)` cho vũ khí `Lv.6–Lv.10`, tự đổi màu theo 5 hệ (`ice`, `fire`, `wood`, `lightning`, `metal`). |
| `src/skillLoadout.js` | Hệ thống gán **10 ô kỹ năng** riêng cho từng binh khí (phím `1–0`), kéo thả/đổi chỗ, khôi phục mặc định, kiểm tra trạng thái khống chế. |
| `src/skillPreview.js` | Khung xem trước hoạt ảnh kỹ năng trong modal `Vạn Binh Các`. |
| `src/advancedSkills.js` | Logic thi triển 26 kỹ năng nâng cao và các tuyệt kỹ nhiều nhịp (`tickLegendHits`). |
| `src/legends.js` | Bổ sung 4 bậc tuyệt kỹ (`legend 1–4`) cho cả 13 binh khí (tổng `130` kỹ năng). |
| `src/skillVfx.js` | Vẽ hiệu ứng mặt đất/tiền cảnh và đạn kỹ năng cho 13 hệ binh khí. |
| `src/mythicSprites.js` | Vẽ sprite đặc biệt (thần thú & chiêu `Mặc Tiên Hóa Quyển` của Lưu Vân Bút). |
| `src/mythicVfx.js` | Biên đạo hiệu ứng thần thoại cho các tuyệt kỹ cao cấp. |
| `src/sprites.js` | Vẽ nhân vật, vũ khí đi theo (kèm `renderWeaponVFX`), quái, cổng và linh thảo. |
| `src/flightSwords.js` | Cấu hình và vẽ hiệu ứng vệt sáng cho 6 loại phi kiếm. |

**Bản đồ, Ngoại Vực, Linh Giới & khí quyển**
| File | Vai trò |
| --- | --- |
| `src/mapAmbience.js` | Hiệu ứng khí quyển 60 FPS cho map săn quái (cánh hoa đào/sen, tuyết, tàn lửa, lá trà/thông, đom đóm, sương mù, tia nắng chéo, hào quang cổng/linh thảo). |
| `src/atlas.js` | Dữ liệu tọa độ, tuyến nối cổng và UI `Dư Đồ` Phàm Giới (17 điểm đến). |
| `src/settlementArt.js` | Xây nền & vật cản cho các thành/trấn an toàn (`city`, `town`). |
| `src/expansion.js` | Phụ bản `Cổ Mộ Tàng Kiếm` (3 đợt), cảnh báo chiêu quái & hoạt ảnh quái. |
| `src/frontier.js` | 8 map **Ngoại Vực**, 32 loài yêu thú (4 vai trò: `swift/ranged/heavy/boss`), `63` quái/map. |
| `src/frontierArt.js` | Sinh sprite frame và nền map Ngoại Vực/Linh Giới. |
| `src/frontierAssetManifest.js` | Manifest tài nguyên ảnh Ngoại Vực. |
| `src/frontierIllustration.js` | Hỗ trợ render bản đồ minh họa Ngoại Vực. |
| `src/frontierVisuals.js` | Mặt nạ va chạm chuẩn hóa, hạt môi trường Ngoại Vực/Linh Giới (`72` hạt) & hào quang Boss. |
| `src/spiritRealm.js` | 5 map **Linh Giới** cuối game, 25 loài, `70` quái/map. |
| `src/spiritArt.js` | Vẽ nền và sprite cho Linh Giới. |
| `src/spiritAtlas.js` | UI bản đồ riêng cho tab Linh Giới. |
| `src/spiritCombat.js` | Chiêu thức vùng cảnh báo riêng cho Boss Linh Giới. |
| `src/adminTest.js` | Bảng **Admin Test** (chỉ bật khi chạy localhost với `?admin=1`): dùng save riêng, max 130 kỹ năng, cộng chỉ số trực tiếp (`adminBonus`), dịch chuyển, bất tử, hồi chiêu/MP vô hạn. |

### Công cụ & kiểm thử (`scripts/`)
| File | Vai trò |
| --- | --- |
| `scripts/smoke-test.mjs` | Bộ **24 bài kiểm tra tự động** (chạy bằng `node --experimental-vm-modules scripts/smoke-test.mjs`), xác thực map, navigation, auto-hunt, 130 kỹ năng, 52 tuyệt kỹ, túi đồ, Linh Giới, Ngoại Vực, Admin Test, loadout. |
| `scripts/build_art.mjs` | Script build tài nguyên sprite/art. |
| `scripts/build_world_props.mjs` | Script build prop bản đồ. |
| `scripts/build_worldmap.mjs` | Script build bản đồ thế giới. |
| `scripts/prepare-frontier-art.ps1` | Script PowerShell xử lý ảnh Ngoại Vực. |

---

## 2. Các hệ thống đã có

- **Chiến đấu & Kỹ năng**: Real-time action RPG trên Canvas 2D; **13 hệ binh khí** × **10 kỹ năng** (`130` chiêu, có `52` tuyệt kỹ 4 cấp Thiên Giai → Vô Thượng); thanh gán **10 ô kỹ năng** riêng cho từng vũ khí (`1–0`); combo tăng sát thương; đạp vân né đòn (invuln); Auto-Hunt dùng A* navigation; Boss telegraph nhiều vùng; Độ Kiếp & Trấn Ma Tháp.
- **Bản đồ & Săn quái**:
  - **Phàm Giới**: 3 khu an toàn (`Làng Thê Hà`, `Chiếu Xuyên Trấn`, `Hà Lĩnh Thành`) + 14 map săn quái (`2940×3360`, ghép `4×4`).
  - **Ngoại Vực**: 8 map (`2520×2940`, `63` quái/map, 32 loài).
  - **Linh Giới**: 5 map (`2940×3360`, `70` quái/map, 25 loài).
  - **Phụ bản**: `Cổ Mộ Tàng Kiếm` (3 đợt).
  - Khí quyển động theo từng vùng & chu kỳ thời tiết (Thanh Minh, Linh Vũ, Lôi Vũ, Sương Mù) có buff/debuff riêng.
- **Trang bị & Chỉ số RPG**:
  - 6 ô trang bị (`head`, `body`, `boots`, `back`, `weapon`, `treasure`), 5 phẩm cấp (`Phàm Phẩm` → `Địa Giai`).
  - **14 loại chỉ số**: `atk`, `hp`, `mp`, `def`, `crit`, `critDmg`, `armorPen`, `skillDmg`, `dmgRed`, `dodge`, `lifesteal`, `cdr`, `spd`, `hpRegen`.
  - Cùng loại trang bị sinh **ngẫu nhiên tổ hợp chỉ số khác nhau** (`2–6` dòng tùy phẩm cấp, dao động `0.86×–1.22×`).
- **Túi đồ & So sánh**:
  - Hiển thị mũi tên `▲` (xanh lá, nhấp nháy) / `▼` (đỏ) ở góc trên phải các ô trang bị chưa mặc (bỏ qua vật phẩm xếp chồng `×N`).
  - Bấm vào **mọi ô** đều mở popup: so sánh 2 cột (`ĐANG MẶC` vs `TRANG BỊ MỚI`), popup 1 cột gọn khi ô trống, popup quản lý trang bị đang mặc (`+Cấp`, `Tẩy`, `Khắc Ấn`, `Khóa`, `Tháo`), popup thông tin vật phẩm tiêu hao/nguyên liệu.
  - Lọc theo danh mục/tìm kiếm/sắp xếp, bộ lọc nhặt đồ, khóa đồ, rã nhanh, mở rộng túi tối đa `120` ô.
- **Tiến hóa & VFX vũ khí**: 13/13 vũ khí có hình dáng tiến hóa `Lv.1–Lv.10`, kèm VFX hào quang/hạt/dải năng lượng/trận pháp từ `Lv.6–Lv.10` (Canvas 2D + CSS keyframes).
- **Nâng cấp nhân vật**: 15 cảnh giới, Tôi luyện (`swordBone`, `qiSea`, `spiritSense`), 5 Ngũ Hành Linh Châu, Công Pháp (`1` chính + `2` phụ), 3 Preset binh khí, Ngự Kiếm (6 phi kiếm), Vũ Dực (6 cánh), Luyện Đan (Đan Phòng), Nhiệm vụ chính tuyến, Nhiệm vụ ngày, Điểm danh 7 ngày, Gift Code, Tu luyện offline.
- **Tự Hồi Phục**: Popup riêng cho **HP & MP**, bật/tắt độc lập, thanh kéo ngưỡng `10–95%`, chọn bậc đan Tiểu/Trung/Đại, tự mua bằng Linh Ngọc, cooldown 3 giây độc lập mỗi loại.
- **Lưu game**: Tự động lưu định kỳ vào `localStorage` (`vbvd_portrait_save_v1`). Khi chạy localhost kèm `?admin=1`, game dùng khóa lưu riêng (`vbvd_portrait_admin_test_v1`) để không ảnh hưởng save chính.

---

## 3. Cấu trúc dữ liệu chính (JSON)

### A. Hồ sơ nhân vật (`profile` trong `localStorage`)
```json
{
  "name": "Lăng Nhược Khê",
  "gender": "female",
  "hat": "bamboo",
  "robe": "jade",
  "weaponId": "sword",
  "zoneId": "village",
  "realmIdx": 0,
  "xp": 0,
  "jade": 45,
  "kills": 0,
  "beastKills": { "dewHare": 3 },
  "autoPotion": true,
  "autoHeal": {
    "hp": { "enabled": true, "threshold": 45, "tier": 0, "autoBuy": false },
    "mp": { "enabled": true, "threshold": 25, "tier": 0, "autoBuy": false }
  },
  "mastery": {
    "sword": { "hits": 5, "level": 1 }
  },
  "temper": { "swordBone": 0, "qiSea": 0, "spiritSense": 0 },
  "orbs": { "kim": 1, "moc": 1, "thuy": 1, "hoa": 1, "tho": 1 },
  "equipment": {
    "head": null, "body": null, "boots": null, "back": null,
    "weapon": { "uid": "g_...", "name": "Thanh Ngọc Kiếm Ấn", "slot": "weapon", "slotName": "Bản Mệnh Khí", "rarityIdx": 1, "rarityName": "Tinh Lương", "rarityCls": "rarity-fine", "level": 1, "enhance": 0, "stats": { "atk": 20, "crit": 2.4, "armorPen": 2.1 } },
    "treasure": null
  },
  "bag": [],
  "bagCapacity": 60,
  "pickupFilter": "all",
  "items": { "hpPot": 6, "mpPot": 5, "cultivatePill": 1, "breakthroughPill": 0, "herb1": 3, "herb2": 0, "herb3": 0, "iron": 3, "sand": 2, "feather": 2, "chest": 1 },
  "skillLoadouts": { "sword": ["s1", "s2", "s3", "s4", null, null, null, null, null, null] },
  "mounts": { "unlocked": [], "equipped": null, "mounted": true, "levels": {} },
  "wings": { "unlocked": [], "equipped": null, "levels": {} },
  "congPhap": { "main": "kiem_y", "sub1": "loi_tam", "sub2": null },
  "presets": [],
  "activePreset": 0,
  "questIdx": 0,
  "questProgress": 0,
  "towerFloor": 1,
  "unlockedMaps": ["village", "pine"],
  "dailies": { "dayKey": "2026-12-26", "progress": { "kills": 0, "skills": 0, "dashes": 0, "herbs": 0, "tower": 0 }, "claimed": [] },
  "checkin": { "count": 0, "lastDay": "" },
  "lastSeenAt": 1798218000000
}
```

### B. Trang bị (`item` trong `equipment` / `bag`)
```json
{
  "uid": "g_1798218000000_12345",
  "name": "Huyền Thiết Kiếm Phách",
  "slot": "weapon",
  "slotName": "Bản Mệnh Khí",
  "rarityIdx": 2,
  "rarityName": "Hiếm",
  "rarityCls": "rarity-rare",
  "level": 5,
  "enhance": 0,
  "seals": 0,
  "locked": false,
  "stats": {
    "atk": 53,
    "critDmg": 11.9,
    "skillDmg": 3.6,
    "lifesteal": 1.2
  }
}
```

### C. Vũ khí & Kỹ năng (`WEAPONS[id]` trong `src/data.js` + `src/legends.js`)
```json
{
  "id": "sword",
  "name": "Thanh Từ Kiếm",
  "school": "Kiếm Tu · Kim",
  "elem": "Kim",
  "icon": "⚔️",
  "color": "#7ef9ff",
  "range": 92,
  "atkCd": 0.42,
  "mult": 1.0,
  "desc": "Công thủ cân bằng, kiếm khí xuyên phá và gọi Tử Điện.",
  "skills": [
    {
      "id": "s1",
      "name": "Cô Phong Nhất Kiếm",
      "icon": "🗡",
      "pxIcon": "sword",
      "cd": 2.5,
      "mp": 10,
      "power": 1.65,
      "radius": 105,
      "type": "cone",
      "color": "#86f9ff"
    }
  ]
}
```
> Các kỹ năng nâng cao/tuyệt kỹ bổ sung thêm các trường tùy chọn như `slow`, `legend` (`1–4`), `rank`, `realmReq`, `masteryReq`.

---

## 4. Công nghệ, thư viện & quy tắc code

- **Tech stack**:
  - **Không dùng framework / bundler / thư viện bên ngoài** (zero runtime dependencies).
  - **Vanilla ES Modules** (`import`/`export`) chạy trực tiếp trên trình duyệt.
  - **Canvas 2D** cho gameplay, sprite, VFX vũ khí/kỹ năng và hiệu ứng môi trường.
  - **HTML5 + CSS3** (`styles/theme.css`) cho giao diện, modal, animation nhẹ (GPU `transform`/`opacity`).
  - **Web Audio API** (`src/audio.js`) cho âm thanh.
  - **LocalStorage** cho lưu dữ liệu.
  - **Node.js** (`server.mjs` static server + `scripts/smoke-test.mjs` dùng `node:vm` & `node:assert`).
- **Quy tắc code của dự án**:
  1. Giữ zero dependencies; ưu tiên Canvas 2D & CSS thuần tối ưu 60 FPS (cắt tỉa hạt theo viewport, cache ảnh/nền).
  2. Mọi hàm xử lý dữ liệu lưu phải **tương thích ngược** với save cũ (kiểm tra trường tồn tại và gán mặc định trong `loadProfile()`).
  3. **Admin Test** chỉ hoạt động trên `127.0.0.1` / `localhost` kèm `?admin=1` và **tuyệt đối** không ghi đè khóa `SAVE_KEY` của người chơi.
  4. Mọi dữ liệu hiển thị do người dùng nhập phải escape qua `escapeMarkup()` trong `src/wardrobe.js`.
  5. Mọi thay đổi số quái Ngoại Vực/Linh Giới, cấu trúc map hoặc logic core cần chạy kiểm chứng:
     - `node --check <file>`
     - `node --experimental-vm-modules scripts/smoke-test.mjs` (yêu cầu **27/27 suite PASS** ở 3.7).
  6. Giao tiếp và nhãn hiển thị trong game giữ đúng văn phong **tiếng Việt cổ phong / tu tiên**.

## 3.7 — Thiên Lộ Phi Thăng
- `QUEST_CHAIN` giữ 7 nhiệm vụ cũ và nối 13 nhiệm vụ theo dữ liệu `FRONTIER`/`SPIRIT_REALM`. `advanceQuestProgress` kiểm tra loại quái và đúng `targetZone`; `world.completeQuest` thưởng và lưu ngay, `world.startAutoQuest` bật hành trình tự động riêng.
- `weaponLevels.js` định nghĩa `FORGE_MATERIALS`, `FORGE_RECIPES`, `forgeBossRewards`, `getForgeStatus`, `forgeWeaponLevel`, `normalizeWeaponEvolution`. `profile.weaponEvolution` lưu cấp cao nhất đã rèn theo binh khí. Map cũ giữ ngoại hình đã mở khi migrate, save mới khởi tạo đối tượng rỗng.
- Boss Ngoại Vực/Linh Giới thưởng nguyên liệu rèn, tự nhặt. Vạn Binh Các hiển thị vật liệu, số lượng, nguồn rơi và trạng thái nút rèn; Túi Đồ hiển thị vật liệu như stackable item. Hình thái Lv.6–10 tiếp tục dùng sprite/VFX cũ, không buff chỉ số.
- Phiên bản thử chạy cổng 4271 để không ghi đè dữ liệu localStorage của bản 4189. Khi đưa vào bản cũ dùng cổng 4189 có chủ đích, migration sẽ chạy khi load save.

## 3.8 — Vạn Kiếm Quy Nguyên
- `MOUNTS` gồm 10 Phi Kiếm; 6 ID, chi phí, SPD/HP/ATK/CRIT cũ giữ nguyên, cấu trúc `profile.mounts` không đổi. `void` là U Minh Đoạt Hồn Kiếm (tên trước: Hư Không Đế Kiếm), thêm `taiat`, `huyetsat`, `langvan`, `quynguyen`.
- `assets/flight-swords-v38/`: atlas gốc và atlas chuẩn hóa 5×2 × 48 px RGBA; `icons/` là icon sạch, `effects/` tách hiệu ứng; `atlas-manifest.json` chứa rect theo tọa độ web/Unity. Script tái tạo: `scripts/prepare-flight-swords-v38.ps1`.
- `flightSwords.js`: preload icon atlas + effect atlas riêng, `drawBlade` xoay nguồn NE về ngang, `drawFlyingSword` lật X theo hướng bay, `drawFlightAuraSprite` chạy layer VFX riêng. `makeFlightTrail`/`enqueueFlightTrail` giới hạn tối đa 10 đoạn hiệu ứng, không động đến sát thương/chỉ số. `World.emitMountedFlightTrail` dùng khi đi, dash, đánh thường, thi triển kỹ năng.
- `itemArt.getMountIconUrl` trả đường dẫn PNG sạch; `modals.js` cập nhật số lượng động, giữ bố cục cũ. Cần refresh trình duyệt sau khi cập nhật code. Phiên bản giữ cổng 4271 và khóa save 3.7.

## 3.9 — Thập Đại Vũ Dực
- WINGS giữ sáu ID và cơ chế cũ, thêm bốn ID huyetsat/moon/starlight/chaos; cấu trúc save không đổi.
- assets/wings-v39 chứa nguồn, atlas icon/aura/composite 5x2, 64px, PNG lẻ và hướng dẫn Unity. src/wingVfx.js quản lý hiệu ứng tách lớp, đập cánh, trail, tối đa 7 pulse; world.js phát pulse khi di chuyển, lướt, đánh, dùng kỹ năng và nâng cấp.
- UI Vũ Dực hiển thị 10 loại, icon sạch 66px, sửa giá hiển thị cho khớp upgradeWing và khóa Lv10.

## 3.9.1 — HUD cổ phong
- Layer CSS gameplay riêng `styles/hud-classic.css`; không thay đổi asset/icon. Điều chỉnh portrait 720×1280 và mobile 360×640: khung đồng/ngọc 2–3px, nút admin icon, minimap clip, 7 tab đủ ngang, kỹ năng 4 cột.
- `fieldLabels.js` xử lý chỉ hiển thị: ưu tiên tên người chơi, boss/target, pickup; cap tổng 4 loot labels, reserve actor silhouette, tránh giao nhau và HUD, stroke chữ. `main.js` đo vùng HUD bằng ResizeObserver và định dạng Tu Vi/Linh Ngọc.
- Smoke-test 29 nhóm; cú pháp JS đạt. Không đổi cấu trúc save, các khóa localStorage hoặc công thức gameplay.

## 3.9.2 — HUD cổ phong & icon hành động
- assets/ui/hud-v392: atlas RGBA 192×96, 8 icon riêng 48×48, giữ file nguồn.
- styles/hud-ornate.css: khung đồng/ngọc, bố trí chân dung/vitals trái, tiện ích giữa, minimap phải.
- index.html, src/main.js, src/sprites.js: giữ chức năng cũ, thêm nút mở túi đồ, render chân dung từ sprite; không sửa schema hoặc logic save.
- hud-preview.html dùng scripts/hud-preview.js hoàn toàn độc lập với game và hồ sơ. Tạo lại bằng node scripts/build-hud-preview.mjs.

## 3.9.3 — Va chạm walk/fly
- src/collision.js: CollisionField (spatial index, AABB/circle, swept movement, slide, nearest legal landing, bounds).
- src/navigation.js: A* dùng cùng CollisionField theo mode; không dùng collider combat hoặc thay schema save.
- src/terrainColliders.js: footprint masks của map village/pine/peak đồng bộ phép lặp/lật ngang của ảnh; src/settlementArt.js, src/frontierVisuals.js và src/garden.js đánh dấu flyPassable theo loại vật cản.
- src/world.js: luồng di chuyển thực, đồng bộ trạng thái mount, hạ cánh, spawn hợp lệ, reset route, khóa cổng vừa đến nếu sát trigger. src/data.js: chỉnh vị trí marker bị che bởi mask (không đổi đích đến).
- scripts/collision-test.mjs: profile test trong RAM, kiểm tra phím, slide, bounds, hạ cánh, A*, hai cổng Trang Viên, 12 luống, cầu/bậc thang và 74 cổng ở 31 map.
