# Combo và thông báo Lực Chiến — 28/12/2026

## Thay đổi giao diện

- Bỏ nền hộp viền vuông của Combo, giữ vị trí cạnh phải màn dọc và vị trí màn ngang đã định. Chữ số lớn màu kim, vệt kiếm khí, bóng tương phản nhẹ và thanh thời gian ngọc mảnh. Ba sắc thái theo mốc 2–5, 6–9, 10 trở lên; động tác nhấn số chỉ chạy khi số combo thay đổi. Hiển thị tỷ lệ sát thương cơ bản chính xác (2,5% mỗi combo, tối đa 25%) và dòng riêng “Tuyệt kỹ +35%” từ 6 combo; không thay công thức, ngưỡng hoặc thời hạn 3,5 giây.
- Thông báo Lực Chiến mới dùng dải lụa xanh ngọc–kim, số tăng nổi bật, số cũ/mới bên dưới. Số lớn dùng formatNumber; giá trị đầy đủ có trong aria-label/title. Đặt dưới phần HUD đang hiển thị ở màn dọc, giữa mép trên ở màn ngang; không phủ chỉ số HP/MP, không chặn thao tác và nằm dưới cửa sổ gợi ý trang bị/modal. Giữ tự đóng 2,3 giây; sự kiện mới thay thông báo cũ, không tạo chuỗi thông báo chồng nhau.
- Vòng linh quang tăng Lực Chiến trong Canvas thay hai vòng lớn và 18 hạt bằng hai cung sáng mảnh, 8 tinh quang và tối đa 8 hạt nhỏ. Chữ nổi dùng formatNumber và căn theo chiều rộng thực trong camera; không thay đổi thưởng, save, âm thanh hoặc cơ chế phát hiện tăng lực chiến.
- `src/combatFeedbackUI.js` tách logic hiển thị khỏi gameplay; `src/combatFeedbackVfx.js` tách renderer; `styles/combat-feedback.css` nạp sau HUD cũ, giới hạn selector vào hai thành phần. Tôn trọng prefers-reduced-motion; thanh combo dùng transform để tránh phát lại hoạt ảnh/đổi layout ở mỗi frame.

## Kiểm thử

- `node --check` các mô-đun và script đã đổi.
- `node scripts/combat-feedback-test.mjs`: tỷ lệ, mốc cường hóa, timer, chỉ phát lại hoạt ảnh khi combo đổi, sự kiện tăng LC, thay/hủy toast, vị trí theo HUD, renderer và markup.
- `node scripts/mobile-landscape-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`, `node --experimental-vm-modules scripts/pet-combat-world-test.mjs`: kiểm hồi quy hệ thống hiện có.
- `node scripts/build-hud-preview.mjs`; mở `http://127.0.0.1:5280/hud-preview.html?feedback=1` trên Chrome, quan sát giao diện thật với bản đồ và số combo thay đổi. Đã điều chỉnh toast xuống dưới HUD sau lần xem đầu tiên và xác nhận lại vị trí. Preview dùng dữ liệu mẫu, không khởi tạo game hay đọc/ghi hồ sơ. Chưa kiểm thử trên điện thoại vật lý.
- Chỉ sửa bản sao 5.0; không thay backend, không phát hành online.
