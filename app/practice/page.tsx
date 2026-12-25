"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { allRoles } from "@/lib/roles";
import Practice from "@/components/game/Practice";

function Table() {
  const role = useSearchParams().get("role");
  const selected = allRoles.find((r) => r === role) ?? "seer";
  return <Practice initialRole={selected} key={selected} />;
}

export default function Page() {
  return (
    <Suspense>
      <Table />
    </Suspense>
  );
}
