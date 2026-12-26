export const CONNECT_TIMEOUT_MS=7000;
export function withConnectionTimeout(promise,ms=CONNECT_TIMEOUT_MS,label='Máy chủ'){
  let timer;
  return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{
    timer=setTimeout(()=>{const e=new Error(`${label} không phản hồi. Vui lòng thử lại.`);e.code='connection-timeout';reject(e);},ms);
  })]).finally(()=>clearTimeout(timer));
}
export function isConnectionFailure(err){return /connection-timeout|unavailable|deadline-exceeded|network-request-failed|offline/i.test(`${err?.code||''} ${err?.message||''}`);}
