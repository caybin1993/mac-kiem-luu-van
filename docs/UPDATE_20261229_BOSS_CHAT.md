# Bản sửa 29/12 – Chat an toàn, phó bản và yêu quái

## Khôi phục giao diện bảng chat

Bộ định dạng của bảng chat nhỏ nằm ở styles/hud-chat.css và được nạp từ trang game. Khung đóng được ẩn hoàn toàn. Khung mở nằm phía trên thanh điều khiển ở màn dọc và ở vùng giữa hai cụm nút trên điện thoại xoay ngang. Tên đầy đủ và tên rút gọn dùng chung một nút cho mỗi kênh, hiển thị theo bề rộng khung. Nhật ký có vùng cuộn riêng. Enter khi đang ghép dấu tiếng Việt được dành cho bộ gõ. Các luồng gửi và nhận giữ nguyên cấu hình hiện có.

## Khôi phục giao diện Danh mục

Stylesheet styles/game-panels.css định dạng Danh mục và các tab Nhiệm vụ. Danh mục dùng lưới thích ứng với màn dọc và màn ngang, có hàng tiện ích riêng và giới hạn kích thước biểu tượng tiền tệ. Khung chat trong cửa sổ riêng dùng chung lớp điều khiển với bảng chat nhỏ. Nút Đổi NV bị vô hiệu khi phiên Studio đã cố định nhân vật hoặc bản game chỉ có một ô nhân vật.

- Chat: dữ liệu từ kênh cũ không còn được đọc bởi người chơi thường; kênh thế giới mới world_chat_v3; tổ đội và tông môn đọc theo thành viên hiện tại; mật đàm ghi 2 hộp thư theo UID, không dùng tên để cấp quyền; kênh lân cận kiểm tra bản đồ hiện tại từ presence (presence vẫn do client cập nhật). Không giả mạo thông báo hệ thống bằng client; thông báo join/leave thể hiện ở HUD. Cần thử Security Rules với Firebase Emulator và 2+ tài khoản trước khi phát hành, chưa triển khai.
- Cổ Mộ: từ chối khi đang có thử thách, đấu trường hoặc đã bị hạ gục, không hồi HP/MP hay đổi trial khi bị từ chối.
- 24 PNG riêng mới, 10 Boss, 14 quái thường. Kiểm kê 100 spawn có customAssetKey: 25 ảnh riêng kể cả ảnh cũ, 75 mẫu dùng 14 chủng loại gốc và màu variant, ưu tiên sheet có sẵn tại map Pine và các map đã làm sprite. Studio xem ảnh thực qua catalog ID.
- 10 Boss có hai mẫu chiêu luân phiên; phạm vi báo trước, sát thương theo power/atk cũ, không nhân sát thương vùng chồng, tăng số vùng khi cuồng nộ. Hoạt ảnh chạy/đánh/trúng đòn/chết dùng renderer hiện có, không phải sprite sheet nhiều frame mới.
- Không sửa save, ID quái, bảng loot, CP hoặc STAT_SCALE, không triển khai GitHub/Firebase.
- Test: scripts/monster-art-security-test.mjs, scripts/boss-runtime-test.mjs, scripts/chat-scope-test.mjs, scripts/tomb-dungeon-test.mjs, scripts/studio-world-test.mjs, smoke-test.
