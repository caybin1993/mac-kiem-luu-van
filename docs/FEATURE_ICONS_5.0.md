# 30/12/2026 — Bộ icon đại diện chức năng

- Tạo 25 ảnh pixel art tiên hiệp độc lập, PNG RGBA 64×64, trong `assets/ui/feature-icons/`. Lưu atlas gốc và script tách `scripts/prepare-feature-icons.ps1`.
- Thay emoji tại Menu bằng ảnh mới (Túi đồ, Binh khí, Tu hành, Phi kiếm, Nhiệm vụ, Bách công, Nhân vật, Đồng đạo, Hoạt động, Xếp hạng, Mã quà, Hộp thư); Bảo Các sử dụng bảo hạp thay vì ảnh phi kiếm. Giữ ảnh Sự kiện hiện có.
- Thêm ảnh cho nút Âm thanh, Cài đặt, Tự hồi, Hồi thành, Đổi nhân vật, Chat, Hộp thư, Phúc lợi, Xếp hạng, Boss, Auto, Tuyệt kỹ, Chỉnh kỹ năng. Tái sử dụng tài nguyên hiện có khi phù hợp.
- `src/featureIcons.js` ánh xạ thời tiết sang ảnh; trạng thái Auto chỉ cập nhật nhãn chữ, không ghi đè nút có ảnh. CSS dùng ảnh nền trong suốt, không sửa khung chức năng cũ, không đổi cơ chế game hoặc dữ liệu lưu.
- Kiểm tra đạt: `node scripts/feature-icons-test.mjs`, `node --check` các module sửa, smoke test, mobile landscape, landscape HUD sync, và cả 10 kích thước của `scripts/hud-layout-test.mjs` bằng Edge headless. Nút Tuyệt kỹ đặt ảnh trên chữ thay cho dấu mũi tên để không tràn màn nhỏ; giữ màu trạng thái và aria-expanded. Chưa xem trực tiếp phiên chơi vì cổng local không phản hồi yêu cầu kiểm tra.
- Chỉ cập nhật bản local, không kết nối hay triển khai backend; chưa rà hết biểu tượng trang trí trong các bảng chuyên sâu.

## Tuần Du Đạo Nhân và các icon dùng hình tạm

- Tuần Du Đạo Nhân có sprite RGBA riêng 80 × 96, với nón tre, râu bạc, túi bản đồ và gậy treo đèn. Bản đồ và hội thoại địa vực dùng cùng ảnh. Nhận diện dựa trên NPC đang có, không cần sửa dự án Studio hay dữ liệu tiến trình.
- Bổ sung 12 PNG RGBA 64 × 64 trong `assets/ui/refined-icons/` dành cho bốn vật liệu rèn, năm Linh Châu, Trung Hoàn Đan và hai nút Báo lỗi, Nhập Giftcode. Tận dụng ảnh pixel sẵn có cho các nút Cài đặt, khóa kỹ năng và chỉ báo di chuyển còn dùng emoji. Biểu cảm trong trò chuyện vẫn là nội dung người chơi chọn.
- Kiểm kê 386 đường dẫn ảnh tĩnh viết trực tiếp trong mã game và CSS, tất cả đều có tệp tương ứng. Nhóm kiểm thử icon xác nhận kích thước, alpha, ánh xạ vật phẩm và NPC.
- Vào Vụ Trà Bình trong bản nháp Studio ở 390 × 844 và bản phát hành local ở 844 × 390 bằng hồ sơ thử riêng. Đã xác nhận cùng sprite trên bản đồ và trong hội thoại NPC, năm ảnh vật phẩm trong Túi đồ, năm Linh Châu trong Tu Hành và các ảnh Cài đặt tải đúng. Bảng tên NPC được nâng lên để nón và mặt vẫn nhìn rõ.
