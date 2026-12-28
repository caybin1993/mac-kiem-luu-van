# Quy hoạch Tứ Giới — bản nháp 12

## Trình chỉnh sửa

- `/studio/realm.html`: sơ đồ địa lý, nhánh theo khu vực, danh sách bản đồ, boss, lực chiến đề xuất, cổng thật; mở World Editor hoặc chạy thử trực tiếp.
- `/studio/index.html` và `/studio/run.html`: danh sách chia theo cùng 4 giới và các khu trực thuộc.
- Game: Bản Đồ → Tứ giới. Các tab Khu Vực, Nhân Giới, Ngoại Vực, Linh Giới, Quan Thiên cũ vẫn dùng được.

## Bốn giới

| Giới | Số bản đồ | Vùng |
|---|---:|---|
| Linh Giới | 10 | Thiên Cung, Tiên Thành, Thần Vực |
| Ngoại Vực | 12 | Hoang Vực, Thiên Môn, U Vực |
| Phàm Giới | 20 | Thanh Lâm, Nhân Gian, Kiếm Vực (gồm Trang Viên và 2 khu đặc biệt) |
| Ma Giới | 3 | Huyết Vực, Ma Môn, U Minh |

Tên vùng là nhãn phân nhóm, không đổi tên hoặc ID map cũ. Cổng thực tế là nguồn tuyến đường. CP chỉ là đề xuất, không thêm chặn cảnh giới mới; nút dịch chuyển giữ cơ chế cũ.

## Ma Giới mới

- Ma Môn Quan: vùng an toàn, vào từ Trầm Mặc Quật, hai cổng đường bộ tới Huyết Sa Hoang và U Minh Ma Uyên. Dùng địa hình Thanh Đồng Bí Cung ban đêm.
- Huyết Sa Hoang: dùng Hoàng Sa Cổ Đạo; 27 quái thường/tinh anh, 1 Huyết Sa Ma Tướng (Lv.22); Huyết Sa Phong Bạo và dạng cuồng nộ.
- U Minh Ma Uyên: dùng Tử Tinh U Động; 30 quái thường/tinh anh, 1 U Minh Ma Quân (Lv.27); U Minh Đoạt Hồn và dạng cuồng nộ.
- 8 ID yêu quái mới trong Monster Editor; 4 skill definitions trong Skill Editor. Tái sử dụng sprite, không thay ảnh gốc. Bảng loot map/boss độc lập chỉnh trong Studio.
- Hai cặp cổng bổ sung: Nguyệt Kính Hồ ↔ Bạch Vân Thiên Đài; Thanh Đồng Bí Cung ↔ Bạch Vân Thiên Đài.
- Xuất bản local vẫn ở revision 0; dữ liệu mới chỉ có trong draft. Không có tuyến chính tuyến hoặc cổng khóa cảnh giới riêng của Ma Giới tại bước này.

## File

`src/worldHierarchy.js` phân nhóm và tính đường theo hướng cổng thật; `src/worldHierarchyUI.js` render; `src/studioDemonRegion.js` và `src/studioRealmRoutes.js` tạo dữ liệu không phá hủy. Scripts install kiểm tra và lưu qua API với revision guard. Không chỉnh save, không triển khai online.
