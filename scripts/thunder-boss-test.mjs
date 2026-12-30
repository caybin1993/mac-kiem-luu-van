import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const scales=[],drawn=[],ctx=new Proxy({globalAlpha:1}, {get(o,k){return k==='measureText'?s=>({width:String(s).length*6}):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='scale'?(x,y)=>scales.push([x,y]):k==='drawImage'?(img)=>drawn.push(img?.src):k in o?o[k]:()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas=()=>({width:450,height:800,getContext:()=>ctx,toDataURL:()=> 'data:image/png;base64,',parentElement:{getBoundingClientRect:()=>({width:420,height:800})}});
const storage=new Map(),env=vm.createContext({console,Math,Date,JSON,Number,Array,Map,Set,window:{devicePixelRatio:1},location:{hostname:'127.0.0.1',search:'?admin=1'},document:{createElement:()=>canvas()},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Image:class {constructor(){this.complete=true;this.naturalWidth=384;this.width=384;this.height=384;this.naturalHeight=384;}},setTimeout,clearTimeout});
const cache=new Map();function mod(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context:env,identifier:file});cache.set(file,m);return m;}
const entry=mod('src/world.js');await entry.link((s,p)=>mod(path.resolve(path.dirname(p.identifier),s.split('?')[0])));await entry.evaluate();
const ns=f=>cache.get(path.resolve('src/'+f+'.js')).namespace,S=ns('state'),T=ns('thunderBoss'),E=ns('eventBoard'),C=ns('spiritCombat');
const p=S.createDefaultProfile({name:'Thunder test'}),w=new entry.namespace.GameWorld({canvas:canvas(),miniCanvas:canvas(),profile:p,onHudSync(){},onLootLog(){},onOpenModal(){},onAlert(){}});
const initial={jade:p.jade,gold:p.nguyenBao,xp:p.xp,kills:p.kills,items:JSON.stringify(p.items)};
assert.equal(w.startThunderBoss(true),true);assert.equal(w.trial.mode,'thunder');
const boss=w.enemies[0];assert(boss.thunderBoss);assert.equal(boss.name,'Thiên Lôi Yêu Vương');
assert.equal(w.startThunderBoss(true),false);
const firstX=boss.x,firstY=boss.y;
for(let i=0;i<24;i++)w.update(.05);
assert(Math.hypot(boss.x-firstX,boss.y-firstY)>10,'Boss phải di chuyển thật');
w.player.invuln=0;w.player.x=boss.x+95;w.player.y=boss.y;
const names=[];
for(let i=0;i<3;i++){
 boss.atkCd=0;boss.cast=null;w.player.invuln=0;w.update(.05);assert(boss.cast?.thunderStyle);
 names.push(boss.cast.name);assert(C.threatHits(boss.cast,boss.cast.x,boss.cast.y)||boss.cast.zones.length===3);
 const hp=w.player.hp;boss.cast.left=.01;w.update(.05);assert(w.effects.some(f=>f.type==='thunderBossImpact'));
 if(i===1)assert(w.player.hp<hp,'Sét trúng vùng báo đòn phải gây sát thương thật');
 w.render();
}
assert.equal(new Set(names).size,3);
w.damageEnemy(boss,1e12,S.computeStats(p),true);assert.equal(boss._encounter.phase,2);for(const add of w.enemies.filter(a=>a.encounterAdd===boss.id&&!a.dead))w.damageEnemy(add,1e12,S.computeStats(p),true);w.damageEnemy(boss,1e12,S.computeStats(p),true);assert.equal(boss._encounter.phase,3);assert.equal(boss.phase,2);
assert.equal(T.thunderFrame({moving:true},0),2);assert.equal(T.thunderFrame({moving:true},.2),3);assert.equal(T.thunderFrame({cast:{}},0),4);assert.equal(T.thunderFrame({attackAnim:.2},0),5);
for(let i=0;i<6;i++){const png=fs.readFileSync('assets/thunder-boss/frame-'+i+'.png');assert.equal(png.readUInt32BE(16),384);assert.equal(png.readUInt32BE(20),384);assert.equal(png[25],6);}
T.drawThunderBoss(ctx,{...boss,facing:-1,cast:null},0);assert(scales.some(([x,y])=>x<0&&y===1));
assert(drawn.some(x=>typeof x==='string'&&x.includes('thunder-boss/frame-')));
for(let i=0;i<30&&!boss.dead;i++){for(const add of w.enemies.filter(a=>a.encounterAdd===boss.id&&!a.dead))w.damageEnemy(add,1e12,S.computeStats(p),true);w.damageEnemy(boss,1e12,S.computeStats(p),true);}assert(boss.dead);assert(w.trial.clearDelay>0);
assert.equal(p.xp,initial.xp);assert.equal(p.kills,initial.kills);assert.equal(p.jade,initial.jade);assert.equal(p.nguyenBao,initial.gold);assert.equal(JSON.stringify(p.items),initial.items);assert.equal(w.drops.length,0);
for(let i=0;i<52;i++)w.update(.05);assert.equal(w.trial,null);assert.equal(w.zone.safe,true);
console.log('PASS: boss di chuyển, 3 chiêu sát thương thật, cuồng nộ, sprite và flipX, thử boss không tăng thưởng, tự trở về sau chiến thắng.');
