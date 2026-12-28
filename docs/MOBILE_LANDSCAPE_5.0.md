# Chế độ màn ngang điện thoại

- Tự nhận viewport ngang có chiều rộng từ 400px và chiều cao tối đa 600px; không ghi đè lựa chọn camera trong save/localStorage. Màn dọc trở lại lựa chọn dọc; chế độ ngang desktop vẫn giữ nguyên.
- Canvas phủ toàn vùng nhìn thấy, HUD nhân vật trái trên, bản đồ nhỏ phải trên, thao tác trái dưới, kỹ năng phải dưới, 7 tab giữa dưới. Vùng giữa dùng cho chiến đấu; chat mở theo yêu cầu và giới hạn kích thước.
- `src/displayLayout.js`, `src/main.js`, `src/skillAimControls.js`, `src/modals.js`, `styles/mobile-landscape.css`, `index.html`. Hủy joystick và kéo ngắm đang diễn ra khi đổi hướng; không thay đổi chiến đấu, save, mạng hoặc dữ liệu game.
- Kiểm thử: `node scripts/mobile-landscape-test.mjs`, `node scripts/skill-aim-controls-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`; kiểm tra trực quan trình duyệt 640×213, 844×380 và 391×844. Test HUD headless cũ không chạy được do tiến trình GPU Chrome bị lỗi trong môi trường này, cần thử lại trên máy thật.
- Bản local 5280, không triển khai GitHub/Firebase. Cần kiểm tra trên điện thoại vật lý, gồm vùng khuyết màn hình, thanh trình duyệt và đa điểm chạm.

## Bổ sung đồng bộ màn đăng nhập ngang (28/12/2026)

- Khởi tạo chế độ hiển thị trước khi preload và đăng nhập; một bộ lắng nghe đổi kích thước/hướng màn hình dùng chung cả màn mở đầu lẫn gameplay. Không lưu đè lựa chọn góc nhìn khi điện thoại xoay.
- `styles/onboarding-landscape.css`: bố cục logo và nút vào game hai bên; đăng nhập/đăng ký/đổi mật khẩu ở khung giữa; tạo nhân vật hai cột (6 ngoại hình, 13 binh khí), phần nội dung cuộn riêng và nút xác nhận luôn ở chân khung. Giữ ảnh nền, logo, nút ảnh ngọc đồng và nội dung cũ.
- `index.html`: thêm stylesheet, đổi phiên bản cache của module khởi động.
- `scripts/onboarding-layout-test.mjs`: 42 trường hợp hình học (6 trạng thái × 7 kích thước); tất cả đạt trên trình duyệt thật qua fixture không lưu save, gồm 640×200, 667×260, 844×390, 932×430, 1280×720, 360×640, 390×844. Chrome headless bị lỗi GPU của môi trường; chạy fixture qua trình duyệt tích hợp thay thế.
- Kiểm thử trực tiếp trang local: mở đăng nhập, chuyển đăng ký, thu nhỏ chiều cao và xoay về dọc giữ nguyên biểu mẫu. `node --check`, guest-onboarding-test, mobile-landscape-test và smoke-test đều đạt.
- Chưa thử xác thực online hoặc bàn phím trên điện thoại vật lý; chưa phát hành lên GitHub/Firebase.
