# 30/12/2026 — Khôi phục nền bản đồ Tứ Giới

## Nguyên nhân

Cả 4 file PNG gốc trong `assets/realm-atlas/` vẫn còn, 1024 × 1536. CSS `background-image:var(--realm-art)` nhận URL tương đối `assets/realm-atlas/...` từ thuộc tính style. Trình duyệt phân giải URL khi dùng biến tại stylesheet `styles/realm-atlas.css`, thành `/styles/assets/realm-atlas/...` (không tồn tại). Kiểm thử trình duyệt có lớp đối chứng xác nhận trực tiếp URL sai. Đây không phải lỗi nội dung bản đồ hoặc thiếu file.

## Sửa

- `src/realmAtlas.js`: dùng thẻ ảnh thật với đường dẫn tuyệt đối theo gốc máy chủ `/assets/realm-atlas/...`, phù hợp cả game và Studio.
- `styles/realm-atlas.css`: ảnh ở lớp 0, tuyến đường lớp 1, địa danh lớp 2 trở lên; ảnh không nhận thao tác, giữ kích thước vùng minh họa và không ảnh hưởng hàng bản đồ mở rộng.
- Thay phiên bản cache của các module/CSS liên quan trong game và Studio.
- Không chỉnh sửa bốn ảnh gốc, ID bản đồ, vị trí địa danh, dữ liệu cổng, dịch chuyển, va chạm, save hoặc backend.

## Kiểm thử

- `scripts/realm-atlas-test.mjs`: giữ 48 địa danh, các tuyến và thao tác đặc biệt.
- `scripts/realm-atlas-image-test.mjs`: Edge headless với máy chủ HTTP kiểm thử độc lập; kiểm tra ảnh tải đúng kích thước, xếp lớp, căn khớp và nút địa danh bấm được ở cả đường dẫn game và Studio.
- Phiên chơi trên cổng 5280 chưa kiểm tra trực tiếp vì kết nối local từ tiến trình kiểm thử hiện không phản hồi. Không tự dừng hoặc thay thế máy chủ đang chạy.
