# Nhật ký chỉnh đường bản đồ 5.0

Trong src/seamlessTerrain.js, trục chính nối điểm vào với bãi boss hoặc điểm dịch vụ xa nhất. Các cổng và NPC nối vào đoạn gần nhất đã có bằng nhánh hẹp hơn, có bo cong. Các lớp màu được tô theo toàn mạng, sau đó phủ vân vật liệu của từng map qua mặt nạ chung. Bản đồ thu nhỏ dùng cùng bố cục. Cây, đá và hồ sinh theo hành lang đường mới để chừa lối.

Áp dụng cho 29 bản đồ dùng cảnh quan sinh tự động. Các nền vẽ sẵn giữ nguyên. Kiểm thử địa hình chạy qua 48 bản đồ, xác nhận 110 tuyến cổng, 38 bãi boss và không ghi save. Xem Linh Lộ Cốc trên 390 × 844 và 844 × 390, Hải Kính Lưu Ly trên 844 × 390 trong Chromium local. Ảnh nằm cùng tài liệu.

## Kiểm tra điểm đến
Chạy bài kiểm tra với --base và với bản nháp Studio hiện có. Bản gốc có 25 map sinh đường, vệt đường nối 66 cổng, 2 NPC và 23 đài boss. Bản nháp có 29 map sinh đường, vệt đường nối 81 cổng, 31 NPC và 28 đài boss. Bộ tìm đường đi bộ của bản gốc tới được 112 cổng, 33 NPC và 32 đài. Bản nháp tới được 131 cổng, 78 NPC và 38 đài. Kiểm tra hình trên Chromium dọc và ngang tại cổng Vụ Trà Bình và đài boss ở Linh Lộ Cốc, cùng NPC Huyết Giáp Hiệu Úy ở Ma Môn Quan. Không ghi save.
