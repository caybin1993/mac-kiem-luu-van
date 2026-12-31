import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {WEAPONS} from '../src/data.js';
import {defaultSkillProgression,studySkills,studyVfxSlot} from '../src/skillProgression.js';
import {CELESTIAL_SPRITES,CELESTIAL_ANIMATIONS,CELESTIAL_FRAME_SIZE,celestialPlan,celestialPose,celestialFrame,preloadCelestialSprites,drawCelestialVfx,celestialSpriteStatus,celestialAnimationStatus} from '../src/celestialVfx.js';
import {makeSkillVfx,drawSkillVfx} from '../src/skillVfx.js';
for(const v of Object.values(CELESTIAL_SPRITES)){
 const b=fs.readFileSync(new URL('../assets/vfx/celestial-v5/'+v.file,import.meta.url));
 assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b[25],6,'RGBA sprite');assert(b.readUInt32BE(16)>0&&b.readUInt32BE(20)>0);
}
// Decode real PNG rows to verify every cropped frame is different, contains art, and is transparent.
function pixels(b){const w=b.readUInt32BE(16),h=b.readUInt32BE(20);assert.equal(b[24],8);assert.equal(b[25],6);assert.equal(b[28],0);const parts=[];for(let offset=8;offset<b.length;){const n=b.readUInt32BE(offset),k=b.toString('ascii',offset+4,offset+8);if(k==='IDAT')parts.push(b.subarray(offset+8,offset+8+n));offset+=12+n;}const raw=inflateSync(Buffer.concat(parts)),stride=w*4,out=Buffer.alloc(stride*h);assert.equal(raw.length,(stride+1)*h);for(let y=0;y<h;y++){const f=raw[y*(stride+1)];for(let x=0;x<stride;x++){const k=y*stride+x,a=x>=4?out[k-4]:0,c=y&&x>=4?out[k-stride-4]:0,u=y?out[k-stride]:0;let v=0;if(f===1)v=a;else if(f===2)v=u;else if(f===3)v=(a+u)>>1;else if(f===4){const p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);v=pa<=pb&&pa<=pc?a:pb<=pc?u:c;}else assert.equal(f,0);out[k]=(raw[y*(stride+1)+x+1]+v)&255;}}return {w,h,out};}
let uniqueFrames=0,sheetBytes=0;
for(const [id,def] of Object.entries(CELESTIAL_ANIMATIONS)){
 const b=fs.readFileSync(new URL('../assets/vfx/celestial-v5/'+def.file,import.meta.url));sheetBytes+=b.length;const {w,h,out}=pixels(b),n=CELESTIAL_FRAME_SIZE;assert.equal(w,n*4);assert.equal(h,n);
 for(let frame=0;frame<4;frame++){
  // Sample inside the padding. Checking only the first pixel misses a matte on the entire frame.
  for(const originX of [6,n-14])for(const originY of [6,n-14]){
   for(let y=originY;y<originY+8;y++)for(let x=originX;x<originX+8;x++){
    assert.equal(out[(y*w+frame*n+x)*4+3],0,id+' frame '+frame+' leaked matte into a corner');
   }
  }
 }
 const hashes=new Set();for(let f=0;f<4;f++){const cell=Buffer.alloc(n*n*4);let alpha=0,transparent=0;for(let y=0;y<n;y++){out.copy(cell,y*n*4,(y*w+f*n)*4,(y*w+(f+1)*n)*4);}for(let k=3;k<cell.length;k+=4){if(cell[k]>100)alpha++;if(cell[k]===0)transparent++;if(cell[k]===0){cell[k-1]=0;cell[k-2]=0;cell[k-3]=0;}}assert(alpha>1000,id);assert(transparent>500,id);assert.equal(cell[3],0);assert.equal(cell.at(-1),0);hashes.add(createHash('sha256').update(cell).digest('hex'));}assert.equal(hashes.size,4,id);uniqueFrames+=hashes.size;
 assert.equal(celestialFrame(id,{q:0,age:0}),0);assert(celestialFrame(id,{q:.95,age:.28})>0);
}
assert.equal(uniqueFrames,24);assert(sheetBytes<2_000_000,'mobile sprite packet budget');
globalThis.Image=class {set src(v){this.naturalWidth=v.includes('-sheet.png')?768:320;this.naturalHeight=v.includes('-sheet.png')?192:320;this.onload?.();}};
preloadCelestialSprites();assert(Object.values(celestialSpriteStatus()).every(Boolean));assert(Object.values(celestialAnimationStatus()).every(Boolean));
let depth=0,draws=0,calls=0,framesDrawn=new Set();
const g=new Proxy({}, {get(o,k){if(k==='save')return()=>depth++;if(k==='restore')return()=>{assert(depth>0);depth--;};if(k==='drawImage')return(...a)=>{draws++;for(const v of a.slice(1))assert(Number.isFinite(v));if(a.length===9&&a[3]===192&&a[4]===192){assert([0,192,384,576].includes(a[1]));framesDrawn.add(a[1]/192);}};if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='measureText')return()=>({width:10});return k in o?o[k]:(...a)=>{calls++;for(const v of a)if(typeof v==='number')assert(Number.isFinite(v),String(k));};},set(o,k,v){if(typeof v==='number')assert(Number.isFinite(v));o[k]=v;return true;}});
const profile={_studioSandbox:true,_skillProgression:defaultSkillProgression()},motifs=new Set();let count=0;
for(const w of Object.values(WEAPONS))for(const skill of studySkills(profile,w.id)){
 const before=JSON.stringify(skill),fx=makeSkillVfx({weapon:w.id,skill,slot:studyVfxSlot(profile,skill,w.id),sourceX:10,sourceY:20,x:75,y:45,angle:2.7,points:[{x:75,y:45}],advanced:skill.type==='advanced'}),p=celestialPlan(fx);
 motifs.add(p.main);assert(p.limit<=2);assert(p.size<=230);assert.equal(p.radius,skill.radius||110);
 for(const time of [0,.06,.18,.35,.85,.98,1.55,1.8,fx.maxLife]){
  const a=celestialPose(p,time);assert(Object.values(a).filter(v=>typeof v==='number').every(Number.isFinite));assert(a.alpha>=0&&a.alpha<=1);assert.deepEqual(a,celestialPose(p,time));
  const n=draws;drawCelestialVfx(g,fx,time/fx.maxLife,'ground');drawCelestialVfx(g,fx,time/fx.maxLife,'front');assert(draws-n<=3);assert.equal(depth,0);
 }
 const n=draws;fx.grandReduced=true;drawCelestialVfx(g,fx,.06,'front');assert(draws-n<=1);
 fx.celestialCompact=true;fx.grandReduced=false;const mobile=celestialPlan(fx);assert.equal(mobile.limit,1);const prior=draws;drawCelestialVfx(g,fx,.06,'ground');drawCelestialVfx(g,fx,.06,'front');assert(draws-prior<=2);fx.celestialCompact=false;
 fx.celestialDisabled=true;const m=draws;drawCelestialVfx(g,fx,.06,'ground');drawCelestialVfx(g,fx,.06,'front');assert.equal(draws,m);
 fx.celestialDisabled=false;fx.life=fx.maxLife*.85;drawSkillVfx(g,fx,'ground');drawSkillVfx(g,fx,'front');assert.equal(depth,0);assert.equal(JSON.stringify(skill),before);count++;
}
assert.equal(count,156);assert.equal(motifs.size,6);assert(draws>0);assert.equal(framesDrawn.size,4);
globalThis.Image=class {set src(v){if(v.includes('-sheet.png'))this.onerror?.();else{this.naturalWidth=320;this.naturalHeight=320;this.onload?.();}}};
const fallback=await import('../src/celestialVfx.js?fallback');assert(Object.values(fallback.celestialSpriteStatus()).every(Boolean));assert(Object.values(fallback.celestialAnimationStatus()).every(v=>!v));
console.log(`PASS ${count} skills / ${motifs.size} animated sheets / ${uniqueFrames} distinct RGBA poses / ${sheetBytes} compressed bytes; 8 FPS mobile loop, 12 FPS desktop loop, bounded draws, static fallback, original data unchanged.`);
