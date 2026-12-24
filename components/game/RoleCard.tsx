"use client";
import { useState } from "react";
import { allRoles, roles, teams, goals } from "@/lib/roles";
import type { Role } from "@/types/game";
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
export function Face({ role, count, large = false }: { role: Role; count?: number; large?: boolean }) {
  const r = roles[role];
  return (
    <span className={"face " + r.team + (large ? " full" : "")}>
      <span
        className={"print " + role}
        aria-hidden
        style={
          role === "wolf"
            ? undefined
            : { backgroundPosition: ((r.tile % 4) * 100) / 3 + "% " + Math.floor(r.tile / 4) * 50 + "%" }
        }
      />
      <span className="caption">
        {large && <small>{teams[r.team]}</small>}
        <span className="cardName">{r.name}</span>
        {large && <span className="skill">{r.skill}</span>}
      </span>
      {!!count && <span className="stamp">×{count}</span>}
    </span>
  );
}
export function Guide({ role }: { role: Role }) {
  const r = roles[role];
  return (
    <div className="guide">
      <h2 className="sr">{r.name}</h2>
      <Face role={role} large />
      <details className="ink">
        <summary>Cách thắng &amp; ví dụ</summary>
        <p>{goals[r.team]}</p>
        <aside>{r.example}</aside>
      </details>
    </div>
  );
}
export function Handbook({ deck = allRoles }: { deck?: Role[] }) {
  const [selected, setSelected] = useState<Role>();
  return (
    <>
      <p className="hint">Chạm một lá để đọc cách chơi và điều kiện thắng.</p>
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
