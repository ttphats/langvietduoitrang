# Tranh vai làng Việt

Các mặt bài dùng chung [vai-lang-viet.webp](../vai-lang-viet.webp) kích thước 1536 × 1536 px. Mỗi ô rộng 384 px, cao 512 px. Trường `tile` trong [lib/roles.ts](../../lib/roles.ts) đánh số từ 0, từ trái sang phải rồi từ trên xuống dưới.

| Hàng | Cột 1 | Cột 2 | Cột 3 | Cột 4 |
| --- | --- | --- | --- | --- |
| 1 | Lang Nhân | Tay Sai | Huynh Đệ | Thầy Bói |
| 2 | Đạo Chích | Tráo Chủ | Bợm Rượu | Mất Ngủ |
| 3 | Dân Làng | Thợ Săn | Kẻ Chán Đời | Người Song Trùng |

Bảy ô đầu dùng tranh mới tạo bằng ImageGen tích hợp với [bộ tranh gốc](../dong-ho.webp) làm mẫu. Ô mái đình trong bản vẽ mới được thay bằng tranh Mất Ngủ khi ghép bộ bài. Bốn vai Mất Ngủ, Dân Làng, Thợ Săn và Người Song Trùng giữ tranh gốc. Các tệp PNG trong thư mục này không được dùng để hiển thị lá bài.

<details>
<summary>Lời nhắc tạo tranh cho bảy vai</summary>

Dùng ảnh đính kèm làm mẫu phong cách để vẽ lại phần trên của bộ tranh Đông Hồ cho trò chơi làng Việt. Xuất MỘT sprite sheet nằm ngang tỷ lệ 3:2, kích thước 1536 x 1024, chính xác 4 cột x 2 hàng, tám ô chân dung dọc 3:4 bằng nhau, tuyệt đối chỉ 2 hàng. Các ô liền nhau tại 25%, 50%, 75% chiều ngang và 50% chiều cao, không viền, không khoảng cách, không khung ngoài, không chữ, không ký hiệu, tranh tràn mép từng ô. Từng tranh độc lập. Phong cách như bản mẫu: tranh khắc gỗ dân gian Đông Hồ mộc mạc, nét mực đen dày đầy sinh khí, màu phẳng son đỏ, vàng hòe, xanh lá, chàm, vân giấy điệp ngả vàng. Cận cảnh bán thân, khuôn mặt rất lớn, biểu cảm dí dỏm, rõ khi thu nhỏ. Mặt và vật đặc trưng đều ở 60% phía trên mỗi ô, 40% dưới là vạt áo. Nét làng quê Bắc Bộ xưa, điểm mây cuộn, mái đình, tre trúc, tránh phục trang fantasy Âu, Nhật, Trung.
Hàng trên từ trái sang phải:
1. Lang Nhân, đầu sói đen hung dữ mắt vàng nhe nanh, mình người mặc áo vải nâu sòng rách vai, vầng trăng son thật lớn sau đầu, lũy tre.
2. Tay Sai, gã mõ làng tinh ranh áo đỏ gạch khăn đầu rìu đen, liếc mắt nghiêng cười gian, tay ghé miệng thì thầm vào tai bóng sói đen nhỏ cạnh má.
3. Huynh Đệ, hai anh em nông dân trẻ giống nhau, một áo nâu một áo chàm, đều đội khăn đầu rìu buộc nút, đứng kề vai nhìn nhau mỉm cười, sau lưng có mái đình.
4. Thầy Bói, ông lão mù râu bạc đội khăn xếp đen, kính tròn đen nhỏ, áo xanh lá đậm, tay giơ ống tre đựng nhiều quẻ xăm đầu son ngang má. Không quả cầu pha lê.
Hàng dưới từ trái sang phải:
1. Đạo Chích mặc áo chàm sẫm khăn đen che nửa mặt dưới, mắt liếc láu lỉnh, một tay nhón đồng tiền cổ lỗ vuông ngang cằm, vai vác tay nải vàng.
2. Tráo Chủ, cô gái quan họ nghịch ngợm khăn mỏ quạ áo tứ thân đỏ yếm đào, cười lém lỉnh, bắt chéo cổ tay trước ngực tráo hai lá bài tre to một đỏ một xanh có hoa văn trống đồng, hai lá bài ngay hai bên má.
3. Bợm Rượu, bác nông dân trung niên má đỏ hây, râu lún phún, khăn nâu buộc lệch, áo nâu mở cổ, cười say sưa ngửa mặt uống từ bầu rượu hồ lô vàng lớn buộc dải lụa đỏ.
4. Một họa tiết trang trí riêng, trăng tròn vàng trên mái đình làng Việt cổ cong vút, lũy tre và mây cuộn trên nền chàm, không người.
Đúng 4 cột và 2 hàng.

</details>

## Kẻ Chán Đời

Lá `tanner` dùng tranh riêng [ke-chan-doi.webp](../ke-chan-doi.webp), tạo bằng ImageGen tích hợp với [bộ tranh gốc](../dong-ho.webp) làm mẫu.

<details>
<summary>Lời nhắc tạo tranh</summary>

Vẽ một tranh đơn dọc 3:4 cho lá Kẻ Chán Đời. Dùng bộ tranh đính kèm làm mẫu nét khắc gỗ Đông Hồ, màu phẳng, viền mực đen dày, giấy điệp vàng có hạt. Một anh nho sinh làng Việt trưởng thành, tóc búi hơi rối, áo chàm cổ chéo, má tì nặng lên lòng bàn tay, mắt mở hé liếc một chiếc lá vàng rơi, lông mày rũ và miệng trễ xuống, vẻ ngán ngẩm pha hài hước. Trăng son và mây cuộn sau đầu. Cận cảnh, khuôn mặt và bàn tay thật lớn ở nửa trên, phần dưới là vạt áo. Tranh tràn mép, không chữ, không khung, không chia ô, không dụng cụ thuộc da.

</details>
