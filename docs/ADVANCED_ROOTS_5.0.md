# Linh Căn nâng cao và VFX Ngũ Hành — bản local

## Sử dụng
Trong game, vào Tu Hành → Linh Căn. Chọn Linh Căn gốc nếu chưa thức tỉnh. Tại khu an toàn, khai mở Song hoặc Dị, hoặc Tẩy. Mỗi thao tác trả phí có xác nhận; không đổi trong đấu trường, phó bản hoặc khi bị hạ gục. Phí dùng Nguyên Bảo hiện có, không cần nạp tiền; không quay ngẫu nhiên. Các số dưới đây là cấu hình ban đầu, có thể chỉnh trong Studio.

- Song: Trúc Cơ sơ kỳ (realmIdx 5), 2.400 Nguyên Bảo. Hành chính 80%, hành phụ 60% bonus gốc. Hai hành khác nhau. Sát thương nguyên tố nhận dùng trung bình hệ số trên hai hành; không cộng dồn hai hệ số vào sát thương gây ra.
- Dị: Kết Đan (realmIdx 8), 4.500 Nguyên Bảo. Thay thế Song, không cộng dồn. Hành gốc 115% bonus gốc; Lôi từ Kim +1,5 điểm bạo kích; Phong từ Mộc +1,5 điểm xuyên giáp; Băng từ Thủy +3% DEF; Huyết từ Hỏa +3% HP; Nham từ Thổ +3% MP. Dị giữ hành nền để tính tương khắc.
- Tẩy: Trúc Cơ sơ kỳ, 1.200 Nguyên Bảo, hồi 24 giờ. Chọn hành chính mới; giữ loại Đơn/Song/Dị. Nếu trùng hành phụ thì đổi chỗ; Dị chuyển thành loại tương ứng với hành mới. Chuyển giữa Song và Dị bằng thao tác khai mở tương ứng, trả phí và không hoàn phí cũ.

Migration: giữ `lingGen`, thêm `lingGenSecondary`, `lingGenVariant`, `lingGenWashAt` (timestamp ms). Save cũ mặc định không có căn phụ/biến thể, không tự trừ tiền; bonus tính lại một lần, không lưu bonus hoặc trạng thái VFX. Sát thương tương khắc và cộng hưởng tiếp tục chỉ áp dụng PvE; bonus Linh Căn thuộc chỉ số nền. Đồng hồ tẩy hiện dùng giờ máy local; khi xây backend online phải kiểm tra thời gian, quyền và giao dịch trên máy chủ.

## VFX và Studio
Studio `/studio/elements.html` → Linh Căn nâng cao & VFX. Chỉnh cảnh giới, phí, giới hạn, hiệu lực, thưởng Dị, kích thước hiệu ứng, bật/tắt. Có mô phỏng bonus và sát thương nhận, xem trước bằng chung renderer Canvas với game, kiểm tra dữ liệu, hoàn tác, nhập/xuất JSON, lưu bản nháp. Bản nháp 22; phát hành 19 giữ nguyên. Cấu hình tùy chỉnh chỉ áp vào phiên chạy thử Studio; game local thường dùng mặc định.

VFX pixel procedural: Kim sắc kiếm, Mộc lá ngọc, Thủy sóng/băng, Hỏa tàn lửa, Thổ đá vỡ; cộng hưởng hai vòng màu và hiệu ứng riêng Dị. Giới hạn 6 hiệu ứng nguyên tố hoạt động đồng thời, chống lặp theo mục tiêu 0,25 giây (Dị 1 giây). Không thêm sprite lớn hoặc luồng mạng, không thay đổi VFX chiêu gốc, hitbox hay combat timing. Không sử dụng blur hoặc gradient mới.

## Kiểm thử
`node --experimental-vm-modules scripts/element-system-test.mjs` kiểm tra migration, gates, phí, tẩy, lưu lại, hiệu lực, chống cộng dồn, cap VFX và render tất cả hành; smoke-test 130 kỹ năng, guest, Studio API. Kiểm tra UI qua trình duyệt local: mô phỏng Song cho Kim-Thủy, phát preview, kiểm tra cấu hình, lưu bản nháp. Chưa kiểm thử máy chủ online hoặc tải nhiều người chơi thật.
