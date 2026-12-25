# 🌙 Ma Sói 1 Đêm · Làng Việt Dưới Trăng

Game Ma Sói 1 Đêm (One Night Ultimate Werewolf) được phát triển bằng Next.js và Tailwind CSS, tối ưu cho mobile.

## ✨ Tính năng

- Mỗi người một điện thoại. Mời bạn bằng mã phòng, liên kết hoặc mã QR.
- Toàn hệ thống nhận tối đa 90 ghế chơi; khi đầy, người chơi mới được báo quay lại sau.
- 12 vai, có tranh minh họa, hướng dẫn, ví dụ và luật nâng cao.
- Xác nhận lượt riêng, điều phối tự động, bỏ phiếu kín.
- Chủ phòng có thể tạm dừng, tiếp tục, chuyển quyền, mời người chơi ra và hủy ván.

## 🚀 Cài đặt và chạy

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Build production
npm run build

# Chạy production
npm start
```

Mở [http://localhost:3000](http://localhost:3000) để chơi game.

## 🎯 Cách chơi

1. Nhóm 3–29 người vào phòng. Chủ phòng chọn số lá bằng số người cộng ba. Mỗi người lật bài riêng và bấm **Tôi đã sẵn sàng**.
2. Hệ thống gọi lần lượt những vai có người giữ. Lang Nhân đơn độc và Thầy Bói chạm để lật bài. Đạo Chích chọn một người để ăn trộm lá bài, để lại lá của mình rồi xem lá vừa lấy. Tráo Chủ chọn hai người để tráo bài. Hai vai này có thể bỏ qua lượt. Mỗi người tự kết thúc lượt sau khi xem xong.
3. Thảo luận trực tiếp hoặc qua ứng dụng gọi riêng. Chủ phòng bấm **Bắt đầu bỏ phiếu** khi cả làng đã sẵn sàng.
4. Mỗi người chọn một người khác. Khi đủ phiếu, cả làng cùng xem kết quả theo lá cuối đêm. Luật chi tiết ở trang `/rules`.

### Chơi thử một ván

Từ trang chủ, chọn **Chơi thử một ván** hoặc mở `/practice`. Chọn một trong 12 vai, nhận bài, xác nhận sẵn sàng, chờ Phước và Phát, thực hiện lượt đêm, đọc lời kể của Phước, Bình và Phát rồi bỏ phiếu để xem kết quả. Trên trang chủ hoặc trang Cách chơi, **Chơi thử vai này** bắt đầu cùng quy trình từ bước nhận bài với vai đã chọn.

Để thử lại cùng tình huống trên bản triển khai, mở `/practice?role=seer` và chọn **Bắt đầu ván thử**. Thử bầu Bình để loại Lang Nhân, Phước để loại Dân Làng hoặc Phát để mỗi người nhận một phiếu. Thay `seer` bằng mã vai trong [lib/roles.ts](lib/roles.ts). Lang Nhân, Tay Sai, Huynh Đệ và Mất Ngủ có hai tình huống để chọn.

Ván mẫu chạy trong bộ nhớ trình duyệt và dùng chung luật với phòng thật. Ba người chơi mẫu hành động theo kịch bản cố định. Tải lại trang để đặt lại bàn. Chế độ này không tạo phòng, không ghi Firebase và không kiểm tra đồng bộ giữa các thiết bị.

### Trở lại phòng thật

Nếu đóng trình duyệt, hãy mở lại trên cùng thiết bị và trình duyệt, rồi chọn **Tiếp tục**. Xóa dữ liệu trình duyệt hoặc kết thúc phiên ẩn danh có thể làm mất quyền vào ghế cũ.

Ghế vẫn được tính khi người chơi mất kết nối; ghế được giải phóng khi họ rời phòng, chủ phòng mời họ ra hoặc phòng hết hạn. Giới hạn 90 là số ghế của ứng dụng, không phải bộ đếm kết nối Firebase: mở nhiều tab hoặc các ứng dụng khác dùng chung Firebase vẫn có thể làm tăng số kết nối thực tế.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Vercel (recommended)

## 📁 Cấu trúc dự án

```
masoi/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Trang chủ
│   ├── lobby/             # Phòng chờ
│   ├── game/              # Game chính
│   └── rules/             # Hướng dẫn
├── components/
│   ├── ui/                # UI components (Button, Card, Modal)
│   └── game/              # Game components (RoleCard, PlayerCard, Phases)
├── lib/
│   ├── roles.ts           # Định nghĩa vai trò
│   └── gameLogic.ts       # Logic game
└── types/
    └── game.ts            # TypeScript types
```

## Kết nối và kiểm thử

Khi chạy trên Vercel, cấu hình Firebase Authentication ẩn danh và Realtime Database với `database.rules.json`. Đặt `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_DATABASE_URL` cho ứng dụng. Chỉ máy chủ sử dụng `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` và `CRON_SECRET` cho tác vụ dọn phòng.

Chạy `npm test` để kiểm tra luật chơi. Để thử riêng trên máy ngay cả khi đã cấu hình Firebase, dùng PowerShell trong thư mục dự án.

```powershell
$env:NEXT_PUBLIC_GAME_LOCAL = "1"
npm run build
npm start -- -p 3107
```

Trong cửa sổ khác, chạy `node tests/rooms.mjs` để thử phòng 29 người, giới hạn 90 ghế và giải tán phòng khi chủ rời sảnh; hoặc chạy `node tests/browser.mjs` nếu đã có Playwright và Chromium. Chế độ này lưu phòng trong một tiến trình và mất dữ liệu khi tắt máy chủ. Không đặt biến thử nghiệm trên Vercel. Khi chuyển về Firebase, bỏ biến này và build lại.

## 📝 License

MIT - Được phát triển với ❤️ cho cộng đồng Việt Nam

## 🙏 Credits

Dựa trên game **One Night Ultimate Werewolf** của Bezier Games
"# langvietduoitrang"
