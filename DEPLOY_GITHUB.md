# Đưa Mặc Kiếm Lưu Vân lên GitHub Pages (miễn phí)

1. Tạo một repository mới trên [GitHub](https://github.com/new), ví dụ `mac-kiem-luu-van` (chọn **Public**).
2. Mở Terminal tại thư mục dự án và chạy:
   ```powershell
   git init
   git add .
   git commit -m "Initial release: Mac Kiem Luu Van"
   git branch -M main
   git remote add origin https://github.com/<TEN-GITHUB-CUA-BAN>/mac-kiem-luu-van.git
   git push -u origin main
   ```
3. Trên GitHub → **Settings → Pages → Build and deployment → Source** → chọn **GitHub Actions**.
4. Chờ ~30 giây để workflow `.github/workflows/pages.yml` chạy xong:
   - **Trang giới thiệu đẹp:** `https://<TEN-GITHUB-CUA-BAN>.github.io/mac-kiem-luu-van/home.html`
   - **Vào thẳng game:** `https://<TEN-GITHUB-CUA-BAN>.github.io/mac-kiem-luu-van/`
   *(Mẹo: Vào Firebase Console → **Authentication → Settings → Authorized domains** → thêm `<TEN-GITHUB-CUA-BAN>.github.io` để đăng nhập & chat hoạt động online trên link GitHub!)*
