import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const draws=[],scales=[],ctx=new Proxy({globalAlpha:1},{get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='drawImage'?(im)=>draws.push(im?.src):k==='scale'?(x,y)=>scales.push([x,y]):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),T=ns('tombDungeon'),C=ns('spiritCombat'),D=ns('cultivationDepth');
const p=S.createDefaultProfile({name:'Tomb test'});p.realmIdx=10;
const w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const s=S.computeStats(p);
assert.notEqual(w.startDungeon('normal'),false);
const trial=w.trial;w.player.hp=17;assert.equal(w.startDungeon('normal'),false);assert.equal(w.trial,trial);assert.equal(w.player.hp,17);w.player.hp=s.maxHp;
assert.equal(w._tombTheme,'dungeon');assert.equal(w.zone.id,'swordTomb');assert.equal(w.obstacles.length,4);
assert(w.terrainField().free(w.player));assert(!w.terrainField().free({x:600,y:100}));
assert(!w.terrainField().free({x:70,y:600}));
assert.deepEqual(Array.from(w.enemies,e=>e.tombArt),['guard','guard','spirit']);
w.render();assert(draws.some(x=>x?.includes('sword-tomb/map.jpg')));
assert(draws.some(x=>x?.includes('sword-tomb/guard-')));
const guard=w.enemies[0],ghost=w.enemies[2];
for(const e of [guard,ghost]){const a=T.tombCast(w.zone,e,{x:e.x+30,y:e.y},{power:1});assert(a.tombStyle&&C.threatHits(a,a.x,a.y));T.drawTombMonster(ctx,{...e,facing:-1,attackAnim:.2},0);}
assert(scales.some(([x,y])=>x<0&&y===1));
assert.equal(T.tombFrame({moving:true},.2),1);assert.equal(T.tombFrame({attackAnim:.28},0),2);
for(const mode of ['normal','elite','nightmare']){
  if(mode!=='normal')w.startDungeon(mode);
  const gold=p.nguyenBao,iron=p.items.iron||0,sand=p.items.sand||0;
  assert.equal(w.trial.duration,D.DUNGEON_MODES[mode].timer);
  for(let wave=0;wave<3;wave++){
    assert.equal(w.trial.wave,wave);assert.equal(w.enemies.length,[3,4,1][wave]);
    if(wave===2){
      const boss=w.enemies[0];assert.equal(boss.tombArt,'master');assert(boss.boss);
      w.player.x=boss.x+95;w.player.y=boss.y;
      const names=[];
      for(let i=0;i<3;i++){
        boss.atkCd=0;boss.cast=null;w.player.invuln=100;
        w.update(.05);assert(boss.cast?.tombStyle);
        names.push(boss.cast.name);boss.cast.left=.01;w.update(.05);assert(w.effects.some(f=>f.type==='tombImpact'));w.render();
      }
      assert.equal(new Set(names).size,3);
    }
    for(const e of w.enemies.slice()){if(!e.boss){w.damageEnemy(e,9999999,S.computeStats(p),true);continue;}for(let i=0;i<30&&!e.dead;i++){w.damageEnemy(e,1e12,S.computeStats(p),true);for(const add of w.enemies.filter(a=>a.encounterAdd===e.id&&!a.dead))w.damageEnemy(add,1e12,S.computeStats(p),true);}assert(e.dead);}
    if(wave<2){for(let i=0;i<40;i++)w.update(.05);}
  }
  assert.equal(w.trial,null);const r=D.DUNGEON_MODES[mode].reward;
  assert.equal(p.nguyenBao,gold+160*r);assert.equal(p.items.iron,iron+3*r);assert.equal(p.items.sand,sand+2*r);
}
// New map theme never leaks into the separate thunder event.
w.returnToVillage();assert.equal(w._tombTheme,null);assert(w.startThunderBoss(true));assert.equal(w._tombTheme,null);assert.equal(w.enemies[0].thunderBoss,true);
for(const key of Object.keys(T.TOMB_MONSTERS))for(let i=0;i<3;i++){const file='assets/sword-tomb/'+key+'-'+i+'.png',b=fs.readFileSync(file);assert.equal(b.readUInt32BE(16),384);assert.equal(b.readUInt32BE(20),384);assert.equal(b[25],6);}
assert(fs.statSync('assets/sword-tomb/map.jpg').size>100000);
console.log('PASS: Cổ Mộ map/collision, 9 sprite chibi, 3 đợt và 3 độ khó với thưởng gốc, boss 3 chiêu thực, flipX, không đổi trận Thiên Lôi.');
