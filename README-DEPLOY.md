# 🚀 Hướng Dẫn Đưa NeuroToon 3D Lên Mạng 24/7 (Chạy Độc Lập Khi Tắt Máy)

Thư mục `/home/antigravity/neuro-sprint/` là một **Static Web App + PWA hoàn chỉnh**, không cần backend server riêng. Sau khi đưa lên một trong các dịch vụ miễn phí dưới đây, **bất kỳ ai ở xa đều mở được 24/7** bằng link hoặc mã QR, kể cả khi bạn tắt máy tính và kể cả khi rớt mạng (nhờ `sw.js`).

---

## Cách 1: GitHub Pages (Miễn phí, 1 phút)
1. Kết nối tài khoản GitHub của bạn ngay trong khung chat (bấm thẻ **GitHub** được gửi kèm).
2. Nhắn trợ lý đẩy thư mục `/home/antigravity/neuro-sprint` lên repository mới và bật **GitHub Pages** (`Settings -> Pages -> Branch: main / root`).
3. Bạn sẽ nhận được link dạng `https://<tên-của-bạn>.github.io/neurotoon-3d/` chạy vĩnh viễn 24/7!

## Cách 2: Netlify Drop / Cloudflare Pages (Kéo thả 10 giây)
- Truy cập [app.netlify.com/drop](https://app.netlify.com/drop) hoặc Cloudflare Pages.
- Kéo thả toàn bộ các file trong thư mục `/home/antigravity/neuro-sprint/` (`index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`) vào là có link HTTPS ngay lập tức.

---

## 🏆 Bật Bảng Xếp Hạng Online Thời Gian Thực Cho Cả Lớp (Tùy chọn)
App đã hỗ trợ sẵn **2 cách ganh đua cho người ở xa**:
1. **Không cần server (Dùng ngay):** Ở tab **🏆 Xếp hạng** hoặc nút **📲 QR**, bấm **⚔️ Chia sẻ QR Thách đấu** để tạo link/QR chứa XP của bạn. Bạn bè quét QR sẽ tự thêm bạn vào Bảng Xếp Hạng trên máy họ để đua điểm!
2. **Phòng Đấu Online Real-time (Firebase Realtime Database - Miễn phí):**
   - Tạo 1 project miễn phí tại [console.firebase.google.com](https://console.firebase.google.com) -> **Build -> Realtime Database -> Create Database** (chọn chế độ Test / cho phép `.read` & `.write` trên node `neurotoon_rooms`).
   - Sao chép URL dạng `https://ten-project-default-rtdb.firebaseio.com`.
   - Mở tab **🏆 Xếp hạng -> 🌐 Phòng Đấu Online** trên app, dán URL đó + đặt mã phòng lớp (VD: `thankinh-k68`) rồi bấm **Kết nối & Đồng bộ**.
   - Bấm **📲 Mời cả lớp vào phòng qua QR**: mọi người ở xa chỉ cần quét QR đó là tự động vào đúng phòng, điểm XP & hạng thi thử tự động cập nhật chung cho cả lớp!
