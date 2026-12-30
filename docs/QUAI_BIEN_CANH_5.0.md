# Sprite quái biên cảnh 5.0

Tạo bằng ImageGen tích hợp. Hai bảng RGBA frontier-beasts-a.png và frontier-beasts-b.png chứa tổng cộng 24 ô 112 × 112. src/frontierPortraits.js ánh xạ theo ID hiện có, ưu tiên thấp hơn ảnh riêng và sprite sheet có sẵn. Chuyển động vẫn do drawMonsterAnimated điều khiển, mỗi loài mới có một tư thế vẽ riêng.

Prompt dùng nền trong suốt, lưới ô đều, từng loài ở góc ngang hoặc 3/4 hướng phải, nét viền và mảng màu pixel 16-bit. Bảng A gồm cá, ếch, cua, rùa Nguyệt Kính Hồ, bọ cạp, bọ hung, chim ưng, khôi lỗi Hoàng Sa, nấm, dơi pha lê, giáp trùng, thạch vương Tử Tinh và vệ binh, mặt nạ, linh nghê, tượng Thanh Đồng. Bảng B gồm linh diêu, hạc, linh điệp, giao long Bạch Vân và hỏa linh, hươu sấm, đường lang, lôi long Tinh Lôi.

Đã xác nhận từng ô thực sự được vẽ trong sáu map qua game local. Ảnh Nguyệt Kính Hồ ở 390 × 844 và 844 × 390. Rà 196 mục sinh quái trong bản gốc, 47 mục khác chưa tìm thấy ảnh riêng qua các bộ nạp đã kiểm tra. Con số này không có nghĩa chúng vô hình, vì engine còn mẫu dựng hình và các lớp vẽ chuyên biệt khác. Các mục đó ngoài đợt 24 sprite này.
