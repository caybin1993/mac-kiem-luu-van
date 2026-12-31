# Hoạt ảnh nhân vật 5.0

- Bổ sung 3 atlas 5×2 riêng cho 6 ID khởi đầu; mỗi ID có hai tư thế đả tọa, trúng đòn, khuỵu xuống, nằm gục. Bản chạy 800×320 RGBA, khung 160×160, dùng nearest-neighbor.
- Giữ nguyên sprite idle, move, attack, trang bị, phi kiếm, cánh, flipX và logic hồi thành. Giữ hình gốc; fallback bộ cũ khi ảnh mới không tải được.
- Online RTDB tái sử dụng trường anim (meditate, hurt, defeat); không thêm trường hay thay đổi throttle, interpolation, save. Fallback Firestore chưa truyền ba trạng thái mới.
- Studio: /studio/player-actions.html xem cả sáu mẫu ở 6 trạng thái, đổi hướng và vũ khí. Không ghi save, không tạo dữ liệu gameplay.
- Kiểm thử: scripts/player-actions-test.mjs; smoke-test.mjs.
- Chưa triển khai lên GitHub/Firebase; chưa kiểm tra hai client online thực tế.

## Quay lưng và chiều cao trong trận

- Hàn Sương Nguyệt Cơ có bộ ảnh quay lưng riêng từ ImageGen tại `assets/player_bang_nu_back_4x3.png`. Lưới RGBA 4 × 3 có bốn khung đứng, bốn bước đi, ba khung tung chiêu và một ô trống. Các khung dùng chung đường đặt chân. Game và bộ xem trước đều tải ảnh này qua ID `bang_nu`.
- Nhân vật người chơi cao hơn 15% khi dùng bộ sprite có sẵn trong trận. Chiều rộng, điểm chân, bóng, hướng nhắm, tầm kỹ năng và vùng va chạm dùng số đo cũ. Hoạt ảnh gục và các mẫu có kích thước tự đặt trong Studio dùng thiết lập riêng hiện có.
- Có thể mở phòng thử Hàn Sương bằng `/?admin=1&studio=base&map=tea&starter=bang_nu&mastery=3&realm=3`. Phiên thử tạo hồ sơ trong bộ nhớ.

## Dáng thon cho các nhân vật khởi đầu

- Giữ Hàn Sương làm mẫu. Tử Liên thu gọn tà áo 14%, Mặc Lam và Thanh Liên 8%, Xích Diễm và Tử Tiêu 11%. Mỗi khung giảm bề rộng từ dưới vai tới eo để giữ hình đầu và mặt.
- Cách vẽ dùng chung cho nhân vật trong trận, Studio và xem trước ngoại trang. Khung đã chỉnh được lưu tạm theo ảnh gốc hoặc áo đang mặc. Chiều cao, đường đặt chân, hướng lật X và binh khí vẫn dùng tư thế gốc. Hoạt ảnh gục giữ tỷ lệ riêng.

## Đồng bộ kích thước Hàn Sương Nguyệt Cơ

- Khung đứng chính diện là chuẩn chiều cao và điểm đặt chân. Bộ góc nghiêng trước đây có phần hình hữu hình thấp hơn khoảng 14%. Bộ quay lưng thấp hơn chưa tới 1%. Tỷ lệ vẽ của từng hướng được tính từ vùng pixel hữu hình trong khung đứng và dùng chung cho các khung đi, chạy và tung chiêu của hướng đó.
- Đả tọa, trúng đòn và ngã dùng cùng tỷ lệ nhân vật với tư thế đứng. Hình ngồi và nằm vẫn thấp hơn theo chính tư thế đã vẽ. Bóng, vũ khí, tọa độ nhân vật và quy tắc chiến đấu dùng số đo cũ.
- Đo 44 khung đứng, di chuyển và tung chiêu ở bốn hướng trong Chromium. Ở tỷ lệ chơi thử, phần hình hữu hình cao từ 65,18 đến 66,41 pixel canvas trước khi áp zoom. Thử đi lên, kéo thả và tung Cô Phong Nhất Kiếm ở 390 × 844 và 844 × 390.

## Bộ góc Hàn Sương theo ảnh tham chiếu

- Mặt trước lấy trực tiếp 11 khung từ ảnh WebP người dùng cung cấp. Góc nghiêng và quay lưng được vẽ lại bằng ImageGen theo cùng áo lam, tóc bạc và trâm trăng. Mỗi bộ có 11 khung trên lưới 4 × 3 với ô cuối trống.
- Cả ba bộ dùng cùng chiều cao khung đứng, canh hàng chân trong ô và giữ khác biệt nhỏ giữa các dáng. Góc trái dùng lật ngang của góc phải.

## Đả tọa, trúng đòn và ngã của Hàn Sương

- Vẽ lại hai khung đả tọa, một khung trúng đòn, một khung khuỵu và một khung nằm theo mặt trước mới. Hàng của Thanh Liên trong cùng atlas giữ nguyên. Bộ mới có tại `assets/player-actions-v5/actions-2-han-suong.png`.
- Năm hình dùng cùng tỷ lệ thu nhỏ và cùng mép tiếp đất. Khi chuyển từ trúng đòn sang khuỵu hoặc nằm, điểm tiếp đất dùng chung mốc với các tư thế còn lại. Chiều cao phần nhân vật giảm theo dáng ngồi hoặc ngã.
- Thử trong Chromium ở 390 × 844 và 844 × 390. Di chuyển, bật tắt đả tọa và gây sát thương qua hàm chiến đấu của phòng thử để quan sát đủ hai khung ngồi, trúng đòn, khuỵu, nằm và hồi thành. Cả năm hình dùng cùng kích thước vẽ trước zoom. Ba khung trúng đòn, khuỵu và nằm có cùng mốc đất.

## Căn tư thế cho cả sáu nhân vật

- Cả sáu bộ dùng khung đứng chính diện của từng nhân vật làm chuẩn kích thước và điểm đặt chân. Các hướng đứng, đi, đánh dùng một tỷ lệ cho từng hướng. Đả tọa, trúng đòn và ngã dùng cùng tỷ lệ với khung đứng và cùng mốc tiếp đất, có nhịp thở nhẹ khi ngồi.
- Cách căn áp dụng khi vẽ sprite gốc ở game và Studio. Kích thước va chạm, tầm kỹ năng và dữ liệu save giữ nguyên.
- Thử năm nhân vật ở 390 × 844 và 844 × 390 trong phòng thử local. Đo 44 khung đứng, đi, đánh cho mỗi nhân vật trước zoom. Chênh lệch phần hình hữu hình tối đa 0,59 pixel. Kiểm tra hai khung ngồi, trúng đòn, khuỵu, nằm và hồi thành trong cả mười lượt.

## Vẽ lại hoạt ảnh cho năm nhân vật còn lại

- Dùng khung chính diện đang chạy trong game làm tham chiếu cho ImageGen. Mỗi nhân vật có hai khung đả tọa, một khung trúng đòn, một khung khuỵu và một khung nằm với tóc, phụ kiện và trang phục riêng.
- Xuất 25 hình mới vào ba atlas RGBA `actions-1-redraw.png`, `actions-2-redraw.png` và `actions-3-redraw.png`. Các ô 160 × 160 dùng chung mép tiếp đất ở hàng 152, tính từ đầu ô. Game và Studio cùng đọc ba atlas qua danh sách hiện có.
- Kiểm tra cả năm mẫu trong game local ở 390 × 844 và 844 × 390. Mỗi lượt đổi hướng, bật tắt đả tọa, nhận sát thương, khuỵu, nằm và hồi thành. Cả 25 khung khớp mốc tiếp đất và vượt qua smoke test.

## Khung chuyển tư thế cho sáu nhân vật

- Thêm 24 hình từ ImageGen, bốn hình cho mỗi mẫu, trong `assets/player-actions-v5/starter-transitions.png`. Lưới 4 × 6 có ô RGBA 160 × 160 với mép tiếp đất ở hàng 152.
- Hạ người qua hai khung trong 0,26 giây. Đứng dậy phát ngược từ vị trí hiện tại nếu đổi ý giữa chừng. Nhận đòn hoặc tung chiêu được ưu tiên ngay. Chuỗi gục đi qua trúng đòn, mất thăng bằng, khuỵu, đổ người và nằm theo tiến độ gục hiện có.
- Đồng hồ chuyển tư thế chỉ dùng để vẽ và nằm trong bộ nhớ của phiên chơi. Các hàm chiến đấu, đả tọa, hồi thành và lưu nhân vật dùng quy tắc hiện có. Game và Studio dùng chung các khung, có thể xem ngồi xuống và đứng dậy bằng cách đổi giữa Đả tọa và Đứng chờ trong Studio.
- Kiểm tra sáu mẫu ở 390 × 844 và 844 × 390 trong Chromium local. Cả 12 lượt phát đủ khung theo thứ tự khi ngồi, đứng và ngã, ưu tiên trúng đòn giữa lúc hạ người và hồi thành. Các khung ngã trùng mốc đất.

## Đổi hướng và chuyển tư thế khi tung chiêu

- Nội suy phần thân trong 85 ms khi đổi hướng, 65 ms khi vào chiêu, 45 ms giữa các khung tung chiêu và 120 ms khi trở về dáng đứng hoặc chạy. Hai hình dùng cùng mốc tiếp đất, mỗi hình giữ chiều lật X của hướng tương ứng.
- Khung chuyển tiếp dùng lại bộ sprite của từng nhân vật trong game và bản xem trước Studio. Vũ khí, hiệu ứng tung chiêu, thao tác nhân vật và đồng hồ hồi chiêu tiếp tục chạy theo cơ chế chiến đấu hiện có. Đả tọa, trúng đòn và ngã được ưu tiên.
- Kiểm tra cả sáu nhân vật ở 390 × 844 và 844 × 390. Cả 12 lượt chạy, đảo ngang, tung Cô Phong Nhất Kiếm và trở lại dáng chạy đều vẽ đủ các đoạn chuyển tiếp. Kỹ năng tiêu Linh Lực và bắt đầu hồi chiêu trong lượt thử.

## Đạp Vân, lên phi kiếm và hạ cánh

- Tư thế Đạp Vân nghiêng theo hướng lướt và thu nhẹ thân theo nhịp của cú lướt hiện có. Bóng ảnh theo cùng dáng và lấy độ cao hiển thị lúc tạo bóng. Điểm chân vẫn là tâm chuyển động của phần thân.
- Độ cao hiển thị khi lên hoặc xuống phi kiếm nội suy trong 0,24 giây. Nếu đảo thao tác giữa chừng, chuyển từ độ cao hiện tại. Phi kiếm và bóng mặt đất chuyển tiếp cùng nhân vật. Khi hạ cánh, bản đồ kiểm tra và đặt nhân vật ở vị trí hợp lệ trước khi vẽ đoạn xuống đất.
- Phần vẽ dùng cùng đường dẫn cho sáu nhân vật khởi đầu. Mô hình va chạm, tốc độ Đạp Vân, hồi chiêu và dữ liệu lưu phi kiếm dùng các quy tắc cũ.
- Cả 12 lượt Chromium local (sáu nhân vật ở 390 × 844 và 844 × 390) đều thực hiện Đạp Vân dưới đất, lên phi kiếm, Đạp Vân trên không và hạ cánh. Điểm sau khi hạ hợp lệ cho chế độ đi bộ. Kiểm thử va chạm và smoke test đạt.

## Tư thế riêng trên phi kiếm

- Vẽ 54 khung bằng ImageGen theo bộ chính diện của sáu nhân vật. Mỗi nhân vật có ba góc (chính diện, nghiêng, quay lưng), mỗi góc gồm hai nhịp tóc và áo bay cùng một khung tung chiêu. Góc trái lấy từ góc phải bằng lật X.
- Atlas `assets/player-actions-v5/starter-flight-poses.png` dùng ô RGBA 160 × 160 và mốc chân hàng 152. Tâm bàn chân bám phi kiếm, kể cả khi áo hoặc tóc xòe bất đối xứng. Khung tung chiêu lấy hướng đã dùng để chọn mục tiêu, còn hình phi kiếm lấy hướng bay hiện có.
- Studio có lựa chọn **Trên phi kiếm** để xem các hướng bay và khung tung chiêu. Việc chọn tư thế chỉ ảnh hưởng hệ vẽ, các quy tắc va chạm, hạ cánh và lưu tiến trình giữ nguyên.
- Kiểm tra cả sáu nhân vật ở 390 × 844 và 844 × 390 trong Chromium local. Cả 12 lượt thấy hai pha gió, quay trái và quay lưng, kéo chiêu theo hướng lên, trở lại dáng bay, Đạp Vân trên không và hạ cánh an toàn.

## Bước lên phi kiếm và tiếp đất

- Atlas `assets/player-actions-v5/starter-flight-transfers.png` gồm 72 khung do ImageGen vẽ dựa trên bộ ngự kiếm của sáu nhân vật. Mỗi hướng có một khung bước lên và ba khung khi hạ cánh (hạ độ cao, chùng gối lúc chạm đất, tóc và vải rũ). Các ô có cùng mốc tiếp đất ở hàng 152. Góc trái dùng lật X.
- Dùng tiến độ độ cao đang có để bắt đầu khung chùng gối đúng lúc chạm đất. Khung chùng gối giữ 80 ms, khung thả lỏng giữ thêm 110 ms rồi trả về dáng đứng hoặc chạy. Hình ảnh chuyển tiếp trong lúc thao tác, ưu tiên tư thế tung chiêu và trúng đòn. Kiểm tra va chạm và trạng thái đi bộ vẫn xử lý tức thời.
- Kiểm tra cả sáu nhân vật ở 390 × 844 và 844 × 390. Mười hai lượt chạy đủ chuỗi bước lên, hạ độ cao, chạm đất và rũ tóc áo. Lượt dọc hạ cánh về đứng, lượt ngang tiếp tục giữ hướng chạy. Kiểm thử va chạm và smoke test đạt.

## Đảo hướng giữa đoạn chuyển tiếp và xem lặp trong Studio

- Khi người chơi đảo về hướng cũ giữa lúc pha hai tư thế, hệ vẽ đảo chiều đoạn pha từ tỷ lệ hiện tại. Quy tắc này dùng chung cho chạy, ngự kiếm và các đoạn chuyển tiếp. Không thêm dữ liệu vào save hay gói đồng bộ vị trí.
- Studio có chế độ **Cất cánh và hạ cánh** để xem cả sáu mẫu theo một vòng lặp. Bộ chọn hướng, tạm dừng và chạy lại áp dụng cho vòng lặp.

## Gió và bụi khi cất, hạ cánh

- Ba vệt gió xanh nhạt cuộn quanh chân trong đoạn tăng độ cao rồi tắt khi nhân vật vào dáng bay. Sáu hạt bụi nhỏ bắt đầu ở mốc `flightContactTime`, tỏa nhẹ và tan trong 280 ms. Bụi neo ở vị trí đặt chân đầu tiên nên nhân vật có thể chạy tiếp mà bụi vẫn nằm ở điểm hạ cánh.
- Game và Studio dùng chung phần vẽ. Hiệu ứng nằm trong bộ nhớ của renderer, dùng đồng hồ hoạt ảnh hiện có và không tác động vùng va chạm hoặc dữ liệu lưu.

## Vệt gió sau phi kiếm

- Vệt gió dùng các điểm di chuyển thực của nhân vật sau xử lý va chạm. Các mảnh gió ngắn thuôn nhọn thành hai luồng phía sau phi kiếm, dùng hướng di chuyển của từng đoạn và màu của kiếm đang cưỡi. Vệt thường tan trong 220 ms, kéo dài tối đa 280 ms khi thu chiêu. Vệt Đạp Vân đậm hơn và tan trong 300 ms.
- Mỗi vệt giữ tối đa 32 điểm. Khi hạ cánh, đổi kiếm, đổi bản đồ hoặc ngắt quãng di chuyển, phần mới không nối với phần cũ. Hiệu ứng tung chiêu tiếp tục dùng vệt riêng. Tất cả dữ liệu vệt gió nằm trong phiên chơi local.
- Kiểm tra cả sáu nhân vật ở 390 × 844 và 844 × 390. Mỗi lượt bay nhanh, rẽ góc, Đạp Vân trên không, hạ cánh và chờ vệt tan. Kiểm thử hoạt ảnh, va chạm, ngắm chiêu và smoke test đạt.

## Kiếm khí khi thi triển trên phi kiếm

- Chiêu định hướng phát ba dải kiếm khí trong 340 ms, lấy góc tại thời điểm thi triển. Khi nhân vật tiếp tục bay theo hướng khác, góc hiệu ứng giữ theo hướng chiêu ban đầu. Chiêu quanh bản thân dùng hiệu ứng gốc của kỹ năng.
- Vệt gió theo quỹ đạo phi kiếm sáng nhẹ trong lúc vào và thu chiêu. Cho phép nối qua khoảng giảm tốc ngắn đến 220 ms nếu hai điểm còn gần nhau. Các điểm vẫn bị ngắt khi đổi kiếm, thu kiếm, đổi map hoặc dịch chuyển xa. Toàn bộ thay đổi thuộc phần vẽ, các kỹ năng dùng quy tắc trúng đòn hiện có.
- Kiểm tra cả sáu nhân vật ở 390 × 844 và 844 × 390 trong Chromium local. Mỗi lượt kéo Cô Phong Nhất Kiếm lên trên khi còn bay ngang, xác nhận góc kiếm khí và điểm nối vệt gió lúc thu chiêu.

## Độ rõ của giao tranh trên phi kiếm

- Vòng báo đòn tròn của quái gần người chơi có thêm viền tối và viền đỏ phía trên lớp hiệu ứng khi ngự kiếm, ngắm hoặc vừa thu kiếm. Phần tô trên mặt đất và phạm vi trúng đòn giữ nguyên. Báo đòn có hình riêng của boss và quái Studio dùng cách vẽ hiện có.
- Đường kéo ngắm và tâm ngắm có viền tương phản và được vẽ sau hiệu ứng chiến đấu. Chú thích xuất hiện khi chạm giới hạn tầm đánh hoặc dùng chiêu quanh bản thân. Khi thu kiếm, dấu tiếp đất hiện tại tọa độ hợp lệ mà game đã chọn.
- Phòng thử riêng tại Vụ Trà Bình dùng Tử Liên và một Trà Sơn Linh Hầu. Qua quy trình bay rẽ, kéo và thả chiêu, Đạp Vân ra khỏi vùng báo đòn, chờ đòn quái kết thúc, hạ cánh và đánh tiếp ở 390 × 844 và 844 × 390.

## Vùng báo đòn chồng nhau khi ngự kiếm

- Khi ngự kiếm, game tô vùng báo đòn trên mặt đất trong một lượt để chỗ giao nhau giữ cùng độ đậm. Viền boss liền màu vàng, viền quái thường đứt màu đỏ san hô. Viền sáng hơn trong 220 ms cuối và được vẽ sau hiệu ứng chiến đấu. Tâm ngắm và dấu tiếp đất vẫn nằm trên các viền này.
- Phần vẽ dùng từng vùng sát thương của boss và đòn sắp tới trong chuỗi chiêu Studio. Hỗ trợ vùng tròn, vòng khuyên, đường thẳng và hình quạt. Vùng ngoài khung nhìn được bỏ qua ở lớp này. Khi đi bộ, nền báo đòn vẫn dùng tạo hình riêng của quái và boss. Các thay đổi thuộc renderer, không đổi khoảng né, sát thương, hồi chiêu hay dữ liệu lưu.
- Kiểm thử Chromium local ở 390 × 844 và 844 × 390, dùng hồ sơ mới trong trình duyệt tạm và đặt bốn Trà Sơn Linh Hầu cùng Thiên Lôi Yêu Vương trong phòng thử. Cả hai lượt có tám vùng báo đồng thời, viền boss và quái vẫn được vẽ khi có kiếm khí, Đạp Vân né được đòn và đứng trong vùng mất máu. Kiểm tra cú pháp, smoke test, các bài kiểm tra boss, phản hồi chiến đấu và ngắm chiêu đều đạt.

## Thu kiếm trong lúc Ngọc Long phun nước

- Dấu tiếp đất gồm bốn góc viền tối và một mũi chỉ đúng tọa độ đã qua kiểm tra va chạm. Dấu giữ trong 780 ms, đổi từ xanh ngọc sang hổ phách kèm chấm than khi điểm đó nằm trong vùng báo đòn đang hiện. Dấu được vẽ sau tia phun, sóng và viền báo đòn. Điểm tiếp đất không tự dịch ra ngoài vùng đánh.
- Kiểm thử Chromium local ở 390 × 844 và 844 × 390 với hồ sơ Studio mới. Đã bay đổi hướng, thu kiếm khi Ngọc Long đang phun và bốn quái cùng báo đòn, rồi Đạp Vân ra khỏi vùng. Lượt đứng lại nhận sát thương và dấu tiếp đất vẫn hiện trên sóng khi có vùng quái bao quanh.

## Xem trước điểm hạ cánh khi đang ngự kiếm

- Dấu nét đứt theo điểm dự kiến trên mặt đất, dùng cùng quy tắc va chạm với thao tác Thu Kiếm. Nếu bên dưới bị chặn, dấu chỉ điểm có thể đặt chân gần nhất. Khi bay qua vật cản, game cập nhật phép dò tối đa mỗi 80 ms và tính lại từ vị trí thực lúc thu kiếm.
- Xanh ngọc khi điểm dự kiến ở ngoài các vùng báo đòn đang hiện. Hổ phách kèm dấu chấm than khi điểm đó nằm trong ít nhất một vùng, kể cả vùng phun nước của Ngọc Long. Dấu trở thành nét liền sau khi tiếp đất.
- Kiểm thử Chromium local ở 390 × 844 và 844 × 390 bằng hồ sơ Studio riêng. Dấu hổ phách hiện trong vùng Ngọc Long và bốn quái, chuyển xanh khi bay ra ngoài trong lúc boss vẫn tụ chiêu. Thu kiếm đáp đúng điểm đã xem và tránh được đòn boss. Kiểm thử va chạm xác nhận điểm xem trước trên mép ao trùng điểm hạ cánh khi nhân vật đứng yên. Kiểm tra cú pháp, phản hồi chiến đấu, Ngọc Long và smoke test đều đạt.

## Mũi tên tìm điểm hạ cánh ngoài vùng báo đòn

- Khi dấu hạ cánh chuyển hổ phách, mũi tên xanh chỉ về điểm gần nhất trên lưới 6 đơn vị trong bán kính 192 đơn vị. Game chỉ chọn điểm nằm ngoài các vùng báo đòn hiện tại, có chỗ đặt chân và có thể bay thẳng tới qua địa hình.
- Mũi tên cập nhật khi nhân vật di chuyển hoặc khi vùng báo đòn thay đổi. Nếu điểm dự kiến đã ở ngoài vùng báo đòn hoặc quanh đó không có điểm hợp lệ thì mũi tên ẩn.
- Kiểm thử local trên Chrome mô phỏng 390 × 844 và 844 × 390, dùng hồ sơ Studio riêng. Khi Ngọc Long và bốn quái cùng báo đòn, bay bằng thao tác chạm theo hướng mũi tên đến khi dấu chuyển xanh, thu kiếm và xác nhận đòn Ngọc Long đánh hụt. Bài kiểm tra riêng xác nhận loại điểm bị chắn bởi nước hoặc tường và trường hợp không tìm được đích.

## Chạm mũi tên để tự bay tới điểm hạ cánh

- Chạm mũi tên đặt đích bay. Phi kiếm dùng tốc độ và va chạm hiện có, dừng trên không tại điểm đích để người chơi tự bấm **Thu Kiếm**. Điều khiển tay, chọn đích khác, Đạp Vân hoặc chuyển bản đồ hủy lượt tự bay.
- Trong lúc bay, game kiểm tra lại các vùng báo đòn, mặt đất và đường bay tới đích. Nếu đích bị nhắm, phi kiếm đổi sang điểm gần đó còn đáp được, hoặc dừng nếu đã đứng ngoài vùng báo đòn hay quanh đó hết điểm phù hợp.
- Kiểm thử Chrome local ở 390 × 844 và 844 × 390 bằng hồ sơ Studio riêng. Chạm đúng mũi tên khi Ngọc Long và bốn quái đang báo đòn, đến đúng điểm gợi ý và vẫn cưỡi phi kiếm, sau đó bấm **Thu Kiếm** rồi tránh được đòn boss. Thử thêm vùng báo đòn mới phủ điểm đích để xác nhận đổi đích, và dùng phím di chuyển để xác nhận ngắt tự bay. Kiểm thử va chạm đã đi qua ao và dừng ở điểm đặt chân trên bờ.

## Đèn báo trên nút Thu Kiếm

- Nút **Thu Kiếm** phát sáng xanh khi phi kiếm hoàn tất lượt tự bay và điểm đáp đang ngoài các vùng báo đòn. Cùng dữ liệu cảnh báo với dấu tiếp đất, vòng sáng tắt ngay khi Ngọc Long hoặc quái nhắm vào vị trí đó. Nếu vẫn chờ tại điểm đến, nút sáng lại khi vùng báo đòn biến mất. Rời điểm đến hoặc thu kiếm sẽ xóa trạng thái chờ.
- Kiểm thử Chrome local ở 390 × 844 và 844 × 390 với hồ sơ Studio riêng. Nút sáng khi đến đích, tắt khi Ngọc Long và quái thường lần lượt tụ chiêu tại đó, sáng lại khi hết cảnh báo, rồi tắt sau khi bấm Thu Kiếm. Kiểm tra cú pháp, phản hồi chiến đấu, Ngọc Long, va chạm và smoke test đều đạt.
