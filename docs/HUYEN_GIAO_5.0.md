# Nhật ký 5.0 – Kính Uyên Huyền Giao

Bản thử Hải Kính Lưu Ly dùng lại hàng 4 của ảnh quái. Tăng diện tích khung hình 20 lần, cạnh từ 156 lên khoảng 698 đơn vị. Chuyển động bơi theo thời gian, hòa hình khi quay đầu và phun nước. Tách hình ảnh bằng WeakMap để giữ nguyên vị trí chiến đấu, dữ liệu lưu và cảnh báo. Vẽ 32 cung sóng trước lớp cảnh báo. Giữ ưu tiên hoạt ảnh tùy chỉnh.

Đã kiểm tra cú pháp, boss-runtime-test và smoke-test. Chromium giả lập 390×844 và 844×390, đứng phía nam boss và kích hoạt đánh. Đã điều chỉnh độ cao để thấy đầu rồng khi xoay ngang. Thân có thể vượt mép màn hình. Chưa đo trên điện thoại thật.
## Chuyển động theo sống lưng
Thay chuyển động nguyên hình bằng 35 khớp cách nhau 6 px, truyền góc uốn từ cổ tới đuôi theo thời gian. Ghép đầu và đuôi từ tư thế bơi với vảy, vây lưng, bụng vẽ theo khớp trên bộ đệm dùng chung. Khi tấn công, cổ duỗi và tia nước bám theo hàm. Màn hẹp thu tối đa 24% mỗi chiều và dịch thân để ưu tiên nhìn thấy đầu.
## Bay vòng quanh người chơi
Trong phạm vi 320 đơn vị, tâm đường bay bám người chơi, từ 320 đến 520 chuyển dần về boss. Mỗi vòng khoảng 5,3 giây. Thân lấy mẫu theo quãng đường đã bay trong hệ tọa độ thế giới. Chỉ ghép hai góc mặt khi chuyển hướng. Thêm hai đôi chân, móng, mắt và nanh. Tỉ lệ co theo màn hình để có chỗ bay. Vị trí chọn mục tiêu và cảnh báo sát thương vẫn ở tọa độ chiến đấu cũ. Đã thử trên Chromium dọc và ngang, xem bốn góc trong huyen-giao-quy-dao.png.
## Long trảo
Thay khớp tròn bằng các đường cong mô tả cơ, vảy và ba ngón có vuốt. Dùng lại Path2D, tính góc theo vị trí đốt và độ cong cục bộ. Khi cua, chân trong thu lại và cổ chân xoay theo chiều trước/sau. Kiểm tra hình trên Chromium 390×844 và 844×390. Xem huyen-giao-long-trao.png.
## Râu, bờm và thủy tức
Vẽ râu và bờm bằng các dải thuôn, lệch pha dọc từng lọn. Khi đánh, cổ rụt và xoay theo vị trí người chơi, hàm dưới mở trước khi phun. Tia nước là hiệu ứng hiển thị, không đổi tính sát thương. Đã kiểm tra trên Chromium dọc và ngang. Xem huyen-giao-phun-nuoc.png.
## Sóng khi trúng thủy tức
Luồng nước có 5 lớp và 24 vệt bọt. Sau khi playerDamage xác nhận sát thương từ Huyền Giao, lưu hiệu ứng tại tọa độ trúng đòn trong 1,15 giây. Ba vòng sóng và 76 giọt văng chỉ dùng để hiển thị, không gây thêm sát thương. Chromium 390×844 và 844×390 với né 100% tạo 0 hiệu ứng, né 0% tạo 1 hiệu ứng mỗi lần trúng. Ảnh minh họa phòng thử dùng đòn mô phỏng và chiêu kích hoạt liên tiếp.
