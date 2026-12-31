# Rà soát tính năng bản local

## Điểm nên chỉnh
- Ưu tiên báo trạng thái lưu của hồ sơ Liên giới. Khi một thẻ khác đã ghi, bộ lưu từ chối ghi đè. Thao tác trong bảng Liên giới có báo lỗi, còn lượt tự lưu tiến trình ngoài bảng đang bỏ qua kết quả nên người chơi có thể tưởng tiến trình đã được lưu.
- Đo lại nhịp lên cấp bằng lượt chơi thực. Kịch bản cân bằng Journey trong kiểm thử ước tính khoảng 306–382 phút cày theo binh khí, so với khoảng 63–73 phút ở bản đối chiếu. Đây là phép tính trên hai mốc dữ liệu, chưa phải thời lượng đo từ một người chơi hay khuyến nghị tự giảm độ khó.
- Đạo lữ, đấu giá và giao dịch của phòng thử dùng vai mô phỏng và đồng hồ tăng phút. Nghề nghiệp và chế tạo pháp bảo đã có luồng thử. Cần kiểm tra hai client, lưu lại phiên và kết nối lại nếu chuyển sang triển khai nhiều người.

## Đã kiểm tra
- Smoke-test, va chạm đi bộ và phi kiếm, địa hình, nhiệm vụ, trang bị, phiên Studio, Liên giới, hiệu ứng 49 quái, boss, Ngọc Long, kênh chat và bảng cân bằng đều đạt trong bộ lệnh đã chạy.
- Bài kiểm tra địa hình với bản nháp hiện tại xác nhận tuyến đi tới 131 cổng, 78 NPC và 38 bãi boss.
- Chromium vào Vụ Trà Bình, vòng game tiếp tục chạy, bấm được nút Công và chuyển được năm bảng Liên giới ở 390 × 844, 844 × 390 và 1280 × 720. Dùng hồ sơ Chromium tạm.
- Chưa đo hiệu năng trên điện thoại thật và chưa thử nhiều người trên máy chủ chính thức. Không thay dữ liệu, mã gameplay, save cũ hoặc cấu hình phát hành.
- Bài kiểm tra riêng cho bố cục đăng nhập, tạo và chọn nhân vật chưa đầy đủ. Lượt Chrome cài sẵn dừng ở GPU, lượt Chromium kiểm tra lại hết thời gian chờ. Ba lượt vào game thực tế ở trên đã đạt.

## Cảnh báo tự lưu và đo Tu Vi
HUD hiện Chưa lưu khi bộ ghi phát hiện xung đột thẻ hoặc lỗi bộ nhớ. Bảng Liên giới có diễn giải, nhật ký báo khi trạng thái thay đổi. Thử hai tab Chromium dùng chung hồ sơ tạm. Tab A ghi 321 Tu Vi, tab B cố tự lưu 123 và nhận cảnh báo. Đọc lại vẫn là 321, tải lại tab B cũng được 321. Kiểm thử mô phỏng lỗi bộ nhớ có phục hồi. Bản vá giữ cơ chế so sánh bản đã đọc hiện có, chưa bảo đảm giao dịch nguyên tử nếu hai thẻ ghi đúng cùng lúc.

Chơi bằng trình duyệt local có render, mỗi lượt 45 giây thời gian game, kiếm và thuần thục 1. Vụ Trà Bình bản gốc đạt 950/1500 Tu Vi và 10 quái, kết thúc về làng. Linh Lộ Cốc bản nháp đạt 456/1700 và 19 quái. Thanh Đồng Bí Cung bản nháp dùng nhân vật Kim Đan 12.910 lực chiến và đạt 0 Tu Vi, bị hạ và về Vân Khê Thành. Những lượt này dùng cấu hình nhân vật do phòng thử cấp.

Lặp lại qua GameWorld bước 50 mili giây để xác nhận lý do dừng và thời gian tới trần. Vụ Trà Bình bị trọng thương sau 9 quái, 855/1500 trước mốc 30 giây. Thanh Đồng Bí Cung trọng thương và rời map trước mốc 30 giây. Linh Lộ Cốc có lượt đạt 1.584/1.700 sau 180 giây với 66 quái và lượt khác chạm trần sau 179,25 giây với 71 quái. Đây là thời gian tới đủ Tu Vi, chưa gồm đột phá. Không ngoại suy từ các lượt ngắn thành thời gian lên tối đa.

## Hàng nút dưới khi vào toàn màn hình
Khung điện thoại và vùng gameplay dùng kích thước khả dụng từ visualViewport, giới hạn bởi innerWidth và innerHeight. HUD dưới neo theo vùng gameplay ở cả hai hướng. Cập nhật thêm sau khi xoay hoặc đổi toàn màn hình để bắt kích thước công bố trễ. Giữ chiều cao CSS dự phòng và khoảng an toàn hệ thống.

Trong Chromium mô phỏng Pixel 7, kiểm tra toàn màn hình dọc 390 × 914 với vùng nhìn cao 844, ngang 914 × 390 với vùng nhìn cao 374, rồi quay lại dọc. Nút Công và Đạp Vân luôn nằm trọn trong vùng nhìn. Có giả lập độ chênh giữa viewport bố cục và viewport nhìn thấy. Kiểm thử bố cục, HUD và smoke-test đạt. Chưa thử trên điện thoại thật.

## Khởi động máy chủ local
start.bat và start-studio.bat dùng chung scripts/start-local.mjs. Trình khởi động xác nhận endpoint /api/local-health rồi mới mở trang. Dùng lại máy chủ 5.0 đang trả lời. Nếu cổng thuộc ứng dụng khác hoặc không phản hồi, báo lỗi và không tự dừng tiến trình. Máy chủ vẫn chỉ nhận kết nối loopback.

Kiểm tra trên cổng tạm 5282 trong ba trường hợp: cổng bị chiếm, khởi động từ đầu, và mở Studio với máy chủ có sẵn. Sau đó khởi động lại tiến trình local do phiên này quản lý ở 5280. Kiểm tra cú pháp và smoke-test đạt.

## Bách Công Phường

Bảng Đan Phòng dùng lưới ba cột cho ô hình, nội dung và nút Luyện. Khung danh sách cuộn dọc với lề hai bên cân nhau. Vật liệu và tỷ lệ thành công được tách thành các mục tự xuống hàng. Tên vật liệu trong phần tồn kho lấy cùng nguồn với công thức.

Bộ hình Bách Công vẽ lại bằng ImageGen, cắt từ một tấm 20 hình và xuất PNG 48 × 48 nền trong suốt vào `assets/ui/workshop/`. Bảng dùng hình mới cho cả mười công thức, bảy nguyên liệu, Linh Ngọc, lò luyện và Lễ Bao. Túi Đồ dùng chung hình đan, phù và nguyên liệu qua `getUiIconUrl`. Công thức, tỷ lệ thành công và ID vật phẩm giữ nguyên.

Khung gameplay bám vào khung ngoài để phần tử tải tài nguyên đang hiển thị không đẩy giao diện xuống dưới mép cửa sổ.

Kiểm tra trong phòng thử Studio bằng Chromium ở 320 × 568, 390 × 844, 844 × 390 và 1280 × 800. Cả bốn lượt mở từ Menu, tải đủ mười icon công thức, kiểm tra căn giữa hình, kích thước nút, cuộn tới Mã Lễ Bao và đóng bảng.
