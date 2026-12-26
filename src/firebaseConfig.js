// Cấu hình Firebase Project: mac-kiem-luu-van
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDSV1kf0nlkuvUpeZRqt-LfYCmi-98MupE",
  authDomain: "mac-kiem-luu-van.firebaseapp.com",
  projectId: "mac-kiem-luu-van",
  storageBucket: "mac-kiem-luu-van.firebasestorage.app",
  messagingSenderId: "978347901130",
  appId: "1:978347901130:web:93088b9cb2d75faaa1f433",
  measurementId: "G-6C02J2FZ1M"
};

export function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.authDomain &&
    FIREBASE_CONFIG.appId
  );
}
