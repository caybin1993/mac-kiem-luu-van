# Ổn định Mặc Kiếm Lưu Vân 5.0 — 27/12/2026

## Phạm vi
- Bản nháp Studio revision 14 (48 bản đồ), không xuất bản và không sửa world.json.
- Sao lưu mã nguồn đã sửa và world.json tại .studio-data/qa-backup-20261227/.
- SHA-256 bản nháp trước/sau: B312DE0117E1855C818FE4424B934218D30B3A13F6E9F4A401EC2A9EBA7D217C.
- Phiên trình duyệt chạy cục bộ thử nghiệm độc lập, không lưu hồ sơ người chơi.

## Sửa lỗi
- src/dailyProgress.js, src/state.js, src/questHub.js, src/npcSideQuests.js: reset nhật khóa theo ngày Việt Nam, giữ tiến độ tích lũy phụ tuyến, bảo toàn ID và phần thưởng đã nhận, sửa điều kiện Trúc Cơ/Kết Đan theo bảng cảnh giới thật, các điều kiện thay thế phụ tuyến theo mô tả. Dữ liệu lịch sử không ghi nhận trước đây không thể khôi phục; chuyển ngày UTC cũ thận trọng để tránh nhận thưởng hai lần.
- src/modals.js, src/itemArt.js, src/studioContentModel.js, src/state.js, src/world.js: Trung Hoàn Đan dùng thủ công hồi 55% HP tối đa; không tiêu hao thuốc khi đầy HP; đúng tên vật phẩm khi nhặt.
- src/chronicle.js, src/chronicleUI.js, src/studioWorldModel.js: Yêu Phổ lấy catalog đang hoạt động, 212 mục trên draft revision 14.
- src/realmAtlas.js: không đóng atlas khi yêu cầu di chuyển bị từ chối.
- src/main.js, index.html: đồng bộ trạng thái nhật khóa và phiên bản load.
- scripts/quest-stability-test.mjs: kiểm thử hồi quy mới; cập nhật các bài kiểm tra cũ theo dữ liệu hiện hành.

## Kiểm thử
- node --check: 151 file, 0 lỗi.
- 19/22 script hoàn thành và đạt; smoke-test, collision-test, quest-stability-test đều đạt. Chạy smoke-test/collision-test bằng --experimental-vm-modules.
- 3 script kiểm tra bố cục (HUD, Yêu Phổ, Truyền Thừa) không chạy xong do tiến trình GPU của Chrome và Edge headless trên máy hiện tại bị lỗi. Yêu Phổ và Truyền Thừa đạt kiểm tra markup, chưa xác minh hình học tất cả viewport.
- Server cục bộ 5280 khởi động lại; API audit revision 14: 0 lỗi, 0 cảnh báo.
- Trình duyệt thực: vào game kiểm thử, mở Chính Tuyến, Nhật Khóa, Thử Thách, Ma Giới, atlas Ma Giới; chọn U Minh Ma Thành thành công; nhân vật hiển thị; không ghi nhận lỗi Console trong thao tác kiểm tra.
- Chưa kiểm thử tải online/multi-user, chưa cập nhật Firebase, Cloudflare hay GitHub.

