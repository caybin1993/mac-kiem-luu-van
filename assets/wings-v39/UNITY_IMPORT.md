# Thập Đại Vũ Dực – 3.9

Three RGBA point-sampled atlases: 320 × 128 px, 5 columns × 2 rows, 64 × 64 px per sprite. `wing-icons-5x2.png` is the isolated static equipment art; `wing-effects-5x2.png` is the independent elemental aura; `wing-vfx-5x2.png` is the composite preview. The original generator exports are retained unchanged.

| Cell | ID | Wing |
| --- | --- | --- |
| 1 | feather | Thanh Vũ Chi Dực |
| 2 | frost | Băng Tinh Phi Dực |
| 3 | thunder | Tử Điện Lôi Dực |
| 4 | flame | Chu Tước Hỏa Dực |
| 5 | void | U Minh Ma Dực |
| 6 | celestial | Cửu Thiên Kim Dực |
| 7 | huyetsat | Huyết Sát Tu La Dực |
| 8 | moon | Thái Ất Nguyệt Dực |
| 9 | starlight | Tinh Hà Lăng Vân Dực |
| 10 | chaos | Hỗn Nguyên Vạn Linh Dực |

## Unity texture import

1. Copy the three normalized atlases into Assets. Texture Type: Sprite (2D and UI); Sprite Mode: Multiple; Filter Mode: Point (no filter); Compression: None; Generate Mip Maps: Off; Alpha Is Transparency: On; Max Size: at least 512.
2. In Sprite Editor, use Grid By Cell Size 64 × 64, offset 0, padding 0, pivot Center. Rect coordinates (including Unity bottom-origin Y) in `atlas-manifest.json`.
3. Use the clean atlas in equipment UI; put the independent aura behind a clean SpriteRenderer in world. Use the single-cell PNGs in icons/ and effects/ if preferred. Retain source files outside the runtime import folder if texture size matters.
4. Animate two halves around the center attachment; no vertical mirroring. Limit simultaneous aura pulses and particle counts on mobile. The existing HTML Canvas implementation is in src/wingVfx.js, not a Unity scene or prefab.

The atlas PNGs have binary alpha and transparent borders around cells; composite is preview only. Unity import settings are instructions rather than an editor-tested project.
