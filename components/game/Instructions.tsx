import { MoonStar, Trophy, Lightbulb, ChevronDown } from "lucide-react";
import { roles, goals, advanced } from "@/lib/roles";
import type { Role } from "@/types/game";

export function Instructions({ role }: { role: Role }) {
  const r = roles[role];
  return (
    <section className="lesson">
      <div className="lessonItem">
        <MoonStar aria-hidden />
        <div>
          <h3>Đêm nay bạn làm gì?</h3>
          <p>{r.skill}</p>
        </div>
      </div>
      <div className="lessonItem">
        <Trophy aria-hidden />
        <div>
          <h3>Bạn thắng khi nào?</h3>
          <p>
            {r.team === "village" && ["drunk", "robber", "awake"].includes(role)
              ? `Nếu cuối đêm bạn ở phe Dân, hãy cùng làng loại ít nhất một ${roles.wolf.name}. Nếu đã đổi phe, bạn thắng theo lá mới.`
              : goals[r.team]}
          </p>
        </div>
      </div>
      <div className="lessonItem example">
        <Lightbulb aria-hidden />
        <div>
          <h3>Ví dụ thực tế</h3>
          <p>{r.example}</p>
        </div>
      </div>
      <details>
        <summary>
          Xem thêm <ChevronDown size={18} aria-hidden />
        </summary>
        <p>{advanced[role]}</p>
        {r.team === "village" && (
          <p>Nếu không có {roles.wolf.name} trong làng, phe Dân thắng khi không ai bị loại.</p>
        )}
        <p>Phe của bạn được tính theo lá cuối đêm. Lá ở giữa bàn và ghế trống không tính thắng thua.</p>
      </details>
    </section>
  );
}
