// Cấu hình Firebase Project: mac-kiem-luu-van
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDSV1kf0nlkuvUpeZRqt-LfYCmi-98MupE",
  authDomain: "mac-kiem-luu-van.firebaseapp.com",
  projectId: "mac-kiem-luu-van",
  // Dán URL Realtime Database vùng Singapore (asia-southeast1) tại đây sau khi bật trong Firebase Console.
  // Ví dụ: "https://mac-kiem-luu-van-default-rtdb.asia-southeast1.firebasedatabase.app"
  databaseURL: "https://mac-kiem-luu-van-default-rtdb.asia-southeast1.firebasedatabase.app",
  storageBucket: "mac-kiem-luu-van.firebasestorage.app",
  messagingSenderId: "978347901130",
  appId: "1:978347901130:web:93088b9cb2d75faaa1f433",
  measurementId: "G-6C02J2FZ1M"
};

let localOfflineMode=false;
let guestOfflineMode=false;
export function isLocalOfflineMode(){return localOfflineMode||guestOfflineMode;}
// Guest is explicitly offline, even on a hosted frontend. This never grants admin rights.
export function enterGuestOfflineMode(){guestOfflineMode=true;}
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
