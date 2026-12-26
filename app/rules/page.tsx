import Link from "next/link";
import { Layers, Play, Trophy } from "lucide-react";
import { Handbook, Art } from "@/components/game/RoleCard";
import HomeLink from "@/components/ui/HomeLink";
import WakeGuide from "@/components/game/WakeGuide";
import "./rules.css";

const steps = [
  ["Nhận bài", "Mỗi người dùng một máy. Một người tạo phòng và mời bạn bằng mã phòng hoặc mã QR. Mỗi người nhận một lá, ba lá còn lại úp giữa bàn. Xem riêng vai của mình rồi bấm sẵn sàng."],
  ["Thức dậy trong đêm", "Điện thoại sẽ báo khi đến lượt bạn. Làm theo hướng dẫn rồi xác nhận để người tiếp theo được thức. Dù bị đổi bài, bạn vẫn làm nhiệm vụ của vai đã nhận lúc đầu."],
  ["Thảo luận ở sân đình", "Giữ bài úp và kể lại những gì bạn biết. Trao đổi trực tiếp hoặc qua cuộc gọi. Bạn có thể nói dối. Hãy hỏi ai đã tráo bài sau khi Thầy Bói soi. Chủ phòng mở bỏ phiếu khi cả làng đã bàn xong."],
  ["Bỏ phiếu kín", "Chọn một người khác rồi xác nhận. Phiếu đã gửi không sửa được. Người có nhiều phiếu nhất bị loại nếu nhận từ 2 phiếu. Nếu hòa ở mức này, tất cả những người dẫn đầu cùng bị loại. Nếu mỗi người nhận tối đa 1 phiếu, không ai bị loại."],
  ["Xem kết quả", "Khi đủ phiếu, cả làng cùng xem ai bị loại, ai thắng và những gì đã xảy ra trong đêm. Nếu Thợ Săn bị loại, người mà Thợ Săn bỏ phiếu cũng bị loại."],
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
                  <a className="wakeLink" href="#thu-tu">Xem thứ tự thức dậy và ví dụ ↓</a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="ruleBook" id="thu-tu">
        <h2>Thứ tự thức dậy</h2>
        <WakeGuide />
      </section>
      <section className="ruleBook winRules">
        <h2>Điều kiện thắng</h2>
        <p><strong>Lá bạn giữ lúc trời sáng</strong> quyết định bạn theo phe nào. Chỉ tính những lá còn trong tay người chơi.</p>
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
