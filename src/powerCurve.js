import {releaseRules} from './releaseRuntime.js';
// Soft limits are calculated at runtime, after all stat sources. Never mutate equipment or saved levels.
export const STEADY_POWER={version:1,hpKnee:8000,mpKnee:1100,atkKnee:450,defKnee:180,regenKnee:100,skillKnee:.85};
const keys=['hpKnee','mpKnee','atkKnee','defKnee','regenKnee','skillKnee'];
export function validatePowerCurve(c){return c?.version===1&&Object.keys(c).length===7&&keys.every(k=>Number.isFinite(c[k])&&c[k]>=(k==='skillKnee'?.25:25)&&c[k]<=(k==='skillKnee'?5:1e6));}
export function powerCurveFor(p){const c=p?._studioSandbox?p._powerCurve:releaseRules(p)?.powerCurve;return validatePowerCurve(c)?c:null;}
export function attachPowerCurve(p,c){if(p._studioSandbox&&validatePowerCurve(c))Object.defineProperty(p,'_powerCurve',{value:c,configurable:true});}
// A smooth monotonic curve with derivative 1 at the start; no hard lock or negative return.
export function softPower(value,base,knee){const delta=Math.max(0,value-base);return value<=base?value:base+2*delta/(Math.sqrt(1+delta/knee)+1);}
export function curveCombat(c,s,scale=1){
 const soften=(x,b,k)=>Math.round(softPower(x,b*scale,k*scale));
 return {maxHp:soften(s.maxHp,1090,c.hpKnee),maxMp:soften(s.maxMp,132,c.mpKnee),atk:soften(s.atk,70,c.atkKnee),def:soften(s.def,22,c.defKnee),hpRegen:soften(s.hpRegen,0,c.regenKnee),skillDmgMult:softPower(s.skillDmgMult,1.3,c.skillKnee)};
}
export function steadyCombatPower(s){
 const crit=1+s.crit/100*(s.critMult-1),armor=1+s.armorPen*.005,skill=1+Math.max(0,s.skillDmgMult-1)*.35;
 const cadence=1+.35*Math.max(0,1/s.cdMult-1),survival=Math.min(2,1/Math.sqrt(Math.max(.1,s.dmgTakenMult*(1-s.dodge/100))));
 return Math.round(s.atk*8*s.cadenceRating*crit*armor*skill*cadence+s.maxHp*.9*survival+s.def*6+s.maxMp*1.2+s.hpRegen*3+s.maxHp*s.lifesteal*.4+s.moveSpd*1.5);
}
