# Địa đồ minh họa Tứ Giới

Mỗi giới có một tranh phong cảnh gốc, dùng cho địa đồ tổng quan (không thay đổi địa hình chơi thật). 45 địa danh từ bản nháp hiện tại đặt trên ảnh bằng tọa độ phần trăm, gồm Phàm Giới 20, Ngoại Vực 12, Linh Giới 10, Ma Giới 3. Bản đồ bổ sung tự xuất hiện trong hàng mở rộng của giới tương ứng, không bỏ sót ID.

- Game → Bản Đồ: mặc định mở địa đồ của giới hiện tại; chuyển 4 tab giới. Chạm một lần vào địa danh sẽ dịch chuyển và đóng bảng. Điểm hiện tại, vùng an toàn, boss, nhiệm vụ và các đường cổng thật vẫn hiển thị. Khung gỗ ánh đồng bao quanh tranh, không còn bảng chi tiết, nút xác nhận hoặc danh sách trùng lặp.
- Hàng tiện ích nhỏ dưới tranh giữ Tứ Giới, Khu Vực, Phó Bản (các độ khó và boss/tháp), Thời Tiết. Chạm Cổ Mộ chạy hàm vào phó bản thường; Lôi Đài mở chọn đối thủ thay vì tự tiêu hao vé hoặc tải bản đồ rỗng. Studio vẫn chọn map để chỉnh sửa, không dịch chuyển nhân vật.
- Studio → Quy hoạch Tứ Giới: cùng map minh họa, chọn địa danh rồi mở chỉnh sửa/chạy thử.
- Tranh minh họa: `assets/realm-atlas/` (4 PNG gốc mới; không sao chép tài nguyên game tham khảo). `src/realmAtlas.js`, `styles/realm-atlas.css` chỉ xử lý atlas, không đổi gameplay.
- Các cảnh giới, tỷ lệ rơi, chỉ số, cổng vật lý và save không thay đổi. Ma Giới thuộc bản nháp 12; muốn thấy đủ 45 map phải chọn Chạy bản nháp Studio, không phải nguồn game gốc.
- Bản Admin Test giờ không tự mở panel toàn màn hình khi vào game; nút Test/F8 vẫn hoạt động.
