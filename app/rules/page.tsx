import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Handbook, Art } from "@/components/game/RoleCard";
import { order, roles } from "@/lib/roles";
export default function Rules() {
  return (
    <main className="wrap stack manual">
      <div className="sky" aria-hidden />
      <Link href="/" className="text">
        <ChevronLeft /> Về trang chủ
      </Link>
      <h1>Cách chơi</h1>
      {[
        [
          "Vào làng và nhận bài",
          "Mỗi người dùng một máy. Vào cùng phòng, xem riêng lá bài của mình và ghi nhớ. Ba lá còn dư được úp giữa bàn.",
        ],
        [
          "Thức dậy khi đến lượt",
          "Chỉ thao tác khi được gọi. Bạn thức theo vai ban đầu. Xác nhận khi đã xem xong. Vai không có người chơi sẽ được bỏ qua, người chờ chỉ thấy làng đang ngủ.",
        ],
        [
          `Tìm ${roles.wolf.name} lúc trời sáng`,
          `Nói chuyện trực tiếp hoặc qua cuộc gọi riêng. Bạn có thể nói thật hoặc đánh lạc hướng. Hãy tìm người giữ lá ${roles.wolf.name} sau mọi lần đổi bài. Chủ phòng mở bỏ phiếu khi cả làng đã sẵn sàng.`,
        ],
        [
          "Bỏ phiếu kín",
          "Mỗi người chọn một người khác. Ai cùng dẫn đầu với ít nhất 2 phiếu đều bị loại. Nếu mỗi người chỉ có tối đa 1 phiếu thì không ai bị loại. Phe thắng được tính theo lá cuối đêm.",
        ],
      ].map(([head, desc], i) => (
        <section key={head} className="box stack">
          <div className="inline">
            <Art tile={12 + i} />
            <h2>
              {i + 1}. {head}
            </h2>
          </div>
          <p>{desc}</p>
        </section>
      ))}
      <section className="box stack">
        <h2>Ai thắng?</h2>
        <p>
          Dân làng thắng khi loại được ít nhất một {roles.wolf.name}. Nếu trong làng không có {roles.wolf.name},
          dân làng thắng khi không ai bị loại.
        </p>
        <p>
          {roles.wolf.name} và {roles.minion.name} thắng khi có {roles.wolf.name} trong làng, cả bầy
          sống sót và {roles.tanner.name} không thắng.
        </p>
        <p>
          {roles.tanner.name} thắng nếu bị loại, kể cả khi bị Thợ Săn kéo theo. Nếu có {roles.wolf.name} bị
          loại cùng, phe Dân cũng thắng.
        </p>
        <p>
          Chủ phòng có thể tạm dừng, chuyển quyền, hủy ván hoặc mời người chơi ra. Bài ở ghế trống được
          giữ nguyên và không tính thắng thua. Phiếu bầu cho ghế đó phải chọn lại. Nếu chỉ còn một người,
          cả phòng quay về sảnh.
        </p>
      </section>
      <h2>Thứ tự gọi đêm</h2>
      <p>{order.map((r) => roles[r].name).join(" → ")}</p>
      <h2 id="vai">12 vai trong làng</h2>
      <Handbook />
      <Link className="btn gold" href="/">
        Về làng
      </Link>
    </main>
  );
}
