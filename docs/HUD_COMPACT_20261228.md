# HUD chiến đấu gọn — 28/12/2026

- Thiết kế riêng theo tài nguyên Mặc Kiếm Lưu Vân: nền ngọc sẫm, viền đồng mảnh, bỏ khung lồng ngoài. Tham khảo nguyên tắc phân vùng màn hình, không sử dụng tài nguyên của game khác.
- Màn dọc: thanh nhân vật và minimap rút gọn; nhiệm vụ và Auto/Menu một hàng; 7 phím chức năng thật chuyển lên dưới nhiệm vụ; Song Binh xếp dọc bên trái, cụm chiêu bên phải, tuyệt kỹ vẫn mở/đóng. Giới hạn log hiển thị hai dòng, không thay logic loot. Chat chỉ mở theo yêu cầu.
- Màn ngang: chuyển lại chính DOM thanh 7 mục xuống vị trí cũ, không tạo nút hoặc listener trùng. `ResizeObserver` hiện có vẫn đo lại HUD. Không thay save, chỉ số, combat, online transport hoặc trạng thái cooldown.
- Các file: `index.html`, `src/main.js`, `styles/field-hud-compact.css`, bản preview và script tạo/kiểm tra preview trong `scripts/`.
- Kiểm thử: `node --check`, `mobile-landscape-test.mjs`, smoke-test đạt. Fixture `hud-layout-test.mjs --fixture` chạy trong trình duyệt thật, 8/8 trường hợp không có lỗi hình học. Chrome headless trong môi trường sandbox bị lỗi GPU nên dùng fixture trình duyệt thay thế; trường hợp ngang mobile có cấu trúc HUD góc tuyệt đối, không dùng chiều cao header làm kích thước card. Chạy local Admin Test, mở Túi Đồ và Menu thành công, không có lỗi Console được ghi nhận. Chưa kiểm tra trên điện thoại vật lý hoặc máy chủ online.
- Xem trước không ghi save: `/hud-preview.html`. Game local: `/?admin=1`. Không push hoặc deploy.

## HUD tròn

- Ảnh đại diện và radar màn dọc chuyển sang vòng tròn viền đồng/ngọc, bỏ nền bao chữ nhật; thanh chỉ số vẫn đầy đủ. Radar dùng canvas 112×112, phép chiếu giữ tỷ lệ thế giới và luôn lấy người chơi làm tâm, kể cả tại biên. Đại Địa Đồ giữ bản đồ đầy đủ; màn ngang giữ minimap tổng quan cũ 110×62.
- `src/minimapProjection.js` chỉ tính tọa độ hiển thị. `world.js` dùng chung phép chiếu cho địa hình, quái, boss, tài nguyên và cổng. Không thay collision, tọa độ người chơi hoặc save. Phần ngoài biên được tô nền tối.
- `minimap-projection-test.mjs`, `node --check`, smoke-test và kiểm tra xoay màn hình đều đạt; fixture trình duyệt 8/8 kích thước đạt (kiểm tra tỉ lệ vòng tròn). Vào game local và mở Đại Địa Đồ từ radar thành công, Console không ghi lỗi. Chưa thử trên điện thoại vật lý, chưa triển khai online.


## Compact profile and spaced circular skills
- Portrait only: profile width 57% of shell (185–255px, capped by available grid space); smaller avatar, readable resource rows, full existing height to prevent XP/realm overlap.
- All skill slots use circular rank-colored rims, 38–52px diameter and 5–8px gaps; cooldown, lock and key overlays remain. Landscape unchanged.
- Browser geometry fixture: 8/8 pass (including 320px portrait); smoke-test, pointer controls and landscape test pass. Physical phone not tested. Local only.


## Song Binh direct selector
- Portrait: remove full-width weapon cards; two 38–48px artwork medallions side by side with unframed labels, gold rim and jade dot for active weapon. No gameplay handler changes; Q/Tab preserved, ARIA pressed and dynamic tooltips reflect equipped slot. Landscape layout unchanged.
- Updated HUD preview to demonstrate switching selection without saves. Browser fixture 8/8, syntax checks, pointer controls, mobile landscape and smoke-test pass. Real phone not tested. Local only.

## Đả Tọa, Ngự Kiếm và Hồi Thành không khung

- Sửa `styles/field-hud-compact.css`, cập nhật phiên bản CSS trong `index.html` và tạo lại `hud-preview.html`. Chỉ ba nút thao tác nhanh mất nền, viền và bóng khung; giữ icon gốc, chữ dưới icon, vùng chạm, ID và logic xử lý cũ ở cả màn dọc lẫn ngang. Hai nút có trạng thái bật dùng chữ xanh và ánh sáng nhẹ trên icon, không xuất hiện lại khung.
- Quyết định kiến trúc: một quy tắc CSS dùng chung cho hai chế độ màn hình, giới hạn theo ID; không tách nút, đổi listener, save hoặc cơ chế gameplay.
- Kiểm thử `node --check`, `mobile-landscape-test.mjs`, `player-actions-test.mjs` và smoke-test đạt. Bổ sung kiểm tra viền/nền, bố cục icon và chữ, trạng thái bật/tắt và nhãn Đang Bay vào `hud-layout-test.mjs`. Chrome headless không trả kết quả; chạy fixture bằng Chrome GUI: ba nút đạt 10/10 kích thước, toàn HUD đạt 9/10. 640×200 ngang còn cảnh báo chồng góc HUD, đối chiếu xác nhận có từ trước thay đổi. Xem trước HUD tại cổng 5280 đã hiển thị đúng. Chưa thử điện thoại vật lý, không triển khai online.

## Thanh 7 tính năng không khung và nút hỗ trợ chiến đấu bo tròn

- Bỏ toàn bộ nền chung, viền ngoài, vạch chia và nền khi nhấn của Binh Khí, Tu Hành, Túi Đồ, Phi Kiếm, Bách Công, Nhiệm Vụ, Bản Đồ. Giữ icon gốc và chữ vàng kem có bóng tối, khi tương tác hiện màu xanh ngọc. Điều chỉnh chiều rộng theo độ dài nhãn ở màn rất hẹp để không cắt Bách Công/Nhiệm Vụ.
- Tuyệt kỹ: nút bo viên thuốc, mũi tên trạng thái, xanh ngọc khi mở. Chỉnh kỹ năng: nút tròn với bánh răng và dấu báo cũ. Auto: nút viên thuốc nhỏ viền đồng, xanh ngọc khi đang hoạt động; giữ chính xác logic mở cài đặt và nhãn Auto ●. Áp dụng màn dọc/ngang bằng một lớp CSS dùng chung có phạm vi ID; chỉ thêm ID cho DOM thanh điều hướng hiện có, không đổi listener, kỹ năng, save hoặc game cũ.
- Cập nhật preview không ghi save và trạng thái `aria-expanded` khi xem thử mở/đóng Tuyệt kỹ. Kiểm tra Chrome in-app trên fixture 10 kích thước: tất cả nút/nhãn mới đạt 10/10, toàn HUD 9/10 (cảnh báo góc HUD 640×200 có từ trước). Xem thực tế HUD preview trên nền bản đồ, thử mở/đóng hàng Tuyệt kỹ thành công. `node --check`, mobile-landscape, skill-aim-controls và smoke-test đạt. Không thử điện thoại vật lý, không phát hành online.
