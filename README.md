# Mặc Kiếm Lưu Vân 5.0 — dự án phát triển độc lập

Bản sao từ 4.2.1. World Editor 5.0 đã có bản local đầu tiên; backend Cloudflare chưa triển khai. Xem [AGENTS.md](AGENTS.md) và [docs/HAN_DOI_5.0.md](docs/HAN_DOI_5.0.md) trước khi sửa.

Chạy thử offline: `node server.mjs`, mở http://127.0.0.1:5280/?admin=1, chọn **Vào game kiểm thử local**. Cổng 5280 khác cổng 4271 của game cũ. Kết nối Firebase và triển khai cũ đã vô hiệu hóa trong bản sao.

Mở World Editor: http://127.0.0.1:5280/studio/ (hoặc chạy start-studio.bat). Xem docs/WORLD_EDITOR_5.0.md để biết hướng dẫn và giới hạn.

---

## Tài liệu lịch sử (chỉ tham khảo, không chạy lệnh deploy/cổng cũ)

# Vạn Binh Vấn Đạo — Màn Dọc 3.9.3
## Chạy game
- Giải nén toàn bộ dự án vào một thư mục.
- Yêu cầu: Node.js đã cài đặt.
- Nhấp đúp start.bat, trình duyệt sẽ mở http://127.0.0.1:4271.
- Dùng cổng 4271 để tách hồ sơ localStorage khỏi bản đang chạy trên 4189. Có thể dùng `PORT=4189` khi triển khai thay thế có chủ đích (sau khi dừng bản cũ); không tự chuyển dữ liệu giữa các cổng.
- Bản gốc không bị sửa; dữ liệu nhân vật của bản cũ không tự chuyển sang cổng mới.

## Các nâng cấp

### 3.9.3 — Va chạm & di chuyển
- Chạy bộ dùng collider nhà/nước/cây/đá và biên bản đồ; ngự kiếm chỉ bỏ qua collider được đánh dấu flyPassable. Combat và save không thay đổi.
- Sweep theo đoạn + trượt từng trục, chống xuyên vật cản khi lướt nhanh. Hạ cánh tìm điểm hợp lệ gần nhất; A* dùng cùng luật walk/fly, hiểu hình tròn và chữ nhật.
- Dữ liệu mask khớp hình ảnh map lặp; giữ cầu và bậc thang, 12 luống Trang Viên. Các cổng từng nằm trên collider được dịch nhẹ ra đường đi, giữ đích đến và quy tắc trở về.
- Chạy node --experimental-vm-modules scripts/collision-test.mjs để kiểm tra GameWorld thực, 74 đường qua cổng trên 31 map; node --experimental-vm-modules scripts/smoke-test.mjs để chạy bộ hồi quy.

### 3.9.2 — HUD cổ phong & icon hành động
- Vẽ lại Đả Tọa, Ngự Kiếm, Hồi Thôn với pixel art RGBA 48x48; thêm chuông, bình thuốc, la bàn và gear ADMIN.
- Khung trên ba cột: chân dung cắt từ sprite nhân vật, HP/MP/Tu Vi/CP; nút tiện ích 2×2 (tự hồi, góc nhìn, âm thanh, túi đồ); minimap.
- Đổi kiểu khung đồng/ngọc, giữ nguyên logic, dữ liệu và nav. Trang hud-preview.html chỉ dùng dữ liệu mẫu, không đọc/ghi save.

### 3.9.1 — HUD cổ phong
- `styles/hud-classic.css` đồng bộ HUD cổ phong nền than, viền đồng/ngọc, bo 2–3px; icon 7 tab và các chức năng cũ giữ nguyên.
- Minimap clip nội dung, vùng thời tiết/tên map có ellipsis; ADMIN chuyển biểu tượng vào hàng tiện ích trên, không tranh vị trí tự động. Tu Vi và Linh Ngọc dùng formatNumber, số HUD/cooldown dùng tabular-nums.
- Cụm kỹ năng 4 cột bằng nhau khi mở Tuyệt kỹ; khung dọc 720×1280 sử dụng hết chiều rộng, điện thoại 360×640 giữ một vùng chơi không bị HUD che ở giữa.
- `src/fieldLabels.js` bố trí nhãn địch/NPC/nhân vật/loot bằng ưu tiên và offset Y, đo vùng HUD thực (ResizeObserver), tránh hitbox hiển thị của nhân vật/cánh; tối đa 4 nhãn loot cùng lúc (không giới hạn vật phẩm hay sát thương). Minimap có clip Canvas.
- Không đổi mã lưu, cấu trúc hồ sơ hoặc thông số kỹ năng/trang bị. Kiểm tra cú pháp Node và 29 nhóm smoke-test, gồm test layout nhãn 720×1280/360×640; kiểm tra trực quan trên trình duyệt.

### 3.9 — Thập Đại Vũ Dực
- Làm mới hình ảnh sáu Vũ Dực cũ, giữ nguyên ID, tên, chỉ số, nội tại, giá mở và cấp đã bồi dưỡng. Bổ sung Huyết Sát Tu La, Thái Ất Nguyệt, Tinh Hà Lăng Vân và Hỗn Nguyên Vạn Linh (chỉ số/giá được đề xuất để thử nghiệm cân bằng).
- Ba atlas RGBA 5×2, mỗi ô 64×64 px (320×128): icon sạch, aura nguyên tố tách riêng, và bản kết hợp để xem trước. Có 10 icon và 10 aura PNG lẻ, ảnh nguồn giữ nguyên. Xem `assets/wings-v39/UNITY_IMPORT.md`.
- Cánh đập theo hai nửa, hạ/nhấc khi chạy, xòe khi dùng kỹ năng, aura riêng theo hệ. Trail/hạt khi di chuyển, lướt, đánh, vận chiêu và thăng cấp; tối đa 7 đợt hiệu ứng cánh đồng thời. Không lật theo chiều dọc. Icon trên card không chứa aura.
- Giữ bố cục list, cập nhật số lượng, sửa hiển thị chi phí bồi dưỡng theo công thức sẵn có, khóa nút khi đạt Lv.10.

### 3.8 — Vạn Kiếm Quy Nguyên
- 10 Phi Kiếm với đủ 10 sắc thái riêng: Ngọc gió, Băng tinh, Hỏa diễm, Tử lôi, Kim dương, U minh, Thái Ất, Huyết sát, Lăng vân và Quy nguyên.
- 3 atlas RGBA 5×2, mỗi ô 48×48 px, tổng 240×96 px: `flight-icons-5x2.png` (thân kiếm sạch), `flight-effects-5x2.png` (hiệu ứng riêng), `flight-vfx-5x2.png` (minh họa kết hợp). Nằm trong `assets/flight-swords-v38/`, giữ nguyên ảnh gốc của các atlas và tài nguyên phiên bản cũ. Có 10 icon lẻ và 10 effect lẻ.
- Canvas tắt image smoothing, card dùng icon sạch, lớp VFX riêng có hiệu ứng chuyển động theo hệ, trail lúc ngự kiếm/đạp vân/đánh thường/tung kỹ năng. Tối đa 10 đoạn trail đang tồn tại; động tác chỉ sử dụng lật X theo hướng bay, không lật Y.
- Giữ nguyên sáu ID/chi phí/chỉ số cũ (`fox`, `wolf`, `qilin`, `dragon`, `solar`, `void`). `void` đổi tên/ngoại hình thành U Minh Đoạt Hồn Kiếm; giữ cấp và trạng thái trang bị. Bốn ID mới `taiat`, `huyetsat`, `langvan`, `quynguyen` có chỉ số mở rộng thử nghiệm, không chỉnh công thức bồi dưỡng.
- Kho Phi Kiếm giữ nguyên bố cục, nhãn đúng số lượng, tên/chỉ số có màu sáng trên nền navy. Dùng `atlas-manifest.json` và `UNITY_IMPORT.md` để nhập Unity với Filter Mode Point, Sprite Mode Multiple, không mipmap hoặc nén texture.
- Đã kiểm thử 27 nhóm tự động, bao gồm 10 kiếm, dữ liệu 6 kiếm cũ, lưới RGBA, giới hạn trail và lật X. Kiểm tra trên trình duyệt 10 ảnh hiển thị, U Minh cũ vẫn trang bị đúng, di chuyển trái và phải.

### 3.7 — Thiên Lộ Phi Thăng
- 20 nhiệm vụ chính tuyến (q1–q20): nối thêm 8 Yêu Vương Ngoại Vực và 5 Yêu Vương Linh Giới. Chính tuyến yêu cầu đúng khu vực; không tính quái trong thí luyện.
- Nhiệm Vụ → Tự Động Làm: chuyển đến bản đồ mục tiêu, ưu tiên đối tượng nhiệm vụ, tự tiếp tục sang bản đồ kế tiếp sau khi hoàn thành. Tắt Tự Động để dừng chế độ nhiệm vụ.
- Vạn Binh Các: mở Lv.1–5 theo Thuần Thục; Lv.6–10 cần rèn tuần tự bằng Linh Ngọc và bốn nguyên liệu Boss. Mỗi hệ binh khí rèn độc lập; chọn lại ngoại hình thấp hơn miễn phí. Rèn chỉ mở ngoại hình và VFX, không thay đổi sát thương.
- Nguyên liệu: Ngoại Vực Linh Ấn, Thiên Quang Tinh Hoa, Linh Giới Hồn Hạch, Phi Thăng Thần Thạch. Boss tương ứng cho nguyên liệu bảo đảm, tự nhặt; nhiệm vụ thưởng thêm. Túi Đồ hiển thị nguồn rơi và đường dẫn sang Vạn Binh Các.
- Save cũ: giữ nguyên q1–q7, người đã hoàn tất q7 bắt đầu q8; bảo lưu ngoại hình đã mở trước đó. Hồ sơ mới phải rèn Lv.6–10.
- Admin Test: cấp các nguyên liệu mới cùng vật phẩm cũ. Kiểm thử `node --experimental-vm-modules scripts/smoke-test.mjs`: 27 nhóm PASS, gồm 3 nhóm bổ sung cho chính tuyến, rèn và thu nguyên liệu/di chuyển tự động. Chưa cân bằng qua lượt chơi dài.
- HUD mới: nút kỹ năng tròn, khung thông tin, thanh máu boss, đồng hồ phụ bản, combo.
- Yêu quái: đứng chờ, chuyển động, tụ lực, tấn công, trúng đòn và tan biến qua biến hình sprite hiện có.
- Tấn công nhân vật có nhịp động tác dài hơn, lao theo hướng chém.
- Combo duy trì 3.5 giây, tối đa +25% sát thương; tuyệt kỹ khi 6 combo trở lên tiêu hao combo để tăng 35% sát thương.
- Boss báo trước vùng sát thương; dưới 50% máu chuyển sang cuồng nộ. Tự động chiến đấu biết né đòn boss khi Đạp Vân sẵn sàng.
- Bản đồ mở rộng: Hàn Nguyệt Cốc và Xích Viêm Sơn, có cổng di chuyển 2 chiều, biến thể quái, boss, hạt hiệu ứng.
- Phụ bản Cổ Mộ Tàng Kiếm: 3 đợt, 150 giây, độ khó theo lực công và sinh lực; hoàn thành nhận 160 Ngọc, 3 Huyền Thiết, 2 Minh Vân Sa.
- Giữ lại hệ thống vũ khí, tu luyện, nhiệm vụ, trang bị, thú cưỡi và dữ liệu game cũ.

## Cách thử
1. Vào Nhanh (Khách).
2. Chọn Bản Đồ > Nhân Giới, chọn Hàn Nguyệt Cốc / Xích Viêm Sơn hoặc kéo xuống Cổ Mộ Tàng Kiếm.
3. WASD, phím mũi tên hoặc nhấp điểm để di chuyển; nhấn 1–4 dùng kỹ năng; Shift/Space né đòn; Tự Động để săn quái.
4. Khi boss báo đỏ, rời vòng sát thương hoặc dùng Đạp Vân.

## Kiểm thử
- Toàn bộ module JavaScript được kiểm tra cú pháp.
- scripts/smoke-test.mjs kiểm tra tải vùng, liên kết bản đồ, chuỗi wave, thưởng phụ bản, vô địch trong lúc tránh và trở về làng.
- Chạy từ thư mục dự án: node --experimental-vm-modules scripts/smoke-test.mjs
- Đã chơi thử trong trình duyệt thực, vào bản đồ và đến đợt boss cuối của phụ bản. 
- Hình nền và sprite mới dùng biến thể của tài nguyên gốc; chưa phải bộ sprite sheet vẽ riêng cho từng trạng thái. Thông số cân bằng là bản thử nghiệm.

## Bản sửa 2.1.1 — Tự động
- AI dùng đường đi A* quanh vật cản thay cho lách đổi bên mỗi khung hình.
- Giữ mục tiêu khi đánh; dừng động lượng lúc vào tầm, tránh quay qua rồi quay lại.
- Nếu không tiến gần mục tiêu, tạm bỏ mục tiêu đó và tìm mục tiêu khác.
- Phím di chuyển tay ưu tiên và phím kẹt được xóa khi cửa sổ mất focus.
- Kiểm thử đường đi qua vật cản và 120 giây săn tự động mô phỏng.

## Phiên bản 2.2 — Ngự kiếm phi hành
- 6 phi kiếm: Thanh Ngọc, Hàn Băng, Xích Viêm, Tử Lôi, Kim Dương và Hư Không.
- Mỗi kiếm có hình dáng, màu hào quang, hạt kiếm khí riêng; chuyển động lơ lửng và vệt sáng theo hướng bay.
- Người chơi đứng trên kiếm; đi bộ, chiến đấu và tự động săn quái vẫn hoạt động.
- Mở Kho Phi Kiếm từ thanh dưới hoặc R/Ngụ Kiếm. Dùng Linh Ngọc mở khóa và luyện cấp 1–10.
- Bốn ID thú đời cũ được giữ nội bộ để người chơi không mất quyền sở hữu, cấp nâng, chỉ số; chúng được chuyển thành bốn mẫu kiếm tương ứng.
- Hai mẫu Kim Dương và Hư Không mới có giá và chỉ số cao hơn, chưa cân bằng dài hạn.
- Kiểm thử 6 mẫu, mở khóa, nâng cấp, tốc độ, tương thích lưu cũ và hiển thị. Đã thử mở Thanh Ngọc và bay trong trình duyệt trên hồ sơ khách riêng.

## Phiên bản 2.3 — Góc nhìn toàn cảnh
- Toàn cảnh: tự thích ứng màn hình rộng máy tính, giữ màn dọc trên thiết bị hẹp; camera thu nhỏ để thấy nhiều thế giới.
- Màn ngang: 16:9 theo lựa chọn, Cận cảnh: bố cục màn dọc ban đầu.
- Nút góc nhìn cạnh Linh Ngọc, hoặc phím V để đổi chế độ; lựa chọn lưu riêng khỏi dữ liệu nhân vật.
- Thêm ảnh đại diện nhân vật, tên nhân vật; thanh tính năng ở giữa màn ngang, hành động và kỹ năng ở hai bên.
- Giảm nhãn quái ngoài giao tranh, giữ sát thương dễ đọc ở mọi độ thu phóng, thêm hạt linh khí môi trường.
- Kiểm thử ba chế độ trên trình duyệt thực; vị trí nhấp chuột được chuyển đúng theo độ thu phóng, phụ bản không vượt khung.
- Chỉ học hỏi nguyên tắc bố cục và camera, dùng tài nguyên và giao diện riêng. Bản đồ nền cũ vẫn ghép các ô ảnh lặp, dễ nhận thấy hơn khi mở toàn cảnh; thiết kế bản đồ không lặp là bước nâng cấp riêng.

## 2.4 – Vũ khí đồng hành
- Binh khí đang trang bị hiển thị cạnh nhân vật với ảnh riêng của 13 loại binh khí.
- Vũ khí lơ lửng, đung đưa, đổi phía mượt khi di chuyển và tiến ra theo hướng tấn công.
- Hoạt động cả khi ngự kiếm và đả tọa; ẩn khi bị hạ gục. Không đổi chỉ số chiến đấu hay dữ liệu lưu.
- Kiểm thử tự động toàn bộ loại vũ khí và kiểm tra trực quan kiếm, đao, trượng trên trình duyệt.

## 2.5 – Tuyệt kỹ 13 lưu phái
- Giữ 52 chiêu hiện có; thêm 26 tuyệt kỹ nguyên bản với sáu hình thức chiến đấu: xuyên tuyến, quạt, trận địa, vòng công, liên kết và hộ thân.
- Phím 5 mở ở Trúc Cơ hoặc thuần thục tầng 4, phím 6 mở ở Kết Đan hoặc thuần thục tầng 7. Tự động chiến đấu ưu tiên chiêu đã mở, đủ linh lực và hết hồi chiêu.
- Hiệu ứng màu theo hệ vũ khí. Binh Khí có chi tiết tuyệt kỹ gồm chi phí, hồi chiêu, tác dụng và điều kiện mở.
- Kiểm thử 26 chiêu trong mô phỏng; kiểm tra giao diện và thông báo khóa trên trình duyệt. Chưa cân bằng bằng một lượt chơi dài ở cảnh giới cao.

## 2.6 – Ngoại Vực Bát Cảnh
- 8 map mới, 32 chủng yêu thú (24 quái thường và 8 yêu vương), 37 cá thể mỗi vùng.
- Các khu: Linh Lộ Cốc, Trúc Ảnh Lâm, Hoàng Sa Cổ Đạo, Nguyệt Kính Hồ, Tử Tinh U Động, Thanh Đồng Bí Cung, Bạch Vân Thiên Đài, Tinh Lôi Thần Uyên.
- Bố cục đường, cảnh vật, nền pixel, vật cản, minimap, cổng hai chiều và cảnh giới đề xuất riêng. Không chép map hoặc sprite từ game tham khảo.
- 32 sprite thiết kế thủ tục với nhiều dáng, hai biến thể khung hình và hoạt ảnh chiến đấu hiện có. Quái cơ động, đánh xa, trọng kích, boss cuồng nộ; cảnh báo đòn và tia đánh xa.
- Bản Đồ → Ngoại Vực: xem vùng, cấp độ, cổng nối, ảnh yêu thú, số lần hạ và dịch chuyển. Đồ giám lưu riêng trong hồ sơ; tương thích dữ liệu cũ.
- Kiểm thử tự động tất cả map/sprite/cổng, giao chiến, lưu đồ giám và tự động săn 60 giây. Kiểm tra giao diện thực tế trên trình duyệt ở Linh Lộ Cốc và Nguyệt Kính Hồ.
- Đồ họa mới là pixel art tạo bằng mã, chưa đạt độ chi tiết của bộ minh họa vẽ tay hiện hữu; cân bằng cấp cao cần chơi thử thêm.

## 2.7 – Đại Địa Đồ
- Thiết kế lại giao diện bản đồ với bảng màu xanh ngọc trầm, nền cảnh game, tab gọn và chữ dễ đọc trên màn hình dọc.
- Sơ đồ 17 địa điểm Nhân Giới theo lưới thoáng, đường nối đi qua khe giữa các ô, lấy từ cổng thực tế và làm nổi bật tuyến liên quan đến vùng chọn.
- Hai chế độ: Sơ đồ và Danh sách theo cảnh giới. Tiến độ khám phá, trạng thái vị trí hiện tại, chính tuyến, yêu vương.
- Chọn địa điểm để xem cảnh giới, trạng thái và nhấn Dịch chuyển; tránh chuyển vùng nhầm khi chỉ đang xem bản đồ.
- Bản đồ khu vực giữ tỷ lệ bản đồ gốc, thêm nhãn tên cổng, vị trí nhân vật và chú giải. Ngoại Vực thu gọn đồ giám để dễ tìm điểm đến.
- Giữ nguyên 25 vùng khám phá, phụ bản, chỉ số và dữ liệu lưu. Đây là sơ đồ tuyến cổng, không phải bản đồ địa lý theo tỷ lệ.
- Kiểm thử 17 điểm đến, tuyến cổng, đồng bộ danh sách; kiểm tra trực quan và thao tác dịch chuyển trên trình duyệt ở bố cục dọc/rộng.

## 2.8 — Linh quang Bách Binh
- Nâng cấp hiệu ứng cho tất cả 78 chiêu của 13 hệ binh khí, với hiệu ứng riêng theo hình thái và hệ vũ khí: kiếm vũ, lửa, băng, mưa tên, gió xoáy, hoa tán, phù văn, huyết nguyệt, đá, sóng âm, linh hồn và trảo ảnh.
- Pháp trận dưới chân, hiệu ứng tiền cảnh, đạn có hình riêng, hạt sáng, chuyển động nhiều giai đoạn; giới hạn 10 hiệu ứng lớn đồng thời.
- Võ Đài Thử Chiêu trong menu Binh Khí: chọn hệ và chiêu, xem hoạt ảnh trên nhân vật/yêu thú hiện có, không cần mở khóa hay tiêu hao MP.
- Không sửa sát thương, hồi chiêu, cấp mở khóa hoặc dữ liệu người chơi. Hiệu ứng tự thiết kế, không trích xuất từ game tham khảo.
- Kiểm tra tự động 78 lần tung chiêu, 4 giai đoạn khung hình, 13 kiểu đạn; kiểm thử săn tự động và kiểm tra trình duyệt thực tế chiêu băng/kiếm.
## 2.9 — Thiên Giai Bách Binh
- 52 kỹ năng nguyên bản, 4 tuyệt kỹ mỗi hệ binh khí. Tổng 130 kỹ năng trên 13 hệ.
- Thiên Giai: thần khí khai mở; Thánh Giai: hai đợt sát thương; Thần Giai: linh thể hộ giới; Vô Thượng: ba đợt sát thương và đại trận giáng lâm.
- Mở ở Kết Đan, Nguyên Anh, Hóa Thần hoặc thuần thục tương ứng. Vô Thượng cần Hóa Thần và thuần thục tầng 12. Thử chiêu không cần mở khóa.
- Menu Tuyệt kỹ thu gọn, phím 7–9 và 0. Tự động săn ưu tiên tuyệt kỹ đã mở. Hồi chiêu và linh lực được kiểm tra riêng.
- Hoạt ảnh nhiều giai đoạn, thần khí riêng từng hệ, pháp trận và hạt sáng. Giới hạn tối đa ba tuyệt kỹ lớn đồng thời để giảm tải. Sát thương nhiều đợt hủy khi đổi bản đồ hoặc nhân vật gục.
- Kiểm thử tự động toàn bộ 130 chiêu; kiểm tra riêng 52 tuyệt kỹ, điều kiện học, hồi chiêu, nhiều đợt đánh và hủy khi đổi bản đồ. Xem thực tế trên trình duyệt đại trận kiếm và hỏa.

## 3.0 — Thành Trì & Dịch Trạm
- Hai bản đồ minh họa pixel art nguyên bản hoàn toàn, mỗi bản đồ là một cảnh liên tục, không lặp tile làng. Hà Lĩnh Thành: cung điện, tường thành, quảng trường lát đá vàng nhạt, vườn sen và phố thương nhân. Chiếu Xuyên Trấn: dịch trạm ven sông, kiến trúc gỗ mái xanh, chợ, cầu, bến thuyền và vườn.
- Bản đồ Khu Vực, minimap, ảnh xem trước Nhân Giới dùng đúng cảnh mới. Làng Thê Hà giữ phong cách làng hiện có.
- Căn vị trí cổng cầu, điểm đến dịch chuyển và linh thảo theo ảnh mới. NPC, tuyến cổng, tiến trình, dữ liệu nhân vật và kích thước bản đồ giữ nguyên. Collider được thiết kế riêng gần theo tranh để ngăn xuyên nhà, tường và các vùng nước chính; kiểm thử đường đi từ điểm sinh đến mọi NPC/cổng/linh thảo và từ các điểm vào.
- Gợn nước môi trường nhẹ; nền chỉ dựng một lần khi vào vùng. Có nền pixel art thủ tục dự phòng nếu ảnh không tải được.
- Kiểm tra trực tiếp trên trình duyệt dịch chuyển vào cả hai vùng, bản đồ khu vực và minimap. Chưa thử thủ công từng góc ngõ nhỏ của toàn bộ cảnh, collider là xấp xỉ.

## 3.1 – Ngoại Vực: Bát Cảnh Tân Họa
- Thiết kế lại tám cảnh quan bằng đồ họa pixel nguyên bản: vườn hoa, trúc lâm, cổ đạo hoang mạc, hồ linh nguyệt, hang tinh thạch, cung đồng cổ, sân mây và vực lôi quang. Nền liền mạch, vật liệu, bảng màu, chi tiết đường đi, pháp đàn và cảnh vật riêng.
- 32 sprite mới kích thước 96×96, hai khung dáng chuyển động riêng cho từng loài; bao gồm 24 yêu thú và 8 yêu vương, kết hợp hoạt ảnh di chuyển, tấn công, trúng đòn, tan biến và linh quang theo hệ.
- Ảnh xem trước Ngoại Vực và đồ giám hiển thị tài nguyên mới; bản đồ nhỏ đồng bộ nền. Cổng nối, dữ liệu lưu, cảnh giới đề xuất, chỉ số và hệ thống kỹ năng giữ nguyên.
- Nền và sprite vẽ bằng mã; các ảnh atlas minh họa đã tạo riêng chưa được nhập vào dự án. Hệ thống hỗ trợ nhập ảnh riêng qua frontierAssetManifest.js khi có tài nguyên tại máy.
- Kiểm thử đường đi, tải bản đồ, 32 sprite, 8 boss, săn tự động và 130 kỹ năng; kiểm tra trực quan bản đồ Ngoại Vực trên trình duyệt. Vật cản là lớp xấp xỉ theo cảnh quan.
## 3.2 – Trang Bị & Hành Trang
- Giao diện riêng theo bố cục nhân vật ở giữa sáu ô trang bị, chỉ số và lực chiến bên dưới, túi đồ tách riêng bên cạnh. Bảng màu ngọc trầm/vàng đồng, sử dụng nhân vật và binh khí hiện có của game; có hai bố cục thích ứng màn dọc và ngang.
- Ô trang bị có hình minh họa, phẩm chất, cấp cường hóa và trạng thái khóa. Nhấn ô trống để lọc đúng loại trong túi; nhấn đồ đang mặc hoặc vật phẩm trong túi để xem chỉ số, so sánh, mặc, tháo, khóa, nâng cấp hoặc phân giải. Tháo đồ được bảo vệ khi túi đầy.
- Lưới túi chỉ chứa đồ chưa mặc và vật phẩm chồng; hiển thị sức chứa trang bị thực của hệ thống. Giữ tìm kiếm, phân loại, sắp xếp, mở rộng túi và lọc nhặt đồ.
- Nhân vật xem trước dùng sprite và binh khí hiện tại, chưa có bộ hình áo giáp riêng cho từng món trang bị. Dữ liệu hồ sơ và các chỉ số chiến đấu hiện tại được giữ nguyên.
- Kiểm thử tự động sáu ô trang bị, mặc/tháo, bảo vệ túi đầy, lọc ô trống và toàn bộ hệ thống trước đó. Kiểm tra trực tiếp trình duyệt màn ngang và dọc.
## 3.3 – Linh Giới Ngũ Cảnh
- Hoàn thiện 5 địa danh trước đây chỉ có trong danh sách: Thiên Khuyết Tiên Đảo, Bích Lạc Linh Hải, Thái Cổ Kiếm Mộ, Tinh Thần Cổ Điện và Cửu Tiêu Lăng Vân Đài. Bản đồ 2100×2400, cảnh nền pixel nguyên bản 700×800 vẽ bằng mã, lối đi, pháp trận, cảnh vật, minimap, cổng và linh thảo khác nhau.
- 25 loài (20 yêu thú thường, 5 yêu vương), tổng 42 cá thể mỗi vùng. Sprite 128×128 với 3 khung dáng mỗi loài, kết hợp hoạt ảnh di chuyển, tấn công, trúng đòn, chết và linh quang. 5 yêu vương có trận pháp/cảnh báo khác nhau; sát thương không cộng lặp khi đứng trong nhiều vùng chồng nhau. Có cuồng nộ dưới 50% máu.
- Tuyến cổng từ Tinh Lôi Thần Uyên nối liên tục năm vùng, cổng cuối quay về Thiên Khuyết. Chọn Bản Đồ > Linh Giới để dịch chuyển trực tiếp, xem ảnh địa hình, cấp đề xuất, đồ giám và tiến độ hạ boss. Điểm vào an toàn tới khi ra khỏi bán kính 180 đơn vị, chủ động đánh hoặc bật tự động.
- Thêm 4 cảnh giới sau Hóa Thần: Luyện Hư, Hợp Thể, Đại Thừa và Phi Thăng. Mỗi cảnh giới có chỉ số, mốc Tu Vi và cơ chế đột phá theo hệ thống hiện có. Giữ nguyên các chỉ số cảnh giới cũ, chỉ mở thêm độ kiếp từ Hóa Thần. Cảnh giới ghi trên bản đồ là đề xuất; không khóa dịch chuyển.
- Boss Linh Giới rơi trang bị phẩm chất cao (chỉ số phẩm chất 3–4), Huyền Thiết, Minh Văn Sa và bảo rương khi hạ lần đầu. Đồ giám lưu theo hồ sơ.
- Kiểm thử tự động 5 nền, 25 loài, 75 frame, cổng đi/về, vật cản, vùng tấn công boss, hạ boss và phần thưởng, bảo vệ điểm vào, săn tự động cấp cao; kiểm tra trực tiếp từng vùng và giao diện đại địa đồ trên trình duyệt. Nền/sprite là đồ họa pixel tạo bằng mã, chưa phải tranh minh họa/sprite sheet vẽ tay; chỉ số cấp cao cần cân bằng thêm qua lượt chơi dài.
## 3.4 · Long Phượng Hiển Linh
- Nâng cấp 78 chiêu từ bí kíp đến tuyệt kỹ của 13 hệ binh khí (gồm 52 tuyệt kỹ cấp cao), sử dụng hai linh thú vẽ động nguyên bản bằng Canvas: rồng có thân uốn, vảy, sừng, râu, hàm, móng; phượng có cánh đập nhiều lớp lông, mào và đuôi chuyển động. 13 bảng màu và dư âm theo trường phái, 6 dạng trình diễn theo hình thái chiêu.
- Chiến trường và Võ Đài Thử Chiêu sử dụng chung trình dựng. Võ đài mặc định chọn Thiên Giai, khung hình lớn hơn, nút trình diễn ngay trên khung; không cần học chiêu hoặc dùng linh lực. Tia va chạm bám điểm đánh ở các mốc sát thương hiện có; pháp trận dịu hơn để linh thú rõ nét.
- Tối đa ba hiệu ứng linh thú phức tạp đồng thời; ưu tiên tuyệt kỹ, bí kíp quá tải vẫn giữ hiệu ứng cơ bản. Không đổi tên, sát thương, hồi chiêu, linh lực, điều kiện mở khóa, dữ liệu lưu hoặc số lượng 130 chiêu.
- Đã kiểm tra tự động toàn bộ 130 lần tung chiêu, 78 hiệu ứng linh thú với 7 mốc hoạt ảnh, ngân sách hiển thị, multi-hit và săn tự động; xem trực tiếp hiệu ứng rồng băng, phượng băng và song linh thú trên trình duyệt. Tranh được tạo thủ tục, không dùng tài nguyên game khác, chưa phải sprite vẽ tay hoặc mô phỏng 3D; chưa đo FPS trên nhiều loại điện thoại.

## 3.5 · Long Phượng Ảnh Họa & Admin Test
- Thêm atlas PNG RGBA nguyên bản `assets/mythic-atlas.png` (1774×887): 4 tư thế rồng và 4 tư thế phượng, chi tiết vảy, lông và ánh sáng. Cắt ô theo atlas, ghim đầu linh thú, chuyển tư thế ping-pong, đổi màu theo nguyên tố, lưu bộ nhớ đệm. Cả Võ Đài Thử Chiêu và chiến đấu dùng ảnh; đồ họa Canvas cũ là phương án dự phòng khi ảnh chưa có hoặc lỗi tải. Đây là hoạt ảnh 2D từ 4 tư thế mỗi linh thú, không phải mô hình 3D hay chuyển động vẽ từng khung hình dài.
- Võ đài tự căn giữa canvas khi nhấn Trình diễn, điều chỉnh góc nhìn theo cấp chiêu để xem rõ cả thân và cánh.
- Bảng Admin Test chỉ xuất hiện trên localhost/127.0.0.1, mở bằng nút Test hoặc địa chỉ `/?admin=1`. Hồ sơ test ban đầu sao chép hồ sơ chính và lưu độc lập ở khóa test; nút Về game chính không chuyển dữ liệu test trở lại. Chỉnh cảnh giới, tu vi, linh ngọc, binh khí, thuần thục, tầng tháp, mở toàn bộ 130 kỹ năng, cấp vật phẩm, mở bản đồ/phi kiếm/vũ dực và dịch chuyển. Bật bất tử, hồi MP hoặc bỏ cooldown chỉ trong phiên đang test. F8 mở bảng trong bản test. Có nút tạo lại bản test (xóa riêng hồ sơ test khi xác nhận).
- Admin Test là công cụ phát triển game offline trên cùng trình duyệt, không phải xác thực quản trị máy chủ. Nếu triển khai game online, cần xác thực và phân quyền phía máy chủ; không dùng cơ chế này làm bảo mật sản phẩm.
- Kiểm thử tự động toàn bộ 130 chiêu, 78 hiệu ứng linh thú, 8 khung ảnh RGBA và nhịp chuyển tư thế, tách hồ sơ thử/chính, tài nguyên, kỹ năng, dịch chuyển và các chế độ kiểm thử. Kiểm tra trình duyệt trực tiếp với minh họa Thanh Phong Hóa Long, Thiên Âm Phá Không, nâng từ Luyện Khí lên Phi Thăng; xác nhận hồ sơ chính ở môi trường test không bị đổi.

## 3.6 — Trang bị đề xuất, lực chiến và gán kỹ năng
- Gợi ý một trang bị mới tại một thời điểm, ưu tiên món tăng lực chiến cao nhất theo ô. Kiểm tra yêu cầu cấp, hệ và cảnh giới khi được khai báo; mô phỏng thay trang bị thật để tính chênh lệch sau cường hóa. Mặc ngay đưa món cũ về túi; có Bỏ qua và tùy chọn tự đóng sau 5 giây.
- Theo dõi tổng lực chiến trong vòng cập nhật game, gom biến động trong 0,42 giây; chỉ thông báo khi tăng ròng. Vòng sáng, hạt, chữ nổi quanh nhân vật, thông báo HUD và âm hiệu ngắn theo cài đặt Âm thanh hiện có.
- Binh Khí → Gán kỹ năng: 10 ô riêng theo từng hệ, hỗ trợ chọn ô hoặc kéo thả, hoán đổi khi trùng, gỡ và khôi phục bố cục. Chỉ gán kỹ năng chủ động đã học; hồ sơ cũ giữ bố cục mặc định gồm các ô chưa mở khóa. Hồi chiêu theo skillId trong phiên chơi, không reset khi đổi ô hoặc đổi binh khí. Lưu cấu hình khi thao tác.
- HUD hiển thị biểu tượng, phím tắt, hồi chiêu, thiếu linh lực và trạng thái khống chế. Các ô 7–0 vẫn nằm trong hàng Tuyệt kỹ như trước.
- Admin Test có nút Nhận trang bị nâng cấp thử; kiểm thử tách hồ sơ chính. Kiểm tra tự động toàn bộ 130 chiêu và các chức năng trước đó, hàng đợi, thao tác đổi đồ/túi đầy, gộp lực chiến, hoán đổi ô, hồi chiêu theo ID và lưu cấu hình. Kiểm tra trực tiếp chọn trang bị và hoán đổi/gỡ/gán chiêu trong trình duyệt.
