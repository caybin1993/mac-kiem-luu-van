# Mặc Kiếm Studio — Giai đoạn 4.6 & 4.7: Hội thoại NPC, Quest Graph & Cầu nối Slicer → Hoạt ảnh

## 1. Cầu nối 1-click từ Cắt Atlas sang Hoạt ảnh (4.7)
- Trong **Cắt Atlas / Sprite** (`studio/slicer.html`), ở chế độ **Lưới đều**, khi đã chọn ≥ 1 ô, nút **`✦ Tạo hoạt ảnh (1-click)`** sẽ chuyển thẳng ảnh nguồn, số cột/hàng, thứ tự khung hình và tên sang `/studio/combat.html?view=animation&fromSlicer=1&...`.
- Trang **Hoạt ảnh** (`studio/combat.js`) kiểm tra hợp lệ toàn bộ tham số, tự tạo hoạt ảnh `studio_*` mới trong bản nháp (chưa ghi đè file cho tới khi bạn bấm **Lưu bản nháp**), gán khung cho `idle`/`move`/`attack`/`cast` và mở ngay khung xem trước động.

## 2. Hội thoại NPC phân nhánh & Quest Graph (4.6)
- Schema tùy chọn `project.content.dialogues` (tương thích ngược với bản nháp cũ):
  - `{ id, name, npcName, startNodeId, nodes: { [nodeId]: { id, text, choices: [{ label, next, action, questId }] } } }`.
  - Hỗ trợ `action`: `''` (chuyển node), `'acceptQuest'` (nhận nhiệm vụ), `'claimQuest'` (trả / nhận thưởng nhiệm vụ), `'openShop'` (mở cửa hàng).
  - Kiểm tra chặt chẽ trong `validateContent()`: node mở đầu tồn tại, mọi `next` tồn tại (hoặc `''` kết thúc), mọi `questId` tồn tại trong `content.quests`.
- **Hội thoại NPC** (`studio/content.html?view=dialogues`): tạo/sửa node, phân nhánh tối đa 6 lựa chọn/node, kèm khung **Chạy thử hội thoại trực tiếp**.
- **Sơ đồ Nhiệm vụ / Quest Graph** (`studio/content.html?view=questGraph`): vẽ SVG có hướng theo độ sâu `prerequisite`, gắn nhãn các hội thoại NPC liên kết, bấm trực tiếp vào node để mở chỉnh sửa nhiệm vụ hoặc hội thoại.
- **Phòng chạy thử sandbox** (`studio/preview.js`): khi có cây hội thoại, mục **Hội thoại NPC** cho phép nói chuyện phân nhánh, nhận và trả nhiệm vụ Studio thật trong bộ nhớ.

## Kiểm thử
- `node --experimental-vm-modules scripts/studio-world-test.mjs`
- `node scripts/studio-dashboard-test.mjs`
- `node scripts/studio-api-test.mjs`
- `node --experimental-vm-modules scripts/smoke-test.mjs`
- `node --experimental-vm-modules scripts/collision-test.mjs`
