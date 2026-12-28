# Chế độ màn ngang điện thoại

- Tự nhận viewport ngang có chiều rộng từ 400px và chiều cao tối đa 600px; không ghi đè lựa chọn camera trong save/localStorage. Màn dọc trở lại lựa chọn dọc; chế độ ngang desktop vẫn giữ nguyên.
- Canvas phủ toàn vùng nhìn thấy, HUD nhân vật trái trên, bản đồ nhỏ phải trên, thao tác trái dưới, kỹ năng phải dưới, 7 tab giữa dưới. Vùng giữa dùng cho chiến đấu; chat mở theo yêu cầu và giới hạn kích thước.
- `src/displayLayout.js`, `src/main.js`, `src/skillAimControls.js`, `src/modals.js`, `styles/mobile-landscape.css`, `index.html`. Hủy joystick và kéo ngắm đang diễn ra khi đổi hướng; không thay đổi chiến đấu, save, mạng hoặc dữ liệu game.
- Kiểm thử: `node scripts/mobile-landscape-test.mjs`, `node scripts/skill-aim-controls-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`; kiểm tra trực quan trình duyệt 640×213, 844×380 và 391×844. Test HUD headless cũ không chạy được do tiến trình GPU Chrome bị lỗi trong môi trường này, cần thử lại trên máy thật.
- Bản local 5280, không triển khai GitHub/Firebase. Cần kiểm tra trên điện thoại vật lý, gồm vùng khuyết màn hình, thanh trình duyệt và đa điểm chạm.
