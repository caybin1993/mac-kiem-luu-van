# Mặc Kiếm Studio — Giai đoạn 4.4 & 4.5: Loot nâng cao & Timeline nhiều hit

## 1. Bảng rơi nâng cao (Weighted Pool, Pity & Điều kiện)
Schema `z.loot` (tương thích ngược với bảng rơi cũ):
- `modes`: `{ map: 'independent' | 'weighted', monsters: { [monsterId]: 'independent' | 'weighted' } }`.
  - **`independent`**: mỗi món roll `%` độc lập như trước (có hỗ trợ Pity, giới hạn ngày, điều kiện).
  - **`weighted`**: mỗi lượt hạ chọn **tối đa 1 món** đủ điều kiện theo trọng số `weight` (mặc định dùng `chance` nếu chưa đặt), trừ khi một món chạm ngưỡng `pity` bảo hiểm thì ưu tiên rơi món đó.
- Trường tùy chọn trên từng dòng rơi:
  - `weight` (`0–10000`): trọng số khi bật chế độ Trọng số.
  - `pity` (`0–10000`, `0` = tắt): số lượt hạ liên tiếp chưa rơi để bảo hiểm rơi 100%, tự reset về 0 sau khi rơi.
  - `dailyCap` (`0–9999`, `0` = không giới hạn): giới hạn số lượng rơi mỗi ngày (reset theo ngày giờ Việt Nam).
  - `minRealm` (`0–14`): cảnh giới tối thiểu.
  - `weather` (`''` hoặc ID trong `WEATHER_CYCLE`).
  - `timeOfDay` (`''` | `'day'` | `'night'`).
  - `firstKillOnly` (`boolean`): chỉ rơi ở lần đầu hạ mẫu quái đó.
- Nơi cấu hình & mô phỏng:
  - **Nội dung & kinh tế → Bảng rơi** (`studio/content.html?view=loot`): chọn chế độ `Độc lập / Trọng số` và mở mục `Điều kiện nâng cao` dưới từng dòng.
  - **Phòng kiểm thử → Mô phỏng vật phẩm rơi** (`studio/lab.html?view=economy`): chọn cảnh giới, thời tiết, ngày/đêm, lần đầu hạ, seed 32-bit, xem số lần **Pity** và xuất CSV.
  - **GameWorld sandbox** (`src/world.js`): truyền đầy đủ ngữ cảnh cảnh giới/thời tiết/ngày-đêm/lần đầu hạ và bộ đếm tạm trong bộ nhớ (không ghi save người chơi).

## 2. Skill / VFX Timeline nhiều hit
- Trường tùy chọn `skill.timeline` (0–8 hit) trên kỹ năng Studio (`combat.skills[id]`):
  - `{ at (0–10s), power (0.05–20), radius (5–400), offsetX (-300..300), offsetY (-300..300), effect, color }`.
  - Nếu không có `timeline`, kỹ năng giữ nguyên hành vi 1 hit ở mốc `windup`.
- Chỉnh trực tiếp ở **Biên tập chiến đấu → Kỹ năng** (`studio/combat.html?view=skill`): khung **Dòng thời gian VFX nhiều hit** dưới canvas; canvas hiển thị các vạch mốc màu của từng hit trên thanh timeline và phát đúng hiệu ứng từng hit theo tọa độ lệch xoay theo hướng thi triển.
- Runtime (`src/studioCombatRuntime.js`): hỗ trợ cả **người chơi** và **yêu quái/Boss** thi triển nhiều hit đúng mốc thời gian trong sandbox; tự hủy nếu người thi triển bị hạ.

## Kiểm thử
- `node --experimental-vm-modules scripts/studio-world-test.mjs`
- `node scripts/studio-lab-test.mjs`
- `node scripts/studio-api-test.mjs`
- `node --experimental-vm-modules scripts/smoke-test.mjs`
- `node --experimental-vm-modules scripts/collision-test.mjs`
