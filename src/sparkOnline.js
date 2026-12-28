import { setActivePartyUids } from './rtdbMobs.js?v=20261228fb2';
const fail = (msg) => { throw new Error(msg); };
const stamp = v => typeof v?.toMillis === 'function' ? v.toMillis() : Number(v)||0;
const latest = (a,b) => stamp(b.updatedAt||b.createdAt)-stamp(a.updatedAt||a.createdAt);
export function nextSparkDuel(d,uid,move){
  const i=d.turn,j=1-i;
  if(d.status!=='active'||d.players[i]!==uid)fail('Chưa đến lượt của bạn.');
  if(!['strike','guard','spell'].includes(move)||(move==='spell'&&d.mp[i]<3))fail('Kỹ năng không hợp lệ hoặc thiếu linh lực.');
  const hp=[...d.hp],mp=[...d.mp],guard=[...d.guard];
  const raw=move==='strike'?16:move==='spell'?30:0;
  const hit=guard[j]&&raw>0?(move==='spell'?11:6):raw;
  hp[j]=Math.max(0,hp[j]-hit);
  mp[i]=move==='spell'?mp[i]-3:Math.min(5,mp[i]+(move==='guard'?2:1));
  if(move==='guard')guard[i]=true;
  if(hit>0)guard[j]=false;
  const round=d.round+1,status=hp[j]===0?'done':round>=40?'draw':'active';
  return {hp,mp,guard,turn:j,round,status,winner:status==='done'?uid:'',lastMove:move,lastDamage:hit};
}
export async function sparkOnlineGame(sdk,profile,action,args={}){
  const uid=sdk.auth.currentUser.uid,m=sdk.dbMod,db=sdk.db;
  const ref=(c,id)=>m.doc(db,c,id),coll=c=>m.collection(db,c);
  const rows=async(c,...filters)=>(await m.getDocsFromServer(m.query(coll(c),...filters))).docs.map(s=>({...s.data(),id:s.id}));
  const member=(c)=>rows(c,m.where('members','array-contains',uid),m.limit(3));
  const myParty=async()=> (await member('sparkParties'))[0];
  const myGuild=async()=> (await member('sparkGuilds'))[0];
  const trans=fn=>m.runTransaction(db,fn);
  const now=()=>m.serverTimestamp();
  const read=async(tx,r)=>{const s=await tx.get(r);return s.exists()?s.data():null;};
  const safeId=(v)=>typeof v==='string'&&v.length>0&&v.length<=128&&!v.includes('/');
  if(action==='invite'){
    const {target,kind}=args;
    if(!safeId(target)||target===uid||!['party','duel'].includes(kind))fail('Lời mời không hợp lệ.');
    const invitation=m.doc(coll('sparkInvites'));
    if(kind==='party'){
      const p=await myParty();
      if(p&&p.leader!==uid)fail('Chỉ đội trưởng mới có thể mời.');
      const r=ref('sparkParties',uid);
      await trans(async tx=>{
        const old=await read(tx,r);
        if(old&&old.members.length>=4)fail('Tổ đội đã đầy.');
        if(!old)tx.set(r,{leader:uid,members:[uid],lastInvite:''});
        tx.set(invitation,{from:uid,to:target,kind,partyId:uid,status:'pending',createdAt:now()});
      });
    }else await m.setDoc(invitation,{from:uid,to:target,kind,partyId:'',status:'pending',createdAt:now()});
  }else if(action==='accept'||action==='decline'){
    if(!safeId(args.id))fail('Lời mời không hợp lệ.');
    const r=ref('sparkInvites',args.id);
    if(action==='accept'){
      const s=await m.getDocFromServer(r);
      if(!s.exists())fail('Không tìm thấy lời mời.');
      if(s.data().kind==='party'){
        const cur=await myParty();
        if(cur&&cur.members.length>=2)fail('Hãy rời tổ đội hiện tại trước.');
        if(cur&&cur.members.length===1&&cur.id!==s.data().partyId)await m.deleteDoc(ref('sparkParties',cur.id));
      }
    }
    await trans(async tx=>{
      const inv=await read(tx,r);
      if(!inv||inv.to!==uid||inv.status!=='pending')fail('Lời mời đã hết hạn hoặc không còn hiệu lực.');
      if(action==='accept'){
        if(inv.kind==='party'){
          const p=ref('sparkParties',inv.partyId),data=await read(tx,p);
          if(!data||data.leader!==inv.from||data.members.length>=4||data.members.includes(uid))fail('Tổ đội không thể nhận thêm.');
          tx.update(p,{members:[...data.members,uid],lastInvite:args.id});
        }else tx.set(ref('sparkDuels',args.id),{players:[inv.from,uid],hp:[100,100],mp:[3,3],guard:[false,false],turn:0,round:0,status:'active',winner:'',lastMove:'',lastDamage:0,updatedAt:now()});
      }
      tx.update(r,{status:action==='accept'?'accepted':'declined'});
    });
  }else if(action==='partyLeave'||action==='guildLeave'){
    const c=action==='partyLeave'?'sparkParties':'sparkGuilds',g=(await member(c))[0];
    if(g)await trans(async tx=>{
      const r=ref(c,g.id),v=await read(tx,r);
      if(!v||!v.members.includes(uid))return;
      if(v.leader===uid)tx.delete(r);
      else tx.update(r,{members:v.members.filter(x=>x!==uid)});
    });
  }else if(action==='guildCreate'){
    const name=String(args.name||'').trim();
    if(name.length<2||name.length>28)fail('Tên tông môn cần 2–28 ký tự.');
    if(await myGuild())fail('Bạn đã có tông môn.');
    await m.setDoc(ref('sparkGuilds',uid),{leader:uid,members:[uid],name});
  }else if(action==='guildJoin'){
    if(!safeId(args.id)||await myGuild())fail('Không thể gia nhập tông môn.');
    await trans(async tx=>{
      const r=ref('sparkGuilds',args.id),g=await read(tx,r);
      if(!g||g.members.length>=20||g.members.includes(uid))fail('Tông môn đã đầy hoặc không tồn tại.');
      tx.update(r,{members:[...g.members,uid]});
    });
  }else if(action==='duelAction'||action==='duelTimeout'){
    if(!safeId(args.id))fail('Trận đấu không hợp lệ.');
    await trans(async tx=>{
      const r=ref('sparkDuels',args.id),d=await read(tx,r);
      if(!d||!d.players.includes(uid)||d.status!=='active')fail('Trận đấu đã kết thúc.');
      const expired=Date.now()>=stamp(d.updatedAt)+90000;
      if(action==='duelTimeout'){
        if(!expired)fail('Chưa hết hạn lượt.');
        tx.update(r,{status:'expired',updatedAt:now()});
      }else{
        tx.update(r,{...nextSparkDuel(d,uid,args.move),updatedAt:now()});
      }
    });
  }else if(action!=='snapshot')fail('Tính năng này cần máy chủ xử lý riêng. Không bật gói trả phí.');
  // Bounded queries; public CP is self-reported, never used to award items or rank PvP.
  const [top,online,parties,guildsMine,guilds,incoming,outgoing,duels]=await Promise.all([
    rows('publicProfiles',m.orderBy('cp','desc'),m.limit(25)),
    rows('onlinePlayers',m.where('updatedAt','>=',Date.now()-120000),m.limit(30)),
    member('sparkParties'),member('sparkGuilds'),
    rows('sparkGuilds',m.limit(25)),
    rows('sparkInvites',m.where('to','==',uid),m.where('status','==','pending'),m.limit(20)),
    rows('sparkInvites',m.where('from','==',uid),m.where('status','==','pending'),m.limit(10)),
    rows('sparkDuels',m.where('players','array-contains',uid),m.limit(30))
  ]);
  const peopleMap=new Map(top.map(x=>[x.uid,{uid:x.uid,name:x.name,cp:x.cp||0,online:false}]));
  for(const x of online){const u=x.uid||x.id;peopleMap.set(u,{uid:u,name:x.name||peopleMap.get(u)?.name||'Đạo hữu',cp:x.cp||peopleMap.get(u)?.cp||0,online:true});}
  const sorted=duels.sort(latest),d=sorted.find(x=>x.status==='active')||sorted[0];
  const activeParty=(parties[0]?.members?.length>=2)?parties[0]:null;
  setActivePartyUids(activeParty?.members || []);
  const duel=d?{...d,hp:Object.fromEntries(d.players.map((u,i)=>[u,d.hp[i]])),energy:Object.fromEntries(d.players.map((u,i)=>[u,d.mp[i]])),turn:d.players[d.turn],deadline:stamp(d.updatedAt)+90000,rated:false,log:d.lastMove?[{uid:d.players[1-d.turn],move:d.lastMove,damage:d.lastDamage}]:[]}:null;
  return {mode:'spark',now:Date.now(),me:{uid,name:profile?.name||'Đạo hữu',rating:0,coins:0,goods:{},dailyReady:false},people:[...peopleMap.values()].filter(p=>p.uid!==uid),party:activeParty,guild:guildsMine[0]||null,guilds:guilds.map(g=>({...g,count:g.members.length})),invites:incoming.sort(latest),outgoingInvites:outgoing.sort(latest),duel,leaderboard:top.map(x=>({uid:x.uid,name:x.name,cp:x.cp||0})),offers:[]};
}
