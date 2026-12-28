// Server-authoritative small-world + Tiên Thị (Escrow Market & Auction) core.
// Pure state machine: tested directly via `node --test` and executed inside Firestore transactions.
export const LIMITS={players:200,guilds:35,offers:200,parties:40,duels:80,invites:120};
export const GOODS={spiritToken:'Linh Tín',jadeShard:'Ngọc Tủy',emberSeal:'Viêm Ấn'};
export const MARKET_MATERIALS={
  frontierSeal:'Ấn Ngoại Vực',
  spiritCore:'Linh Hạch',
  heavenEssence:'Thiên Hoa Tinh Túy',
  ascensionShard:'Mảnh Phi Thăng',
  iron:'Huyền Thiết',
  sand:'Minh Văn Sa',
  enhStone:'Cường Hóa Thạch',
  feather:'Thanh Vũ'
};
export const MARKET_CURRENCIES=new Set(['coins','jade','nguyenBao']);
export const MARKET_FEE_RATE=0.05; // 5% sàn Tiên Thị

export class GameError extends Error {constructor(message){super(message);this.name='GameError';}}
const check=(v,m)=>{if(!v)throw new GameError(m);};
const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
const day=now=>new Date(now+7*3600000).toISOString().slice(0,10);

export function emptyWorld(){
  return {version:1,serial:0,players:{},parties:{},guilds:{},invites:{},duels:{},offers:{},pendingPayouts:{}};
}
const fresh=(s,prefix)=>prefix+'_'+(++s.serial);
const activeDuel=(s,uid)=>Object.values(s.duels).find(d=>d.status==='active'&&d.players.includes(uid));
const partyOf=(s,uid)=>Object.values(s.parties).find(p=>p.members.includes(uid));
const guildOf=(s,uid)=>Object.values(s.guilds).find(g=>g.members.includes(uid));

function ensurePlayer(s,uid,name,now){
  check(safeId(uid),'Tài khoản không hợp lệ.');
  if(!Object.hasOwn(s.players,uid)){
    check(Object.keys(s.players).length<LIMITS.players,'Máy chủ đã đủ người.');
    s.players[uid]={
      uid,name:str(name,24)||'Đạo Hữu',rating:1000,wins:0,losses:0,
      coins:100,jade:0,nguyenBao:0,
      goods:{spiritToken:3,jadeShard:1,emberSeal:0},
      lastAction:0,seen:now,lastDaily:'',ratedDay:'',ratedOpponents:{}
    };
  }
  const p=s.players[uid];
  p.jade=Number(p.jade)||0;
  p.nguyenBao=Number(p.nguyenBao)||0;
  return p;
}

function queuePayout(s,uid,entry){
  s.pendingPayouts??={};
  s.pendingPayouts[uid]??=[];
  s.pendingPayouts[uid].push(entry);
}

function sanitizeGearPayload(raw){
  if(!raw||typeof raw!=='object')return null;
  const rarityIdx=Math.floor(Number(raw.rarityIdx)||0);
  check(rarityIdx>=2&&rarityIdx<=5,'Chỉ có thể rao bán trang bị Hiếm trở lên.');
  const name=str(raw.name,48);
  const slot=str(raw.slot,16);
  const rarityName=str(raw.rarityName,24);
  const rarityCls=str(raw.rarityCls,24);
  check(name&&slot,'Thông tin trang bị không hợp lệ.');
  const level=Math.max(1,Math.min(100,Math.floor(Number(raw.level)||1)));
  const seals=Math.max(0,Math.min(5,Math.floor(Number(raw.seals)||0)));
  const stats={};
  if(raw.stats&&typeof raw.stats==='object'){
    for(const k of ['atk','def','hp','mp','crit','spd']){
      if(Number.isFinite(Number(raw.stats[k])))stats[k]=Math.max(0,Math.round(Number(raw.stats[k])));
    }
  }
  return {id:str(raw.id,48)||('g_'+Date.now()),name,slot,level,rarityIdx,rarityName,rarityCls,seals,stats};
}

function finish(s,d,winner,now){
  if(d.status!=='active')return;
  d.status='done';d.winner=winner;d.finished=now;
  const loser=d.players.find(uid=>uid!==winner),a=s.players[winner],b=s.players[loser];
  const today=day(now);for(const p of [a,b])if(p.ratedDay!==today){p.ratedDay=today;p.ratedOpponents={};}
  if(!a.ratedOpponents[loser]&&!b.ratedOpponents[winner]){
    a.ratedOpponents[loser]=true;b.ratedOpponents[winner]=true;
    a.rating+=18;b.rating=Math.max(100,b.rating-18);a.wins++;b.losses++;
    a.coins+=20;a.goods.emberSeal=(a.goods.emberSeal||0)+1;b.coins+=5;d.rated=true;
  }else d.rated=false;
}

function settleExpiredOffer(s,o){
  if(o.mode==='auction'&&o.highBidder&&o.highBid>0){
    // Winner receives escrowed item; seller receives net proceeds after 5% market fee
    const fee=Math.floor(o.highBid*MARKET_FEE_RATE);
    const net=Math.max(1,o.highBid-fee);
    queuePayout(s,o.seller,{kind:'currency',currency:o.currency,amount:net,note:`Bán đấu giá thành công: ${o.label||o.item}`});
    if(o.category==='goods'){
      const buyer=s.players[o.highBidder];
      if(buyer)buyer.goods[o.item]=(buyer.goods[o.item]||0)+o.qty;
    }else{
      queuePayout(s,o.highBidder,{kind:'item',category:o.category,item:o.item,qty:o.qty,gear:o.gear||null,note:`Thắng đấu giá: ${o.label||o.item}`});
    }
    return;
  }
  // Unsold / buyout expired -> return item cleanly to seller
  if(o.category==='goods'||!o.category){
    const p=s.players[o.seller];
    if(p)p.goods[o.item]=(p.goods[o.item]||0)+o.qty;
  }else{
    queuePayout(s,o.seller,{kind:'item',category:o.category,item:o.item,qty:o.qty,gear:o.gear||null,note:`Hoàn trả tin rao hết hạn: ${o.label||o.item}`});
  }
}

function expire(s,now){
  for(const [id,i] of Object.entries(s.invites))if(i.expires<=now)delete s.invites[id];
  for(const [id,d] of Object.entries(s.duels)){
    if(d.status==='active'&&d.deadline<=now){
      d.status='expired';d.finished=now;d.winner=null;
    }else if(d.status!=='active'&&now-(d.finished||now)>86400000)delete s.duels[id];
  }
  for(const [id,o] of Object.entries(s.offers)){
    if(o.expires<=now){
      settleExpiredOffer(s,o);
      delete s.offers[id];
    }
  }
}

function view(s,uid,now){
  const p=s.players[uid],party=partyOf(s,uid)||null,guild=guildOf(s,uid)||null;
  const duel=activeDuel(s,uid)||Object.values(s.duels).filter(d=>d.players.includes(uid)).sort((a,b)=>(b.finished||0)-(a.finished||0))[0]||null;
  const myPending=(s.pendingPayouts?.[uid]||[]);
  return {
    me:{
      uid,name:p.name,rating:p.rating,wins:p.wins,losses:p.losses,
      coins:p.coins,jade:p.jade,nguyenBao:p.nguyenBao,
      goods:p.goods,dailyReady:p.lastDaily!==day(now)
    },
    people:Object.values(s.players).filter(x=>x.uid!==uid).map(x=>({uid:x.uid,name:x.name,rating:x.rating,wins:x.wins,online:now-x.seen<45000})).sort((a,b)=>Number(b.online)-Number(a.online)||b.rating-a.rating),
    leaderboard:Object.values(s.players).map(x=>({uid:x.uid,name:x.name,rating:x.rating,wins:x.wins,losses:x.losses})).sort((a,b)=>b.rating-a.rating||b.wins-a.wins).slice(0,30),
    party,guild,guilds:Object.values(s.guilds).map(g=>({id:g.id,name:g.name,count:g.members.length,leader:g.leader})),
    invites:Object.values(s.invites).filter(i=>i.to===uid||i.from===uid),
    duel,
    offers:Object.values(s.offers),
    pendingPayouts:myPending,
    now
  };
}

export function applyAction(s,uid,name,request,now=Date.now()){
  check(s&&s.version===1,'Phiên bản máy chủ không hợp lệ.');
  check(request&&typeof request==='object','Yêu cầu không hợp lệ.');
  const a=request.action,p=ensurePlayer(s,uid,name,now);expire(s,now);const mutate=a!=='snapshot';
  if(mutate){check(now-p.lastAction>=350,'Thao tác quá nhanh.');p.lastAction=now;}p.seen=now;
  if(a==='snapshot')return view(s,uid,now);
  if(a==='daily'){
    check(p.lastDaily!==day(now),'Đã nhận quà hôm nay.');p.lastDaily=day(now);p.coins+=25;p.goods.spiritToken=(p.goods.spiritToken||0)+1;
  }else if(a==='invite'){
    const target=request.target,kind=request.kind;check(safeId(target)&&target!==uid&&Object.hasOwn(s.players,target),'Không tìm thấy đạo hữu.');
    check(kind==='party'||kind==='duel','Loại lời mời không hợp lệ.');
    if(kind==='party'){const party=partyOf(s,uid);check(!party||party.leader===uid,'Chỉ đội trưởng được mời.');check(!party||party.members.length<4,'Tổ đội đã đủ.');check(!partyOf(s,target),'Đạo hữu đã có tổ đội.');}
    else {check(!activeDuel(s,uid)&&!activeDuel(s,target),'Có đạo hữu đang trong trận.');}
    check(Object.keys(s.invites).length<LIMITS.invites,'Hàng đợi lời mời đầy.');
    check(!Object.values(s.invites).some(i=>i.from===uid&&i.to===target&&i.kind===kind),'Đã gửi lời mời.');
    const id=fresh(s,'invite');s.invites[id]={id,from:uid,to:target,kind,expires:now+60000};
  }else if(a==='accept'||actionIsDecline(a)){
    const i=s.invites[request.id];check(i?.to===uid,'Không có lời mời dành cho bạn.');
    if(a==='accept'){
      if(i.kind==='party'){
        check(!partyOf(s,uid),'Bạn đã có tổ đội.');let party=partyOf(s,i.from);
        check(!party||party.leader===i.from,'Người mời không còn là đội trưởng.');
        if(!party){check(Object.keys(s.parties).length<LIMITS.parties,'Máy chủ đã đủ tổ đội.');const id=fresh(s,'party');party=s.parties[id]={id,leader:i.from,members:[i.from]};}
        check(party.members.length<4,'Tổ đội đã đủ.');party.members.push(uid);
      }else{
        check(!activeDuel(s,uid)&&!activeDuel(s,i.from),'Có người đang thi đấu.');
        check(Object.keys(s.duels).length<LIMITS.duels,'Máy chủ đã đủ trận hôm nay.');
        const id=fresh(s,'duel'),members=[i.from,uid],first=members[s.serial%2];
        s.duels[id]={id,players:members,status:'active',hp:{[members[0]]:100,[members[1]]:100},energy:{[members[0]]:3,[members[1]]:3},guard:{},turn:first,deadline:now+30000,round:0,log:[],started:now};
      }
    }
    delete s.invites[i.id];
  }else if(a==='partyLeave'){
    const party=partyOf(s,uid);check(party,'Chưa có tổ đội.');party.members=party.members.filter(x=>x!==uid);
    if(party.members.length<=1)delete s.parties[party.id];else if(party.leader===uid)party.leader=party.members[0];
  }else if(a==='guildCreate'){
    check(!guildOf(s,uid),'Bạn đã có tông môn.');
    const n=str(request.name,28);check(n.length>=3&&!Object.values(s.guilds).some(g=>g.name.toLowerCase()===n.toLowerCase()),'Tên tông môn không hợp lệ hoặc đã tồn tại.');
    check(Object.keys(s.guilds).length<LIMITS.guilds,'Máy chủ đã đủ tông môn.');check(p.coins>=40,'Cần 40 Tiên Tệ.');
    p.coins-=40;const id=fresh(s,'guild');s.guilds[id]={id,name:n,leader:uid,members:[uid]};
  }else if(a==='guildJoin'){
    const g=s.guilds[request.id];check(g&&!guildOf(s,uid)&&g.members.length<20,'Không thể gia nhập tông môn.');g.members.push(uid);
  }else if(a==='guildLeave'){
    const g=guildOf(s,uid);check(g,'Chưa gia nhập tông môn.');g.members=g.members.filter(x=>x!==uid);
    if(!g.members.length)delete s.guilds[g.id];else if(g.leader===uid)g.leader=g.members[0];
  }else if(a==='duelAction'){
    const d=s.duels[request.id],move=request.move;check(d?.status==='active'&&d.players.includes(uid),'Trận không hợp lệ.');
    check(d.turn===uid,'Chưa đến lượt của bạn.');check(['strike','guard','spell'].includes(move),'Chiêu thức không hợp lệ.');
    const other=d.players.find(x=>x!==uid);let damage=0;
    if(move==='guard'){d.guard[uid]=true;d.energy[uid]=Math.min(5,d.energy[uid]+2);}
    if(move==='strike'){damage=16;d.energy[uid]=Math.min(5,d.energy[uid]+1);}
    if(move==='spell'){check(d.energy[uid]>=3,'Không đủ Linh Lực.');d.energy[uid]-=3;damage=30;}
    if(damage&&d.guard[other]){damage=Math.ceil(damage*.35);delete d.guard[other];}
    d.hp[other]=Math.max(0,d.hp[other]-damage);
    d.log.push({uid,move,damage});if(d.log.length>12)d.log.shift();d.round++;
    if(d.hp[other]===0)finish(s,d,uid,now);else if(d.round>=40){d.status='draw';d.finished=now;}else{d.turn=other;d.deadline=now+30000;}
  }else if(a==='offerCreate'){
    const category=request.category||'goods';
    const currency=request.currency||'coins';
    const mode=request.mode==='auction'?'auction':'buyout';
    const price=Math.floor(Number(request.price));
    const buyoutPrice=request.buyoutPrice?Math.floor(Number(request.buyoutPrice)):0;
    check(MARKET_CURRENCIES.has(currency),'Loại tiền tệ không hợp lệ.');
    check(integer(price,1,100000000),'Giá rao bán không hợp lệ.');
    if(mode==='auction'&&buyoutPrice>0)check(buyoutPrice>price,'Giá mua đứt phải cao hơn giá khởi điểm.');
    check(Object.keys(s.offers).length<LIMITS.offers,'Tiên Thị đã đầy tin rao.');
    check(Object.values(s.offers).filter(o=>o.seller===uid).length<8,'Mỗi đạo hữu tối đa 8 tin rao.');

    let item=str(request.item,64);
    let qty=Math.floor(Number(request.qty)||1);
    let label=str(request.label,64);
    let gear=null;

    if(category==='goods'){
      check(Object.hasOwn(GOODS,item)&&integer(qty,1,20),'Vật phẩm hoặc số lượng không hợp lệ.');
      check((p.goods[item]||0)>=qty,'Không đủ vật phẩm giao dịch.');
      p.goods[item]-=qty;
      label=GOODS[item];
    }else if(category==='gear'){
      gear=sanitizeGearPayload(request.gear);
      check(gear,'Trang bị không hợp lệ.');
      item=gear.id;qty=1;label=gear.name;
    }else if(category==='fragment'){
      check(safeId(item)&&integer(qty,1,50),'Tàn trang bí tịch hoặc số lượng không hợp lệ.');
      label=label||`Tàn Trang (${item})`;
    }else if(category==='material'){
      check(Object.hasOwn(MARKET_MATERIALS,item)&&integer(qty,1,999),'Vật liệu hoặc số lượng không hợp lệ.');
      label=MARKET_MATERIALS[item];
    }else{
      throw new GameError('Danh mục rao bán không hợp lệ.');
    }

    const durationMs=request.durationHours===12?43200000:86400000;
    const id=fresh(s,'offer');
    s.offers[id]={
      id,seller:uid,sellerName:p.name,category,currency,mode,
      item,qty,label,gear,price,buyoutPrice,
      highBid:0,highBidder:'',highBidderName:'',
      createdAt:now,expires:now+durationMs
    };
  }else if(a==='offerBuy'){
    const o=s.offers[request.id];
    check(o&&o.seller!==uid,'Tin rao không hợp lệ hoặc là của chính bạn.');
    const cost=o.mode==='auction'?(o.buyoutPrice>0?o.buyoutPrice:0):o.price;
    check(cost>0,'Tin đấu giá này không hỗ trợ mua đứt.');
    const cur=o.currency||'coins';
    if(cur==='coins'){
      check(p.coins>=cost,'Không đủ Tiên Tệ.');
      p.coins-=cost;
    }
    // Refund previous highest bidder if any
    if(o.mode==='auction'&&o.highBidder&&o.highBid>0){
      if(cur==='coins'){
        const prev=s.players[o.highBidder];if(prev)prev.coins+=o.highBid;
      }else{
        queuePayout(s,o.highBidder,{kind:'currency',currency:cur,amount:o.highBid,note:`Hoàn tiền bị vượt giá: ${o.label}`});
      }
    }
    const seller=s.players[o.seller];check(seller,'Người bán không hợp lệ.');
    if(cur==='coins'){
      seller.coins+=cost;
    }else{
      const fee=Math.floor(cost*MARKET_FEE_RATE);
      const net=Math.max(1,cost-fee);
      queuePayout(s,o.seller,{kind:'currency',currency:cur,amount:net,note:`Đã bán: ${o.label}`});
    }
    if(!o.category||o.category==='goods'){
      p.goods[o.item]=(p.goods[o.item]||0)+o.qty;
    }
    delete s.offers[o.id];
    return {...view(s,uid,now),settledPurchase:{category:o.category||'goods',item:o.item,qty:o.qty,gear:o.gear||null,currency:cur,cost}};
  }else if(a==='offerBid'){
    const o=s.offers[request.id];
    check(o&&o.mode==='auction'&&o.seller!==uid,'Phiên đấu giá không hợp lệ.');
    check(o.highBidder!==uid,'Bạn đang giữ giá cao nhất rồi.');
    const bid=Math.floor(Number(request.bid));
    const minBid=o.highBid>0?Math.max(o.highBid+1,Math.ceil(o.highBid*1.05)):o.price;
    check(integer(bid,minBid,100000000),`Giá đặt tối thiểu là ${minBid}.`);
    const cur=o.currency||'coins';
    if(cur==='coins'){
      check(p.coins>=bid,'Không đủ Tiên Tệ.');
      p.coins-=bid;
      if(o.highBidder&&o.highBid>0){const prev=s.players[o.highBidder];if(prev)prev.coins+=o.highBid;}
    }else if(o.highBidder&&o.highBid>0){
      queuePayout(s,o.highBidder,{kind:'currency',currency:cur,amount:o.highBid,note:`Hoàn tiền bị vượt giá: ${o.label}`});
    }
    o.highBid=bid;o.highBidder=uid;o.highBidderName=p.name;
    // Anti-sniping: extend 5 minutes if bid placed near end
    if(o.expires-now<300000)o.expires=now+300000;
    return {...view(s,uid,now),escrowedBid:{currency:cur,amount:bid}};
  }else if(a==='offerCancel'){
    const o=s.offers[request.id];check(o?.seller===uid,'Không phải tin rao của bạn.');
    check(!(o.mode==='auction'&&o.highBid>0),'Phiên đấu giá đã có người trả giá, không thể hủy.');
    if(!o.category||o.category==='goods')p.goods[o.item]=(p.goods[o.item]||0)+o.qty;
    delete s.offers[o.id];
    return {...view(s,uid,now),cancelledOffer:{category:o.category||'goods',item:o.item,qty:o.qty,gear:o.gear||null}};
  }else if(a==='claimPayouts'){
    const list=(s.pendingPayouts?.[uid]||[]).splice(0);
    return {...view(s,uid,now),claimedPayouts:list};
  }else throw new GameError('Thao tác không được hỗ trợ.');
  return view(s,uid,now);
}

function actionIsDecline(a){return a==='decline';}
