# 30/12/2026 — Bộ icon đại diện chức năng

- Tạo 25 ảnh pixel art tiên hiệp độc lập, PNG RGBA 64×64, trong `assets/ui/feature-icons/`. Lưu atlas gốc và script tách `scripts/prepare-feature-icons.ps1`.
- Thay emoji tại Menu bằng ảnh mới (Túi đồ, Binh khí, Tu hành, Phi kiếm, Nhiệm vụ, Bách công, Nhân vật, Đồng đạo, Hoạt động, Xếp hạng, Mã quà, Hộp thư); Bảo Các sử dụng bảo hạp thay vì ảnh phi kiếm. Giữ ảnh Sự kiện hiện có.
- Thêm ảnh cho nút Âm thanh, Cài đặt, Tự hồi, Hồi thành, Đổi nhân vật, Chat, Hộp thư, Phúc lợi, Xếp hạng, Boss, Auto, Tuyệt kỹ, Chỉnh kỹ năng. Tái sử dụng tài nguyên hiện có khi phù hợp.
- `src/featureIcons.js` ánh xạ thời tiết sang ảnh; trạng thái Auto chỉ cập nhật nhãn chữ, không ghi đè nút có ảnh. CSS dùng ảnh nền trong suốt, không sửa khung chức năng cũ, không đổi cơ chế game hoặc dữ liệu lưu.
- Kiểm tra đạt: `node scripts/feature-icons-test.mjs`, `node --check` các module sửa, smoke test, mobile landscape, landscape HUD sync, và cả 10 kích thước của `scripts/hud-layout-test.mjs` bằng Edge headless. Nút Tuyệt kỹ đặt ảnh trên chữ thay cho dấu mũi tên để không tràn màn nhỏ; giữ màu trạng thái và aria-expanded. Chưa xem trực tiếp phiên chơi vì cổng local không phản hồi yêu cầu kiểm tra.
- Chỉ cập nhật bản local, không kết nối hay triển khai backend; chưa rà hết biểu tượng trang trí trong các bảng chuyên sâu.
