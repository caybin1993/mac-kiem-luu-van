# Mặc Kiếm Studio — Giai đoạn 4.3: Cắt Atlas & Sprite + Đồng bộ Studio

Đường dẫn: `http://127.0.0.1:5280/studio/slicer.html`. Mở từ Tổng quan (`Cắt Atlas / Sprite`), thanh điều hướng trên mọi trình biên tập Studio, hoặc nút **Cắt thành sprite** trong chi tiết ảnh của **Kho tài nguyên**.

## Thay đổi chính
1. **Đồng bộ điều hướng & tên vật phẩm**
   - Thêm liên kết **Cắt Atlas** và **Phòng kiểm thử** vào thanh điều hướng `studio-nav` trên `studio/index.html`, `studio/combat.html`, `studio/content.html`, và `studio/lab.html`.
   - Cập nhật nhãn cũ `World Editor` tại `game-ops.html` và `start-studio.bat` thành `Mặc Kiếm Studio 5.0`.
   - Hợp nhất `STUDIO_LOOT_ITEMS` trong `src/studioWorldModel.js` thành re-export của `STOCK_ITEMS` từ `src/studioContentModel.js` (khớp tên gốc trong `src/data.js`).

2. **Trình cắt Atlas & Sprite**
   - Model thuần: `src/studioSlicerModel.js` (cắt lưới đều hỗ trợ lề/khe, chọn vùng tự do có clamp biên, cắt sát viền trong suốt theo ngưỡng alpha, phát hiện ô trống, tự đoán lưới từ tên file như `*_4x4.png`, giới hạn tối đa 64 ảnh mỗi lượt).
   - Giao diện: `studio/slicer.html`, `studio/slicer.css`, `studio/slicer.js`.
   - Hiển thị pixel-art sắc nét (`imageSmoothingEnabled = false`), nền bàn cờ/tối/sáng, zoom, xem trước gốc vs sau trim, tải lẻ từng PNG, hoặc lưu hàng loạt thật vào `assets/studio/` qua API `/api/studio/upload` (SHA-256 chống trùng) và `/api/studio/asset-meta` (gắn tên hiển thị & thẻ).
   - Không sửa đổi bất kỳ ảnh gốc nào trong `assets/`; ảnh mới được dùng ngay trong **World Editor**, **Combat Editor** và **Content Editor**.

## Kiểm thử
```powershell
node scripts/studio-slicer-test.mjs
node scripts/studio-api-test.mjs
node scripts/studio-dashboard-test.mjs
node scripts/studio-lab-test.mjs
node --experimental-vm-modules scripts/studio-world-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
node --experimental-vm-modules scripts/collision-test.mjs
```

## Giới hạn hiện tại
- Chưa có chế độ tự tách đảo pixel (connected components) hoặc xuất JSON atlas metadata/animation clip trực tiếp từ Slicer (có thể nối với Animation Editor ở mốc sau).
- Mỗi lượt lưu tối đa 64 ảnh PNG để tránh treo trình duyệt.
