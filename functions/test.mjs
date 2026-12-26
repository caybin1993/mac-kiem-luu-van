import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyWorld,applyAction,GameError} from './online-core.js';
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

test('expired invitations and trades cannot be replayed; timeout does not award ranking',()=>{
 let s=emptyWorld(),t=1700000000000;
 const c=(u,action,args={})=>applyAction(s,u,u,{action,...args},t+=500);
 c('a','snapshot');c('b','snapshot');
 let i=c('a','invite',{target:'b',kind:'duel'}).invites[0];t+=61000;c('a','snapshot');assert(!s.invites[i.id]);
 i=c('a','invite',{target:'b',kind:'duel'}).invites[0];let d=c('b','accept',{id:i.id}).duel;t+=31000;c('a','snapshot');assert.equal(s.duels[d.id].status,'expired');assert.equal(s.players.a.rating,1000);assert.equal(s.players.b.rating,1000);
 let o=c('a','offerCreate',{item:'spiritToken',qty:2,price:10}).offers[0];t+=86400001;c('b','snapshot');assert(!s.offers[o.id]);assert.equal(s.players.a.goods.spiritToken,3);
});
