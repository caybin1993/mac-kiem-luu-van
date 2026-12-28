import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyWorld,applyAction,GameError} from './online-core.js';
import {
  WelfareError,
  applyClaimMail,
  applyClaimAllMails,
  applyRedeemGiftcode,
  applyServerCheckin,
  applyServerDailyTask,
  applyServerOfflineXp,
  validateLeaderboardEntry
} from './welfare-core.js';

const setup=()=>{
  let s=emptyWorld(),t=1700000000000;
  const call=(uid,action,args={})=>{const copy=structuredClone(s);const result=applyAction(copy,uid,uid,{action,...args},t+=500);s=copy;return result;};
  call('alice','snapshot');call('bob','snapshot');call('cara','snapshot');
  return {call,state:()=>s};
};

test('real invitations require acceptance, same shared party, leader authorization',()=>{
  const {call}=setup();const i=call('alice','invite',{target:'bob',kind:'party'}).invites[0];
  assert.throws(()=>call('cara','accept',{id:i.id}),GameError);
  assert.equal(call('bob','accept',{id:i.id}).party.members.length,2);
  assert.deepEqual(call('alice','snapshot').party.members,['alice','bob']);
  assert.throws(()=>call('bob','invite',{target:'cara',kind:'party'}),GameError);
  call('bob','partyLeave');assert.equal(call('alice','snapshot').party,null);
});

test('duel actions accepted only from players and turn; server settles rating exactly once',()=>{
  const {call}=setup();let i=call('alice','invite',{target:'bob',kind:'duel'}).invites[0];
  let d=call('bob','accept',{id:i.id}).duel;
  assert.throws(()=>call('cara','duelAction',{id:d.id,move:'strike'}),GameError);
  const wrong=d.players.find(x=>x!==d.turn);
  assert.throws(()=>call(wrong,'duelAction',{id:d.id,move:'strike'}),GameError);
  for(let j=0;j<40&&d.status==='active';j++)d=call(d.turn,'duelAction',{id:d.id,move:'strike'}).duel;
  assert.equal(d.status,'done');assert(d.winner);
  const winner=call(d.winner,'snapshot');assert.equal(winner.me.rating,1018);assert.equal(winner.me.wins,1);assert.equal(winner.leaderboard[0].uid,d.winner);
  assert.throws(()=>call(d.winner,'duelAction',{id:d.id,move:'strike'}),GameError);
});

test('guild membership shared and ownership transfers',()=>{
  const {call}=setup();const g=call('alice','guildCreate',{name:'Thanh Van'}).guild;
  call('bob','guildJoin',{id:g.id});assert.equal(call('alice','snapshot').guild.members.length,2);
  call('alice','guildLeave');assert.equal(call('bob','snapshot').guild.leader,'bob');
});

test('market escrow, atomic payment, single purchase, cancel and daily grant',()=>{
  const {call}=setup();const offer=call('alice','offerCreate',{item:'spiritToken',qty:2,price:20}).offers[0];
  assert.equal(call('alice','snapshot').me.goods.spiritToken,1);
  assert.throws(()=>call('alice','offerBuy',{id:offer.id}),GameError);
  const buyer=call('bob','offerBuy',{id:offer.id});assert.equal(buyer.me.coins,80);assert.equal(buyer.me.goods.spiritToken,5);
  assert.equal(call('alice','snapshot').me.coins,120);
  assert.throws(()=>call('cara','offerBuy',{id:offer.id}),GameError);
  const second=call('alice','offerCreate',{item:'jadeShard',qty:1,price:5}).offers[0];
  assert.throws(()=>call('cara','offerCancel',{id:second.id}),GameError);
  assert.equal(call('alice','offerCancel',{id:second.id}).me.goods.jadeShard,1);
  call('cara','daily');assert.throws(()=>call('cara','daily'),GameError);
});

test('Tien Thi escrow: rare gear, Bi Tich fragments, boss materials & auction outbid refunds',()=>{
  const {call,state}=setup();
  // 1) Rare gear listing in Linh Ngọc (jade), buyout
  const gear={id:'g1',name:'Thái Cổ Kiếm',slot:'weapon',level:20,rarityIdx:3,rarityName:'Huyền Giai',rarityCls:'rarity-mystic',stats:{atk:120}};
  const gOffer=call('alice','offerCreate',{category:'gear',currency:'jade',mode:'buyout',item:'g1',gear,price:100}).offers[0];
  assert.equal(gOffer.category,'gear');
  assert.throws(()=>call('alice','offerCreate',{category:'gear',currency:'jade',item:'g2',gear:{...gear,rarityIdx:1},price:10}),GameError);
  const buyRes=call('bob','offerBuy',{id:gOffer.id});
  assert.equal(buyRes.settledPurchase.gear.name,'Thái Cổ Kiếm');
  // Alice receives 95 jade net (5% fee) in pendingPayouts
  const alicePayouts=call('alice','claimPayouts').claimedPayouts;
  assert.equal(alicePayouts[0].amount,95);
  assert.equal(alicePayouts[0].currency,'jade');

  // 2) Auction for Tàn Trang Bí Tịch with outbid refund + expiry settlement
  const auc=call('alice','offerCreate',{category:'fragment',currency:'nguyenBao',mode:'auction',item:'sword',qty:5,label:'Tàn Trang Thanh Từ',price:200,buyoutPrice:1000}).offers[0];
  call('bob','offerBid',{id:auc.id,bid:250});
  assert.throws(()=>call('alice','offerCancel',{id:auc.id}),GameError); // cannot cancel after bid
  assert.throws(()=>call('cara','offerBid',{id:auc.id,bid:255}),GameError); // < 5% min increment
  call('cara','offerBid',{id:auc.id,bid:300});
  // Bob gets atomic refund in pendingPayouts
  const bobRefunds=call('bob','claimPayouts').claimedPayouts;
  assert.equal(bobRefunds[0].amount,250);
  // Fast-forward past expiry: Cara wins fragment, Alice receives 285 Nguyên Bảo
  const s=state();
  s.offers[auc.id].expires=1;
  const caraView=applyAction(s,'cara','cara',{action:'snapshot'},1700000050000);
  assert.equal(caraView.pendingPayouts[0].kind,'item');
  assert.equal(caraView.pendingPayouts[0].qty,5);
});

test('expired invitations and trades cannot be replayed; timeout does not award ranking',()=>{
  let s=emptyWorld(),t=1700000000000;
  const c=(u,action,args={})=>applyAction(s,u,u,{action,...args},t+=500);
  c('a','snapshot');c('b','snapshot');
  let i=c('a','invite',{target:'b',kind:'duel'}).invites[0];t+=61000;c('a','snapshot');assert(!s.invites[i.id]);
  i=c('a','invite',{target:'b',kind:'duel'}).invites[0];let d=c('b','accept',{id:i.id}).duel;t+=31000;c('a','snapshot');assert.equal(s.duels[d.id].status,'expired');assert.equal(s.players.a.rating,1000);assert.equal(s.players.b.rating,1000);
  let o=c('a','offerCreate',{item:'spiritToken',qty:2,price:10}).offers[0];t+=86400001;c('b','snapshot');assert(!s.offers[o.id]);assert.equal(s.players.a.goods.spiritToken,3);
});

test('server-authoritative welfare: mail, giftcode, checkin, daily, offline XP & leaderboard ceiling',()=>{
  const now=Date.UTC(2026,11,27,14,0,0);
  const p={jade:0,nguyenBao:0,xp:0,items:{},claimedMails:[],redeemedCodes:[],checkin:{count:0,streak:0,lastDay:'',claimedDays:[]},lastSeenAt:now-7200*1000};
  const mail={scope:'all',rewards:{jade:50,nguyenBao:200,iron:3}};
  const m1=applyClaimMail(p,'u1','m1',mail,now);
  assert.equal(m1.patch.jade,50);assert.equal(m1.patch.nguyenBao,200);
  assert.throws(()=>applyClaimMail(p,'u1','m1',mail,now),WelfareError);

  const gc={active:true,expiresAt:now+60000,maxUses:2,usedCount:0,usedBy:{},rewards:{jade:100}};
  const g1=applyRedeemGiftcode(p,'u1','TET2027',gc,now);
  assert.equal(g1.patch.jade,150);
  assert.throws(()=>applyRedeemGiftcode(p,'u1','TET2027',gc,now),WelfareError);

  const ck=applyServerCheckin(p,'u1',now);
  assert.equal(ck.patch.checkin.count,1);
  assert.throws(()=>applyServerCheckin(p,'u1',now+1000),WelfareError);

  const dl=applyServerDailyTask(p,'u1','d_kill',{kills:20},now);
  assert.equal(dl.patch.dailies.claimed[0],'d_kill');
  assert.throws(()=>applyServerDailyTask(p,'u1','d_kill',{kills:20},now),WelfareError);

  const ox=applyServerOfflineXp(p,'u1',now);
  assert.equal(ox.patch.xp-320,2880); // 2h * 1440/h = 2880 (+ 320 from daily)
  assert.throws(()=>applyServerOfflineXp(p,'u1',now+5000),WelfareError);

  const lb=validateLeaderboardEntry({realmIdx:0,cp:999999999},now);
  assert.equal(lb.flagged,true);
  assert.equal(lb.cp,50000);
});
