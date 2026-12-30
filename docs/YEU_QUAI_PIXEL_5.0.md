# Bổ sung sprite yêu quái

Đã bổ sung 73 sprite PNG RGBA trong suốt, kích thước 48 × 48 px. Có 69 sprite theo mã ảnh riêng của các biến thể trong danh mục và bốn sprite cho Thanh Trúc Đường Lang, Lục Tuyến Xà, Trúc Đăng Linh và U Trúc Hạc Quân ở Trúc Ảnh Lâm.

Các sprite dùng dáng cơ thể theo chủng loại, bảng màu theo vùng và họa tiết biến thể. Khung hình đơn sử dụng chuyển động, nhịp ra đòn và lật ngang từ trình vẽ game. Sprite sheet hoạt ảnh đã có và ảnh tùy chỉnh của Studio vẫn được ưu tiên. Danh mục, vị trí xuất hiện, phần thưởng và chỉ số dùng dữ liệu cũ.

Trong Studio, mở Yêu quái để xem sprite đã gán theo mẫu. Có thể chạy trực tiếp [Trúc Ảnh Lâm trên máy](http://127.0.0.1:5280/?admin=1&studio=base&map=bambooHollow).

Trình vẽ trong scripts/draw-missing-monsters.mjs tạo lại nhóm sprite này từ các hình và bảng màu đã khai báo. Danh sách tệp được lưu ở src/monsterPortraitManifest.js. Kiểm thử scripts/monster-portraits-test.mjs kiểm tra mã ánh xạ, kích thước, nền trong suốt và sự khác biệt giữa các khung.
