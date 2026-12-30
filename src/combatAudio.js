// Original procedural game SFX; no external samples, network, or music tracks.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const TAU=Math.PI*2,SR=16000;
export const SFX_LIMITS=Object.freeze({voices:12,cache:28,sampleRate:SR,maxSeconds:1.65});
// [label, fundamental Hz, air/noise, metallic resonance, attack hardness]
export const WEAPON_AUDIO=Object.freeze({
 sword:['Kiếm ngân · kim khí',570,.43,.85,.7],blade:['Đao trầm · hỏa trảm',155,.78,.38,.88],staff:['Thủy pháp · băng tinh',340,.43,.7,.32],bow:['Dây cung · mũi tên',410,.6,.55,.76],spear:['Thương xé gió',310,.67,.64,.82],umbrella:['Tán vũ · giọt nước',500,.46,.4,.35],brush:['Mặc phù · bút lướt',255,.68,.28,.26],scythe:['Huyết liêm · ma tức',115,.62,.58,.7],fist:['Quyền chấn · thổ lực',78,.58,.12,.98],fan:['Phiến phong · gió xoáy',440,.94,.12,.25],zither:['Dây cầm · âm chấn',260,.22,.95,.48],banner:['Hồn phiên · âm phong',93,.8,.35,.19],claw:['Trảo ảnh · xé sắc',690,.85,.66,.94]
});
export const STEP_AUDIO={grass:'Cỏ',stone:'Đá / gạch',wood:'Cầu gỗ',snow:'Tuyết',water:'Nước nông',sand:'Cát / tro',mud:'Bùn ướt',crystal:'Tinh thạch'};
export const BOSS_EVENTS={cast:'Niệm phép',impact:'Xuất chiêu',rage:'Cuồng nộ',death:'Bị tiêu diệt'};
const recipe=(key,kind,duration,freq,noise,metal,hard,extra={})=>({key,kind,duration:clamp(duration,.07,SFX_LIMITS.maxSeconds),freq,noise,metal,hard,seed:hash(key),...extra});
export function weaponAudio(wid){const [label,f,n,m,h]=WEAPON_AUDIO[wid]||WEAPON_AUDIO.sword;return recipe('attack:'+wid,'attack',.18+m*.10,f,n,m,h,{label,pulses:wid==='claw'?2:1});}
export function skillAudio(wid,skill={},slot=0){const base=weaponAudio(wid),id=String(skill.id||'custom'),seed=hash(wid+':'+id),tier=clamp(Math.max(slot/11,(Number(skill.legend)||0)/4),0,1);const form=skill.form||skill.type||skill.shape||'field';const style=skill.effect||skill.pxIcon||'';const guard=/guard|heal|shield/.test(form),light=/lightning|thunder/.test(form+' '+style),field=/aoe|field|orbit/.test(form),line=/line|cone|projectile|fan/.test(form);const pulses=guard?1:Math.min(5,field?2+Math.floor(tier*3):/chain/.test(form)?3:1+Math.floor(tier*2));return recipe(`skill:${wid}:${id}:${slot}:${form}:${style}:${tier}`,'skill',.30+tier*.85+(field?.15:0),base.freq*(.76+(seed%59)/100)*(guard?1.35:1),clamp(base.noise+(light?.22:guard?-.26:0)),clamp(base.metal+(guard?.2:0)),base.hard,{label:skill.name||id,form,tier,pulses,guard,light,line,field});}
export function stepAudio(surface='grass',variant=0){const cfg={grass:[110,.8,.05,.34],stone:[205,.45,.32,.85],wood:[135,.42,.18,.65],snow:[155,.92,.03,.30],water:[260,.82,.12,.28],sand:[100,.94,.02,.4],mud:[72,.65,.02,.30],crystal:[440,.3,.9,.72]}[surface]||[110,.8,.05,.34];return recipe(`step:${surface}:${variant%3}`,'step',surface==='water'?.24:.14,...cfg,{label:STEP_AUDIO[surface],surface,pulses:1});}
export function bossAudio(boss={},event='cast'){const id=String(boss.studioMonster?.id||boss.catalogId||(typeof boss.id==='string'?boss.id:null)||boss.customAssetKey||boss.kind||boss.sourceId||boss.id||'boss'),seed=hash(id),special=[boss.element,boss.elem,boss.effect,boss.art?.biome,boss.kind,boss.name,id].filter(Boolean).join(' ');const lightning=/thunder|lightning|lôi/i.test(special)||boss.thunderBoss;const fire=/fire|ember|flame|hỏa/i.test(special);const ice=/ice|frost|snow|băng/i.test(special);const phase=event==='rage',end=event==='death';return recipe(`boss:${id}:${event}`,'boss',phase||end?1.22:event==='cast'?.78:.46,65+seed%105+(ice?70:0),lightning?.95:fire?.89:.63,ice?.75:.28, event==='cast'?.23:.82,{label:BOSS_EVENTS[event],event,pulses:phase?3:1,light:lightning,tier:phase||end?1:.6,guard:event==='cast',end});}
export function realmAudio(index=0,event='success'){const tier=clamp(Number(index)||0,0,14)/14;return recipe(`realm:${index}:${event}`,'realm',event==='success'?.52+tier*1.04:.6+tier*.56,150+tier*95,event==='success'?.25:.85,.75,.45,{tier,event,pulses:event==='success'?2+Math.floor(tier*2):2,guard:event==='success',light:event!=='success',end:event==='fail'});}
export function impactAudio(crit=false){return recipe('hit:'+crit,'hit',crit?.14:.09,crit?155:95,.56,.15,.95,{pulses:1});}
export function thunderAudio(){return recipe('thunder','boss',.43,55,.97,.08,.9,{light:true,pulses:2});}
const inside=(p,b)=>Number.isFinite(b?.x1)?p.x>=b.x1&&p.x<=b.x2&&p.y>=b.y1&&p.y<=b.y2:b?.round?Math.hypot(p.x-b.x,p.y-b.y)<=b.r:Math.abs(p.x-b.x)<=b.w/2&&Math.abs(p.y-b.y)<=b.h/2;
export function footstepSurface(z={},p={},motion=null,weather=''){
 const a=z.tiledBiome||z.terrainArt||z.terrain||z.terrainTheme||z.art||{};
 if((a.bridgeWalkRects||z.bridgeWalkRects||[]).some(b=>inside(p,b)))return 'wood';
 if(a.plaza&&Math.hypot(p.x-a.plaza.x,p.y-a.plaza.y)<a.plaza.r)return 'stone';
 if(!motion?.profile?.lava&&(motion?.water||[]).some(b=>inside(p,b)))return 'water';
 const text=`${z.id||''} ${z.biome||''} ${z.baseMap||''} ${motion?.profile?.theme||''}`.toLowerCase();
 if(/frost|snow|ice/.test(text))return 'snow';
 if(/crystal|prism|echo|huyen_tinh/.test(text))return 'crystal';
 if(/sand|dune|ember|lava|huyet_sa|fire|ash/.test(text))return 'sand';
 if(/marsh|mud|swamp/.test(text)||/rain|storm|thunder/.test(String(weather))&&!z.safe)return 'mud';
 if(z.safe||/city|terrace|court|palace|monastery|tomb|sanctum|quan|gate|archive|mine/.test(text))return 'stone';
 return 'grass';
}
// One mono PCM buffer per sound recipe; seeded, band-shaped noise and inharmonic
// resonators. No recorded music, no oscillators left running between events.
export function renderCombatSfx(r){const n=Math.ceil(r.duration*SR),out=new Float32Array(n);let s=r.seed||1,low=0,prev=0,phase=0,peak=0;const count=r.pulses||1;
 for(let i=0;i<n;i++){const t=i/SR,u=t/r.duration;s=(Math.imul(s,1664525)+1013904223)>>>0;const white=s/2147483648-1;low+=(white-low)*(.06+.27*r.hard);const high=white-low;const noise=r.surface==='water'?Math.sin(t*TAU*(90+80*u))*low+high*.3:r.surface==='snow'||r.surface==='sand'?high*.7+low*.3:low*.75+high*.25;
 const cycle=u*count,j=Math.min(count-1,Math.floor(cycle)),v=cycle-j,env=Math.min(1,v/(r.guard?.18:.035))*Math.exp(-v*(r.guard?2:4.4))*Math.pow(1-u,.8);const f=r.freq*(r.guard?(.68+u*.82):r.end?(1.05-u*.61):(.34+.66*Math.exp(-v*3.2)))*(1+j*.075);phase+=TAU*f/SR;
 const tone=Math.sin(phase)*.52+Math.sin(phase*1.47)*r.metal*.28+Math.sin(phase*2.63)*r.metal*.16;const body=r.light?(high*.83+Math.sin(phase*3.7)*.2):noise;const hit=r.hard*Math.exp(-v*22)*Math.sin(phase*.56)*.28;const x=(tone*(1-r.noise*.62)+body*r.noise*.8+hit)*env;const y=x-prev*.08;prev=x;out[i]=y;peak=Math.max(peak,Math.abs(y));}
 const gain=.72/Math.max(.3,peak);for(let i=0;i<n;i++)out[i]*=gain;return out;
}
export class CombatSfxEngine{
 constructor(ctx,dest){this.ctx=ctx;this.dest=dest;this.cache=new Map();this.active=new Set();this.last=new Map();this.dropped=0;}
 play(r,{gain=.16,pan=0,priority=2,interval=.035}={}){const ctx=this.ctx;if(!r||!ctx||ctx.state!=='running'||gain<=0||typeof document!=='undefined'&&document.hidden)return false;const now=ctx.currentTime,last=this.last.get(r.kind);if(now-(last??-100)<interval)return false;
 if(this.active.size>=SFX_LIMITS.voices){const victim=[...this.active].sort((a,b)=>a.priority-b.priority||a.at-b.at)[0];if(victim.priority>=priority){this.dropped++;return false;}this.release(victim,true);}
 let b=this.cache.get(r.key);if(b){this.cache.delete(r.key);this.cache.set(r.key,b);}else{const pcm=renderCombatSfx(r);b=ctx.createBuffer(1,pcm.length,SR);b.getChannelData(0).set(pcm);this.cache.set(r.key,b);if(this.cache.size>SFX_LIMITS.cache)this.cache.delete(this.cache.keys().next().value);}
 const source=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();source.buffer=b;g.gain.value=clamp(gain,0,.45);source.connect(g);if(p){p.pan.value=clamp(pan,-.8,.8);g.connect(p);p.connect(this.dest);}else g.connect(this.dest);const v={source,g,p,priority,at:now};this.active.add(v);source.onended=()=>this.release(v,false);this.last.set(r.kind,now);source.start();return true;}
 release(v,stop){if(!this.active.delete(v))return;v.source.onended=null;if(stop)try{v.source.stop();}catch{}for(const n of [v.source,v.g,v.p])try{n?.disconnect();}catch{}}
 stop(){for(const v of [...this.active])this.release(v,true);this.last.clear();}
 stats(){return {voices:this.active.size,cache:this.cache.size,dropped:this.dropped};}
}
