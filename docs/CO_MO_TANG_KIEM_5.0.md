# Cổ Mộ Tàng Kiếm — cập nhật local 5.0

- Bản đồ pixel art riêng trong assets/sword-tomb/map.jpg, nguồn map-original.png. Đại điện cổ, kiếm trận, tượng hộ pháp, linh hỏa. Giới hạn di chuyển ở khu vực sàn trống; dùng cùng quy tắc đi bộ/bay và hạ cánh.
- Ba tạo hình chibi mới: Cổ Mộ Kiếm Vệ, U Hồn Kiếm Linh, Huyền Giáp Kiếm Chủ. Atlas gốc chibi-atlas.png, 3 khung hình mỗi loại (đứng, di chuyển, đánh); chỉ lật ngang. Boss lớn hơn quái thường; linh hồn lơ lửng.
- Ba đợt quái, giữ số lượng 3/4/1, công thức chỉ số, điều kiện mở khóa và thưởng gốc; thời lượng Thường/Tinh Anh/Huyền Cảnh 150/185/220 giây.
- Kỹ năng chủ đề kiếm mộ có vùng báo trước và sát thương theo hình học thực; boss có Huyền Giáp Trảm, Vạn Kiếm Quy Tông, Táng Kiếm Huyền Trận và cuồng nộ dưới 50% HP. Cần cân bằng thêm theo trải nghiệm thực tế.
- Sự kiện Thiên Lôi Yêu Vương vẫn dùng bản đồ riêng trước đây khi dùng cùng instance swordTomb; không thay ID nội dung, backend hoặc save chính thức.
- Mở Sự kiện → Cổ Mộ Tàng Kiếm → chọn độ khó → vào phụ bản.
- Kiểm thử tự động: scripts/tomb-dungeon-test.mjs, scripts/event-board-test.mjs, scripts/smoke-test.mjs.
- Chỉ thực hiện local; chưa phát hành trực tuyến.
