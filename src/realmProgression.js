import {releaseRules} from './releaseRuntime.js';
import {REALMS} from './data.js';
// Only opt-in Studio profiles use the draft. Existing saves retain their original realm rules.
export const ASCENSION_PROGRESSION={version:1,caps:[1700,4800,9700,24500,50500,101000,184000,318000,740000,1400000,3240000,5450000,8950000,14900000,22000000]};
export function validRealmProgression(c){return c?.version===1&&Array.isArray(c.caps)&&c.caps.length===REALMS.length&&c.caps.every((n,i)=>Number.isSafeInteger(n)&&n>=REALMS[i].xpCap&&n<=1e10&&(!i||n>c.caps[i-1]));}
export function realmCapFromConfig(c,i){return validRealmProgression(c)?c.caps[i]:REALMS[i]?.xpCap||REALMS[0].xpCap;}
export function realmCapFor(p,i=p.realmIdx){return realmCapFromConfig(p._studioSandbox?p._realmProgression:releaseRules(p)?.realmProgression,i);}
export function realmForProfile(p){const r=REALMS[p.realmIdx]||REALMS[0];const xpCap=realmCapFor(p,r.id);return xpCap===r.xpCap?r:{...r,xpCap};}
export function attachRealmProgression(p,c){if(p._studioSandbox&&validRealmProgression(c))Object.defineProperty(p,'_realmProgression',{value:c,configurable:true});}
const meditation=[1,1,2,4,5,8,12,14,19,26,43,55,70,82,98];
export function meditationGainFor(p){return validRealmProgression(p._studioSandbox?p._realmProgression:releaseRules(p)?.realmProgression)?meditation[p.realmIdx]||1:12+p.realmIdx*8;}
export function offlineXpPerHour(p){return validRealmProgression(p._studioSandbox?p._realmProgression:releaseRules(p)?.realmProgression)?meditationGainFor(p)*1500:1440;}
