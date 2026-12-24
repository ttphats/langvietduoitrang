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
          "Chỉ thao tác khi được gọi. Bạn thức theo vai ban đầu. Lượt nào trong bộ bài cũng được gọi, kể cả khi lá đó nằm giữa bàn.",
        ],
        [
          "Tìm Sói lúc trời sáng",
          "Nói chuyện trực tiếp hoặc qua cuộc gọi riêng trong 5 phút. Bạn có thể nói thật hoặc đánh lạc hướng. Hãy tìm người đang giữ lá Sói sau mọi lần đổi bài.",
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
