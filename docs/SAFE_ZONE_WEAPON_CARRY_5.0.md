# Đeo binh khí trong khu an toàn — 27/12/2026

- `src/sprites.js`: tư thế cố định sau vai/lưng/hông cho cả 13 hệ binh khí, lật X, tôn trọng bob và mount offset, loại bỏ hiệu ứng bay/glow khi đeo. Kiếm/đao hướng chuôi lên vai; các pháp khí và vũ khí dài có kích thước/điểm neo phù hợp. Áp dụng cho binh khí đang chọn, không phải cả hai ô Song Binh cùng lúc.
- `src/world.js`: tự chọn tư thế theo khu an toàn (gồm Trang Viên), không áp dụng đấu trường/phó bản chiến đấu hoặc khi thực sự tung chiêu. Người chơi khác hiển thị theo cùng quy tắc cục bộ, không đổi giao thức mạng.
- `src/studioContentRuntime.js`, `src/studioCombatRuntime.js`: thêm lớp trước/sau thân cho nhân vật dùng hoạt ảnh Studio tùy chỉnh; không can thiệp động tác hoặc sát thương.
- `scripts/smoke-test.mjs`: hồi thành, vùng chiến đấu, Trang Viên, X-mirror, cả 13 hệ và không glow khi đeo. Smoke-test PASS; node --check bốn module PASS; local-run, lab, vfx-world PASS. Thử thực tế nút Hồi Thành từ Vụ Trà Bình đến Làng Thê Hà và giao diện làng. Chưa kiểm thử trực quan đủ 13 loại hay nhiều client online.
- Không đổi save, collider, chỉ số, cơ chế ngự kiếm hoặc deploy.
