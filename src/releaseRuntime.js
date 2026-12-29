// Activated only by the normal game bootstrap; Studio runs keep independent snapshots.
let published=null;
export function activateRelease(p){published=p;}
export function releaseRules(p){return p?._studioSandbox?null:published;}
export function hasReleaseCombat(p){return !!(p?._studioSandbox||releaseRules(p));}
