import type { Role } from "../types/game";

export const teams = {
  village: "Phe Dân",
  wolves: "Phe Sói",
  solo: "Độc lập",
  copy: "Theo vai sao chép",
};
const make = (name: string, tile: number, team: keyof typeof teams, skill: string, example: string) => ({
  name,
  tile,
  team,
  skill,
  example,
});

export const roles = {
  copy: make(
    "Người Song Trùng",
    11,
    "copy",
    "Xem bài một người khác và nhận vai đó. Làm theo hướng dẫn ngay khi sao chép. Vai mới đi theo lá Song Trùng nếu lá bị tráo.",
    "Nếu sao chép Tiên Tri, bạn soi ngay trong lượt này. Nếu sao chép Sói, bạn thức cùng bầy Sói.",
  ),
  wolf: make(
    "Ma Sói",
    0,
    "wolves",
    "Nhận diện những Sói khác. Nếu chỉ mình bạn thức, bạn được xem một lá giữa bàn.",
    "Khi thấy lá Dân Làng ở giữa, bạn có thể giả làm Dân Làng lúc tranh luận.",
  ),
  minion: make(
    "Tay Sai",
    1,
    "wolves",
    "Bạn biết những ai thức cùng bầy Sói. Sói không biết bạn. Hãy đánh lạc hướng cả làng.",
    "Nếu bạn bị loại thay cho Sói, bạn vẫn thắng cùng bầy Sói.",
  ),
  mason: make(
    "Hội Tam Điểm",
    2,
    "village",
    "Nhìn xem ai thức cùng mình. Hai lá Hội Tam Điểm luôn được đưa vào bộ bài cùng nhau.",
    "Nếu không thấy đồng đội, lá còn lại có thể nằm giữa bàn.",
  ),
  seer: make(
    "Tiên Tri",
    3,
    "village",
    "Xem bài của một người khác hoặc hai lá khác nhau giữa bàn. Không được đổi bài.",
    "Bạn thấy Nam là Sói lúc soi. Sau đó Nam vẫn có thể bị đổi bài.",
  ),
  robber: make(
    "Đạo Tặc",
    4,
    "village",
    "Bạn có thể đổi bài với một người khác rồi xem lá vừa lấy. Không thực hiện kỹ năng của lá mới.",
    "Lấy bài Sói của Lan thì bạn có thể phải giúp Sói thắng.",
  ),
  trouble: make(
    "Kẻ Gây Rối",
    5,
    "village",
    "Bạn có thể tráo bài của hai người khác. Bạn không được xem hai lá này.",
    "Nếu vừa đổi bài An và Hà, hãy hỏi cả hai đã thấy gì trước khi tiết lộ.",
  ),
  drunk: make(
    "Say Rượu",
    6,
    "village",
    "Bắt buộc đổi bài của mình với một lá giữa bàn. Bạn không được xem bài mới.",
    "Nếu đổi với lá Sói, bạn có thể thành Sói mà không hề biết.",
  ),
  awake: make(
    "Mất Ngủ",
    7,
    "village",
    "Cuối đêm bạn được nhìn lại lá bài trước mặt để biết vai hiện tại của mình.",
    "Nếu thấy lá Đạo Tặc, rất có thể bạn đã bị lấy bài trong đêm.",
  ),
  villager: make(
    "Dân Làng",
    8,
    "village",
    "Bạn ngủ suốt đêm. Ban ngày hãy đối chiếu lời khai của mọi người.",
    "Hỏi ai đã đổi bài, rồi xếp các hành động theo thứ tự để tìm Sói.",
  ),
  hunter: make(
    "Thợ Săn",
    9,
    "village",
    "Bạn ngủ suốt đêm. Nếu bị loại khi đang giữ lá này, người bạn bỏ phiếu cũng bị loại.",
    "Bạn chọn Bình. Nếu bạn bị loại, Bình cũng bị loại dù chỉ có một phiếu.",
  ),
  tanner: make(
    "Thợ Thuộc Da",
    10,
    "solo",
    "Bạn ngủ suốt đêm. Hãy khiến cả làng nghi ngờ mình mà đừng để lộ mục đích.",
    "Bạn có thể nhận mình đã đổi bài rồi cố ý kể sai một chi tiết.",
  ),
};
export const goals = {
  village: "Loại được ít nhất một Sói, hoặc không ai bị loại khi cả làng không có Sói.",
  wolves: "Có Sói trong làng và không Sói nào bị loại.",
  solo: "Chính bạn bị loại. Bạn có thể cùng thắng với phe khác.",
  copy: "Thắng theo vai đã sao chép. Khi bị đổi bài, thắng theo lá cuối cùng.",
};
export const allRoles = Object.keys(roles) as Role[];
export const order = allRoles.slice(0, 9);
export function preset(n: number): Role[] {
  const base: Role[] = ["wolf", "wolf", "seer", "robber", "trouble"];
  if (n < 6)
    return [
      ...base,
      ...(n >= 5 ? ["minion" as const] : []),
      ...(n >= 4 ? ["drunk" as const] : []),
      "villager",
    ];
  const more: Role[] = [
    "awake",
    "hunter",
    "wolf",
    "villager",
    "tanner",
    "villager",
    "wolf",
    "copy",
    "villager",
  ];
  return [...base, "minion", "mason", "mason", "drunk", ...more.slice(0, n - 6)];
}
export function maxCards(role: Role) {
  return role === "villager" ? 18 : role === "wolf" ? 4 : role === "mason" ? 2 : 1;
}
export function deckIssue(deck: Role[], n: number) {
  if (n < 3) return "Cần ít nhất 3 người";
  const diff = n + 3 - deck.length;
  if (diff) return diff > 0 ? "Chọn thêm " + diff + " lá" : "Bỏ bớt " + -diff + " lá";
  if (!deck.includes("wolf")) return "Cần ít nhất 1 lá Ma Sói";
  if (deck.filter((r) => r === "mason").length === 1) return "Cần đủ cặp Hội Tam Điểm";
  return "";
}
export const phases = {
  lobby: "Phòng chờ",
  deal: "Nhận bài",
  night: "Ban đêm",
  day: "Thảo luận",
  vote: "Bỏ phiếu",
  result: "Kết quả",
};
