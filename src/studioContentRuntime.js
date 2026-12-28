import {GEAR_SLOTS,RARITIES,WEAPONS} from './data.js';
import {computeStats,gearEligible} from './state.js';
import {STOCK_ITEMS} from './studioContentModel.js';
import {drawAnimation} from './studioCombatRuntime.js';
import {equippedWeaponAppearance} from './weaponAppearance.js';
import {drawSheathedWeapon,drawFollowingWeapon,shouldStowWeapon} from './sprites.js';
import {getActiveWeaponLevel} from './weaponLevels.js';
export function studioGear(item,id=globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)){const r=RARITIES[item.rarity];return {uid:'studio_g_'+id,studioItemId:item.id,name:item.name,slot:item.slot,slotName:GEAR_SLOTS.find(s=>s.id===item.slot)?.name,rarityIdx:item.rarity,rarityName:r.name,rarityCls:r.cls,level:item.level,iconAsset:item.asset||'',enhance:0,weaponType:item.weapon,stats:{hp:item.hp,mp:item.mp,atk:item.atk,def:item.def}};}
const allowed=w=>w?.profile?._studioSandbox===true&&!!w.studioContent;
export const itemLabel=(w,id)=>w.studioContent?.items[id]?.name||STOCK_ITEMS[id]||id;
export function studioProfileConfig(c,id){const char=c?.characters[id||c.activeCharacterId];if(!char)return null;const costume=c.costumes[char.costumeId];return {...char,hat:costume?.hat||char.hat,robe:costume?.robe||char.robe,costume};}
function capacity(w,rows){return w.profile.bag.length+rows.reduce((n,r)=>n+(w.studioContent.items[r.itemId]?.type==='equipment'?r.amount:0),0)<=(w.profile.bagCapacity||60);}
export function grantStudioItem(w,id,amount){if(!allowed(w)||!Number.isInteger(amount)||amount<1||(!Object.hasOwn(STOCK_ITEMS,id)&&!Object.hasOwn(w.studioContent.items,id))||id==='gear')return false;const item=w.studioContent.items[id];if(item?.type==='equipment'){if(!capacity(w,[{itemId:id,amount}]))return false;for(let i=0;i<amount;i++)w.profile.bag.push(studioGear(item));}else w.profile.items[id]=(w.profile.items[id]||0)+amount;return true;}
export function useStudioItem(w,id){if(!allowed(w)||!(w.profile.items[id]>0)||w.player.defeatTimer>0)return false;const i=w.studioContent.items[id];if(!i||!['hp','mp','xp'].includes(i.type))return false;const st=computeStats(w.profile);if(i.type==='hp'){if(w.player.hp>=st.maxHp)return false;w.player.hp=Math.min(st.maxHp,w.player.hp+st.maxHp*i.value/100);}if(i.type==='mp'){if(w.player.mp>=st.maxMp)return false;w.player.mp=Math.min(st.maxMp,w.player.mp+st.maxMp*i.value/100);}if(i.type==='xp')w.profile.xp+=i.value;w.profile.items[id]--;w.onLootLog('Sử dụng '+i.name);return true;}
export function equipStudioGear(w,uid){if(!allowed(w))return false;const ix=w.profile.bag.findIndex(g=>g.uid===uid&&g.studioItemId),g=w.profile.bag[ix];if(!g||!gearEligible(w.profile,g))return false;if(['weapon','weapon2'].includes(g.slot)&&g.weaponType!==w.profile.dualWeapons[g.slot==='weapon'?0:1])return false;const old=w.profile.equipment[g.slot];w.profile.bag.splice(ix,1);if(old)w.profile.bag.push(old);w.profile.equipment[g.slot]=g;w.onLootLog('Đã trang bị '+g.name);return true;}
export function craftStudio(w,id,rng=Math.random){if(!allowed(w))return {ok:false,message:'Chỉ dùng trong phòng thử.'};const r=w.studioContent.recipes[id],p=w.profile;if(!r||p.realmIdx<r.realm)return {ok:false,message:'Chưa đủ cảnh giới.'};if(p.nguyenBao<r.cost||r.ingredients.some(i=>(p.items[i.itemId]||0)<i.amount))return {ok:false,message:'Thiếu nguyên liệu hoặc Nguyên Bảo.'};if(!capacity(w,[{itemId:r.outputId,amount:r.outputAmount}]))return {ok:false,message:'Túi trang bị đầy.'};for(const i of r.ingredients)p.items[i.itemId]-=i.amount;p.nguyenBao-=r.cost;const success=rng()*100<r.success;if(success)grantStudioItem(w,r.outputId,r.outputAmount);return {ok:success,message:success?'Chế tạo thành công: '+itemLabel(w,r.outputId):'Chế tạo thất bại, đã tiêu hao nguyên liệu.'};}
const journal=w=>w._studioQuestJournal||=(Object.create(null));
export function questState(w,id){return journal(w)[id]||{state:'available',progress:0};}
export function acceptStudioQuest(w,id){if(!allowed(w))return false;const q=w.studioContent.quests[id];if(!q||questState(w,id).state!=='available'||w.profile.realmIdx<q.realm||q.prerequisite&&questState(w,q.prerequisite).state!=='claimed')return false;journal(w)[id]={state:'active',progress:0};if(q.objective==='visit')studioQuestProgress(w,'visit',w.zone.id);w.onLootLog('Nhận nhiệm vụ: '+q.name);return true;}
export function studioQuestProgress(w,type,target,amount=1){if(!allowed(w)||!Number.isFinite(amount)||amount<=0)return;for(const [id,q] of Object.entries(w.studioContent.quests)){const s=journal(w)[id];if(s?.state!=='active'||q.objective!==type||q.mapId!==w.zone.id||type!=='visit'&&q.targetId!==target)continue;s.progress=Math.min(q.goal,s.progress+amount);if(s.progress>=q.goal){s.state='ready';w.onLootLog('Hoàn thành mục tiêu: '+q.name);}}}
export function claimStudioQuest(w,id){if(!allowed(w))return false;const q=w.studioContent.quests[id],s=journal(w)[id];if(!q||s?.state!=='ready'||!capacity(w,q.rewards))return false;s.state='claimed';w.profile.xp+=q.rewardXp;w.profile.nguyenBao+=q.rewardGold;for(const r of q.rewards)grantStudioItem(w,r.itemId,r.amount);w.onLootLog('Đã nhận thưởng: '+q.name);return true;}
export function drawStudioPlayer(w,ctx){
 if(!allowed(w)||w.profile.mounts?.mounted)return false;
 const c=w.studioCharacter?.costume,p=w.player;if(!c)return false;
 const side=p.dirMode!=='down',id=side?c.animationSide:c.animationFront,a=w.studioCombat?.animations[id];if(!a)return false;
 const k=p.defeatTimer>0?'death':p.hitTimer>0?'hurt':w._studioPlayerCast?'cast':p.atkAnim>0?'attack':p.isMoving?'move':'idle';
 const stowed=shouldStowWeapon(w.zone,!!(w.trial||w.arenaMatch||w.weaponFlight||p.defeatTimer>0||w._studioPlayerCast||p.atkAnim>.04));
 const look=equippedWeaponAppearance(w.profile),weapon=w.profile.weaponId;
 const pose={scale:c.size/33,rideX:0,rideY:c.size*(.75-a.anchorY),bob:0,facing:p.facing,dirMode:p.dirMode,weaponLevel:getActiveWeaponLevel(w.profile,weapon),weaponAppearance:look,walkPhase:p.walkPhase||0,weaponSide:p.weaponSide??null,isMoving:p.isMoving,aimAngle:p.aimAngle||0,attacking:p.atkAnim||0,enhanceLv:w.profile.slotEnhance?.[w.profile.activeWeaponSlot==='weapon2'?'weapon2':'weapon']||0};
 const carry=()=>{ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));if(stowed)drawSheathedWeapon(ctx,weapon,pose);else drawFollowingWeapon(ctx,weapon,pose);ctx.restore();};
 const visible=!w.weaponFlight&&!p.defeatTimer&&(stowed||look);
 const front=stowed?p.dirMode==='up':p.atkAnim>.04;
 const layers=visible?(front?{after:carry}:{before:carry}):null;
 return drawAnimation(ctx,a,k,w._studioPlayerAnimationTime||0,p.x,p.y,c.size,side?p.facing||1:1,layers);
}
export function tickStudioPlayerAnimation(w,dt){if(!allowed(w))return;const p=w.player,k=p.defeatTimer>0?'death':p.hitTimer>0?'hurt':w._studioPlayerCast?'cast':p.atkAnim>0?'attack':p.isMoving?'move':'idle';w._studioPlayerAnimationTime=k===w._studioPlayerAnimationState?(w._studioPlayerAnimationTime||0)+dt:0;w._studioPlayerAnimationState=k;}

