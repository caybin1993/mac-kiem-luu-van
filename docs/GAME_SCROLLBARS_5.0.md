# Thanh cuộn cổ phong — 27/12/2026

- `styles/game-scrollbars.css` và `index.html`: đồng bộ thanh cuộn ngang/dọc trong màn game, bao gồm modal chức năng, danh sách, túi đồ, bản đồ và chat. Nền mực ngọc, viền đồng, tay kéo xanh ngọc phân bậc, hover/active nổi rõ; bỏ nút mũi tên mặc định của Chromium. Không đổi tràn/chiều cao hoặc logic cuộn; giữ cơ chế cuộn gốc. Firefox có scrollbar-color/width dự phòng; giữ giao diện hệ điều hành trong chế độ forced-colors.
- Xem thực tế Vạn Binh Các trên trình duyệt: thanh kéo 10px màu ngọc bích, track tối, vùng nội dung cao 814px/khung 577px; không còn nền trắng. Chưa kiểm thử kéo bằng chuột/chạm trên điện thoại thật; thử mở Tàng Kinh Các bị gián đoạn vì cửa sổ đóng giữa các thao tác.
- node --check src/main.js và smoke-test PASS. Không cập nhật online.
