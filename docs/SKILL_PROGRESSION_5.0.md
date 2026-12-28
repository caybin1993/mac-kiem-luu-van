# Học chiêu thức 5.0 — bản nháp 24

Mở `http://127.0.0.1:5280/studio/study.html`. Chạy bản nháp ở Làng Thê Hà, Luyện Khí tầng 1 để kiểm tra tân thủ. Bản phát hành local vẫn 19, không cập nhật online.

## Quy hoạch

- 13 binh khí × 20 chiêu = 260 chiêu. 130 ID gốc không đổi, 130 chiêu bổ sung có ID riêng. Danh mục cho tối đa 1000 chiêu bổ sung; có kiểm tra ID, dữ liệu, tài nguyên, map và boss. Chiêu bổ sung sử dụng hệ thống VFX hiện hữu, kể cả timeline nhiều đợt; chưa vẽ 130 sprite riêng.
- Trong phiên thử mới, mỗi binh khí mở ba chiêu đầu. Gán 5 chiêu cho mỗi vũ khí trong Song Binh, phím 1–5 và 6–0; thi triển chiêu của vũ khí phụ tự đổi tay. Chiêu thứ 4 cần Luyện Khí tầng 2 và thuần thục 2. Chiêu 5–6 yêu cầu Trúc Cơ và thuần thục; thử luyện yêu cầu số quái hạ bằng binh khí tương ứng. Chiêu 7–10 cần Bí Tịch/Truyền Thừa cùng cảnh giới và thuần thục. Các chiêu Linh Căn có cổng hợp hệ hoặc Song/Dị.
- Mỗi lần hạ Boss ngoài bản đồ, tối đa hai trang cho hai chiêu đủ điều kiện, tỷ lệ mặc định 20%/35% theo phương thức. Bản đồ cần đạt tối thiểu cảnh giới chiêu trừ hai bậc. Có thể cấu hình nguồn riêng theo bản đồ/Boss. Tàn trang hiển thị khi nhận trong log và tại Tàng Kinh Các → Học chiêu; lĩnh ngộ tiêu hao đúng số trang một lần. Các chiêu gốc vẫn giữ cơ chế tiến hóa Bí Tịch cũ sau khi mở khóa.
- Năm tầng tu luyện: mỗi lần nâng cần 30 × tầng lần thực chiến của chiêu và 250 × tầng Nguyên Bảo. Nhân sát thương tối đa +20% ở tầng 5. Chỉ ghi nhận một lần thực chiến mỗi lượt thi triển khi thực sự gây sát thương. Hệ số không nhân vào CP hay STAT_SCALE.
- Bộ thử PvE/PvP của Studio đo 260 chiêu khi danh mục bật, so sánh cùng cảnh giới và Linh Căn; giả định đã lĩnh ngộ chiêu đủ điều kiện và chọn năm chiêu (hỗ trợ, hồi nhanh và sát thương cao). Không thay thế chơi thử PvP thực tế. Quyền Sáo có cảnh báo ở cấu hình mẫu nên cần cân bằng thêm.
- Bản nháp sandbox không ghi save, các hồ sơ/phiên ngoài bản nháp vẫn dùng cơ chế cũ. Chưa triển khai migration online, nguồn trang trong phó bản hay hoạt ảnh di chuyển riêng cho Thân Pháp; chúng hiện là chiêu đánh/hộ thân dùng VFX hiện có.

## Trình quản lý

Thêm/xóa chiêu bổ sung với ID riêng, cấu hình tên, điều kiện học, tàn trang, map/Boss, tỉ lệ rơi, hình đánh, sát thương, phạm vi, hồi chiêu, MP, hồi phục, làm chậm, hộ thân, ảnh icon/VFX từ kho, hoạt ảnh, số đợt đánh. Chiêu gốc chỉnh thông số trong Skill Editor / VFX Editor cũ. Có nhập/xuất JSON, hoàn tác/làm lại, xác thực, lưu nháp và xuất bản local cần xác nhận.

## Kiểm thử

```powershell
node scripts/skill-progression-test.mjs
node --experimental-vm-modules scripts/skill-progression-runtime-test.mjs
node --experimental-vm-modules scripts/smoke-test.mjs
```

Kiểm thử trực tiếp 260 lần thi triển GameWorld, tự đổi tay, gán kỹ năng, MP/CD, lĩnh ngộ, tăng tầng, tỷ lệ rơi, 52 PvE / 182 PvP và không ghi save. Đã kiểm tra Studio và Binh Khí/Tàng Kinh Các trên trình duyệt.
