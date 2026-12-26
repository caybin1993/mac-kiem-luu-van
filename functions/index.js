import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {initializeApp} from 'firebase-admin/app';
import {getFirestore} from 'firebase-admin/firestore';
import {emptyWorld,applyAction,GameError} from './online-core.js';
initializeApp();
const db=getFirestore();
// Small beta world, single serializable transaction; do not expose this document via client rules.
export const onlineGame=onCall({region:'asia-southeast1',maxInstances:4,timeoutSeconds:15},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Cần đăng nhập tài khoản.');
 const body=req.data;
 if(!body||typeof body.action!=='string'||JSON.stringify(body).length>1500)throw new HttpsError('invalid-argument','Yêu cầu không hợp lệ.');
 try{
  return await db.runTransaction(async tx=>{
   const ref=db.collection('onlineWorldPrivate').doc('beta-v1'),snap=await tx.get(ref);
   const state=snap.exists?snap.data():emptyWorld();
   const response=applyAction(state,req.auth.uid,req.auth.token.name||body.name,body,Date.now());
   tx.set(ref,state);return response;
  });
 }catch(err){if(err instanceof GameError)throw new HttpsError('failed-precondition',err.message);throw new HttpsError('internal','Máy chủ đang bận. Vui lòng thử lại.');}
});
