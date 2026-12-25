"use client";
import { Instructions } from "./Instructions";
import { useState } from "react";
import { allRoles, roles } from "@/lib/roles";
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
export function Guide({ role, allowPractice = false }: { role: Role; allowPractice?: boolean }) {
  return (
    <div className="guide">
      <h2 className="sr">{roles[role].name}</h2>
      <div className="cardSpace"><Face role={role} large /></div>
      <Instructions role={role}>
        {allowPractice && <PracticeButton role={role} />}
      </Instructions>
    </div>
  );
}
export function Handbook({ deck = allRoles, allowPractice = false }: { deck?: Role[]; allowPractice?: boolean }) {
  const [selected, setSelected] = useState<Role>();
  return (
    <>
      <p className="hint">Chạm một lá để xem hướng dẫn{allowPractice && " và chơi thử đến hết ván"}.</p>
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
          <Guide role={selected} allowPractice={allowPractice} />
        </Modal>
      )}
    </>
  );
}
