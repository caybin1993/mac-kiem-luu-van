# Liên giới và Đạo lữ · Mốc thử nghiệm trên máy

## Chơi trong game

Trong Studio, mở Chạy game cục bộ → Chơi Liên giới trong game → Vào game kiểm thử. Bấm Liên giới trên thanh công cụ. Đường dẫn trực tiếp là /?admin=1&studio=base&liengioi=1.

Vai Nhân vật của bạn dùng Ngọc, Huyền Thiết, Minh Văn Sa và Linh Hạch trong hồ sơ game. Nguyệt và Phong là vai mô phỏng để xác nhận từ phía đối diện. Đồng hồ đấu giá và giao dịch chạy theo nút tăng phút thử. Đạo lữ và pháp bảo cộng công vào chỉ số chiến đấu. Lưu Vân Kính cộng thủ trong game. Các giá trị cộng được áp trước hệ số chỉ số chung.

Chế độ này dùng bản game gốc và lưu hồ sơ riêng tại mk.game.interrealm.v1 trên trình duyệt. Hồ sơ lưu cả tiến trình game, lô ký gửi, vật phẩm đang khóa, nghề và kết duyên. Khi tạo hồ sơ lần đầu, game đọc bản cấu hình đã xuất trong Studio nếu hợp lệ. Các hồ sơ đang chơi giữ quy tắc lúc tạo để giao dịch đã mở tiếp tục đúng điều kiện. Chơi trong một thẻ để tránh xung đột ghi.

## Nhật ký triển khai

### Hiển thị trên điện thoại

Các bảng trong khung chính dùng chung hàm styleGamePanel khi mở và chuyển bảng. Khung mực dành cho bản đồ, chiến đấu và sự kiện. Khung chu sa dành cho nhiệm vụ, đối thoại, chế tạo và giao dịch. Các bảng khác dùng khung ngọc. Mỗi lần chuyển bảng, game cập nhật cả lớp bố cục lẫn viền, gồm cả khi chuyển trực tiếp từ Tu Hành vào Tàng Kinh Các hoặc từ Túi Đồ sang Liên giới. Tiêu đề và nút đóng nằm ngoài vùng nội dung cuộn. Năm tab bản đồ được phép xuống dòng trên màn hẹp.

Kiểm tra giao diện local trên Chromium mô phỏng 320 × 568, 390 × 844, 667 × 375 và 844 × 390. Đo giới hạn khung, nút đóng, cuộn cuối bảng, độ rộng nội dung và chuyển tab. Các phiên cần máy chủ thật nằm ngoài lượt thử này.

Khi người chơi chạm đăng nhập, chơi khách hoặc vào game trên màn hình cảm ứng có cạnh ngắn tối đa 600 px, trang yêu cầu trình duyệt mở toàn màn hình ngay trong thao tác đó. Nếu trình duyệt từ chối, game tiếp tục dùng chiều cao khả dụng của trang. Khi thay đổi chế độ, game tính lại kích thước khung vẽ và vị trí thanh điều khiển.

Danh mục chia ba nhóm chức năng. Bảo Các dùng bố cục theo chiều rộng bên trong bảng. Ở khung hẹp, ảnh xem trước nằm trên hàng ba món và phần thông tin mua. Các bảng dùng ảnh pixel sẵn có và định dạng trong styles/palace.css.

### Khung và ngoại trang

Trang bị và Bảo Các dùng khung ngọc, Sự kiện dùng khung mực, Liên giới dùng khung chu sa. Ba ảnh khung pixel trong assets/ui/frames được chia thành chín vùng để giữ hoa văn góc khi đổi kích thước màn hình.

Mở Bảo Các → Ngoại trang để xem thử và mua Lam Vân Đạo Bào, Sơn Trà Vũ Y hoặc Dạ Trúc Huyền Y với giá 500, 900 hoặc 1.200 Tiên Ngọc. Nút Nạp trong bản local dùng Tiên Ngọc thử. Sau khi mua, mở Trang bị → ô Ngoại trang và chọn món đã sở hữu. Bấm Tháo để khôi phục diện mạo áo giáp. Ô chứa một ngoại trang, lưu cùng bộ sưu tập Bảo Các trong hồ sơ thử Liên giới. Nếu hồ sơ thử đã mặc một skin từ bản trước, skin đó được công nhận đã sở hữu. Bộ vẽ dùng khung chuyển động và góc nhìn hiện có, với bảng màu và hoa văn riêng. Ngoại trang chỉ thay diện mạo.

### Năm hệ thống Liên giới

Thêm phòng /studio/interrealm.html từ Tổng quan và trang chạy thử. Ba vai Vân, Nguyệt, Phong dùng cùng một phiên trong một thẻ. Mỗi vai bắt đầu với 500 Ngọc, 10 Huyền Thiết, 8 Minh Văn Sa và 2 Linh Hạch.

- Mời kết duyên, đổi vai để đồng ý. Cả hai bấm Song tu trước khi tăng phút. Mặc định sau ba lượt ở ba phút khác nhau, cả hai được cộng 10 công. Giải duyên xóa cộng hưởng.
- Đấu giá giữ hàng và giá dẫn đầu, hoàn ngay khi bị vượt. Rút khi chưa ai đấu. Tăng phút để tất toán từng lô đúng một lần. Phí làm tròn xuống, lô không có người mua được hoàn hàng.
- Giao dịch trực tiếp cho phép một đề nghị bán lấy Ngọc tại một thời điểm. Người mua xác nhận toàn bộ hoặc một trong hai bên hủy. Hết năm phút thử sẽ trả hàng.
- Khai khoáng cung cấp thiết, Khắc văn dùng thiết để tạo sa, Luyện linh dùng cả hai tạo hạch. Mỗi nghề có năm bậc. Chuyên môn tăng một sản phẩm mỗi lượt.
- Chế tạo Ấn thiên công hoặc Kính có khiên. Có thể bán trước khi liên kết. Liên kết cố định một món mỗi phiên. Nâng cấp tiêu hao theo bậc đích. Mộc nhân là phép tính thử riêng, không đổi chiến đấu game chính.

## Quyết định kiến trúc

src/interrealm.js xử lý trên bản sao trạng thái, chỉ nhận kết quả khi toàn bộ thao tác hợp lệ. Phòng Studio tạo lại dữ liệu khi tải trang. Trong game, src/interrealmLocalSave.js ghi Ngọc, nguyên liệu và trạng thái Liên giới trong cùng một hồ sơ thử. Nếu ghi thất bại, thao tác Liên giới hoàn tác trong bộ nhớ. Tiến trình của chế độ này được xử lý trong trình duyệt.

Cấu hình lưu theo trình duyệt và địa chỉ máy tại mk.studio.interrealm.v1, gồm nháp, tối đa 12 bản trước và bản xuất riêng. Nhập JSON hoặc nạp lịch sử chỉ thay đổi biểu mẫu. Lưu nháp để giữ sau tải lại. Xem trước hoặc thử bản đã xuất sẽ tạo lại phiên sau xác nhận. Không nằm trong sao lưu máy chủ Studio. Chỉ nên chỉnh ở một thẻ.

Không có xác thực nhiều người, đồng bộ liên máy hay phần thưởng thật. Khi triển khai online cần chuyển quyền quyết định về máy chủ, xác thực chủ sở hữu và vai trò, giao dịch nguyên tử và chống xử lý trùng. Chưa triển khai phần này.

## Kiểm tra

Chạy node scripts/interrealm-test.mjs và node --experimental-vm-modules scripts/smoke-test.mjs. Kiểm tra thêm đổi vai, lưu và nạp lịch sử trong trình duyệt với hồ sơ tạm.
