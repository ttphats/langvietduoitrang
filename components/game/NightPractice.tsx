"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { createPortal } from "react-dom";
import { MoonStar } from "lucide-react";
import type { Role } from "@/types/game";

const Practice = dynamic(() => import("./Practice"));

export function PracticeButton({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn gold" onClick={() => setOpen(true)}>
        <MoonStar aria-hidden /> Thử lượt đêm
      </button>
      {open && createPortal(
        <Practice initialRole={role} close={() => setOpen(false)} />,
        document.body,
      )}
    </>
  );
}
