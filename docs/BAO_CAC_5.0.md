# 29/12/2026 — Bảo Các Tiên Phẩm

- Lối vào nhanh trên HUD và Danh mục, giữ nguyên thanh điều hướng Sự kiện. Khung ngọc kim, bố cục tự thích ứng dọc/ngang.
- 6 ngoại trang gốc mới (3 phi kiếm, 3 vũ dực), atlas RGBA và 6 ảnh riêng 384×384 trong assets/bao-cac. Render phi kiếm theo góc ngự kiếm, cánh theo hai nửa vỗ cánh; VFX và chỉ số nền giữ nguyên.
- Tiền tệ riêng **Tiên Ngọc** (ví `baoCac.balance`, schema version 2, ban đầu 0); giá thử nghiệm phi kiếm 800/1200/1800, vũ dực 900/1400/2000 Tiên Ngọc. Không dùng Linh Ngọc/Nguyên Bảo, không đổi tiền từ hai ví đó. Giữ nguyên các ngoại trang đã mua từ schema version 1; không tự cộng tiền.
- Nút Nạp trong Bảo Các: 4 gói thử 500/1200/2500/6000 Tiên Ngọc, xác nhận nạp, lịch sử 12 giao dịch gần nhất (hiển thị 4). Không đặt giá VNĐ hoặc thu tiền thật. Chỉ Admin Test localhost và sandbox Studio có thể nạp thử/mua thử; hồ sơ cloud và ngoài môi trường test bị chặn. Sandbox không ghi save thường.
- Xác nhận mua, không mua trùng, thay/ẩn ngoại trang, rollback ví và sở hữu khi lưu lỗi. Nếu chưa trang bị vật phẩm gốc, lựa chọn ngoại trang chờ áp dụng.
- Không đổi danh mục 10 phi kiếm/10 vũ dực gốc, không cộng sức mạnh. Nạp thật tương lai phải có cổng thanh toán được duyệt, webhook xác minh chữ ký, idempotency theo mã giao dịch, sổ cái và ví server-side theo tài khoản, giao dịch mua nguyên tử; không tin số dư do client gửi. Không mở giao dịch cho hồ sơ cloud; chưa nối hệ thống xác thực giao dịch server hay đồng bộ diện mạo mới nhiều client.
- Kiểm thử: scripts/bao-cac-test.mjs và smoke-test.mjs, giữ nguyên cấu trúc local 5280.

## Điều hướng ngoại trang nhân vật

- Nút **Đến ô Ngoại trang** mở bộ sưu tập và cuộn tới đúng món đang xem trong Bảo Các. Người chơi chọn **Mặc vào ô** để áp dụng. Nút **Đến Bảo Các** đưa người chơi về đúng món đã mở từ cửa hàng.
- Lựa chọn điều hướng nằm trong phiên chơi và được dùng một lần khi mở bảng đích. Dữ liệu lưu ví và ngoại trang dùng cấu trúc hiện có.
- Kiểm tra xem trước, nạp thử, mua, mặc, tháo và quay về món đã chọn bằng hai phiên Chromium tạm ở 390 × 844 và 844 × 390. Cả hai lượt dùng phòng thử Studio local.
