# Thiên Lôi Yêu Vương — 29/12/2026

- Phụ bản cá nhân Lôi Đình tái dùng bản đồ instance Cổ Mộ độc lập trong lượt đấu; không sửa 38 bản đồ và ID boss cũ. Bắt đầu từ bảng Thiên Cơ Lệnh vào phút 15–35 mỗi giờ Việt Nam; giới hạn 150 giây. Bản admin local có nút thử boss không thưởng ngoài khung giờ.
- 6 sprite RGBA nguyên bản trong assets/thunder-boss: hai chờ, hai bước, tụ lực, bổ kích. Kích thước hiển thị 185 px, thân hướng 3/4 ngang, chỉ flipX, hiệu ứng linh điện, vòng chân và tan biến khi bị hạ.
- Ba kỹ năng theo vòng lặp: Lôi Đình Trảm (3 vùng theo hướng đánh), Cửu Tiêu Lạc Lôi (4 vòng sét), Thiên Lôi Diệt Thế (6 vùng quanh boss). Vùng báo nguy trùng hình học gây sát thương, có cửa né; dưới 50% HP cuồng nộ nhanh hơn. Boss dựa trên ATK/maxHP của nhân vật, giá trị ban đầu cần cân thêm qua chơi thật.
- Chỉ ghi tiến độ sự kiện sau khi hạ đúng boss trong giờ mở, không tính các boss săn thường. Một lần thưởng/ngày theo ledger hiện hữu, không rơi loot/tiền ngoài phần thưởng Thiên Cơ; nếu lưu lỗi không báo đã nhận. Không thưởng trong chế độ thử. Hết giờ/thất bại quay về thành; 2,3 giây sau thắng quay về thành. Không phát hành hoặc đồng bộ boss online.
- Kiểm thử scripts/thunder-boss-test.mjs (GameWorld, di chuyển, 3 chiêu, hit, cuồng nộ, render, thử boss không thưởng), scripts/event-board-test.mjs, smoke-test.mjs.
