import { MoonStar } from "lucide-react";

export function NightWaiting() {
  return (
    <div className="sleeping center stack" role="status">
      <MoonStar size={42} />
      <h2>Làng đang ngủ…</h2>
    </div>
  );
}
