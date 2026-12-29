# Thiên Cơ Lệnh — Bảng sự kiện 5.0

Mốc 29/12/2026: bảng sự kiện cá nhân trong game thường/local, mở bằng nút **Sự kiện** trên HUD hoặc Menu. Có giao diện dọc và ngang, bốn tranh pixel art mới (Thanh Vân, Thiên Lôi, Linh Dược, Trấn Ma) được tạo riêng cho Mặc Kiếm Lưu Vân. Không sử dụng tài nguyên từ game tham khảo.

## Lịch lặp mỗi giờ (UTC+7)

| Hoạt động | Phút mỗi giờ | Mục tiêu | Thưởng thêm |
|---|---|---|---|
| Thanh Vân Trừ Yêu | 00–20 | 20 yêu thú ở map săn ngoài phụ bản | 2 Huyền Thiết + 1 Minh Vân Sa |
| Thiên Lôi Yêu Vương | 15–35 | 1 boss ở map săn ngoài phụ bản | 3 Huyền Thiết + 1 Minh Vân Sa |
| Linh Dược Tầm Tung | 30–50 | 3 cụm Linh Thảo ngoài đồng | 3 Minh Vân Sa |
| Trấn Ma Thiên Tháp | 45–60 | Vượt 1 tầng Trấn Ma Tháp | 3 Huyền Thiết + 2 Minh Vân Sa |

Chọn tham gia khi mở; các chiến tích thật trong khung giờ mở cộng dồn cùng ngày, ngày Việt Nam. Nhận thưởng một lần/ngày, có thể nhận sau khi khung giờ đóng đến trước 00:00. Bốn hoạt động cả ngày (Cổ Mộ Tàng Kiếm, Lôi Đài Luận Kiếm, Linh Điền Vấn Đạo, Tiên Đồ Nhật Khóa) mở luồng gameplay hiện có, không cấp thưởng trùng.

## Kiến trúc và giới hạn

- `src/eventBoard.js`: lịch, sổ tiến độ theo hồ sơ (`eventBoard.version=1`), xác thực tham gia/nhận thưởng và hoàn tác nếu lưu lỗi. Không thay đổi bảng loot, `STAT_SCALE`, ID dữ liệu cũ hay hệ số sức mạnh. Quy tắc dùng đồng hồ thiết bị cho bản local, không coi là server authoritative.
- `src/world.js`: ghi chiến tích ở các điểm gameplay thật (giết quái/boss ngoài vùng an toàn/phụ bản, hái Linh Thảo, vượt tầng). Không dùng bộ đếm giao diện làm nguồn thưởng.
- `src/eventBoardUI.js`, `styles/event-board.css`: bố cục thích ứng, đếm ngược, tình trạng, thưởng thật, điều hướng hoạt động. Tài nguyên 4 tranh cắt từ `assets/ui/event-art-atlas.png`.
- Hồ sơ cloud bị chặn phần thưởng mới; không nối Firebase/Cloudflare hoặc xuất bản. Phòng Studio chỉ cấp thưởng trong bộ nhớ. Hồ sơ local/khách lưu theo đường lưu sẵn có; không có dữ liệu production được sao chép. Đồng hồ thiết bị có thể chỉnh, nên khi làm online phải chuyển toàn bộ lịch, thành tích và idempotency nhận thưởng sang máy chủ.
- Các khung giờ, mục tiêu và thưởng trên là thiết kế thử nghiệm, có thể chỉnh sau khi cân bằng kinh tế. Chưa xây boss toàn máy chủ, thành chiến, đấu giá và cạnh tranh realtime.

## Kiểm thử

`node --check` các tệp JS thay đổi; `node scripts/event-board-test.mjs`, `node scripts/mobile-landscape-test.mjs`, `node scripts/landscape-hud-sync-test.mjs`, `node scripts/guest-onboarding-test.mjs`, `node --experimental-vm-modules scripts/smoke-test.mjs`. Kiểm tra thêm trên trình duyệt local bằng nhân vật kiểm thử. Không test multiplayer production.

## Cập nhật lối vào (29/12/2026)
Sự kiện thay Bách Công ở vị trí thứ năm trên thanh chức năng chính. Không còn nút Sự kiện cạnh Menu; Bách Công vẫn truy cập từ Menu. Icon thiên thư jade-vàng được vẽ riêng, tối ưu PNG 64×64 nền trong suốt (`assets/ui/event-icon.png`).
