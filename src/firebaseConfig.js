// Cấu hình Firebase Project: mac-kiem-luu-van
// MKLV 5: legacy adapter retained for reference; no production endpoints.
export const FIREBASE_CONFIG = Object.freeze({
  apiKey: '', authDomain: '', projectId: '', databaseURL: '',
  storageBucket: '', messagingSenderId: '', appId: '', measurementId: ''
});

let localOfflineMode=false;
let guestOfflineMode=false;
export function isLocalOfflineMode(){return localOfflineMode||guestOfflineMode;}
// Guest is explicitly offline, even on a hosted frontend. This never grants admin rights.
export function enterGuestOfflineMode(){guestOfflineMode=true;}
export function exitGuestOfflineMode(){guestOfflineMode=false;}
// In-memory only; refresh returns to normal online mode. Never enable on production.
export function enterLocalOfflineMode(loc=globalThis.location){
  if(!loc||!['localhost','127.0.0.1','[::1]','::1'].includes(loc.hostname))return false;
  localOfflineMode=true;return true;
}

export function isFirebaseConfigured() {
  if(isLocalOfflineMode())return false;
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.authDomain &&
    FIREBASE_CONFIG.appId
  );
}

// Kiểm tra đã cấu hình URL Firebase Realtime Database (RTDB) hay chưa
export function isRtdbConfigured() {
  if(isLocalOfflineMode())return false;
  const url = String(FIREBASE_CONFIG.databaseURL || '').trim();
  return /^https:\/\/.+\.(firebaseio\.com|firebasedatabase\.app)\/?$/i.test(url);
}
