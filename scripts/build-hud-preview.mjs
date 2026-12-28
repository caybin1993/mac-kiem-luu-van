// Generates a standalone, storage-free visual fixture using the real production markup.
// The fixture never imports main.js, starts GameWorld, or reads/writes a player save.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source=fs.readFileSync(path.join(root,'index.html'),'utf8');
const preview=source
  .replace('<title>Vạn Binh Vấn Đạo · Màn Dọc</title>','<title>Xem trước HUD · Không lưu hồ sơ</title>')
  .replace('id="title-screen" class="overlay-screen active"','id="title-screen" class="overlay-screen hidden"')
  .replace('id="game-screen" class="game-viewport hidden"','id="game-screen" class="game-viewport"')
  .replace(/<script type="module" src="src\/main\.js(?:\?[^\"]*)?"><\/script>/,'<script type="module" src="scripts/hud-preview.js"></script>');
if(preview.includes('src/main.js')||!preview.includes('scripts/hud-preview.js'))throw new Error('Preview must not run gameplay.');
fs.writeFileSync(path.join(root,'hud-preview.html'),preview,'utf8');
console.log('hud-preview.html generated (storage-free).');
