# Khung tạo nhân vật và sửa Chơi ngay — 27/12/2026

- `styles/auth-button-frames.css`: sử dụng khung PNG đồng vàng/ngọc bích sẵn có của trang đăng nhập dưới dạng border-image 9-slice không fill; giữ kích thước panel, màu giấy, bố cục, 6 hình nhân vật, 13 binh khí. Thanh cuộn đổi màu đồng, không đổi cách chọn.
- `src/main.js`: loại đoạn return sớm mở lại màn tạo nhân vật; phân biệt khách/admin/account, giữ lựa chọn tên, nhân vật và song binh; khách mới vào game, khách cũ tiếp tục hồ sơ riêng. Nhánh account phải xác thực và lưu Cloud thành công, không giả báo thành công. Backend chưa kết nối nên nhánh tài khoản chưa kiểm thử online.
- `src/state.js`: khóa lưu khách riêng, không ghi đè hồ sơ tài khoản hoặc roster; khách cũ không có chủ tài khoản được đọc chuyển tiếp không sửa save gốc; khách admin test dùng khóa khác. `src/firebaseConfig.js`: khách offline không bật quyền admin; `src/firebaseService.js`: chặn ghi Cloud đối với khách.
- `index.html`: tăng phiên bản CSS và module khởi động để tránh cache.
- PASS `node --check` các JS sửa, `scripts/guest-onboarding-test.mjs`, `scripts/studio-local-run-test.mjs`, smoke-test toàn bộ.
- Trình duyệt: kiểm tra tạo khách và vào Làng Thê Hà, tải lại và Chơi ngay tiếp tục đúng nhân vật; dùng origin localhost:5280 để không ghi vào save người dùng 127.0.0.1:5280. Console không có lỗi trong thao tác. Chưa test thiết bị mobile thật hoặc đăng nhập online.
- Không thay đổi dữ liệu Studio revision 20, không VFX mới, không Firebase/GitHub/Cloudflare.
