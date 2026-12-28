import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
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

initializeApp();
const db=getFirestore();

function creditPlayerEntry(pData,entry){
  if(!entry)return;
  if(entry.kind==='currency'){
    if(entry.currency==='jade')pData.jade=(Number(pData.jade)||0)+entry.amount;
    else if(entry.currency==='nguyenBao')pData.nguyenBao=(Number(pData.nguyenBao)||0)+entry.amount;
  }else if(entry.kind==='item'){
    if(entry.category==='gear'&&entry.gear){
      pData.bag=Array.isArray(pData.bag)?pData.bag:[];
      pData.bag.push(entry.gear);
    }else if(entry.category==='fragment'){
      pData.inheritance??={version:1,fragments:{},books:{},learned:{},seals:0,lineages:[],activeLineage:null};
      pData.inheritance.fragments??={};
      pData.inheritance.fragments[entry.item]=(Number(pData.inheritance.fragments[entry.item])||0)+entry.qty;
    }else if(entry.category==='material'){
      pData.items??={};
      pData.items[entry.item]=(Number(pData.items[entry.item])||0)+entry.qty;
    }
  }
}

// 1) Tiên Hội + Tiên Thị (Chợ Ký Gửi & Đấu Giá Escrow đồng bộ trực tiếp với players/{uid})
export const onlineGame=onCall({region:'asia-southeast1',maxInstances:4,timeoutSeconds:15},async req=>{
  if(!req.auth)throw new HttpsError('unauthenticated','Cần đăng nhập tài khoản.');
  const body=req.data;
  if(!body||typeof body.action!=='string'||JSON.stringify(body).length>4500)throw new HttpsError('invalid-argument','Yêu cầu không hợp lệ.');
  const uid=req.auth.uid;
  const now=Date.now();
  try{
    return await db.runTransaction(async tx=>{
      const worldRef=db.collection('onlineWorldPrivate').doc('beta-v1');
      const playerRef=db.collection('players').doc(uid);
      const [worldSnap,playerSnap]=await Promise.all([tx.get(worldRef),tx.get(playerRef)]);
      const state=worldSnap.exists?worldSnap.data():emptyWorld();
      const pDoc=playerSnap.exists?playerSnap.data():null;
      const pData=pDoc?.profile?structuredClone(pDoc.profile):null;
      const needsInventoryEscrow=pData&&['offerCreate','offerBuy','offerBid','offerCancel','claimPayouts','snapshot'].includes(body.action);

      // Deduct real inventory BEFORE escrow listing
      if(needsInventoryEscrow&&body.action==='offerCreate'&&(body.category||'goods')!=='goods'){
        const cat=body.category;
        const qty=Math.floor(Number(body.qty)||1);
        if(cat==='gear'){
          const bag=Array.isArray(pData.bag)?pData.bag:[];
          const idx=bag.findIndex(g=>g&&g.id===body.item);
          if(idx<0)throw new GameError('Không tìm thấy trang bị trong túi đồ.');
          body.gear=bag[idx];
          bag.splice(idx,1);
          pData.bag=bag;
        }else if(cat==='fragment'){
          const frags=pData.inheritance?.fragments||{};
          if((Number(frags[body.item])||0)<qty)throw new GameError('Không đủ Tàn Trang Bí Tịch.');
          frags[body.item]-=qty;
        }else if(cat==='material'){
          pData.items??={};
          if((Number(pData.items[body.item])||0)<qty)throw new GameError('Không đủ vật liệu trong túi.');
          pData.items[body.item]-=qty;
        }
      }

      const response=applyAction(state,uid,req.auth.token.name||body.name,body,now);

      // Deduct real Jade / Nguyên Bảo for buyout or auction bid
      if(needsInventoryEscrow&&response.settledPurchase){
        const sp=response.settledPurchase;
        if(sp.currency==='jade'){
          if((Number(pData.jade)||0)<sp.cost)throw new GameError('Không đủ Linh Ngọc.');
          pData.jade-=sp.cost;
        }else if(sp.currency==='nguyenBao'){
          if((Number(pData.nguyenBao)||0)<sp.cost)throw new GameError('Không đủ Nguyên Bảo.');
          pData.nguyenBao-=sp.cost;
        }
        if(sp.category!=='goods')creditPlayerEntry(pData,{kind:'item',...sp});
      }
      if(needsInventoryEscrow&&response.escrowedBid){
        const eb=response.escrowedBid;
        if(eb.currency==='jade'){
          if((Number(pData.jade)||0)<eb.amount)throw new GameError('Không đủ Linh Ngọc để đấu giá.');
          pData.jade-=eb.amount;
        }else if(eb.currency==='nguyenBao'){
          if((Number(pData.nguyenBao)||0)<eb.amount)throw new GameError('Không đủ Nguyên Bảo để đấu giá.');
          pData.nguyenBao-=eb.amount;
        }
      }
      if(needsInventoryEscrow&&response.cancelledOffer&&response.cancelledOffer.category!=='goods'){
        creditPlayerEntry(pData,{kind:'item',...response.cancelledOffer});
      }
      // Settle any pending payouts (sold items, outbid refunds, won auctions) automatically on snapshot/claimPayouts
      if(needsInventoryEscrow&&Array.isArray(state.pendingPayouts?.[uid])&&state.pendingPayouts[uid].length){
        const settled=state.pendingPayouts[uid].splice(0);
        for(const entry of settled)creditPlayerEntry(pData,entry);
        response.settledPayouts=settled;
        response.pendingPayouts=[];
      }

      tx.set(worldRef,state);
      if(needsInventoryEscrow&&pDoc){
        tx.set(playerRef,{profile:pData,updatedAt:now},{merge:true});
        response.profilePatch={
          jade:pData.jade||0,
          nguyenBao:pData.nguyenBao||0,
          bag:pData.bag||[],
          items:pData.items||{},
          inheritance:pData.inheritance||null
        };
      }
      return response;
    });
  }catch(err){
    if(err instanceof GameError)throw new HttpsError('failed-precondition',err.message);
    throw new HttpsError('internal','Máy chủ đang bận. Vui lòng thử lại.');
  }
});

// 2) Chốt bảo mật Save & Phúc lợi qua Cloud Functions (Thư, Giftcode, Điểm danh, Nhật khóa, Bế quan, BXH)
export const welfareAction=onCall({region:'asia-southeast1',maxInstances:8,timeoutSeconds:15},async req=>{
  if(!req.auth)throw new HttpsError('unauthenticated','Cần đăng nhập tài khoản.');
  const body=req.data;
  if(!body||typeof body.action!=='string'||JSON.stringify(body).length>2000)throw new HttpsError('invalid-argument','Yêu cầu không hợp lệ.');
  const uid=req.auth.uid;
  const now=Date.now();
  try{
    return await db.runTransaction(async tx=>{
      const playerRef=db.collection('players').doc(uid);
      const pSnap=await tx.get(playerRef);
      if(!pSnap.exists||!pSnap.data()?.profile)throw new WelfareError('Chưa có dữ liệu nhân vật trên Cloud. Vui lòng đồng bộ trước.');
      const pDoc=pSnap.data();
      const player=structuredClone(pDoc.profile);
      let res;

      if(body.action==='claimMail'){
        const mailRef=db.collection('mails').doc(String(body.mailId||''));
        const mSnap=await tx.get(mailRef);
        res=applyClaimMail(player,uid,mailRef.id,mSnap.exists?mSnap.data():null,now);
      }else if(body.action==='claimAllMails'){
        const mailsSnap=await tx.get(db.collection('mails'));
        const list=mailsSnap.docs.map(d=>({id:d.id,...d.data()}));
        res=applyClaimAllMails(player,uid,list,now);
      }else if(body.action==='redeemGiftcode'){
        const code=String(body.code||'').trim().toUpperCase();
        const codeRef=db.collection('giftcodes').doc(code||'__INVALID__');
        const cSnap=await tx.get(codeRef);
        res=applyRedeemGiftcode(player,uid,code,cSnap.exists?cSnap.data():null,now);
        if(res.giftcodeUpdate){
          tx.update(codeRef,{
            usedCount:res.giftcodeUpdate.usedCount,
            [`usedBy.${uid}`]:res.giftcodeUpdate.usedByUidAt
          });
        }
      }else if(body.action==='claimCheckin'){
        res=applyServerCheckin(player,uid,now);
      }else if(body.action==='claimDailyTask'){
        res=applyServerDailyTask(player,uid,body.taskId,body.progress||{},now);
      }else if(body.action==='claimOfflineXp'){
        res=applyServerOfflineXp(player,uid,now);
      }else if(body.action==='syncLeaderboard'){
        const checked=validateLeaderboardEntry(body,now);
        const pubRef=db.collection('publicProfiles').doc(uid);
        tx.set(pubRef,{
          cp:checked.cp,
          realmIdx:checked.realmIdx,
          serverVerifiedAt:checked.serverVerifiedAt
        },{merge:true});
        return {ok:true,...checked};
      }else{
        throw new WelfareError('Thao tác phúc lợi không được hỗ trợ.');
      }

      tx.set(playerRef,{profile:player,updatedAt:now},{merge:true});
      if(res.audit){
        const logRef=db.collection('audit_logs').doc();
        tx.set(logRef,res.audit);
      }
      return {ok:res.ok,msg:res.msg,patch:res.patch};
    });
  }catch(err){
    if(err instanceof WelfareError)throw new HttpsError('failed-precondition',err.message);
    throw new HttpsError('internal','Máy chủ phúc lợi đang bận. Vui lòng thử lại.');
  }
});
