# 16-bit Pixel Art Sprite Prompts — Mở Rộng Hậu Phi Thăng (Original)

> Bộ prompt tạo sprite sheet gốc đồng bộ phong cách **16-bit Xianxia Action RPG** cho 5 bản đồ mở rộng trong `src/worldCatalog.js`. Toàn bộ thiết kế là nguyên bản, không sao chép tên riêng hay tài nguyên từ game khác.

## Quy ước kỹ thuật sprite sheet (đồng bộ dự án)
- **Góc nhìn**: `3/4 horizontal side-top view`, nhân vật hướng sang **phải (`facing right`)**, khi quay trái engine tự dùng `flipX`.
- **Nền**: trong suốt hoàn toàn (`pure transparent RGBA background`), **không vẽ bóng sàn quá rộng**, không chữ/watermark/viền khung.
- **Bố cục sheet chuẩn (theo `src/linhLoCocSheets.js`)**:
  - `5 rows × 12 cols` (`1344 × 756 px`, mỗi ô `112 × 151 px`) cho một map gồm 3 quái thường + 1 boss + hàng skill đặc biệt của boss, **HOẶC**
  - Strip đơn theo từng loài: `1 row × 12 cols` (`0–3 Idle`, `4–7 Move`, `8–11 Attack`) kích thước `128 × 128 px/frame` (quái thường) hoặc `160 × 160 px/frame` (boss).
- **Phong cách chung (Master Style Prefix)** — ghép vào đầu mỗi prompt bên dưới:
  > `16-bit retro xianxia pixel art sprite sheet, crisp nearest-neighbor pixels, clean dark tinted outline, limited cohesive palette, 3/4 view facing right, readable silhouette for mobile portrait screen, transparent background, no anti-aliasing blur, no text, no drop shadow box, no UI.`

---

## Chương 1 — Đài Ấn Tịch Dương (`dawnSealTerrace`)
*Bảng màu: đồng cổ, vàng hổ phách, ngọc trầm, ánh nhật hồng.*

1. **`sunScriptDeer` — Nhật Văn Linh Lộc (normal)**
   > 16-bit retro xianxia pixel art sprite sheet, graceful amber spirit deer facing right, forked bronze antlers hanging small calligraphy seal plaques, glowing sun-disc sigil on chest, dark jade hooves, warm gold and umber palette, 12-frame horizontal strip (4 idle breathing, 4 trotting walk, 4 antler thrust attack), transparent background.
2. **`sealBladeSprite` — Xích Ấn Kiếm Linh (ranged)**
   > 16-bit retro xianxia pixel art sprite sheet, floating rectangular bronze talisman seal spirit fused with one long vertical crimson blade and trailing red paper tassels, glowing orange runes, 12-frame horizontal strip (4 bobbing idle, 4 gliding move, 4 rune-bolt cast), transparent background.
3. **`amberMistFox` — Hổ Phách Vân Hồ (agile)**
   > 16-bit retro xianxia pixel art sprite sheet, lean amber spirit fox facing right with three billowing cloud-shaped cream tails and dark jade paws, nimble hunter posture, 12-frame horizontal strip (4 crouched idle, 4 fast dash run, 4 tail-lash lunge), transparent background.
4. **`sunGateWarden` — Nhật Môn Thạch Vệ (elite)**
   > 16-bit retro xianxia pixel art sprite sheet, chunky square stone-and-bronze sentinel golem facing right, round sun-disc shoulder shield, segmented gauntlets, faint golden core crack on torso, 12-frame horizontal strip (4 heavy idle, 4 stomping walk, 4 shield-slam attack), transparent background.
5. **`settingSunQilin` — Tịch Nhật Ấn Lân (boss)**
   > 16-bit retro xianxia pixel art boss sprite sheet, massive armored golden-bronze qilin facing right, forked celestial horns, glowing dusk-sun crest behind shoulders, jade hooves, trailing silk-ribbon amber flames, imposing silhouette, 12-frame strip (4 regal idle, 4 charging stride, 4 solar-stamp roar), transparent background.

---

## Chương 2 — Hải Kính Lưu Ly (`glassTideBasin`)
*Bảng màu: ngọc bích, thủy tinh lưu ly, xanh hải lam sâu, san hô bạc.*

6. **`glassShellCrab` — Kính Xác Linh Giải (normal)**
   > 16-bit retro xianxia pixel art sprite sheet, translucent hexagonal glass-carapace spirit crab facing right, asymmetrical crystal pincers, tiny pale coral legs, glowing seafoam inner core, 12-frame horizontal strip (4 idle claw twitch, 4 scuttle walk, 4 heavy pinch attack), transparent background.
7. **`mirrorFinRay` — Ngân Kính Linh Diêu (ranged)**
   > 16-bit retro xianxia pixel art sprite sheet, broad diamond-shaped silver manta ray spirit with mirror-like dorsal scale plates and long ribbon tail, floating smoothly, aqua highlights, 12-frame horizontal strip (4 hovering idle, 4 undulating glide, 4 mirror-wave shoot), transparent background.
8. **`tideRibbonSnake` — Triều Văn Ngọc Xà (agile)**
   > 16-bit retro xianxia pixel art sprite sheet, sleek jade sea serpent facing right, silver dorsal fin frill, spiral tail tip, luminous pearl eye, cyan water accents, 12-frame horizontal strip (4 coiled idle, 4 slither lunge, 4 snap-bite strike), transparent background.
9. **`pearlBellJelly` — Châu Linh Thủy Chung (elite)**
   > 16-bit retro xianxia pixel art sprite sheet, grand bell-shaped lavender-turquoise jellyfish guardian with pearl crown cap, thick armored tentacles etched with glowing cyan runes, 12-frame horizontal strip (4 floating pulse, 4 drift move, 4 shock-tentacle burst), transparent background.
10. **`mirrorSeaLeviathan` — Kính Uyên Huyền Giao (boss)**
    > 16-bit retro xianxia pixel art boss sprite sheet, coiled deep-ocean glass dragon facing right, serrated mirror scales, translucent cyan fins, pearl antlers, ornate coral crown, majestic aquatic silhouette, 12-frame strip (4 hovering coil idle, 4 sweeping swim, 4 tidal-breath cast), transparent background.

---

## Chương 3 — Tịch Chung Hỏa Lư (`emberBellMonastery`)
*Bảng màu: đồng đỏ xỉn, tro ấm, lửa hổ phách, tím than.*

11. **`cinderBellWolf` — Tro Chung Hỏa Lang (normal)**
    > 16-bit retro xianxia pixel art sprite sheet, charcoal ash wolf facing right wearing a small oxidized copper bell collar, glowing ember stripe along spine, cracked lava claws, 12-frame horizontal strip (4 prowling idle, 4 fast lope, 4 ember-claw swipe), transparent background.
12. **`incenseWingMoth` — Hương Hỏa Linh Nga (ranged)**
    > 16-bit retro xianxia pixel art sprite sheet, mystical moth spirit with miniature bronze incense-burner abdomen emitting pale smoke wisps, cloud-shaped copper wings with glowing eye spots, 12-frame horizontal strip (4 wing-flutter idle, 4 hovering drift, 4 ash-spore cast), transparent background.
13. **`furnaceSparrowhawk` — Hỏa Lư Thiết Ưng (agile)**
    > 16-bit retro xianxia pixel art sprite sheet, compact iron-armored sparrowhawk facing right, glowing furnace grate chestplate, swept copper-fire feather wings, 12-frame horizontal strip (4 perched hover, 4 dive swoop, 4 flame-talon strike), transparent background.
14. **`bellForgeTitan` — Chung Lôi Thiết Tượng (elite)**
    > 16-bit retro xianxia pixel art sprite sheet, stocky bronze-bell forging automaton facing right, torso stacked from engraved temple bell segments, twin heavy hammer-like forearms with orange seams, 12-frame horizontal strip (4 steaming idle, 4 heavy march, 4 bell-hammer slam), transparent background.
15. **`redBellPhoenix` — Tịch Chung Xích Hoàng (boss)**
    > 16-bit retro xianxia pixel art boss sprite sheet, regal copper-red phoenix facing right with a distinct temple-bell head crest, layered blade-shaped ember wing feathers, trailing ash-and-gold tail plume, 12-frame strip (4 floating wingbeat idle, 4 soaring glide, 4 scorching-chime burst), transparent background.

---

## Chương 4 — Mặc Không Tàn Các (`voidInkArchive`)
*Bảng màu: mực tàu, tím xám cổ thư, ngọc phấn, vàng đồng nhạt.*

16. **`inkLotusSpirit` — Mặc Liên Thư Linh (normal)**
    > 16-bit retro xianxia pixel art sprite sheet, floating ink lotus spirit made of torn calligraphy scroll petals, one serene pale jade mask center, slender calligraphy brush stem, muted violet-ink palette, 12-frame horizontal strip (4 rotating idle, 4 bobbing drift, 4 ink-petal flick), transparent background.
17. **`folioOrbitCore` — Cổ Quyển Hồn Hạch (ranged)**
    > 16-bit retro xianxia pixel art sprite sheet, floating ancient stitched book core surrounded by orbiting fluttering paper pages, dark glossy ink pearl at center and thin brass rings, 12-frame horizontal strip (4 levitating idle, 4 spinning glide, 4 glyph-page volley), transparent background.
18. **`inkShardSwarm` — Mặc Phiến Kiếm Điệp (agile)**
    > 16-bit retro xianxia pixel art sprite sheet, agile spirit swarm shaped like a butterfly formed from five broken black ink blades and drifting scroll ribbons, pale lavender glint, 12-frame horizontal strip (4 fluttering idle, 4 darting dash, 4 blade-fan slash), transparent background.
19. **`archiveSilentKnight` — Tàn Các Vô Ngôn Vệ (elite)**
    > 16-bit retro xianxia pixel art sprite sheet, tall faceless archivist knight facing right in layered folded-parchment armor, hooked black-ink glaive blade, tattered lilac sash, 12-frame horizontal strip (4 sentinel idle, 4 measured stride, 4 sweeping ink-cleave), transparent background.
20. **`inkVoidRegent` — Vô Mặc Cổ Các Chủ (boss)**
    > 16-bit retro xianxia pixel art boss sprite sheet, towering ink-robed sword regent facing right, segmented paper mantle floating behind shoulders, sharp blade crown, oversized calligraphy-brush greatsword, dramatic silhouette, 12-frame strip (4 commanding idle, 4 gliding step, 4 void-ink sweep), transparent background.

---

## Chương 5 — Lưỡng Nghi Hỗn Khư (`originPrismCourt`)
*Bảng màu: xanh tinh không, ngọc bạc, tím lăng kính, vàng nhật nguyệt.*

21. **`prismTailFox` — Lưỡng Sắc Huyền Hồ (normal)**
    > 16-bit retro xianxia pixel art sprite sheet, celestial fox facing right with alternating dark jade and silver prism tails, split yin-yang forehead sigil, clean twilight blue accents, 12-frame horizontal strip (4 alert idle, 4 leaping run, 4 prism-tail strike), transparent background.
22. **`originWhiteCrane` — Nguyên Quang Ngân Hạc (ranged)**
    > 16-bit retro xianxia pixel art sprite sheet, elegant silver celestial crane facing right with angular layered prism wings, jade anklets, glowing golden paper charm held at crest, 12-frame horizontal strip (4 graceful hover, 4 gliding soar, 4 starlight-feather cast), transparent background.
23. **`splitSkyWyrm` — Lưỡng Khí Vân Long (agile)**
    > 16-bit retro xianxia pixel art sprite sheet, sleek flying wyrm dragon facing right with two-tone indigo-and-pearl split scales, ribbon cloud fins, twin curled horns, 12-frame horizontal strip (4 hovering coil, 4 darting flight, 4 twin-qi snap), transparent background.
24. **`prismRuneObelisk` — Hỗn Phù Tinh Trụ (elite)**
    > 16-bit retro xianxia pixel art sprite sheet, hovering arcane obelisk construct composed of four floating angular prism stone blocks orbiting a glowing gold circular rune core, 12-frame horizontal strip (4 pulsing idle, 4 rigid glide, 4 rune-beam burst), transparent background.
25. **`originDualMonarch` — Lưỡng Nghi Quy Tịch Quân (boss)**
    > 16-bit retro xianxia pixel art boss sprite sheet, sovereign celestial monarch facing right in asymmetrical pearl-white and dark-bronze armor, luminous yin-yang halo behind crown, four orbiting prism talismans, 12-frame strip (4 floating sovereign idle, 4 majestic advance, 4 dual-polarity judgment), transparent background.

---

## Prompt mở rộng gợi ý (đa dạng hóa hệ sinh thái yêu quái)
*Các archetype nguyên bản bổ sung theo nhóm cổ vật, thủy quái, u linh và tán tu (không trùng tên riêng bất kỳ game nào):*

- **Cổ vật / Con rối (`construct`)**: `16-bit retro xianxia pixel art sprite sheet, animated ancient stone ink-turtle guardian carrying a mossy stone tablet with glowing cyan runes, facing right, transparent background.`
- **Đèn lồng ma quái (`lantern_spirit`)**: `16-bit retro xianxia pixel art sprite sheet, mischievous floating crimson oiled-paper lantern spirit with brass tassels and glowing fox-fire inside, facing right, transparent background.`
- **Cờ vây thành tinh (`go_automaton`)**: `16-bit retro xianxia pixel art sprite sheet, hovering wooden Go board box spirit projecting orbiting black and white jade stone pieces as shields, facing right, transparent background.`
- **U linh đầm lầy (`marsh_wraith`)**: `16-bit retro xianxia pixel art sprite sheet, tattered hooded marsh phantom dragging a rusted bronze anchor wrapped in pale willow moss, dim turquoise eyes, facing right, transparent background.`
- **Tán tu kiếm ảnh (`rogue_cultivator`)**: `16-bit retro xianxia pixel art sprite sheet, masked rogue sword cultivator phantom in frayed slate-blue robes levitating two cracked spirit blades, facing right, transparent background.`
