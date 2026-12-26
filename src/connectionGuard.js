export const CONNECT_TIMEOUT_MS=7000;
export function withConnectionTimeout(promise,ms=CONNECT_TIMEOUT_MS,label='Máy chủ'){
  let timer;
  return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{
    timer=setTimeout(()=>{const e=new Error(`${label} không phản hồi. Vui lòng thử lại.`);e.code='connection-timeout';reject(e);},ms);
  })]).finally(()=>clearTimeout(timer));
}
export function isConnectionFailure(err){return /connection-timeout|unavailable|deadline-exceeded|network-request-failed|offline/i.test(`${err?.code||''} ${err?.message||''}`);}

// Spark budget: RTDB transports movement; Firestore stores metadata and save.
export const CLOUD_PRESENCE_MS=30000;
export const CLOUD_PRESENCE_TTL_MS=90000;
export const CLOUD_AUTOSAVE_MS=180000;
export const CLOUD_HUD_POLL_MS=30000;
export const CLOUD_QUOTA_BACKOFF_MS=300000;
export function isQuotaFailure(err){return /resource-exhausted|resource_exhausted|quota exceeded|\b429\b/i.test(String(err?.code||'')+' '+String(err?.message||''));}
export function sessionFailureMessage(err){
  if(isQuotaFailure(err))return 'Máy chủ đã hết hạn mức Firebase miễn phí. Dữ liệu nhân vật vẫn được giữ; vui lòng thử lại sau khi hạn mức được làm mới.';
  if(String(err?.code||'').includes('permission-denied'))return 'Máy chủ từ chối quyền xác nhận phiên. Vui lòng liên hệ quản trị viên.';
  if(isConnectionFailure(err))return 'Máy chủ phiên chơi không phản hồi. Vui lòng kiểm tra mạng và thử lại.';
  return 'Không thể xác nhận phiên chơi online. Vui lòng thử lại.';
}
export function createWriteGate(interval,quotaBackoff=CLOUD_QUOTA_BACKOFF_MS){
  let next=0,pending=false;
  return {
    begin(now=Date.now()){if(pending||now<next)return false;pending=true;next=now+interval;return true;},
    end(err,now=Date.now()){pending=false;if(isQuotaFailure(err))next=Math.max(next,now+quotaBackoff);},
    reset(){pending=false;next=0;}
  };
}
