# Mặc Kiếm Studio — Giai đoạn 4.1

## Đường dẫn
- Tổng quan: http://127.0.0.1:5280/studio/
- World Editor: http://127.0.0.1:5280/studio/index.html
- Yêu quái, Hoạt ảnh, Kỹ năng và Nội dung & kinh tế: các đường dẫn trên menu Tổng quan.

## Cách sử dụng
1. Tổng quan đọc bản nháp đã lưu, thống kê danh mục gốc và mẫu tùy chỉnh, hiển thị tình trạng kiểm tra.
2. Kho tài nguyên: tìm theo tên, ID, thẻ; chọn ảnh, đặt tên/thẻ; nhập PNG/WebP (tối đa 8 MB, 8192 px mỗi chiều, 24 triệu pixel). "Mở trong World Editor" chỉ chọn ảnh và công cụ đặt ảnh, không tự thêm vào map. Các ảnh gốc không bị sửa.
3. Kiểm tra dữ liệu: chạy validator chung và kiểm tra địa hình runtime trên máy chủ local. Cảnh báo một chiều có thể tồn tại hợp lệ.
4. Sao lưu ZIP: tải trạng thái bản nháp, bản phát hành, tối đa 12 mục lịch sử, tên/thẻ và ảnh nhập có hash. ZIP STORE của Studio tối đa 128 MB; JSON tối đa 20 MB. Không đóng gói mã nguồn, tài nguyên gốc, save người chơi hoặc thông tin Cloud. Khôi phục chỉ áp dụng bản nháp, ảnh nhập còn thiếu; không ghi đè bản phát hành và lịch sử hiện tại. Tên/thẻ của ảnh nhập đã có trên máy được ưu tiên; dữ liệu metadata ảnh gốc trong ZIP chỉ dùng làm thông tin sao lưu. Gói phải do Studio xuất và bản nháp phải vượt kiểm tra dữ liệu/địa hình. Có kiểm tra CRC, hash và revision. 
5. So sánh: chọn bản phát hành hoặc mục lịch sử; xem trước/sau theo từng đối tượng. Khôi phục ghi lại bản nháp hiện tại trong lịch sử trước khi thay thế.
6. Chỉnh hàng loạt: chỉ sửa các mẫu tùy chỉnh, hoặc mục rơi đã cấu hình trên map không khóa/an toàn. Chọn đối tượng, trường và phần trăm (-99 đến +900). Kết quả được làm tròn, giới hạn hợp lệ, xem trước và kiểm tra trước khi lưu. Chưa hỗ trợ sửa thuộc tính gốc hàng loạt.
7. Cân bằng chiến đấu: chỉ số nhân vật từ computeStats, quái từ runtimeMonster, không nhân chồng STAT_SCALE. Loại bỏ trang bị khởi đầu ngẫu nhiên. DPS/TTK ước tính, chưa mô phỏng MP, chạy né, hiệu ứng/khống chế và luân phiên kỹ năng. Đấu trường chạy thử có thể chọn cả quái gốc lẫn tùy chỉnh, không phải tự động áp dụng hồ sơ tính toán.

## An toàn
- Mỗi trình biên tập mở trạng thái đã lưu. Nếu có thay đổi chưa lưu, lưu/xuất JSON trước khi chuyển trang. Không tự động áp dụng hoặc xuất bản.
- Studio chỉ nhận truy cập local. Không triển khai Firebase, Cloudflare hoặc GitHub.
- Bản dự án cũ không thay đổi.

## Kiểm thử
- node scripts/studio-dashboard-test.mjs
- node scripts/studio-api-test.mjs
- node --experimental-vm-modules scripts/studio-world-test.mjs
- node --experimental-vm-modules scripts/smoke-test.mjs
- node --experimental-vm-modules scripts/collision-test.mjs
- node --check cho toàn bộ src/*.js, studio/*.js, server.mjs, studio-api.mjs, studio-backup.mjs.

