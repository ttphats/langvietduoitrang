import { MoonStar, Trophy, MessageCircle, ChevronDown } from "lucide-react";
import { roles, goals, advanced } from "@/lib/roles";
import type { Role } from "@/types/game";

export function Instructions({ role }: { role: Role }) {
  const r = roles[role];
  const canChangeTeam = ["drunk", "robber", "awake"].includes(role);
  return (
    <section className="lesson">
      <div className="nightLesson">
        <h3><MoonStar aria-hidden /> Đêm nay bạn làm gì?</h3>
        <p>{r.skill}</p>
      </div>
      <div className="winLesson">
        <h3><Trophy aria-hidden /> Bạn thắng khi nào?</h3>
        <p>
          {canChangeTeam
            ? "Bạn thắng theo lá cuối đêm. Nếu vẫn ở phe Dân, hãy cùng làng loại ít nhất một Lang Nhân."
            : goals[r.team]}
        </p>
      </div>
      <div className="example">
        <h3><MessageCircle aria-hidden /> Ví dụ thực tế</h3>
        <p>{r.example}</p>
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
