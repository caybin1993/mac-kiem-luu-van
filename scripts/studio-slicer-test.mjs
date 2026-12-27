import assert from 'node:assert/strict';
import {
  MAX_SLICE_EXPORT,
  normalizeGridConfig,
  computeGridCells,
  clampManualRect,
  trimRectToAlpha,
  isCellEmpty,
  safeSlicePrefix,
  buildSliceName,
  parseSliceTags,
  guessGridFromName,
  validateExportBatch,
  computePackLayout
} from '../src/studioSlicerModel.js';

// Grid slicing without gaps matches exact integer partition
const g0 = computeGridCells(101, 65, { cols: 4, rows: 3 });
assert.equal(g0.error, '');
assert.equal(g0.cells.length, 12);
assert.equal(g0.cells[0].x, 0);
assert.equal(g0.cells[3].x + g0.cells[3].w, 101);
assert.equal(g0.cells[11].y + g0.cells[11].h, 65);

// Grid slicing with offset/gap/padding
const g1 = computeGridCells(100, 80, { cols: 2, rows: 2, offsetX: 4, offsetY: 6, gapX: 2, gapY: 4, padRight: 4, padBottom: 6 });
assert.equal(g1.error, '');
assert.equal(g1.cellW, 45);
assert.equal(g1.cellH, 32);
assert.deepEqual({ x: g1.cells[0].x, y: g1.cells[0].y, w: g1.cells[0].w, h: g1.cells[0].h }, { x: 4, y: 6, w: 45, h: 32 });
assert.deepEqual({ x: g1.cells[3].x, y: g1.cells[3].y, w: g1.cells[3].w, h: g1.cells[3].h }, { x: 51, y: 42, w: 45, h: 32 });

// Invalid margin/gap rejected cleanly
const gBad = computeGridCells(32, 32, { cols: 4, rows: 4, offsetX: 20, padRight: 20 });
assert.ok(gBad.error.length > 0);
assert.equal(gBad.cells.length, 0);

// Grid clamping limits
const norm = normalizeGridConfig({ cols: 99, rows: -3, gapX: 500 }, 64, 64);
assert.equal(norm.cols, 32);
assert.equal(norm.rows, 1);
assert.equal(norm.gapX, 63);

// Manual rect clamping and negative drag normalization
assert.deepEqual(clampManualRect({ x: 10, y: 12, w: -5, h: -4 }, 50, 50), { x: 5, y: 8, w: 5, h: 4 });
assert.deepEqual(clampManualRect({ x: 45, y: 48, w: 20, h: 20 }, 50, 50), { x: 45, y: 48, w: 5, h: 2 });
assert.deepEqual(clampManualRect({ x: -10, y: -5, w: 20, h: 10 }, 50, 50), { x: 0, y: 0, w: 20, h: 10 });

// Alpha trimming & empty cell detection on synthetic 4x4 RGBA image
const empty = new Uint8ClampedArray(4 * 4 * 4);
assert.equal(trimRectToAlpha(empty, 4, 4), null);
assert.equal(isCellEmpty(empty, 4, 4), true);

const img = new Uint8ClampedArray(4 * 4 * 4);
// Fill pixels (1,1) and (2,3) with visible alpha
const setPx = (x, y, a) => { img[(y * 4 + x) * 4 + 3] = a; };
setPx(1, 1, 200);
setPx(2, 3, 255);
setPx(0, 0, 10); // below threshold 50
assert.deepEqual(trimRectToAlpha(img, 4, 4, 1), { x: 0, y: 0, w: 3, h: 4 });
assert.deepEqual(trimRectToAlpha(img, 4, 4, 50), { x: 1, y: 1, w: 2, h: 3 });
assert.equal(isCellEmpty(img, 4, 4, 50), false);

// Naming, tags, filename grid detection
assert.equal(safeSlicePrefix('linh/thao:cấp?.png'), 'linhthaocấp');
assert.equal(buildSliceName('linh_thao', { index: 0, row: 0, col: 0 }, 16, 'grid'), 'linh_thao_01_r1c1');
assert.equal(buildSliceName('npc', { x: 10, y: 20, w: 32, h: 48 }, 1, 'manual'), 'npc 10x20_32x48');
assert.deepEqual(parseSliceTags('atlas, sprite, atlas, , cây '), ['atlas', 'sprite', 'cây']);
assert.deepEqual(guessGridFromName('assets/garden-herbs-4x4.png'), { cols: 4, rows: 4 });
assert.deepEqual(guessGridFromName('assets/lang-the-ha-npcs-2x3.png'), { cols: 2, rows: 3 });
assert.equal(guessGridFromName('assets/map-city.png'), null);

// Export batch limits
assert.equal(validateExportBatch([]).ok, false);
assert.equal(validateExportBatch(Array(MAX_SLICE_EXPORT + 1).fill({ w: 16, h: 16 })).ok, false);
assert.equal(validateExportBatch([{ w: 0, h: 16 }]).ok, false);
assert.equal(validateExportBatch([{ w: 32, h: 48 }]).ok, true);

console.log('PASS slicer: grid partition, gaps/margins, manual clamp, alpha trim, empty detect, names/tags, batch limits');

// Ordered sprite-sheet packing layout
const pItems = [{ w: 30, h: 40 }, { w: 20, h: 30 }, { w: 40, h: 20 }, { w: 24, h: 36 }, { w: 32, h: 32 }, { w: 28, h: 28 }];
const pGrid = computePackLayout(pItems, { cols: 4, pad: 2, uniform: true });
assert.equal(pGrid.error, '');
assert.equal(pGrid.cols, 4);
assert.equal(pGrid.rows, 2);
assert.equal(pGrid.cellW, 40);
assert.equal(pGrid.cellH, 40);
assert.equal(pGrid.width, 4 * 40 + 3 * 2);
assert.equal(pGrid.height, 2 * 40 + 2);
assert.equal(pGrid.placements.length, 6);
assert.equal(pGrid.placements[0].drawX, 5); // centered (40-30)/2
assert.equal(pGrid.placements[4].x, 0);
assert.equal(pGrid.placements[4].y, 42);

// Single horizontal strip (cols = 0)
const pStrip = computePackLayout(pItems, { cols: 0, pad: 0, uniform: true });
assert.equal(pStrip.cols, 6);
assert.equal(pStrip.rows, 1);
assert.equal(pStrip.width, 6 * 40);

// Compact non-uniform row packing
const pCompact = computePackLayout([{ w: 10, h: 20 }, { w: 30, h: 10 }], { cols: 2, pad: 4, uniform: false });
assert.equal(pCompact.error, '');
assert.equal(pCompact.width, 44);
assert.equal(pCompact.height, 20);
assert.equal(pCompact.placements[1].x, 14);
assert.equal(pCompact.placements[1].drawY, 5);

// Empty & overflow guards
assert.ok(computePackLayout([]).error.length > 0);
assert.ok(computePackLayout(Array(16).fill({ w: 1200, h: 1200 }), { cols: 4 }).error.length > 0);

console.log('PASS slicer pack: ordered 4x2 uniform, 1-row strip, compact non-uniform, padding, empty & overflow guards');
