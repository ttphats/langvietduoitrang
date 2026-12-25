# 🎮 Tổng quan dự án Ma Sói 1 Đêm

## ✅ Đã hoàn thành

### 🏗️ Kiến trúc & Setup
- ✅ Next.js 16 với TypeScript
- ✅ Tailwind CSS cho styling
- ✅ App Router structure
- ✅ TypeScript types đầy đủ
- ✅ Mobile-first responsive design

### 🎭 Game Logic
- ✅ 12 vai trong cẩm nang tiếng Việt, gồm cả Người Song Trùng
- ✅ Logic phân phát roles ngẫu nhiên
- ✅ Logic áp dụng night actions
- ✅ Logic xác định kết quả và phe thắng
- ✅ Recommended role sets cho từng số người chơi

### 🎨 UI Components
- ✅ Button component với variants
- ✅ Card component với selected state
- ✅ Modal component với animations
- ✅ RoleCard với description
- ✅ PlayerCard với role display
- ✅ Custom animations (scale-in, slide-up, fade-in)

### 📱 Trang & Features
1. **Homepage** (/)
   - ✅ Trang chủ đẹp mắt
   - ✅ Giới thiệu game
   - ✅ Navigation buttons

2. **Lobby** (/lobby)
   - ✅ Tạo phòng với tên người chơi
   - ✅ Thêm/xóa người chơi (3–15 người)
   - ✅ Chọn vai trò cho game
   - ✅ Modal chọn role với grid layout
   - ✅ Recommended role sets
   - ✅ Validation trước khi bắt đầu

3. **Night Phase** (/game)
   - ✅ Chạm để lật bài
   - ✅ Hiển thị role với description
   - ✅ Modal action cho từng role:
     - Người Song Trùng sao chép vai một người khác
     - Lang Nhân nhận mặt đồng bầy, nếu đơn độc có thể xem một lá giữa bàn
     - Tay Sai nhận mặt Lang Nhân
     - Huynh Đệ nhận ra nhau
     - Thầy Bói xem bài của một người khác hoặc hai lá giữa bàn
     - Đạo Chích có thể ăn trộm lá của một người, để lại lá mình rồi xem lá vừa lấy
     - Tráo Chủ có thể tráo bài của hai người khác mà không xem
     - Bợm Rượu phải đổi bài với một lá giữa bàn mà không xem
     - Mất Ngủ xem lại lá của mình cuối đêm
   - ✅ Hiển thị thông tin đã xem

4. **Discussion Phase**
   - ✅ Thảo luận không giới hạn thời gian
   - ✅ Tips thảo luận
   - ✅ Danh sách người chơi
   - ✅ Chủ phòng mở bỏ phiếu

5. **Voting Phase**
   - ✅ Chọn 1 người để vote
   - ✅ Hiển thị kết quả vote
   - ✅ Vote count cho mỗi người
   - ✅ Chốt kết quả khi mọi người đã bỏ phiếu

6. **Reveal Phase**
   - ✅ Công bố phe thắng
   - ✅ Hiển thị người bị loại
   - ✅ Reveal tất cả roles
   - ✅ Highlight người thắng
   - ✅ Hiển thị role swap
   - ✅ Hiển thị 3 lá bài giữa
   - ✅ Button chơi lại

7. **Rules Page** (/rules)
   - ✅ Hướng dẫn chi tiết
   - ✅ Giải thích từng vai trò
   - ✅ Điều kiện thắng
   - ✅ Tips chơi game

### 🎨 UX/UI Polish
- ✅ Gradient backgrounds đẹp mắt
- ✅ Smooth animations & transitions
- ✅ Hover & active states
- ✅ Mobile-optimized touch targets
- ✅ Readable fonts & contrast
- ✅ Icon emoji cho mỗi role
- ✅ Loading states
- ✅ Confirmation dialogs

## 🚀 Cách chạy

```bash
npm install
npm run dev
```

Mở http://localhost:3000

## 📝 Cần cải thiện (Future enhancements)

### 🎮 Game Features
- [ ] Sound effects & background music
- [ ] Thêm vai trò mới (Alpha Wolf, Mystic Wolf, v.v.)
- [ ] Custom role selection advanced
- [ ] Game history/statistics
- [ ] Tutorial mode cho người mới

### 💾 Persistence
- [ ] Database để lưu game history
- [ ] User accounts & profiles
- [ ] Leaderboard
- [ ] Achievements

### 🎨 UI Improvements
- [ ] Dark mode
- [ ] Customizable themes
- [ ] Avatar selection
- [ ] Animations nâng cao hơn
- [ ] Accessibility improvements (ARIA labels)

### 📱 PWA
- [ ] Offline support
- [ ] Install prompt
- [ ] Push notifications
- [ ] App icons

## 🛠️ Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks (local state)
- **Deployment**: Vercel ready

## 📁 File Structure

```
masoi/
├── app/                      # Next.js pages
│   ├── page.tsx             # Homepage
│   ├── layout.tsx           # Root layout
│   ├── globals.css          # Global styles + animations
│   ├── manifest.ts          # PWA manifest
│   ├── lobby/page.tsx       # Lobby page
│   ├── game/page.tsx        # Main game page
│   └── rules/page.tsx       # Rules page
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── Modal.tsx
│   └── game/                # Game-specific components
│       ├── RoleCard.tsx
│       ├── PlayerCard.tsx
│       ├── NightPhase.tsx
│       ├── DiscussionPhase.tsx
│       ├── VotingPhase.tsx
│       └── RevealPhase.tsx
├── lib/
│   ├── roles.ts             # Role definitions & logic
│   └── gameLogic.ts         # Core game logic
├── types/
│   └── game.ts              # TypeScript types
└── public/                  # Static assets
```

## 🎯 Game Flow

1. **Home** → Giới thiệu game
2. **Lobby** → Setup players & roles
3. **Night** → Reveal role & perform actions
4. **Discussion** → Chủ phòng quyết định lúc kết thúc
5. **Voting** → Vote to eliminate
6. **Reveal** → Show results & winner
7. **Loop back** → Play again

## 💡 Notes

- Mỗi người một thiết bị, cùng vào phòng bằng mã hoặc liên kết.
- Máy chủ giữ bài, lượt và phiếu. Mỗi người chỉ nhận dữ liệu riêng của mình.
- Chủ phòng dùng biểu tượng vương miện để điều phối. Nếu mời người chơi ra, bài của họ ở ghế trống và không tính thắng thua. Phiếu đã chọn ghế đó cần bỏ lại.
- Mobile-first design - tốt nhất chơi trên điện thoại
