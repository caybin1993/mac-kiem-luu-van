// Compact versioned, cosmetic-only wire format. No URLs, inventory, stats or save data.
import {resolveStarterCharacter,STARTER_CHARACTER_MAP} from './starterCharacters.js';
import {costumeLookFromProfile} from './gearCostume.js';
import {setAuraFromProfile} from './gearSetVisual.js';
const elements=['none','kim','moc','thuy','hoa','tho','di'];
const slots=['head','boots','bracer','belt','ring'];
const safeInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const rank=n=>safeInt(n,0,8)?n:0;
export function encodeAppearance(profile){
 const ch=resolveStarterCharacter(profile?.characterId,profile?.gender);
 const look=costumeLookFromProfile(profile),aura=setAuraFromProfile(profile);
 const flags=look?slots.reduce((n,key,i)=>n+(look[key]?1<<i:0),0):0;
 return ['1',ch.id,look?.element||'none',rank(look?.rank),flags,aura?.element||'none',rank(aura?.rank),aura?.tier||0].join(':');
}
export function decodeAppearance(token){
 if(typeof token!=='string'||token.length>64)return null;
 const p=token.split(':');if(p.length!==8||p[0]!=='1'||!Object.hasOwn(STARTER_CHARACTER_MAP,p[1])||!elements.includes(p[2])||!elements.includes(p[5]))return null;
 if(!/^[0-8]$/.test(p[3])||!/^(?:[0-9]|[12][0-9]|3[01])$/.test(p[4])||!/^[0-8]$/.test(p[6])||!/^[0246]$/.test(p[7]))return null;
 const r=Number(p[3]),mask=Number(p[4]),ar=Number(p[6]),tier=Number(p[7]);
 if(p[2]==='none'&&(r!==0||mask!==0)||p[5]==='none'&&(ar!==0||tier!==0)||p[5]!=='none'&&tier===0)return null;
 const ch=STARTER_CHARACTER_MAP[p[1]],flags=Object.fromEntries(slots.map((key,i)=>[key,!!(mask&(1<<i))]));
 return {characterId:ch.id,gender:ch.gender,costumeLook:p[2]==='none'?null:{element:p[2],rank:r,...flags,pieces:1+Object.values(flags).filter(Boolean).length},aura:p[5]==='none'?null:{element:p[5],rank:ar,tier}};
}
export function remoteAppearance(player){
 // RTDB is the change-only authority when available. Old clients use the existing
 // Firestore metadata/default sprite, never borrow a different player's look.
 return decodeAppearance(player?._rtdb?.appearanceToken)||decodeAppearance(player?.appearanceToken)||
 {characterId:player?.characterId||'',gender:player?.gender||'female',costumeLook:null,aura:null};
}
