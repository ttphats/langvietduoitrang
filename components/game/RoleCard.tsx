"use client";
import { MoonStar, Trophy, Lightbulb, ChevronDown } from "lucide-react";
import { useState } from "react";
import { allRoles, roles, goals, advanced } from "@/lib/roles";
import type { Role } from "@/types/game";
import { Face } from "./Face";
import { PracticeButton } from "./NightPractice";
import Modal from "../ui/Modal";
export function Art({ tile }: { tile: number }) {
  return (
    <span
      aria-hidden
      className="art"
      style={{
        backgroundPosition: ((tile % 4) * 100) / 3 + "% " + (Math.floor(tile / 4) * 100) / 3 + "%",
      }}
    />
  );
}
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
export function Guide({ role }: { role: Role }) {
  return (
    <div className="guide">
      <h2 className="sr">{roles[role].name}</h2>
      <Face role={role} large />
      <PracticeButton role={role} />
      <Instructions role={role} />
    </div>
  );
}
export function Handbook({ deck = allRoles }: { deck?: Role[] }) {
  const [selected, setSelected] = useState<Role>();
  return (
    <>
      <p className="hint">Chạm một lá để xem cách chơi và thử lượt đêm.</p>
      <div className="gallery">
        {allRoles
          .filter((r) => deck.includes(r))
          .map((role) => (
            <button key={role} onClick={() => setSelected(role)}>
              <Face role={role} />
            </button>
          ))}
      </div>
      {selected && (
        <Modal title="Cẩm nang vai" onClose={() => setSelected(undefined)}>
          <Guide role={selected} />
        </Modal>
      )}
    </>
  );
}
