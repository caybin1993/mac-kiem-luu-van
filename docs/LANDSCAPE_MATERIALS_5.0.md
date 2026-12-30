# Chất liệu bản đồ pixel-art — 29/12/2026

## Tài nguyên nguyên bản
- 16 chất liệu mặt đất: cỏ, trúc, cánh hoa, đầm, hang, hắc thạch, cát, băng, dung nham, gạch ngọc, gạch cổ, ngọc thiên cung, tinh tú, gạch biển, huyết sa, đá ma vực.
- 16 sprite RGBA cây, tinh thể, đá, trụ và đèn trang trí; mỗi ảnh 192×192, có điểm gốc gần chân, được cắt từ atlas nguyên bản.
- Hai atlas 768×768 được tải khi map cần, tổng khoảng 2,4 MB. Ảnh rời nằm ở `assets/terrain/realm-materials/` và `assets/props/realm-materials/` để dùng trong kho Studio. Tệp nguồn ở `.studio-data/map-repaint-source/`; có thể dựng lại bằng `scripts/build-landscape-materials.ps1`.

## Tích hợp
`src/landscapeMaterials.js` chọn nền, đường và sprite theo chủ đề, không thay đổi hình học. `src/seamlessTerrain.js` ghép mặt nền và vật thể vào canvas bản đồ, lưu cache và chỉ dựng lại khi tài nguyên tải xong. `src/world.js` và `studio/world.js` dùng cùng renderer. Các ảnh bản đồ đã vẽ riêng, thành trấn và map đặc biệt giữ nguyên. Các texture nhỏ được lặp liền mí; bố cục tổng thể không lặp map nguyên cảnh.

Đài Ấn Tịch Dương dùng nền gạch ngọc rêu, đường ngọc sáng và trụ ấn. Rừng, hang, băng, địa hình ma giới dùng chất liệu riêng. Sprite tự sinh vẫn giữ nguyên các vị trí và bán kính vật cản trước đó; đặt sprite thủ công trong Studio tiếp tục dùng quy tắc lớp trang trí/collider hiện có.

## Kiểm tra
- `node --check`, `scripts/seamless-terrain-test.mjs`, `scripts/studio-world-test.mjs`, `scripts/collision-test.mjs`, `scripts/smoke-test.mjs`.
- Chạy thử trực tiếp Đài Ấn Tịch Dương với hồ sơ thử trên trình duyệt local, không ghi tiến trình. Chưa đo FPS trên điện thoại thật.
- Không chỉnh dữ liệu quái, Boss, cổng, save, không triển khai online.
