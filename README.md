# 🌙 Ma Sói 1 Đêm - Phiên bản thuần Việt

Game Ma Sói 1 Đêm (One Night Ultimate Werewolf) được phát triển bằng Next.js và Tailwind CSS, tối ưu cho mobile.

## ✨ Tính năng

- 🎮 **Game hoàn chỉnh**: Đầy đủ các phase từ đêm đến ngày
- 📱 **Mobile-first**: Giao diện đẹp, thân thiện trên mọi thiết bị
- 🎭 **11 vai trò**: Ma Sói, Tiên Tri, Cướp, Quậy Phá, Say Rượu, Mất Ngủ, Tay Sai, Thợ Xây, Dân Làng, Thợ Thuộc Da, Thợ Săn
- 🇻🇳 **Thuần Việt**: Hoàn toàn tiếng Việt, dễ hiểu cho người mới
- 🎨 **Giao diện đẹp**: Gradient hiện đại, animations mượt mà
- 💡 **Hướng dẫn tích hợp**: Giải thích vai trò xuyên suốt game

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

### Tổng quan

- **Số người chơi**: 3-10 người
- **Thời gian**: 10-15 phút mỗi ván
- **Mục tiêu**:
  - Dân làng: Tìm và vote Ma Sói
  - Ma Sói: Ngụy trang và sống sót
  - Thợ Thuộc Da: Bị vote để thắng

### Flow game

1. **Lobby**: Tạo phòng, thêm người chơi, chọn vai trò
2. **Night Phase**: Xem role, thực hiện kỹ năng (swipe/tap để reveal)
3. **Discussion**: Thảo luận 5 phút để tìm Ma Sói
4. **Voting**: Mỗi người vote 1 người
5. **Reveal**: Công bố kết quả và phe thắng cuộc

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

## 🎭 Các vai trò

- 🐺 **Ma Sói**: Biết ai là Ma Sói khác
- 😈 **Tay Sai**: Biết ai là Ma Sói (nhưng họ không biết)
- 🔨 **Thợ Xây**: Biết ai là Thợ Xây khác
- 🔮 **Tiên Tri**: Xem 1 role người chơi HOẶC 2 lá bài ở giữa
- 🥷 **Cướp**: Đổi role với người khác và xem role mới
- 😜 **Quậy Phá**: Đổi role của 2 người khác
- 🍺 **Say Rượu**: Đổi role với 1 lá bài ở giữa (không xem)
- 😴 **Mất Ngủ**: Xem lại role của mình ở cuối đêm
- 👨 **Dân Làng**: Không có kỹ năng đặc biệt
- 🪢 **Thợ Thuộc Da**: Thắng nếu bị vote
- 🏹 **Thợ Săn**: Nếu bị vote, người họ vote cũng chết

## 🚢 Deploy

### Vercel (Khuyến nghị)

```bash
# Deploy với Vercel CLI
npm i -g vercel
vercel
```

Hoặc kết nối repo với [Vercel Dashboard](https://vercel.com).

## 📝 License

MIT - Được phát triển với ❤️ cho cộng đồng Việt Nam

## 🙏 Credits

Dựa trên game **One Night Ultimate Werewolf** của Bezier Games
"# langvietduoitrang" 
