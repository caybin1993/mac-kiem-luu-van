# Trau chuốt HUD dưới — 27/12/2026

- File: `styles/hud-bottom-polish.css` và `index.html` (nạp CSS và bỏ ký hiệu trang trí trước Tuyệt kỹ để tránh cắt chữ). Không sửa JavaScript gameplay, dữ liệu, save hoặc tài nguyên gốc.
- Khung ngọc bích/đồng cổ đồng bộ HUD phía trên; bề mặt phân bậc, icon pixel cũ và ô chiêu giữ ảnh gốc. Phân biệt chiêu thường, tuyệt kỹ theo phẩm, khóa, ô trống, thiếu MP, ngắm và hồi chiêu. Thanh Song Binh, thao tác nhanh, chat, kỹ năng bổ trợ, Đạp Vân/Công và 7 tab dưới được đồng bộ.
- Kiểm thử sandbox nháp 20: mở 10 ô, đổi Song Binh, bấm chiêu (cooldown thực tế 2.2 giây), Đạp Vân, Đả Tọa, mở Ngự Kiếm & Vũ Dực, Túi Đồ và Gán kỹ năng. Smoke-test và node --check src/main.js PASS.
- Chrome headless bị lỗi GPU khi chạy hud-layout-test.mjs. Dùng cùng fixture trong trình duyệt GUI để so sánh 8 viewport với CSS cũ. Bản cuối không tràn nút hoặc cắt chữ trong các nút được đo; 320x568, 360x640, 390x844 dọc không lỗi. Còn cảnh báo có trước: HUD trên 124px so với ngưỡng 123px ở 1440x900 và 720x1280; HUD trên 128/134px ở hai khung ngang; đặc biệt 667x375 còn vùng chơi 51px, đã cải thiện từ 24px nhưng chưa đạt 75px. Không gọi đây là full pass layout. Chưa kiểm tra thiết bị điện thoại thật.
- Không deploy GitHub/Firebase.
