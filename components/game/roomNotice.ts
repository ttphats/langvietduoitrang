import type { Command, View } from "@/types/game";
import type { NoticeText } from "../ui/Notice";

export function roomNotice(v: View, command: Command): NoticeText | undefined {
  const name = v.players.find((player) => player.id === command.target)?.name;
  switch (command.op) {
    case "leave":
      return v.host === v.me && v.phase === "lobby"
        ? { title: "Đóng phòng " + v.code + "?", detail: "Bạn là chủ phòng. Khi bạn rời đi, phòng sẽ đóng và mọi người sẽ về trang chủ.", action: "Đóng phòng" }
        : { title: "Rời phòng " + v.code + "?", detail: "Bạn sẽ rời chỗ và trở về trang chủ.", action: "Rời phòng" };
    case "cancelGame":
      return { title: "Hủy ván này?", detail: "Cả làng sẽ về phòng chờ. Kết quả ván này sẽ không được tính.", action: "Hủy ván" };
    case "skipDay":
      return { title: "Kết thúc thảo luận?", detail: "Cả làng sẽ chuyển sang bỏ phiếu ngay.", action: "Mở bỏ phiếu" };
    case "transferHost":
      return { title: "Chuyển quyền chủ phòng?", detail: name + " sẽ thay bạn quản lý phòng và điều hành ván chơi.", action: "Chuyển quyền" };
    case "kick":
      return {
        title: "Mời " + name + " ra khỏi phòng?",
        detail: v.phase === "lobby" ? "Chỗ này sẽ dành cho người chơi khác."
          : v.players.length === 2 ? "Phòng chỉ còn bạn nên ván chơi sẽ bị hủy."
          : "Lá bài sẽ nằm ở ghế trống và không tính thắng thua.",
        action: "Mời ra",
      };
  }
}
