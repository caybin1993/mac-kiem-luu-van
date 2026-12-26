# Hướng dẫn bật Firebase cho Mặc Kiếm Lưu Vân

1. Mở [Firebase Console](https://console.firebase.google.com/) → **Add project** (đặt tên tuỳ ý, ví dụ `mac-kiem-luu-van`).
2. Vào **Build → Authentication → Sign-in method** → Bật **Email/Password**.
3. Vào **Build → Firestore Database → Create database** → Chọn vị trí gần nhất (ví dụ `asia-southeast1`) → Bắt đầu ở chế độ **Production mode**.
4. Vào tab **Firestore → Rules**, dán toàn bộ nội dung file `firestore.rules` rồi bấm **Publish**.
5. Vào **Project Settings (⚙) → General → Your apps → Web (`</>`)**, copy `firebaseConfig` dán vào `src/firebaseConfig.js`.
6. Tải lại game (**Ctrl+F5**) và mở **`⚙ Cài đặt → 👥 Tài Khoản & Bạn Bè`**. Huy hiệu sẽ chuyển sang `🟢 Đã kết nối Firebase Cloud`.
