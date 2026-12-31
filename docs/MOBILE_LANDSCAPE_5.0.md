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
## Ổn định hình ảnh khi vào game và đổi bản đồ

- Màn hình khởi động giữ nút vào game cho đến khi bộ ảnh thiết yếu sẵn sàng. Nếu tải thất bại, thử tự động thêm một lượt. Nếu ảnh vẫn lỗi hoặc quá 25 giây, báo lỗi và hiện nút Thử tải lại.
- Khi mở cảnh mới, game nạp trước các ảnh nền, NPC và quái mà cảnh dùng. Ảnh lấy từ cùng bộ nhớ đệm với phần vẽ. Cảnh đã sẵn ảnh mở luôn. Cảnh đang tải hiện tên bản đồ rồi mới vẽ khung đầu tiên. Trong bản offline, mô phỏng chiến đấu tạm dừng lúc chờ.
- Giới hạn chờ cảnh là 6,5 giây. Ảnh thiếu sau giới hạn này có thể dùng hình dự phòng và game ghi thông báo trong nhật ký. Một lượt tải của bản đồ cũ không làm mở sớm bản đồ vừa chuyển tới.
- Hai nền pixel art mới dùng chung cho khởi động và chuyển bản đồ. Sơn Môn Vân Hải dành cho màn dọc, Hải Kính Nguyệt Cảnh dành cho màn ngang. Ảnh WebP nằm trong `assets/ui/loading/` và chỉ dùng làm nền giao diện, không nằm trong danh sách ảnh bắt buộc để vào game.
- Kiểm tra Chrome local ở 390 × 844 và 844 × 390 bằng hồ sơ Studio riêng. Cả màn khởi động và màn chuyển bản đồ hiển thị đúng cảnh theo hướng màn hình. Thanh tiến độ và tên bản đồ nằm gọn trong khung, game vào được sau khi ảnh bản đồ tải xong.
- Thêm năm nền Hàn Nguyệt Cốc, U Trúc Tiểu Cảnh, Lạc Anh Giản, Xích Viêm Sơn và Thiên Khuyết Tiên Thành. Hai nền cũ vẫn là một lựa chọn theo hướng màn hình. Mỗi vòng trong một phiên dùng đủ sáu lựa chọn phù hợp với hướng màn hình, không lặp ở hai lượt liên tiếp. Ảnh được giữ cố định trong từng lượt tải. Kiểm tra trên Chrome local ở 390 × 844 và 844 × 390 với save thử riêng.
- Vòng ảnh tiếp tục khi tải lại cùng tab nhờ trạng thái giao diện lưu riêng trong `sessionStorage`. Nếu trình duyệt chặn lưu trữ, game vẫn xoay vòng trong trang đang mở.
- Màn khởi động dùng vòng ảnh. Khi chuyển bản đồ cần chờ ảnh, màn tải dùng ảnh theo ID của bản đồ đích nếu đã có minh họa. Khu vực chưa có ảnh dùng nền chung theo hướng màn hình. Lượt chuyển bản đồ không làm thay đổi vòng ảnh khởi động. Đã kiểm tra dịch chuyển đến Hàn Nguyệt Cốc và Hải Kính Lưu Ly ở 390 × 844 và 844 × 390 bằng hồ sơ Studio riêng.
