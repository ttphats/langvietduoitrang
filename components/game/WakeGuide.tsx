"use client";

import { useMemo, useState } from "react";
import { order, roles } from "@/lib/roles";
import { wakeExample } from "@/lib/nightPractice";
import { Face } from "./Face";
import type { Role } from "@/types/game";

const actions: Partial<Record<Role, string>> = {
  copy: "Xem lá của một người và nhận vai đó. Nếu sao chép Thầy Bói, Đạo Chích, Tráo Chủ, Bợm Rượu hoặc Tay Sai, bạn dùng kỹ năng ngay.",
  wolf: "Các Lang Nhân nhận mặt nhau. Lang Nhân đơn độc phải xem đúng một lá giữa bàn.",
  minion: "Biết ai đã thức cùng bầy Lang Nhân. Bầy sói không được biết ai là Tay Sai.",
  mason: "Các Huynh Đệ nhận mặt nhau. Nếu chỉ mình bạn thức, lá còn lại có thể nằm giữa bàn.",
  seer: "Có thể xem bài của một người khác hoặc hai lá giữa bàn. Bạn chỉ biết lá bài tại thời điểm xem.",
  robber: "Có thể đổi bài với một người khác rồi xem lá vừa lấy. Bạn không dùng kỹ năng của lá mới.",
  trouble: "Có thể tráo bài của hai người khác mà không xem. Nếu Đạo Chích vừa lấy lá Lang Nhân, lá đó có thể lại đổi chủ.",
  drunk: "Phải đổi lá của mình với một lá giữa bàn mà không được xem. Lá Lang Nhân có thể đi vào hoặc ra khỏi làng ở lượt này.",
  awake: "Xem lại bài của mình sau mọi lần đổi. Đây chính là lá quyết định phe của bạn khi trời sáng.",
};

function Example() {
  const [swap, setSwap] = useState(true);
  const [step, setStep] = useState(0);
  const { turns, result } = useMemo(() => wakeExample(swap), [swap]);
  const { id, role, cards } = turns[step];
  const villageWon = result.winners.includes("Phước");
  const story: Record<string, string> = {
    Bình: "Bình là Lang Nhân duy nhất. Bình lật lá bên trái giữa bàn, thấy Dân Làng rồi ngủ tiếp.",
    Phước: "Phước soi Bình và thấy Lang Nhân. Nếu Phước kể lại điều này vào buổi sáng thì Phước nói thật, dù sau đó lá bài có thể đổi chủ.",
    Lan: "Lan lấy lá Lang Nhân của Bình và để lại lá Đạo Chích. Lan biết mình vừa lấy lá gì. Bình đang ngủ nên không biết bài đã đổi.",
    An: swap ? "An tráo bài của Lan và Mai mà không xem. Lá Lang Nhân từ Lan sang Mai. Lan vẫn tưởng mình là Lang Nhân."
      : "An chọn không tráo bài. Lan vẫn giữ lá Lang Nhân vừa lấy của Bình.",
    Mai: swap ? "Mai vẫn thức vì ban đầu nhận lá Mất Ngủ. Mai thấy lá Lang Nhân trước mặt mình và giờ phải giúp phe Lang Nhân thắng."
      : "Mai xem lại bài và vẫn thấy Mất Ngủ. Lan mới là người giữ lá Lang Nhân.",
  };
  return (
    <div className="wakeExample">
      <p>Chạm từng tên theo thứ tự 1–5 để theo dõi lá Lang Nhân. Đây là ván minh họa, cả ba lá đều được lật để bạn dễ theo dõi.</p>
      <div className="wakeSteps" role="group" aria-label="Chọn lượt trong ví dụ">
        {turns.map((turn, i) => (
          <button type="button" key={turn.id} aria-pressed={step === i} onClick={() => setStep(i)}>
            {i + 1}<span>{turn.id}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h3>{id} · {roles[role].name}</h3>
        <p>{story[id]}</p>
        <div className="wakeCards" aria-label="Bài sau lượt này">
          {["Bình", "Lan", "Mai"].map((name) => (
            <div key={name}>
              <strong>{name}</strong>
              <Face role={cards[name]} />
            </div>
          ))}
        </div>
      </div>
      <strong>An là Tráo Chủ. Nếu An chọn cách khác thì sao?</strong>
      <div className="wakeChoices" role="group" aria-label="Lựa chọn của An">
        {[true, false].map((choice) => (
          <button type="button" key={String(choice)} aria-pressed={choice === swap} onClick={() => {
            setSwap(choice);
            setStep(Math.max(3, step));
          }}>{choice ? "Tráo bài của Lan và Mai" : "Không tráo bài"}</button>
        ))}
      </div>
      <div className="wakeOutcome" aria-live="polite">
        <strong>Giả sử Mai bị loại với 4 phiếu</strong>
        <p>{villageWon
          ? "Phe Dân thắng. An đã tráo bài nên Mai giữ lá Lang Nhân khi trời sáng."
          : "Phe Lang Nhân thắng. An không tráo bài nên Mai vẫn là Mất Ngủ, còn Lan giữ lá Lang Nhân và sống sót."}</p>
        <p>Thử đổi lựa chọn của An ở trên. Phiếu bầu vẫn như cũ, nhưng phe thắng sẽ đổi.</p>
      </div>
    </div>
  );
}

export default function WakeGuide() {
  const [example, setExample] = useState(false);
  return (
    <div className="wakeGuide">
      <p><strong>Lá ban đầu</strong> quyết định khi nào bạn thức. <strong>Lá cuối đêm</strong> quyết định bạn thắng cùng phe nào.</p>
      <div className="wakeChoices" role="group" aria-label="Hướng dẫn ban đêm">
        <button type="button" aria-pressed={!example} onClick={() => setExample(false)}>Thứ tự các vai</button>
        <button type="button" aria-pressed={example} onClick={() => setExample(true)}>Ví dụ đổi bài</button>
      </div>
      {example ? <Example /> : (
        <>
          <p>Các vai thức theo thứ tự dưới đây. Những người cùng vai thức cùng lúc. Nếu không ai giữ vai đó lúc chia bài, lượt ấy sẽ được bỏ qua.</p>
          <p>Ví dụ, nếu Thầy Bói thấy Bình là Lang Nhân, hãy hỏi tiếp Đạo Chích và Tráo Chủ xem ai đã đổi bài của Bình sau đó.</p>
          <ol className="wakeOrder">
            {order.map((role) => (
              <li key={role}>
                <strong>{roles[role].name}</strong>
                <p>{actions[role]}</p>
              </li>
            ))}
          </ol>
          <p><strong>Ngủ đến sáng</strong> · Dân Làng, Thợ Săn và Kẻ Chán Đời không có lượt ban đêm.</p>
          <p><strong>Riêng Người Song Trùng</strong> · Nếu sao chép Lang Nhân, Huynh Đệ hoặc Mất Ngủ, bạn thức thêm lần nữa cùng vai đó. Nếu sao chép vai ngủ đến sáng, bạn cũng ngủ tiếp. Khi lá Song Trùng bị tráo, vai đã sao chép đi theo lá ấy.</p>
        </>
      )}
    </div>
  );
}
