# Dấu ấn địa danh và địa hình — Mặc Kiếm 5.0

## Nội dung
- 48 sprite PNG RGBA 192×192 nguyên bản trong assets/props/map-signatures, tổng khoảng 2,55 MB; mỗi địa danh có tên và tạo hình riêng trong src/mapSignatureArt.js.
- 29 map địa hình liền mạch dùng vật thể đứng trên các điểm va chạm có sẵn, bố trí tại vùng đường vào, trung tâm và săn Boss; 19 map vẽ sẵn hoặc đặc biệt giữ ảnh nền cũ, thêm dấu ấn thấp ở các vị trí trống.
- Điều chỉnh cụm cảnh vật không đối xứng, kích cỡ khác nhau, bổ sung đá vụn, rêu, mảnh tinh thể, cỏ và viền đường theo chủ đề.
- GameWorld sắp xếp lớp vật thể đứng mới theo tọa độ chân; có culling, nạp ảnh theo map và cache ảnh giới hạn 8 mục. Giữ nguyên lớp nền và vật thể cũ khác.
- World Editor dùng cùng logic chọn điểm, cùng sprite, hiển thị tên dấu ấn và thư viện tài nguyên để đặt thủ công. Đổi nền tùy chỉnh hoặc chế độ thay collision có thể vô hiệu cảnh vật tự động.
- Không đổi ID, hình học collision, cổng, quái, Boss, chỉ số và save. Không sửa world.json nháp hoặc phát hành online.

## Nguồn
Ba atlas gốc trong .studio-data/map-repaint-source/signature-{1,2,3}-original.png. Script scripts/build-map-signatures.ps1 dùng để dựng 48 sprite trong suốt.

## Kiểm thử
- PASS scripts/seamless-terrain-test.mjs: 48 PNG riêng, 29 map vật thể đứng, 19 map trang trí nền, 133 điểm hợp lệ; 48 map, 29 layout khác nhau, 38 khu Boss, 110 đường cổng, cache ổn định, không ghi save.
- Studio local đã nhận 48 asset và không có lỗi console trong lần kiểm tra trang World Editor; node --check studio/world.js sau chỉnh sửa cuối.
- Chưa xác nhận kết quả nhóm smoke-test, studio-world-test và collision-test riêng trong lượt này vì kết quả bị chặn do cảnh báo telemetry; chưa đo FPS điện thoại thật.
- Đây là lớp cảnh vật riêng, không phải 48 tranh nền mới vẽ tay toàn bộ. Các map có nguồn cũ vẫn giữ bố cục gốc.