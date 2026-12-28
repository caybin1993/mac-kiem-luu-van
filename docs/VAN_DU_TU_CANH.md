# Vân Du Tứ Cảnh — mở rộng bản đồ từ tài nguyên cũ

Mốc local Studio 5.0, ngày 27/12/2026. Không xuất bản cloud, không đổi save, không ghi đè 38 map gốc.

## Tuyến mới

Linh Lộ Cốc ↔ Vân Mộc Khê ↔ U Trúc Tiểu Cảnh ↔ Ngân Nguyệt Độ ↔ Huyền Tinh Động ↔ Tử Tinh U Động.

| ID | Tên | Địa hình kế thừa | Cảnh giới (index) | CP đề xuất | Quái (gồm Boss) |
|---|---|---|---:|---:|---:|
| van_moc_khe | Vân Mộc Khê | dewGrove | 0 | 1.200 | 36 |
| u_truc_tieu_canh | U Trúc Tiểu Cảnh | bambooHollow | 3 | 6.500 | 36 |
| ngan_nguyet_do | Ngân Nguyệt Độ | moonLake | 6 | 28.000 | 40 |
| huyen_tinh_dong | Huyền Tinh Động | fungalVault | 7 | 44.000 | 40 |

- 4 map độc lập, 10 cổng hai chiều, 152 điểm quái sống (gồm 4 Boss), 16 linh thảo, 16 cảnh vật kèm collider, 8 bảng rơi độc lập (4 map và 4 Boss). Không nhân STAT_SCALE lần hai.
- Bản nháp bổ sung đúng hai cổng nối tại Linh Lộ Cốc và Tử Tinh U Động; giữ nguyên các cổng có sẵn. Không sửa cấu hình game nền.
- Giữ nguyên hình minh họa, kích thước và mặt nạ va chạm cũ; bố trí lại cụm sinh quái, cảnh vật, thảo dược, cổng, thời tiết và ngày đêm. Chưa vẽ địa hình mới. Quái và Boss sử dụng mẫu gốc, không tạo thêm sprite mới.
- Bảng rơi riêng Boss thay bảng rơi map theo quy tắc Studio, tỷ lệ là mức thử nghiệm; cần chơi cân bằng trước khi phát hành.

## Công cụ mở rộng

World Editor → Tạo bản đồ → Địa hình nguồn. Chọn một bản đồ chiến đấu gốc (không dùng làng, Trang Viên, đấu trường hoặc phó bản khóa); Studio giữ nền, collider và kích thước. Bản đồ mới có ID riêng, cổng/quái/NPC/tài nguyên phải đặt riêng. Có thể thay nền PNG như trước, dùng collider tự vẽ và khôi phục nguồn.

Schema v1 thêm trường tùy chọn `terrainSource` (ID gốc). Khi render/collision, nguồn được giải tham chiếu từ BASE; trạng thái zone, loot, portal và spawn của bản đồ mới vẫn dùng ID mới. Không nhân bản file ảnh. Thử map kế thừa mặc định chọn cảnh giới đề xuất cho hồ sơ sandbox. Tham số `realm` có thể thay đổi cảnh giới thử nghiệm. Dropdown dịch chuyển chỉ đồng bộ khi zone thật đổi, không giật lại lựa chọn mỗi khung hình.

## Mở chạy thử

- http://127.0.0.1:5280/studio/preview.html?kind=draft&map=van_moc_khe
- http://127.0.0.1:5280/studio/index.html (World Editor; tìm Vân Du Tứ Cảnh).
- `node scripts/install-vandu-region.mjs` kiểm tra pack; thêm `--apply` lưu bản nháp local nếu chưa có ID nào trùng. Không overwrite hoặc publish. Lịch sử Studio có bản trước khi thêm.

## Kiểm thử

`node --experimental-vm-modules scripts/studio-world-test.mjs` kiểm tra 38 map gốc, kế thừa art/footprint chính xác, collider walk/fly, đường A* đến mọi điểm, quái/Boss, loot, 10 lượt chuyển cổng thật của GameWorld, không lưu profile. Cổng cũ Vụ Trà Bình → Lạc Anh Giản còn cảnh báo thiếu đường về đã có từ trước.
