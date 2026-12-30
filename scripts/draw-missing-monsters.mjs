import fs from 'node:fs';
import { deflateSync } from 'node:zlib';
import { BASE_MONSTER_ARCHETYPES, EXTRA_ZONE_MONSTERS } from '../src/extraMonsters.js';

const directory = new URL('../assets/monsters/', import.meta.url);
const manifest = new URL('../src/monsterPortraitManifest.js', import.meta.url);
const existingBatch = fs.existsSync(manifest)
  ? (await import(manifest.href)).EXTRA_MONSTER_PORTRAITS : [];
const stock = [
  ...Object.entries(BASE_MONSTER_ARCHETYPES).map(([key, [family, , id]]) => [key.split(':')[0], family, id]),
  ...Object.entries(EXTRA_ZONE_MONSTERS).flatMap(([zone, monsters]) =>
    monsters.map(([, family, , , , , , , id]) => [zone, family, id]))
];
const bamboo = [
  ['bambooHollow', 'mantis', 'bamboo_jade_mantis'],
  ['bambooHollow', 'serpent', 'bamboo_reed_serpent'],
  ['bambooHollow', 'lantern', 'bamboo_lantern_spirit'],
  ['bambooHollow', 'crane', 'bamboo_owl']
];
const batch = [...new Map([...stock, ...bamboo].map(row => [row[2], row])).values()]
  .filter(([, , id]) => existingBatch.includes(id) || !fs.existsSync(new URL(id + '.png', directory)));
const themes = {
  tea: 83, pine: 153, marsh: 164, sakura: 333, echo: 261, valley: 36, ink: 273,
  mine: 41, gorge: 192, heart: 176, lotus: 345, dragon: 50, frost: 203, ember: 12,
  dewGrove: 106, bambooHollow: 145, saltDunes: 31, moonLake: 213, fungalVault: 285,
  bronzeCourt: 47, cloudTerrace: 207, starSanctum: 247, heavenIsle: 190, emeraldSea: 165,
  ancientSwords: 220, astralPalace: 276, nineHeavens: 225, dawnSealTerrace: 31,
  glassTideBasin: 186, emberBellMonastery: 19, voidInkArchive: 269, originPrismCourt: 312
};

const size = 48;
function rgb(hue, saturation, lightness) {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  return [0, 8, 4].map(offset => {
    const k = (offset + hue / 30 + 24) % 12;
    return Math.round(255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  });
}
function palette(zone, id) {
  const seed = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 1);
  const hue = themes[zone] + (seed % 17) - 8;
  const accent = hue + [30, 52, -43][seed % 3];
  return { seed, colors: [
    rgb(hue, .29, .10), rgb(hue, .36, .24), rgb(hue, .53, .42), rgb(hue, .58, .62),
    rgb(accent, .72, .73), rgb(accent, .73, .88), [226, 173, 118], [242, 242, 215]
  ] };
}
function raster(colors) {
  const data = Buffer.alloc(size * (size * 4 + 1));
  function dot(x, y, color) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    data.set([...colors[color], 255], y * (size * 4 + 1) + x * 4 + 1);
  }
  function line(x, y, endX, endY, color) {
    const width = Math.abs(endX - x), height = -Math.abs(endY - y);
    let error = width + height;
    for (;;) {
      dot(x, y, color);
      if (x === endX && y === endY) break;
      const move = 2 * error;
      if (move >= height) { error += height; x += x < endX ? 1 : -1; }
      if (move <= width) { error += width; y += y < endY ? 1 : -1; }
    }
  }
  function poly(color, points, edge = 0) {
    for (let y = 0; y < size; y++) {
      const hits = [];
      for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
        if ((y1 > y) !== (y2 > y)) hits.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
      }
      hits.sort((a, b) => a - b);
      for (let i = 0; i < hits.length; i += 2) {
        for (let x = Math.ceil(hits[i]); x <= hits[i + 1]; x++) dot(x, y, color);
      }
    }
    if (edge !== null) points.forEach(([x,y], i) => line(x,y,...points[(i+1)%points.length],edge));
  }
  return { data, dot, line, poly };
}

function draw(zone, family, id) {
  const { seed, colors } = palette(zone, id);
  const { data, dot, line, poly } = raster(colors);
  const gem = (x,y,r=3) => {
    poly(4,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);
    line(x-1,y,x,y-1,7);
  };
  const plates = (x,y,count) => {
    for(let i=0;i<count;i++){
      line(x+i*3,y+(i%2),x+i*3+2,y+(i%2),4);
      dot(x+i*3+1,y+1+(i%2),1);
    }
  };
  const blade = (x,y,tall) => {
    poly(4,[[x-2,y+16],[x,y+1],[x+5,y-tall],[x+6,y+1],[x+1,y+16]]);
    line(x,y+5,x+4,y-tall+4,7);
    line(x-3,y+10,x+4,y+12,6);
  };
  const wraith = family === 'wraith';
  const folk = family === 'snakeFolk' || family === 'demonFolk';
  if (['bandit','rogue','cultivator','demonFolk','snakeFolk','wraith'].includes(family)) {
    if(wraith) {
      poly(1,[[13,19],[25,12],[37,22],[38,34],[42,39],[31,37],[32,44],[23,39],[17,43],[9,41],[13,32]]);
      poly(3,[[19,21],[22,30],[19,39],[26,35],[33,36],[28,29],[32,19]],null);
    } else if(family==='snakeFolk') {
      poly(2,[[13,26],[30,27],[30,34],[38,34],[43,29],[44,37],[39,43],[22,44],[12,39]]);
      for(let x=17;x<39;x+=5) line(x,39,x+2,42,3);
    } else {
      poly(1,[[15,29],[31,28],[34,42],[27,43],[24,36],[20,43],[11,43]]);
      poly(2,[[16,29],[32,29],[31,37],[26,39],[17,36]],null);
    }
    blade(family==='rogue'?32:36,22,folk?11:6+seed%7);
    poly(2,[[14,17],[18,14],[28,15],[34,21],[31,33],[22,36],[14,31],[9,32],[9,26]]);
    poly(3,[[14,19],[22,17],[25,25],[21,30],[15,27]],null);
    poly(1,[[27,17],[34,20],[34,27],[29,28],[26,23]]);
    line(15,28,29,30,4);
    gem(23,25);
    poly(wraith?5:folk?3:6,[[17,8],[26,7],[31,11],[30,16],[26,19],[19,17],[15,13]]);
    if(family==='bandit'){
      const brim=seed%3;
      poly(2,[[9-brim,13],[16,9],[21,4],[26,4],[35+brim,13],[28,16],[15,16]]);
      line(12,13,31,13,4);
    } else if(family==='rogue' || family==='cultivator'){
      poly(1,[[13,13],[14,8],[21,4],[28,6],[32,11],[29,15],[25,11],[21,11],[15,16]]);
      line(17,8,24,6,3);
      if(family==='cultivator')gem(23,6,2);
      else poly(2,[[12,13],[15,14],[10,18],[5,16],[9,15]]);
    } else if(folk){
      poly(3,[[16,13],[11,9],[10,4],[16,8],[20,10],[24,6],[31,9],[35,5],[34,13],[30,15]]);
      line(12,6,16,10,5);
      line(29,11,34,7,5);
    }
    line(19,14,21,14,wraith||folk?7:0);
    line(25,14,27,14,wraith||folk?7:0);
    plates(16,32,3);
  } else if(family==='golem'){
    poly(1,[[10,12],[17,9],[22,11],[29,8],[38,13],[42,24],[40,32],[34,33],[32,43],[23,43],[23,36],[18,36],[16,43],[7,43],[8,33],[4,30],[5,20]]);
    const shoulders=[[6,16],[31,14]];
    for(const [x,y] of shoulders){
      poly(2,[[x,y],[x+5,y-4],[x+10,y],[x+9,y+9],[x+2,y+10]]);
      line(x+2,y,x+6,y-2,4);
    }
    poly(2,[[15,22],[20,17],[29,20],[32,29],[26,34],[17,30]]);
    gem(23,26,5);
    const crown=seed%4;
    poly(3,[[16,11],[16+crown,6],[22,8],[27,4+crown],[31,10],[29,16],[20,17]]);
    line(20,12,28,12,5);
    plates(9,33,2);
    plates(26,36,2);
  } else if(family==='foxSpirit' || family==='boar' || family==='toad'){
    if(family==='foxSpirit'){
      const tailCount=2+seed%3;
      for(let i=0;i<tailCount;i++){
        const x=3+i*4,y=10-i*2;
        poly(2+i%2,[[17,29],[x+2,25],[x,y+5],[x+4,y],[x+8,y+7],[x+9,18],[23,27]]);
        poly(5,[[x+1,y+5],[x+4,y+1],[x+7,y+7],[x+4,y+9]],null);
      }
    }
    poly(1,[[8,26],[15,19],[27,19],[33,22],[41,21],[44,27],[42,34],[35,36],[35,42],[28,42],[26,35],[18,36],[16,42],[9,42],[10,33]]);
    poly(2,[[10,26],[16,20],[30,21],[33,29],[26,35],[14,34]]);
    poly(3,[[11,26],[17,21],[27,22],[23,27],[16,29]],null);
    if(family==='foxSpirit'){
      poly(3,[[27,26],[26,13],[33,18],[38,12],[39,22],[45,28],[39,33],[30,31]]);
      poly(5,[[31,26],[37,27],[44,28],[39,32],[34,31]],null);
      dot(37,23,0);dot(38,23,7);
    } else if(family==='boar'){
      poly(2,[[25,24],[27,15],[33,12],[37,18],[40,17],[42,25],[46,28],[44,34],[35,34]]);
      poly(5,[[37,31],[41,34],[44,32],[45,27],[45,35],[41,37],[37,35]]);
      line(35,23,38,24,7);
      plates(12,24,5);
      if(zone==='ember'||zone==='emberBellMonastery')line(13,20,24,16,4);
    } else {
      poly(3,[[19,26],[23,17],[29,16],[33,18],[39,15],[43,18],[44,25],[41,32],[28,34]]);
      line(29,28,41,27,0);
      gem(28,20,2);gem(39,19,2);
      plates(12,26,4);
      if(zone==='fungalVault')poly(4,[[8,19],[9,14],[14,10],[20,11],[24,17],[21,21],[13,23]]);
    }
  } else if(family==='scorpion'||family==='mantis'){
    const mantis=family==='mantis';
    if(!mantis){
      poly(2,[[11,33],[5,26],[5,17],[11,11],[21,11],[26,15],[23,21],[19,17],[14,17],[11,21],[15,28]]);
      line(7,18,12,13,4);line(14,13,21,13,4);
    }
    for(let i=0;i<3;i++){
      const x=14+5*i;
      poly(1,[[x,29],[x-5,35],[x-6,42],[x-2,39],[x,35],[x+4,33]]);
      line(x-4,39,x+2,32,3);
    }
    poly(2,mantis?[[14,34],[17,24],[24,17],[30,18],[29,26],[24,34],[20,40]]:
      [[10,30],[14,24],[25,22],[35,27],[35,35],[25,38],[15,36]]);
    if(mantis){
      poly(3,[[22,20],[19,13],[24,8],[30,10],[32,17],[27,21]]);
      line(23,10,19,4,3);line(28,10,33,4,3);gem(27,14,2);
      poly(4,[[27,23],[35,23],[41,13],[43,16],[40,27],[34,30],[29,28]]);
      poly(3,[[21,24],[15,23],[10,14],[7,16],[12,27],[19,30],[25,28]]);
    }else{
      plates(14,28,6);
      poly(3,[[30,28],[38,21],[43,18],[45,22],[42,27],[39,26],[42,30],[39,33],[33,34]]);
      poly(2,[[29,34],[39,33],[45,35],[45,38],[40,42],[35,40],[37,38],[31,39]]);
      dot(33,30,7);
    }
  } else if(family==='crane'||family==='bat'||family==='flowerSpirit'){
    const crane=family==='crane', bat=family==='bat';
    poly(2,[[23,25],[14,15],[4,7],[5,19],[8,27],[5,35],[14,31],[19,37],[25,32]]);
    poly(3,[[24,24],[32,14],[43,7],[42,21],[45,29],[35,28],[32,35],[25,34]]);
    for(let i=0;i<3;i++){
      line(8+i*3,15+i*2,10+i*3,25+i,4);
      line(40-i*3,15+i*2,38-i*3,24+i,5);
    }
    if(crane){
      poly(3,[[13,30],[20,26],[25,24],[27,15],[25,9],[28,5],[34,5],[38,9],[32,13],[33,23],[29,31],[24,36],[15,37],[7,41]]);
      poly(5,[[28,8],[31,7],[35,9],[31,13],[30,25],[26,28],[28,19]],null);
      poly(6,[[34,9],[45,13],[34,12]]);
      poly(4,[[26,7],[25,3],[29,5],[32,3],[33,6]]);
      dot(33,9,0);line(23,35,19,42,6);line(27,33,25,41,6);
    }else{
      poly(2,[[17,29],[17,22],[15,13],[22,17],[29,16],[34,12],[32,23],[33,32],[28,39],[21,39]]);
      if(!bat){
        for(const [x,y] of [[17,18],[21,13],[27,12],[32,16],[31,22],[25,25],[19,23]])gem(x,y,3);
        poly(3,[[21,20],[28,19],[30,25],[26,30],[21,27]]);
      }
      line(20,24,22,24,7);line(27,23,29,23,7);
      if(bat){dot(23,30,5);dot(27,30,5);}
    }
  } else if(family==='lantern'){
    poly(2,[[12,20],[17,14],[31,13],[37,18],[36,33],[30,38],[17,37],[11,31]]);
    poly(4,[[16,20],[31,17],[33,21],[32,32],[17,34],[15,30]]);
    for(let x=18;x<=31;x+=4)line(x,20,x,32,2);
    poly(1,[[12,16],[19,13],[20,7],[27,7],[31,12],[36,15],[31,19],[17,20]]);
    gem(24,24,4);
    line(23,36,22,44,6);line(26,36,28,41,5);
    gem(7,22,2);gem(40,25,2);
  } else if(family==='serpent'){
    poly(2,[[5,37],[9,29],[22,27],[30,23],[27,18],[26,11],[30,7],[38,8],[44,13],[42,19],[36,21],[38,29],[31,35],[19,37],[17,40],[30,42],[21,45],[10,44]]);
    line(28,13,35,10,4);line(36,13,42,14,5);dot(37,13,0);
    for(let x=10;x<30;x+=4)line(x,32,x+2,34,4);
    line(41,18,46,21,6);
  } else if(family==='imp'){
    poly(2,[[13,35],[14,24],[9,19],[9,13],[16,18],[17,10],[23,7],[29,12],[31,16],[38,12],[37,21],[33,26],[35,38],[29,42],[25,36],[20,42],[13,41]]);
    poly(3,[[16,23],[21,16],[29,16],[32,24],[28,32],[19,31]]);
    poly(4,[[21,15],[18,11],[19,4],[24,7],[25,11],[30,5],[35,5],[31,12],[27,16]]);
    line(19,24,22,23,7);line(27,23,30,24,7);
    gem(24,31,2);plates(16,33,5);
  } else {
    throw Error('Thiếu bản vẽ cho chủng loại '+family);
  }
  return data;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of body) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const head = Buffer.alloc(4), tail = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  tail.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([head, body, tail]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(size, 0);
header.writeUInt32BE(size, 4);
header[8] = 8;
header[9] = 6;
for (const [zone,family,id] of batch) {
  fs.writeFileSync(new URL(id+'.png', directory), Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR',header),
    chunk('IDAT',deflateSync(draw(zone,family,id))), chunk('IEND',Buffer.alloc(0))
  ]));
}
const keys = batch.map(([, , id]) => id).sort();
fs.writeFileSync(manifest, 'export const EXTRA_MONSTER_PORTRAITS = [\n'+keys.map(id=>"  '"+id+"',").join('\n')+'\n];\n');
console.log('Đã vẽ '+keys.length+' sprite PNG.');
