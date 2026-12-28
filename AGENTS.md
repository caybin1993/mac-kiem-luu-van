# Mặc Kiếm Lưu Vân 5.0 — quy tắc làm việc bắt buộc

Đọc `docs/HAN_DOI_5.0.md` trước khi phát triển. Đây là bản sao độc lập của 4.2.1, không phải bản 5.0 đã hoàn thiện.

- Chỉ sửa bên trong thư mục `mac-kiem-luu-van-5`. Không sửa, xóa hay triển khai lại `../van-binh-van-dao-next`, Firebase hoặc GitHub cũ.
- Mọi nội dung, công cụ quản trị và hướng dẫn cho người dùng phải bằng tiếng Việt rõ ràng. Giữ phong cách RPG tu tiên pixel art 16-bit, giao diện dọc, góc chính diện/3/4 ngang, `flipX`; không dùng `flipY` cho nhân vật, binh khí hoặc phi kiếm.
- Tái sử dụng 38 bản đồ, 112 mẫu quái (gồm 30 boss), 13 hệ binh khí và kho sprite/hiệu ứng cũ. Kiểm kê từ mã, không thiết kế lại tài nguyên nếu chưa cần. Giữ nguyên ID dữ liệu nội dung, `formatNumber()`, `STAT_SCALE` đúng lớp, quy tắc walk/fly, va chạm và hạ cánh an toàn.
- Không giảm tần suất chuyển động realtime hoặc bỏ nội suy để giảm quota; kiểm thử nhiều client, độ trễ, giật hình và reconnect trước khi đổi transport. Tách dữ liệu chuyển động khỏi lưu tiến trình.
- Firebase bị ngắt kết nối trong bản sao; các tài liệu Firebase cũ chỉ tham khảo. Cloudflare là mục tiêu backend mới, chưa được nối. Không bật gói trả phí, không cấp quyền hoặc tự động phát hành lên cloud khi chưa được người dùng đồng ý.
- Mọi trình chỉnh sửa cần có chức năng thật: lưu bản nháp, kiểm tra dữ liệu, xem trước, hoàn tác/khôi phục phiên bản, nhập/xuất cấu hình và xuất bản có xác nhận. Không hiển thị chức năng giả hoặc tín hiệu thành công khi chưa lưu thật.
- Phân tách quyền và dữ liệu game thử nghiệm/chính thức; server xác thực quyền admin, quyền sở hữu và phần thưởng. Tuyệt đối không lưu bí mật trong frontend. Không sao chép tài khoản/save production sang hệ mới.
- Sau mỗi thay đổi chạy `node --check`, các test liên quan, `node --experimental-vm-modules scripts/smoke-test.mjs`, kiểm thử UI/mobile nếu có. Không tuyên bố đã test multiplayer production nếu chỉ test mock/local.
- Phát triển theo từng mốc có thể chạy thử; không xây 60 màn hình rỗng. Cập nhật nhật ký triển khai và quyết định kiến trúc trong `docs/`.

Chạy local: `node server.mjs` → `http://127.0.0.1:5280/?admin=1` → **Vào game kiểm thử local**. Cổng 4271 thuộc game cũ.

**Cập nhật mốc 1–2:** World Editor phiên bản local đầu tiên đã triển khai. Đọc `docs/WORLD_EDITOR_5.0.md` để nắm các tính năng, cách mở và giới hạn. Dùng /studio/ và phòng chạy thử, không áp trực tiếp bản nháp vào save/game thường. Cloudflare và các editor chuyên sâu chưa triển khai.
