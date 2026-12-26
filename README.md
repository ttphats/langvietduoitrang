# 🌙 Ma Sói 1 Đêm · Làng Việt Dưới Trăng

Game Ma Sói 1 Đêm (One Night Ultimate Werewolf) được phát triển bằng Next.js và Tailwind CSS, tối ưu cho mobile.

## ✨ Tính năng

- Mỗi người một điện thoại. Mời bạn bằng mã phòng, liên kết hoặc mã QR.
- Firebase nhận tối đa 90 ghế. Supabase nhận thêm người khi dung lượng PostgreSQL của project dưới 450 MB. Mỗi phòng tối đa 29 người.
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

## Dùng gói miễn phí

Giữ Firebase ở Spark, Supabase ở Free và Vercel ở Hobby nếu dự án đủ điều kiện. Cần xác nhận gói trên từng tài khoản. Ứng dụng không quản lý thanh toán, không tự nâng gói và không đo được mọi hạn mức theo tháng. Khi đã hết chỗ, giao diện đề nghị người chơi quay lại sau. Nếu dịch vụ lưu trữ chặn toàn bộ website thì giao diện game có thể không tải được.

## Chia tải phòng qua Supabase

Dùng Firebase Authentication cho cả hai kho. Trong Supabase, vào Authentication → Third-Party Auth → Firebase và điền đúng `NEXT_PUBLIC_FIREBASE_PROJECT_ID`. Tài khoản dịch vụ Firebase cần quyền đọc người dùng và cập nhật custom claims. Khi khôi phục phòng Supabase, máy chủ thêm claim `role=authenticated` nếu chưa có role. Kiểm tra các chính sách hiện có của project Supabase trước khi tin cậy người dùng Firebase.

Thêm vào `.env.local` và cấu hình cùng giá trị trong môi trường Vercel tương ứng. Chỉ hai biến NEXT_PUBLIC được phép xuất hiện trên trình duyệt.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_DB_URL=postgresql://postgres.PROJECT_REF:ENCODED_PASSWORD@POOLER_HOST:6543/postgres
SUPABASE_ROOMS=0
```

1. Sao chép URI từ Connect → Transaction pooler. Thay toàn bộ phần giữ chỗ bằng mật khẩu đã mã hóa URL. Giữ bí mật URI này.
2. Chạy `npm run setup:supabase` từ thư mục gốc với Node 22. Lệnh áp dụng migration khi chưa có hai bảng, kiểm tra publication, quyền truy cập và thử RLS trong giao dịch được hoàn tác. Lệnh không cấu hình Third-Party Auth.
3. Sau khi kiểm tra, đặt `SUPABASE_ROOMS=1`, khởi động lại hoặc build và triển khai lại. Khi Firebase có từ 70 ghế, phòng mới ưu tiên Supabase. Mã bắt đầu bằng I dùng PostgreSQL. Phòng luôn ở kho ban đầu, kể cả khi kho kia còn chỗ. Nếu lỗi trước khi bắt đầu ghi, máy chủ có thể chuyển yêu cầu tạo phòng sang kho còn lại. Firebase Auth vẫn cần hoạt động.
4. Kiểm tra trên hai thiết bị trong môi trường thử. Xác nhận từng người nhận đúng lá, thao tác đêm và phiếu riêng, thử kết nối lại và rời phòng. Đồng bộ dùng Realtime và kiểm tra lại mỗi 15 giây. Cron `/api/cleanup` dọn cả hai kho.
5. Đặt `SUPABASE_ROOMS=drain` để ngừng tạo phòng Supabase nhưng vẫn phục vụ các phòng đang mở và dọn dữ liệu. Chỉ chuyển về `0` sau khi các phòng này kết thúc và được dọn.

`npm run test:rooms` kiểm tra logic hai kho bằng bộ nhớ và PostgreSQL nhúng. Bài kiểm tra không gửi dữ liệu đến đám mây hay đo tải WebSocket thực tế.

## 🎯 Cách chơi

1. Nhóm 3–29 người vào phòng. Chủ phòng chọn số lá bằng số người cộng ba. Mỗi người lật bài riêng và bấm **Tôi đã sẵn sàng**.
2. Hệ thống gọi lần lượt những vai có người giữ. Các Lang Nhân nhận mặt nhau. Lang Nhân đơn độc phải xem đúng một lá giữa bàn. Thầy Bói có thể xem bài một người khác hoặc hai lá giữa bàn. Đạo Chích chọn một người để ăn trộm lá bài, để lại lá của mình rồi xem lá vừa lấy. Tráo Chủ chọn hai người để tráo bài. Hai vai này có thể bỏ qua lượt. Mỗi người tự kết thúc lượt sau khi xem xong.
3. Thảo luận trực tiếp hoặc qua ứng dụng gọi riêng. Chủ phòng bấm **Bắt đầu bỏ phiếu** khi cả làng đã sẵn sàng.
4. Mỗi người chọn một người khác. Khi đủ phiếu, cả làng cùng xem kết quả theo lá cuối đêm. Luật chi tiết ở trang `/rules`.

### Chơi thử một ván

Từ trang chủ, chọn **Chơi thử một ván** hoặc mở `/practice`. Chọn một trong 12 vai, nhận bài, xác nhận sẵn sàng, chờ Phước và Phát, thực hiện lượt đêm, đọc lời kể của Phước, Bình và Phát rồi bỏ phiếu để xem kết quả. Trên trang chủ hoặc trang Cách chơi, **Chơi thử vai này** bắt đầu cùng quy trình từ bước nhận bài với vai đã chọn.

Để thử lại cùng tình huống trên bản triển khai, mở `/practice?role=seer` và chọn **Bắt đầu ván thử**. Thử bầu Bình để loại Lang Nhân, Phước để loại Dân Làng hoặc Phát để mỗi người nhận một phiếu. Thay `seer` bằng mã vai trong [lib/roles.ts](lib/roles.ts). Lang Nhân, Tay Sai, Huynh Đệ và Mất Ngủ có hai tình huống để chọn.

Ván mẫu chạy trong bộ nhớ trình duyệt và dùng chung luật với phòng thật. Ba người chơi mẫu hành động theo kịch bản cố định. Tải lại trang để đặt lại bàn. Chế độ này không tạo phòng, không ghi Firebase và không kiểm tra đồng bộ giữa các thiết bị.

### Trở lại phòng thật

Nếu đóng trình duyệt, hãy mở lại trên cùng thiết bị và trình duyệt, rồi chọn **Tiếp tục**. Xóa dữ liệu trình duyệt hoặc kết thúc phiên ẩn danh có thể làm mất quyền vào ghế cũ.

Ghế vẫn được tính khi người chơi mất kết nối; ghế được giải phóng khi họ rời phòng, chủ phòng mời họ ra hoặc phòng hết hạn. Firebase giới hạn 90 ghế cộng dồn. Supabase đo tổng dung lượng các database trong cụm trước khi tạo phòng hoặc thêm thành viên. Từ 450 MB, người đã có chỗ vẫn được chơi và kết nối lại. Phòng mới chuyển sang Firebase nếu còn chỗ. Phép đo không bao gồm các project khác trong tổ chức và không bảo đảm tổng dung lượng luôn dưới 500 MB. Mở nhiều tab hoặc dùng chung dịch vụ với các ứng dụng khác có thể làm tăng số kết nối thực tế.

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
