# 10 Phi Kiếm — 16-bit pixel asset pack

## Art layers

| Atlas | Purpose |
| --- | --- |
| `flight-icons-5x2.png` | Ten clean physical swords; UI/equipment/world blade layer |
| `flight-effects-5x2.png` | Ten isolated elemental auras/slash motifs; VFX layer |
| `flight-vfx-5x2.png` | Composite sword-and-effect reference |
| `icons/*.png` | Ten individual 48 × 48 RGBA icons |
| `effects/*.png` | Ten individual 48 × 48 RGBA aura sprites |

All three normalized atlases are **240 × 96 px**, exactly **5 columns × 2 rows**, logical cell 48 × 48, with transparent padding. Source PNGs are retained unchanged (`*-original.png`). The composite source is a styling reference rather than the separately animated layer. The normalized textures use binary alpha and point sampling. Order and IDs are in `atlas-manifest.json`.

## Unity import setup (manual)

1. Add the normalized atlas PNGs (or individual slices) to a Unity project's Assets folder. The current game itself is HTML Canvas 2D, not a Unity project.
2. In Texture Import Settings choose **Texture Type = Sprite (2D and UI)**. Select **Sprite Mode = Multiple** for atlas or Single for an individual icon.
3. Choose **Filter Mode = Point (no filter)**, Compression = None, Generate Mip Maps = off, Alpha Is Transparency = on. Use Pixels Per Unit = 48 (or the project's own shared PPU).
4. In Sprite Editor select Slice → Grid By Cell Size → 48 × 48, zero offset and padding (padding is already in each sprite), pivot Center. Name the 10 sprites in row order as indicated by `atlas-manifest.json`.
5. Render clean sword and aura as separate SpriteRenderer/ParticleSystem layers. Rotate the NE-facing sword +45° for a right-facing horizontal sprite. For leftward facing use flipX only; keep flipY false. Animate VFX independently and cap simultaneous trail segments.

No Unity editor import was run; the PNG dimensions, RGBA and slicing geometry were verified in the current project.
