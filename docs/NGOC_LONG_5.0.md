# Bích Vân Ngọc Long – nhật ký bản thử 5.0

Tại Hải Kính Lưu Ly, đi về bên phải 360 đơn vị từ điểm vào (546, 2910) tới gần (906, 2910). Rời khu bảo hộ để giao tranh. Rồng là quái riêng, sinh sau các quái có sẵn để giữ ID. Dùng cấp, công và thưởng của quái thường đầu tiên, máu nhân 6. Không thay boss hoặc đăng ký thêm boss cho nhiệm vụ.

## Kiến trúc
- src/jadeDragon.js giữ chuỗi riêng trong bộ nhớ. Thân bám ở khoảng cách cố định trên mặt đất, độ cao thay đổi độc lập. Chiếu y − z, sắp theo y + 0,08z với ưu tiên chân gần/xa. Không lưu chuỗi vào hồ sơ.
- src/world.js quản lý sinh quái, bảo hộ, hồi sinh, nhắm đốt 0–10, đạn và sát thương. Mỗi đòn diện rộng chỉ tính một lần. Chạm chọn dùng tọa độ đã chiếu, phạm vi chiến đấu tính trên mặt đất.
- assets/monsters/jade_dragon/ chứa dragon_rig_core.png và dragon_rig_limbs_fx.png chuyển từ hai WebP người dùng gửi. Lưới 4 cột 2 hàng, mỗi ô 336 × 378, bỏ ô cuối. index.html tăng phiên bản tải.
- Lượn 3,6 giây, khóa điểm báo đỏ và tụ châu, lao vồ hoặc quét theo lượt rồi rút lên cao. Có thể né bằng cách ra khỏi vùng đỏ trước lúc kết thúc lao.

## Chỉnh trong JADE đầu src/jadeDragon.js
- count 20 (giữ 18–20), segmentDist 19. Khoảng cách đầu đến gốc đuôi dọc chuỗi bằng (count − 1) × segmentDist. Độ thuôn 1 đến 0,42.
- waveSpeed 3,5 radian/giây, phase 0,42 mỗi đốt, lateral 14. orbit 156, speed 182 đơn vị/giây.
- baseHeight 46, high 96, amp 8, hz 2,9 radian/giây, zPhase 0,32. Khi lao hạ xuống 12.
- charge 1,25 giây, dive 0,62 giây, retreat 1,55 giây, radius 62. Vùng quét rộng gấp 1,8 lần theo trục ngang.

## Xác minh
Đã kiểm tra cú pháp, scripts/jade-dragon-test.mjs ở 30/60/120 bước mỗi giây, boss-runtime-test và smoke-test. Chromium giả lập 390×844 và 844×390, kiểm tra nháy đốt 8, hạ gục và hồi sinh đủ 20 đốt. Ảnh jade-preview.png tách lớp rồng khi tụ chiêu, jade390.png và jade844.png là màn hình phòng thử.

## Thân liền mạch và chuyển hướng
Dùng các dải vảy từ giữa ô thân dọc, ghép dọc đường cong Bézier có tiếp tuyến chung ở các điểm nối. Độ rộng thu dần về đuôi. Neo cổ bám theo tư thế đầu và được làm mượt qua nhiều khung hình. Tốc độ đổi góc mỗi đốt giới hạn ở 6 radian/giây. Khoảng cách 19 đơn vị và vùng nhận đòn vẫn theo chuỗi 20 đốt.

Đã chạy kiểm thử cú pháp, kiểm thử chuỗi ở 30/60/120 bước mỗi giây, boss-runtime-test và smoke-test. Ảnh jade-than-lien.png chụp trong lần thử ngay trước khi làm mượt neo cổ. Lần mở Chromium để kiểm tra lại bản cuối bị chặn vì hạn mức phê duyệt tự động đã hết.

### Kiểm tra lại bản cuối trong game local
Chromium giả lập 390 × 844 và 844 × 390. Lấy sáu khung liên tiếp từ pha lượn và pha rút lên cao qua bộ vẽ trong game. Thân giữ đường viền liền, cổ và đuôi uốn qua nhiều khung. Vảy còn gợn nhẹ phía trong cua, góc mặt đổi ảnh khá nhanh. Tốc độ xoay đo trên các đốt sau đầu đạt tối đa 6 radian/giây ở cả hai lượt. Ảnh jade-turn390.png và jade-turn844.png tách nền để xem đường viền thân.

### Chuyển góc mặt và vảy ở lòng cua
Pha trộn góc nhìn đầu theo hướng bay, độ cao và trạng thái gầm. Cổ đổi điểm neo theo cùng trọng số. Cắt các dải vảy theo đường viền cong của thân. Kiểm tra local ở 390 × 844 và 844 × 390, các chuỗi jade-face390.png và jade-face844.png lấy trực tiếp từ bộ vẽ khi game chạy. Ở một số khung pha trộn vẫn thấy viền sừng chồng nhẹ. Kiểm tra cú pháp, chuỗi đốt, boss-runtime-test và smoke-test đều đạt.

### Viền sừng khi quay gấp
Tách tán sừng thành các dải hiển thị loại trừ nhau theo trọng số tư thế. Ranh giới di chuyển theo góc đầu, trong khi vùng mõm tiếp tục hòa ảnh. Đã xem chuỗi khung từ game local dọc 390 × 844 lúc lượn và ngang 844 × 390 lúc chuyển từ tụ chiêu sang vồ rồi rút lên. Ảnh jade-horn390.png và jade-horn844.png dùng cùng bộ vẽ với game. Vùng mõm còn hòa nhẹ giữa hai tư thế khi soi từng khung.

## Thử đầu và cổ 3D chibi
Mở http://127.0.0.1:5280/?admin=1&studio=base&map=glassTideBasin&jade3d=1 và chọn Vào game kiểm thử. Đây là hồ sơ mới trong bộ nhớ. Đi sang phải khoảng 360 đơn vị và rời bảo hộ để Ngọc Long lượn, tụ linh châu và lao. Bỏ jade3d=1 để xem mẫu sprite.
src/jadeHead3d.js dựng khối đầu, sừng, mắt, hàm và cổ chibi, chiếu trực giao lên Canvas. Hệ số đầu là 1,35. Hàm xoay quanh khớp riêng. Cổ neo vào đốt đầu của thân sprite. src/jadeDragon.js làm mượt góc quay, góc chúi và góc mở hàm ở ba pha. Bản thử dùng bộ vẽ hình khối Canvas, giữ chuỗi thân hiện có.
Đã xem game local ở 390 × 844 và 844 × 390, mỗi hướng chụp cả pha tụ và pha lao. Ảnh jade3d-turn cho thấy riêng lớp rồng và cảnh báo để dễ đọc tư thế. Các bài kiểm tra cú pháp, chuỗi đốt, boss-runtime-test và smoke-test đều đạt. Chưa đo hiệu năng trên điện thoại thật.

## Ngoại hình chính diện 16-bit
Tạo bằng ImageGen tích hợp. Bảng PNG có 4 cột và 2 hàng, mỗi ô 136 × 136, nền alpha trong suốt. GIF chạy tám tư thế theo thứ tự chờ, nhấc vuốt, há hàm, tụ châu, vồ, thủy tức, sóng va chạm và thu thế. Hai tệp nằm ở assets/monsters/jade_dragon. Đây là tài nguyên đồ họa độc lập.

Prompt tạo ảnh

Create ONE production sprite sheet for an original Vietnamese xianxia RPG boss, Bích Vân Ngọc Long, strictly orthographic FRONT facing the camera/player, old-school genuine 16-bit game pixel art. Generously spaced exact 4 columns x 2 rows equal grid, 8 sequential animation frames read left to right, top to bottom, no labels or borders. True transparent background. All same dragon based on Ngọc Long reference design: oversized beautiful fierce chibi dragon head, emerald jade-green scales with golden yellow belly plates and gold-edged scales, gold forked antlers, orange eyes, long pale-gold whiskers, jade mane, two distinct forelegs and two distinct hind legs with visible golden claws, long wingless Eastern dragon body curled in two symmetric arcs behind shoulders, with the tail returning centered below. Maintain the same anatomy and face, frontal bilateral visual symmetry, balanced coiled silhouette in EVERY cell. Full body, no cropping, four paws visible and different from inner coils, consistent scale and anchor, avoid left/right turns. Pose sequence: 1 hovering idle, 2 draw shoulders back and raise claws, 3 open jaw showing cream fangs and charge a small luminous yellow-jade pearl below jaw, 4 charge peak pearl with small teal sparks and both raised foreclaws, 5 frontal pounce with both front claws extended straight at viewer, 6 breath attack with brilliant jade-aqua blast towards viewer depicted as foreshortened burst confined to space between front claws so body remains readable, 7 two paws landing back with low symmetrical arcs of splashing jade water, 8 relaxed return to hover. Chief palette jade, dark teal, warm gold. Dark single-pixel outlines, discrete color ramps, crisp clustered pixel shading and small sharp highlights, no smooth gradients, no painterly strokes, no 3D rendering, no ground, no signature. Polished sprite art, apparent internal sprite resolution around 100–130 px per pose, entire sheet high resolution with visible square pixels.

### Chơi thử Ngọc Long chính diện trong Hải Kính Lưu Ly
Mở http://127.0.0.1:5280/?admin=1&studio=base&map=glassTideBasin&jade16=1 và chọn Vào game kiểm thử. Game tạo hồ sơ mới trong bộ nhớ. Đi sang phải khoảng 360 đơn vị và ra khỏi bảo hộ để giao tranh. Không có tham số jade16 thì các bản trước vẫn có thể xem như cũ.

Chế độ chính diện lấy tám khung từ PNG, chia theo trạng thái chờ, tụ chiêu, lao và rút. Tụ châu nằm trong ảnh. Dùng cùng vùng báo đỏ, thời điểm xử lý đòn và hệ số sát thương của Ngọc Long. Vùng chọn quái thử bám hình chính diện thay cho các đốt đã ẩn. Khi ảnh chưa sẵn sàng, dùng bộ vẽ hiện có.

Đã ghi nhận đủ tám ô được vẽ trong game ở 390 × 844 và 844 × 390 giả lập, quan sát pha thủy tức trong ảnh ngoc-long-16-390.png và ngoc-long-16-844.png. Tên các quái gần sát có thể chồng lên một phần hình rồng.

### Một rồng tại Hải Kính Lưu Ly
Trong phiên Studio local dùng bản game gốc, Bích Vân Ngọc Long chính diện thay cả Huyền Giao và Ngọc Long thử cũ. Giữ ID, hệ số boss và dữ liệu thưởng của Huyền Giao để các liên kết nhiệm vụ còn dùng được. Rồng đứng tại điểm thử gần lối vào. Không cần tham số jade16. Ảnh jade-only-390.png và jade-only-844.png ghi nhận mỗi màn chỉ có một rồng với sprite chính diện, trong pha tụ chiêu.

### Trấn giữ đài tròn Hải Kính Lưu Ly
Tâm đài và vị trí boss là (2546, 1455). Mẫu chính diện rộng 224 đơn vị thay cho 196. Boss cố định tại tâm đài, có độ nhún và chuyển vị hình ảnh khi vồ, hòa khung trong 85 mili giây. Tia nước nối từ miệng đến vùng báo đã khóa. Chỉ sinh ba vòng sóng khi playerDamage xác nhận trúng đòn. Đã kiểm tra 390 × 844 và 844 × 390, tọa độ cố định, một hiệu ứng sóng khi trúng và không có khi rời vùng. Kiểm thử chuỗi đốt, boss và smoke-test đều đạt. Ở góc ngang thấp, thanh boss có thể che phần chót sừng.

### Giữ rõ vùng báo đòn giữa sóng nước

- Dùng chung lớp cảnh báo của Ngọc Long và các quái trên Hải Kính Lưu Ly, cả khi ngự kiếm và đi bộ. Viền boss liền màu vàng, viền quái đứt màu đỏ san hô. Vùng giao nhau được tô một lần. Viền được vẽ sau tia phun và sóng, có thêm độ tương phản khi sóng đang lan.
- Cảnh báo lấy tâm đã khóa, bán kính và thời gian còn lại của đòn. Mẫu chính diện dùng hình tròn và bản quét ngang dùng elip theo vùng nhận sát thương. Cảnh báo hết khi đòn kết thúc. Sóng vẫn chỉ xuất hiện sau khi đòn thật sự trúng.
- Kiểm thử bằng hồ sơ Studio trong bộ nhớ tại 390 × 844 và 844 × 390. Bố trí bốn loài quái của bản đồ quanh đài, xác nhận năm vùng báo cùng lúc trước khi boss đánh và bốn vùng báo của quái trong lúc sóng lan. Đạp Vân ra khỏi vùng thì boss đánh hụt và không sinh sóng. Kiểm tra cú pháp, jade-dragon-test, boss-runtime-test và smoke-test đều đạt.
