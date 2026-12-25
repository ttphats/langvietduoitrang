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

## Cảnh sinh hoạt và kết quả

Ba tranh dưới đây được vẽ bằng ImageGen tích hợp. [Bộ vai](../vai-lang-viet.webp) làm mẫu cho nhân vật, còn [bình minh](../binh-minh.webp) làm mẫu cho hai phong cảnh.

- [Dân họp làng](../dan-hop-lang.webp) gồm ba hàng, mỗi hàng bốn ô trong suốt. Các hàng lần lượt nhìn thẳng, nhìn sang phải và quay lưng. Vị trí ngồi quyết định hướng nhìn. Tranh không phụ thuộc vào vai người chơi.
- [Chiếu sân đình](../chieu-san-dinh.webp) là nền vuông của vòng thảo luận. Khay trà ở giữa, hơi trà và lá đa chuyển động bằng CSS.
- [Đồng lúa](../dong-lua.webp) là nền khi công bố kết quả. [Hình nộm](../../components/game/Verdict.tsx) dùng SVG để điều khiển riêng phần thân, đầu, nón, mũi tên và rơm văng.

<details>
<summary>Lời nhắc tạo tranh Dân họp làng</summary>

Create ONE transparent game sprite sheet, 4 columns by 3 rows, landscape aspect ratio 4:3. 12 SEPARATE ISOLATED equally sized full body sprites, arranged precisely like a grid of 12 equal square cells. Each figure entirely inside their own cell, centered with 7% transparent padding all sides. Strictly transparent alpha background, NO tile borders, NO scenery, NO texts, no shadows, no floor. Style of the Vietnamese folk woodcut illustrations in the reference, lively rounded proportions, large faces, clear silhouettes, bold black brush outlines, rich flat indigo, brick red, ochre yellow, emerald green. ALL are adult Vietnamese villagers sitting cross-legged on the ground, engaged in lively conversation in an old rural Bắc Bộ village, khan xep, khan mo qua, ao tu than, peasant tunics. Three-quarter slightly elevated viewpoint as for an isometric game. Hairstyles and tunics vary. Everyone is seated cross-legged, with both feet tucked in. No chairs, no stools. Important to vary the VIEWING ANGLE BY ROW to make these figures sit around a circle later.
TOP ROW: ALL FOUR face the camera, front views. From left to right, gesturing old man white beard black turban indigo tunic, smiling woman red yếm and black scarf, man brown peasant clothes with one hand raised, adult woman in green with round flat palm-leaf hat.
MIDDLE ROW: ALL FOUR side profiles looking to the RIGHT. A woman in red khăn mỏ quạ gesturing, a man wearing a conical hat and saffron clothing, a woman in green gesturing with a fan, an older man with black turban, beard and blue áo dài pointing to the right.
BOTTOM ROW: ALL FOUR shown FROM BEHIND. Backs turned to the viewer facing away; we see their backs, hunched shoulders, crossed legs and the backs of their heads. One man with black turban blue clothing, woman long dark hair tied back in green áo tứ thân, man in ochre with broad Vietnamese conical straw hat, older woman with hair in a bun, dark red clothing. Absolutely no front views on this last row.
Uniform scale, every villager is a free-standing transparent cutout contained in one individual cell, 4 across and 3 rows.

</details>

<details>
<summary>Lời nhắc tạo tranh Chiếu sân đình</summary>

Illustrate one beautiful SQUARE full-bleed environment for a Vietnamese folk game. Match this reference painting's colorful, detailed Vietnamese woodcut and hand-painted gouache on textured paper, same sunrise and red-tiled communal house and ancient tree. New viewpoint: a HIGH bird's eye looking down steeply on the empty brick courtyard IN FRONT of the đình làng at sunrise. At the very top of frame show the low stone steps and entrance of the red roofed pavilion, with lanterns, a venerable banyan tree on left and edge of a lotus pond on right. This distant setting fills ONLY THE TOP 20 PERCENT. Below, the entire rest of the image is the inviting spacious warm burnt sienna terracotta tiled ground. In the courtyard a HUGE circular flat woven golden straw mat, delicate border of red and indigo concentric bands, almost edge to edge, horizontal diameter 86% of the image width, vertical diameter 71% of the image height, its center at 50% across and 58% down. In the very middle of the mat at 50% across and 58% down put ONE very small round dark wooden tray with one traditional Vietnamese blue and white porcelain teapot and a few tiny white cups (tiny tray about 14% of image width). Mat otherwise completely unoccupied, plenty of space for characters to be added later. Gentle dappled warm morning sunlight streaming onto the mat, shadows of bamboo leaves only at periphery. Distinct fine painterly folk hatching, warm but legible, high polish premium game art. No people, NO chairs, no tables, no benches, no animals, NO WRITING OR LETTERS, no user interface, no decorative frame. Square composition.

</details>

<details>
<summary>Lời nhắc tạo tranh Đồng lúa</summary>

One full bleed panoramic LANDSCAPE painting, aspect ratio 2:1, in the traditional Vietnamese village folk woodcut and rich gouache illustration style of this reference. A golden rice paddy at harvest time outside a village in Northern Vietnam under a blazing vermilion sunset with billowing stylized painterly clouds and a tiny flock of distant swallows. Low angle, vast sea of ripe golden rice. Distant tiled roofs of a temple and dark green bamboo grove on LEFT horizon, mountain silhouettes far away, a round glowing golden sun on the UPPER RIGHT, dark gold rice ears bending in the wind frame both bottom corners. A narrow raised earthen dyke at the bottom. The central third has a clear unobstructed stretch of sky and smooth sunlit paddy. Strong amber rim light, dark inks, handmade texture, expressive brushwork. This is the BACKDROP for a scarecrow on a stake which we will add separately, so absolutely do NOT include any scarecrow, no poles, no people, no objects in the middle. No river, no pond. No text, no interface, no border.

</details>

## Ma Sói 1 Đêm · Chủ đề Làng Việt Dưới Trăng

Trang chủ dùng chữ [Ma Sói](../thu-phap.webp) cho tên game. Dòng “1 Đêm” và tên chủ đề “Làng Việt Dưới Trăng” là chữ HTML. Bản chữ [Làng Việt](../lang-viet.webp) được tạo bằng ImageGen tích hợp và lưu làm phương án dự phòng. [Vòng trống đồng](../vong-trang.svg) được vẽ bằng SVG và xoay bằng CSS trong [folklore.css](../../app/folklore.css).

<details>
<summary>Lời nhắc tạo chữ thư pháp</summary>

Use case: Vietnamese mobile game title wordmark, wide landscape format. Exactly two words on ONE SINGLE LINE: “Làng Việt”. No quotes. Accurate Vietnamese Latin brush calligraphy, L à n g (grave accent), V i ệ t (dot under e and circumflex above). Flourishing yet highly legible, dynamic thick confident traditional flat brush strokes ivory cream #fff1cc with subtly dry edges, opaque dense letters. Beside the final letter to the far right add a tiny vermilion-red square artist seal slightly tilted, bearing a simple pale cream silhouette of a Vietnamese communal house's curved roof. Wide horizontal composition about 3.4:1, very little empty space on sides, keep all ascenders and descenders safely inside frame. To be laid on dark green scenery. Transparent background with real alpha around the lettering. Just the light cream brush letters and red seal, no outlines, shadows, glows, no additional text or decoration, no scenery.

</details>
