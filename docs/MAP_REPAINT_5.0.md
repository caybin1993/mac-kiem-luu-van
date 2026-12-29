# Biệt cảnh Phàm Giới — 29/12/2026

Đợt 1: vẽ riêng 8 bản đồ đang dùng chung ảnh địa hình. Các ảnh gốc tạo riêng cho game, phong cách pixel art 16-bit, phối cảnh nhìn từ trên xuống, không chữ và không nhân vật.

| ID | Bản đồ | Chủ đề |
|---|---|---|
| marsh | Thoa Y Trạch | Đầm lầy, liễu cổ, lau sậy, nước xanh ngọc |
| gorge | Nghịch Lưu Hạp | Hẻm đá, nước cuộn, miếu thủy long |
| echo | Hồi Thanh Động | Hang tinh thạch xanh lam, cổ trận |
| ink | Trầm Mặc Quật | Hắc thạch, tinh thể tím, phù ấn |
| mine | Phong Sa Khoáng Tỉnh | Mỏ sa thạch, quặng vàng đồng |
| heart | Ngẫu Tâm Quật | Hang ngọc, tinh thể hồng, pháp trận sen |
| frost | Hàn Nguyệt Cốc | Tuyết, vách băng, nguyệt quang |
| ember | Xích Viêm Sơn | Dung nham, đá bazan, hỏa trận |

Ảnh 768×1024, PNG, trong `assets/maps/repaint/`; tổng khoảng 8,3 MiB. Game nạp theo map và giữ tối đa 3 ảnh trong cache; khi tải chưa xong dùng nền cũ. Studio và atlas dùng cùng tài nguyên. Bản nháp có ảnh riêng vẫn giữ quyền ưu tiên. Không sửa ID, kích thước, cổng, vật cản hay dữ liệu người chơi.

Đây là nâng cấp **hình nền tile** theo địa hình kế thừa, chưa thay toàn bộ topology và không phải ảnh vẽ liền mạch cho toàn bộ map. Các collider vẫn giữ nguyên nên sự khớp hình và vật cản cần tiếp tục kiểm tra bằng chơi thử khi thay bố cục.

Tạo lại ảnh: `node scripts/build-map-repaints.mjs .studio-data/map-repaint-source` (ảnh nguồn lưu local). Kiểm thử: `node --experimental-vm-modules scripts/map-repaint-test.mjs`, `scripts/studio-world-test.mjs`, `scripts/collision-test.mjs`, `scripts/smoke-test.mjs` với cùng cờ VM; đều đạt trong đợt kiểm tra. World Editor trực tiếp đã hiển thị Xích Viêm Sơn, không thấy lỗi console lúc kiểm tra. Chưa đo FPS trên thiết bị thật. Không triển khai online.
