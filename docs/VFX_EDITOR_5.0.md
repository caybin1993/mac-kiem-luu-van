# VFX Editor – 27/12/2026

## Mở và sử dụng
- /studio/vfx-editor.html, từ Tổng quan, Skill Editor, Võ đài và bảng lệnh Ctrl+K.
- Chọn 13 hệ / 130 kỹ năng gốc; chỉnh bán kính 10–900 đơn vị, nửa chiều rộng đường thẳng 5–500. Vùng riêng mỗi đợt 5–400 (để trống dùng bán kính chiêu). Chiêu hồi phục không có bán kính sát thương; đạn đạo giữ cơ chế projectile và chỉnh tầm, VFX.
- Tạo 1–8 đợt đều, mốc 0–10 giây, hệ số từng đợt 0,05–20. Tạo đều chia tổng hệ số hiện tại, không nhân tổng sát thương theo số đợt. Tùy chỉnh tay có thể tăng/giảm tổng. Đợt kiểm tra lại quái trong vùng ở thời điểm đánh, hủy khi đổi map hoặc bị đánh bại. Đạn đạo, hồi phục và chiêu thay thế không chỉnh timeline mới tại trang này, tránh thay đổi cơ chế gốc; các chiêu tự tạo dùng Skill Editor.
- Chọn ảnh từ kho, tải PNG/WebP tối đa 8 MB, hoặc gắn hoạt ảnh sẵn có. Sheet cột/hàng 1–32, frame liên tiếp 1–64 theo hàng, FPS 1–30; kiểm tra chia hết kích thước ảnh. Nếu cần thứ tự khung hình đặc biệt, sử dụng Animation Editor. Cỡ VFX 0,2–5, thời lượng 0,15–3s, hòa trộn bình thường/cộng sáng. Không ghi đè asset cũ.
- Xem trước, tua, tốc độ 1×/0,5×/0,25×, vùng đánh, hoàn tác/làm lại, kiểm tra, khôi phục VFX, nhập/xuất JSON của đúng chiêu. JSON chỉ tham chiếu ảnh đã có trong kho, không chứa ảnh.
- Lưu bản nháp sử dụng API Studio với optimistic revision; xung đột không ghi đè. Nút lưu & thử mở map tea trong game sandbox với cảnh giới cao nhất và thuần thục 12. Không phát hành local hoặc online.
- Tích hợp dữ liệu qua combat.skillOverrides và combat.animations; trường vfxEditor chỉ kích hoạt timeline mới trong sandbox. Không tạo bảng dữ liệu khác. Kỹ năng không chỉnh dùng combat và VFX cũ. Sprite riêng cho kỹ năng advanced phát theo các đợt sát thương mặc định/tùy chỉnh. Không thay đổi save, tiêu hao MP, cooldown, cơ chế nhắm hoặc phi kiếm; giới hạn 64 hit chờ và 10 studioImpact cùng lúc. Chỉ thay dữ liệu khi người dùng lưu.

## Tệp
studio/vfx-editor.html, studio/vfx-editor.css, studio/vfx-editor.js, studio/dashboard.html, studio/combat.html, studio/vfx.html, studio/shared.js;
src/studioVfxModel.js, src/studioVfxRuntime.js, src/studioCombatModel.js, src/studioCombatRuntime.js, src/world.js, src/advancedSkills.js.
Sao lưu tệp trước sửa: .studio-data/vfx-editor-backup.
Kiểm thử: scripts/studio-vfx-editor-test.mjs, scripts/studio-vfx-world-test.mjs, scripts/studio-vfx-api-test.mjs.

## Kiểm thử
- 4 đợt chạy qua GameWorld.useSkill, MP/CD một lần, quái ngoài vùng không trúng, phi kiếm bay, không phát sinh đợt huyền thoại mặc định hoặc ghi save.
- Kiểm thử renderer, kiểm tra dữ liệu, nhập ảnh/sheet và lưu revision trong thư mục test tạm; không đổi dữ liệu chính. UI trình duyệt chọn sheet 4×2, chỉnh radius 320, tạo bốn đợt, validate và hoàn tác. Revision thực vẫn 17 (release 0), audit 0 lỗi / 1 cảnh báo có sẵn.
- Server local 5280 được khởi động lại để tải validator mới. Chưa đo FPS điện thoại thực; phòng thử đồ họa không mô phỏng sát thương, combat thật dùng nút chạy local.
