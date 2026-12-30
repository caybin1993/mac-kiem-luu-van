# Thử cân bằng hai bản đồ local

Vụ Trà Bình và Thanh Đồng Bí Cung có phần điều chỉnh chỉ áp dụng lúc tạo quái thường trong phiên Admin Test hoặc phòng thử Studio. Bản gốc và bản nháp dùng hệ số công khác nhau vì dùng hai bộ chỉ số nền. Vụ Trà Bình giảm công và tầm phát hiện. Thanh Đồng Bí Cung giảm công, tầm phát hiện và máu để nhân vật đúng cấp có thể hạ được quái trước khi cạn Sinh Lực. Tối đa hai quái thường cùng tụ chiêu, có khoảng cách giữa hai lần bắt đầu. Boss, ID, chỉ số thưởng và số quái giữ theo dữ liệu gốc từng phiên. Số liệu chỉ phản ánh hai khu vực thử với kiếm và thuần thục khởi đầu 1.

## Lượt đo GameWorld local
Lấy bước 50 mili giây trong Chromium và chạy 120 giây thời gian game. Cả bốn lượt sống tới hết và vẫn tự đánh.

| Map và phiên | Cảnh giới | Quái hạ | Tu Vi nhận | Mốc đủ Tu Vi |
|---|---|---:|---:|---:|
| Vụ Trà Bình, gốc | Luyện Khí tầng 2 | 37 | 3975 | 39,70 giây |
| Vụ Trà Bình, nháp | Luyện Khí tầng 2 | 24 | 792 | Chưa đạt 4800 |
| Thanh Đồng Bí Cung, gốc | Hóa Thần đỉnh phong | 41 | 282576 | 70,55 giây |
| Thanh Đồng Bí Cung, nháp | Kết Đan kim đan | 48 | 22992 | Chưa đạt 740000 |

Với tốc độ trung bình của lượt hai phút, Thanh Đồng Bí Cung bản nháp tương đương khoảng 64 phút để đủ Tu Vi, Vụ Trà Bình bản nháp khoảng 12 phút. Đây là phép ngoại suy riêng cho cấu hình và cách tự đánh đã thử. Chưa bao gồm đột phá, di chuyển, thay trang bị hay kết quả ở các hệ binh khí khác.

Mã điều chỉnh nằm ở src/localMapDifficulty.js và được dùng trong world.js cùng studioCombatRuntime.js. Smoke-test kiểm tra chỉ số thưởng từng quái, số lượng, boss, phạm vi map và giới hạn tụ chiêu.

## Lượt chạy có hiển thị ở tốc độ thường
Sau 60 giây thời gian game, Vụ Trà Bình bản gốc trên màn dọc 390 × 844 hạ 24 quái, nhận 2280 Tu Vi, còn 788/1310 Sinh Lực. Thanh Đồng Bí Cung bản nháp trên màn ngang 844 × 390 hạ 23 quái, nhận 11017 Tu Vi, còn 3641/7144 Sinh Lực. Cả hai còn ở đúng map và đang tự đánh. Kiểm tra cú pháp, boss-runtime-test và smoke-test đều đạt.

## Tự đánh 10 phút bằng đao, cung và quyền sáo
Chạy GameWorld trên Chromium local bằng 12000 bước 50 mili giây mỗi lượt. Dùng hồ sơ mới trong bộ nhớ, thuần thục khởi đầu 1, Tự Hồi mặc định, 6 Hồi Xuân Đan ban đầu và cho phép nhặt thuốc rơi. Ở lượt đối chứng, Vụ Trà Bình dừng do túi đầy, sau đó đao và quyền sáo bị trọng thương khi còn đứng cạnh quái. Ở Thanh Đồng Bí Cung bản nháp, cung và đao bị trọng thương lúc 196,9 và 302,25 giây dù vẫn đang tự đánh.

Chỉnh riêng Thanh Đồng Bí Cung để công quái thường còn 21% ở bản nháp và 8% ở bản gốc so với cấu hình chưa điều chỉnh. Khoảng cách tối thiểu giữa hai lần bắt đầu tụ chiêu tăng từ 0,42 lên 0,78 giây. Giữ nguyên HP từ lần cân bằng trước và giữ Tu Vi từng loại. Vụ Trà Bình giữ cân bằng trước đó. Lượt đo cuối dùng bộ lọc bỏ trang bị rơi để túi không làm gián đoạn, thuốc và vật liệu vẫn nhặt bình thường.

| Map | Binh khí | Quái hạ | Tu Vi | Sinh Lực thấp nhất |
|---|---|---:|---:|---:|
| Vụ Trà Bình bản gốc | Đao | 238 | 22610 | 44% |
| Vụ Trà Bình bản gốc | Cung | 196 | 18620 | 44% |
| Vụ Trà Bình bản gốc | Quyền sáo | 282 | 26790 | 44% |
| Thanh Đồng Bí Cung bản nháp | Đao | 136 | 65144 | 45% |
| Thanh Đồng Bí Cung bản nháp | Cung | 102 | 48858 | 45% |
| Thanh Đồng Bí Cung bản nháp | Quyền sáo | 209 | 100111 | 45% |

Cả sáu lượt kết thúc tại đúng bản đồ và vẫn tự đánh. Kết quả đại diện cho các bản nêu trong bảng. Mức quái thực tế thay đổi theo cách đi, chí mạng và vật phẩm rơi. Vụ Trà Bình đủ 1500 Tu Vi trong 29,9 đến 41,2 giây. Không thực hiện đột phá. Giữ nguyên chế độ dừng tự đánh khi đầy túi.
