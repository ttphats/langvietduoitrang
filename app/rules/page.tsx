import Link from "next/link";
import { Layers, MoonStar, Play, Trophy } from "lucide-react";
import { Handbook, Art } from "@/components/game/RoleCard";
import HomeLink from "@/components/ui/HomeLink";
import { order, roles } from "@/lib/roles";
import "./rules.css";

const steps = [
  ["Nhận bài", "Mỗi người dùng một máy. Một người tạo phòng và mời bạn bằng mã phòng hoặc mã QR. Mỗi người nhận một lá, ba lá còn lại úp giữa bàn. Xem riêng vai của mình rồi bấm sẵn sàng."],
  ["Thức dậy trong đêm", "Chỉ thức khi được gọi theo vai ban đầu. Làm theo hướng dẫn trên lá bài rồi xác nhận đã xem xong. Nếu làng đang ngủ, hãy chờ đến lượt mình hoặc chờ trời sáng."],
  ["Thảo luận ở sân đình", "Giữ bài úp và kể lại những gì bạn biết. Trao đổi trực tiếp hoặc qua cuộc gọi. Bạn có thể nói dối. Hãy hỏi ai đã tráo bài sau khi Thầy Bói soi. Chủ phòng mở bỏ phiếu khi cả làng đã bàn xong."],
  ["Bỏ phiếu kín", "Chọn một người khác rồi xác nhận. Phiếu đã gửi không sửa được. Người có nhiều phiếu nhất bị loại nếu nhận từ 2 phiếu. Nếu hòa ở mức này, tất cả những người dẫn đầu cùng bị loại. Nếu mỗi người nhận tối đa 1 phiếu, không ai bị loại."],
  ["Xem kết quả", "Nếu Thợ Săn bị loại, người Thợ Săn chọn cũng bị loại. Khi đủ phiếu, cả làng thấy bài của nhau, phe thắng và những lần đổi bài trong đêm."],
];

export default function Rules() {
  return (
    <main className="wrap stack manual">
      <div className="sky" aria-hidden />
      <header className="row">
        <HomeLink />
        <h1>Cách chơi</h1>
        <a href="#vai" className="text"><Layers size={18} aria-hidden /> 12 vai</a>
      </header>
      <section className="ruleCover">
        <small>Ma Sói 1 Đêm · 3–29 người</small>
        <h2>Làng Việt Dưới Trăng</h2>
        <p>Ai đang giữ lá Lang Nhân khi trời sáng? Hãy lần theo những lá bài đã đổi chủ.</p>
        <Link className="btn gold" href="/practice">
          <Play size={18} aria-hidden /> Chơi thử một ván
        </Link>
      </section>
      <section className="ruleBook">
        <h2>Một ván diễn ra thế nào?</h2>
        <ol className="roundSteps">
          {steps.map(([head, desc], i) => (
            <li key={head}>
              {i < 4 ? <Art tile={12 + i} /> : <Trophy aria-hidden />}
              <div>
                <h3>{i + 1}. {head}</h3>
                <p>{desc}</p>
                {i === 1 && (
                  <details>
                    <summary><MoonStar size={18} aria-hidden /> Thứ tự gọi đêm</summary>
                    <ol className="wakeOrder">
                      {order.map((role) => <li key={role}>{roles[role].name}</li>)}
                    </ol>
                    <p>Bỏ qua vai không có ai thức. Dân Làng, Thợ Săn và Kẻ Chán Đời ngủ suốt đêm.</p>
                  </details>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="ruleBook winRules">
        <h2>Điều kiện thắng</h2>
        <p>Tính theo <strong>lá cuối đêm</strong> của người chơi. Bỏ qua ba lá giữa bàn và các ghế trống.</p>
        <dl>
          <dt>Phe Dân</dt>
          <dd>Loại ít nhất một Lang Nhân. Nếu không có Lang Nhân trong làng, phe Dân thắng khi không ai bị loại.</dd>
          <dt>Lang Nhân và Tay Sai</dt>
          <dd>Có Lang Nhân trong làng, cả bầy sống sót và Kẻ Chán Đời không bị loại.</dd>
          <dt>Kẻ Chán Đời</dt>
          <dd>Thắng nếu bị loại, kể cả khi bị Thợ Săn kéo theo. Nếu Lang Nhân cũng bị loại, phe Dân cùng thắng.</dd>
        </dl>
        <details>
          <summary>Khi có người rời ván</summary>
          <p>Chủ phòng có thể tạm dừng, chuyển quyền, hủy ván hoặc mời người chơi ra. Bài ở ghế trống được giữ nguyên. Ai đã bầu cho ghế đó cần chọn lại. Nếu chỉ còn một người, phòng trở về sảnh.</p>
        </details>
      </section>
      <section id="vai" className="ruleBook stack">
        <h2>12 vai trong làng</h2>
        <Handbook allowPractice />
      </section>
    </main>
  );
}
