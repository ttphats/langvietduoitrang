import { useState } from "react";
import { Crown, Pause, Play, UserMinus } from "lucide-react";
import type { Command, View } from "@/types/game";
import Modal from "../ui/Modal";

type Props = { v: View; run: (c: Command) => void; offline: string[]; disabled: boolean };
export default function HostControls({ v, run, offline, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const playing = v.phase !== "lobby";
  function execute(command: Command, message?: string) {
    if (message && !window.confirm(message)) return;
    setOpen(false);
    run(command);
  }
  return (
    <>
      <button className="icon" aria-label="Quản lý phòng" onClick={() => setOpen(true)}>
        <Crown />
      </button>
      {open && (
        <Modal title="Quản lý phòng" onClose={() => setOpen(false)}>
          <fieldset disabled={disabled} className="stack hostTools">
            {playing && (
              <button
                className="btn gold"
                onClick={() => execute({ op: v.paused ? "resume" : "pause" })}
              >
                {v.paused ? (
                  <>
                    <Play /> Tiếp tục ván
                  </>
                ) : (
                  <>
                    <Pause /> Tạm dừng ván
                  </>
                )}
              </button>
            )}
            <p>Chạm vương miện để chuyển quyền cho người đang kết nối.</p>
            {v.players
              .filter((p) => p.id !== v.me)
              .map(({ id, name }) => (
                <div className="row" key={id}>
                  <div>
                    <b>{name}</b>
                    <small>{offline.includes(id) ? "Mất kết nối" : "Đang kết nối"}</small>
                  </div>
                  <div className="inline">
                    <button
                      className="icon"
                      disabled={offline.includes(id)}
                      aria-label={"Chuyển quyền cho " + name}
                      onClick={() =>
                        execute(
                          { op: "transferHost", target: id },
                          "Chuyển quyền chủ phòng cho " + name + "?",
                        )
                      }
                    >
                      <Crown size={18} />
                    </button>
                    <button
                      className="icon"
                      aria-label={"Mời " + name + " ra khỏi phòng"}
                      onClick={() =>
                        execute(
                          { op: "kick", target: id },
                          "Mời " +
                            name +
                            " ra khỏi phòng? " +
                            (!playing
                              ? ""
                              : v.players.length === 2
                                ? "Chỉ còn bạn nên ván sẽ bị hủy."
                                : "Lá bài sẽ nằm ở ghế trống và không tính thắng thua."),
                        )
                      }
                    >
                      <UserMinus size={18} />
                    </button>
                  </div>
                </div>
              ))}
            {v.vacancies.length > 0 && (
              <small>Ghế trống · {v.vacancies.map((p) => p.name).join(", ")}</small>
            )}
            {playing && (
              <button
                className="btn"
                onClick={() =>
                  execute(
                    { op: "cancelGame" },
                    "Hủy ván và đưa mọi người về phòng chờ? Kết quả sẽ không được tính.",
                  )
                }
              >
                Hủy ván
              </button>
            )}
          </fieldset>
        </Modal>
      )}
    </>
  );
}
