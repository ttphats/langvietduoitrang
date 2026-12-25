import { Players } from "./PlayerCard";
import { Art } from "./RoleCard";
import { roles } from "@/lib/roles";
import type { Command, View } from "@/types/game";
export default function Day({
  v,
  run,
  offline,
}: {
  v: View;
  run: (c: Command) => void;
  offline: string[];
}) {
  return (
    <>
      <section className="box stack">
        <div className="inline">
          <Art tile={14} />
          <h2>Trời sáng rồi!</h2>
        </div>
        <p>
          Hãy nói chuyện trực tiếp hoặc qua cuộc gọi riêng. Ai đã xem bài? Ai đã tráo bài? Cùng tìm người
          đang giữ lá {roles.wolf.name}.
        </p>
        <aside>Phe của bạn được tính theo lá cuối đêm. Không được lật bài lúc này.</aside>
        <Players v={v} offline={offline} />
      </section>
      {v.host !== v.me ? (
        <p>Chủ phòng sẽ mở bỏ phiếu khi cả làng đã bàn xong.</p>
      ) : (
        <button
          className="btn"
          onClick={() => {
            if (confirm("Kết thúc thảo luận để mọi người bỏ phiếu ngay?")) run({ op: "skipDay" });
          }}
        >
          Bắt đầu bỏ phiếu
        </button>
      )}
    </>
  );
}
