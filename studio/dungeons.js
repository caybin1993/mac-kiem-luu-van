import {DUNGEON_ATMOSPHERES as PRESETS,DUNGEON_STAGES as STAGES,DUNGEON_ATMOSPHERE_BUDGET as BUDGET,dungeonFrameForPreset,blendDungeonWeather,blendDungeonDaylight,drawDungeonGround} from '/src/dungeonAtmosphere.js';
import {drawWeatherField,resolveVisualWeather} from '/src/mapWeather.js';
import {dayLightAt,drawDaylightTint} from '/src/mapDaylight.js';
import {AmbientEngine,ambientFrame,ambientProfile,AMBIENT_PROFILES} from '/src/mapAudio.js';
import {AdaptiveMusicEngine,musicPlan,MUSIC_MODES} from '/src/adaptiveMusic.js';
import {ZONES} from '/src/data.js';
import {reducedMapMotion} from '/src/mapMotion.js';
const $=id=>document.getElementById(id),canvas=$('scene'),g=canvas.getContext('2d'),images={};
let key='normal',stage='arrival',previous=stage,changed=-2,from=null,time=0,frame=null,last=0,demo=null,demoAt=0,demoIndex=0,ctx=null,ambient=null,music=null,bus=null,lastAudio=-Infinity,raf=0,closing=false;
const stageOrder=Object.keys(STAGES);
const add=(parent,id,label,color,handler)=>{const b=document.createElement('button');b.dataset.id=id;b.setAttribute('aria-pressed','false');if(color){const dot=document.createElement('i');dot.style.background=color;b.append(dot);}b.append(document.createTextNode(label));b.onclick=handler;parent.append(b);};
for(const p of Object.values(PRESETS))add($('presets'),p.id,p.label,p.color,()=>{stopDemo();key=p.id;stage=previous='arrival';changed=time-BUDGET.fade;from=null;refresh();});
for(const [id,s] of Object.entries(STAGES))add($('stages'),id,s.label,null,()=>{stopDemo();setStage(id);});
function refresh(){
 const p=PRESETS[key];$('name').textContent=p.label;$('stage-label').textContent=STAGES[stage].label;
 $('tower-floor').hidden=key!=='tower';$('play-live').href='/studio/preview.html?kind=draft&map='+p.map+'&trial='+key+'&realm=14&floor='+$('floor').value;
 for(const [id,value] of [['presets',key],['stages',stage]])for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===value));
 $('ambient-label').textContent=ambientProfile({ambientPreset:p.ambientPreset}).label;$('music-label').textContent=musicPlan(p.musicZone,STAGES[stage].music,14).theme.label+' · '+STAGES[stage].label;
}
function setStage(next){previous=stage;from=frame?.values||null;stage=next;changed=time;refresh();}
function stopDemo(){demo=null;$('demo').textContent='▶ Thử diễn biến';}
$('floor').onchange=refresh;
$('demo').onclick=()=>{if(demo){stopDemo();return;}demo=key==='tower'&&Number($('floor').value)%3!==0?['arrival','wave','victory']:key==='normal'||key==='elite'||key==='nightmare'?['arrival','wave','rest','wave','rest','boss','rage','victory']:['arrival','boss','rage','victory'];demoIndex=0;demoAt=time;setStage(demo[0]);$('demo').textContent='■ Dừng diễn biến';};
function imageFor(p){const url=p.map==='swordTomb'?'/assets/sword-tomb/map.jpg':'/assets/terrain/peak.png';if(!images[url]){const im=new Image();im.src=url;images[url]=im;}return images[url];}
function states(){
 const p=PRESETS[key],z=ZONES[p.map],base=dayLightAt(z,{index:1,remaining:70}),weather=resolveVisualWeather(z,{index:1,remaining:70});
 frame=dungeonFrameForPreset(key,stage,(time-changed)/BUDGET.fade,previous,z,from);
 return {p,z,light:blendDungeonDaylight(base,frame),weather:blendDungeonWeather(weather,frame)};
}
function paint(timestamp){raf=0;const dt=last?Math.min(.10,(timestamp-last)/1000):0;last=timestamp;time+=dt;
 if(demo&&time-demoAt>=4.0){demoAt=time;if(++demoIndex>=demo.length)stopDemo();else setStage(demo[demoIndex]);}
 const {p,z,light,weather}=states(),w=canvas.width,h=canvas.height,view={x:p.x-w/2,y:p.y-h/2,w,h};
 g.fillStyle=z.ground||'#202f37';g.fillRect(0,0,w,h);
 g.save();g.translate(-view.x,-view.y);const im=imageFor(p);if(im.complete&&im.naturalWidth){g.imageSmoothingEnabled=false;const sx=im.naturalWidth/z.w,sy=im.naturalHeight/z.h;g.drawImage(im,view.x*sx,view.y*sy,w*sx,h*sy,view.x,view.y,w,h);}
 const reduced=reducedMapMotion();const n=drawDungeonGround(g,frame,view,time,{animate:!reduced});drawDaylightTint(g,z,light,view);drawWeatherField(g,z,weather,view,time,light,{animate:!reduced});g.restore();
 if(time-lastAudio>=.25){lastAudio=time;$('weather').textContent=weather.label;$('light-label').textContent=light.label+' · '+Math.round(light.shade*100)+'%';$('budget-label').textContent=n.anchors+' ấn · '+n.particles+' hạt';if(ambient&&ctx?.state==='running'){ambient.update(frame.audioZone,weather,light,time,{hidden:document.hidden,spatial:{scene:frame.audioScene,listener:{x:p.x,y:p.y+85}}});music.request(musicPlan(frame.musicZone,frame.musicMode,14));}}
 if(!document.hidden)raf=requestAnimationFrame(paint);
}
function setVolume(){const v=Number($('volume').value)/100;$('volume-label').textContent=Math.round(v*100)+'%';ambient?.setVolume(v*.7);if(ctx&&bus)bus.gain.setTargetAtTime(v*.5,ctx.currentTime,.1);}
$('volume').oninput=setVolume;
async function stopAudio(){if(!ctx)return;closing=true;music?.stop();ambient?.close();const old=ctx;music=ambient=bus=ctx=null;try{await old.close();}catch{}closing=false;$('audio').setAttribute('aria-pressed','false');$('audio').textContent='♪ Nghe âm thanh';$('audio-status').textContent='Đã dừng nghe thử.';}
$('audio').onclick=async()=>{if(closing)return;if(ctx){await stopAudio();return;}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Thiết bị không hỗ trợ Web Audio.');ctx=new C();await ctx.resume();if(ctx.state!=='running')throw Error('Chưa mở được âm thanh.');bus=ctx.createGain();bus.connect(ctx.destination);music=new AdaptiveMusicEngine(ctx,bus);ambient=new AmbientEngine(ctx);setVolume();$('audio').setAttribute('aria-pressed','true');$('audio').textContent='♪ Tắt âm thanh';$('audio-status').textContent='Đang nghe nhạc và âm cảnh theo giai đoạn.';}catch(e){await stopAudio();$('audio-status').textContent=e.message;}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;stopAudio();}else if(!raf)raf=requestAnimationFrame(paint);});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);stopAudio();});
$('audit').onclick=()=>{let count=0;const errors=[];for(const p of Object.values(PRESETS))for(const stage of stageOrder){const f=dungeonFrameForPreset(p.id,stage),z=ZONES[p.map],w=blendDungeonWeather(resolveVisualWeather(z),f),l=blendDungeonDaylight(dayLightAt(z),f),a=ambientFrame(f.audioZone,w,l,{scene:f.audioScene,listener:{x:p.x,y:p.y}});if(!z||!AMBIENT_PROFILES[p.ambientPreset]||!MUSIC_MODES[f.musicMode]||f.audioScene.sources.length>BUDGET.anchors||!w.suppressBolt||w.layers.reduce((n,v)=>n+v.weight,0)>1.001||l.shade>.30||Object.keys(a.mix||{}).some(k=>['birds','insects'].includes(k)))errors.push(p.id+' / '+stage);count++;}$('audit-result').textContent=errors.length?'Cần sửa: '+errors.join(', '):'Đạt '+count+'/'+count+' tổ hợp hồ sơ × giai đoạn.';};
refresh();raf=requestAnimationFrame(paint);
