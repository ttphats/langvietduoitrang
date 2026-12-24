import type { Role } from "../types/game";

export const teams = {
  village: "Phe Dân",
  wolves: "Phe Ma Sói",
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
    "Bạn sẽ được thấy ai là Ma Sói. Ma Sói không biết bạn là đồng đội.",
    "Nếu cả làng nghi An là Sói, bạn có thể cố tình khiến mọi người nghi ngờ mình để cứu An.",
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
    "Kẻ Chán Đời",
    10,
    "solo",
    "Bạn ngủ suốt đêm. Khi trời sáng, hãy nghe xem làng đang nghi ai.",
    "Bạn có thể nhận mình đã đổi bài rồi cố ý kể sai một chi tiết.",
  ),
};
export const goals = {
  village: "Khi cả làng loại được ít nhất một Ma Sói.",
  wolves: `Khi có Sói trong làng và tất cả Sói sống sót, miễn là ${roles.tanner.name} không thắng.`,
  solo: "Khi chính bạn bị loại, kể cả khi bị Thợ Săn kéo theo.",
  copy: "Thắng theo vai đã sao chép. Khi bị đổi bài, thắng theo lá cuối cùng.",
};
export const mission: Record<Role, string> = {
  wolf: "Che giấu thân phận và giúp cả bầy sống sót.",
  minion: "Bảo vệ Ma Sói bằng cách đánh lạc hướng dân làng.",
  mason: "Tìm người cùng hội để cùng kiểm tra lời kể của cả làng.",
  seer: "Tìm manh mối về lá Sói rồi giúp cả làng ghép các lời kể.",
  robber: "Chọn xem có nên lấy bài của ai đó. Nhớ lá mới để biết mình theo phe nào.",
  trouble: "Làm xáo trộn vị trí các lá bài để thử lời khai của hai người.",
  drunk: "Hỏi xem ai đã soi bài giữa bàn để đoán vai mới của bạn.",
  awake: "Kiểm tra xem có ai tráo bài của bạn trong đêm.",
  villager: "Lắng nghe, tìm điểm mâu thuẫn và cùng làng tìm Sói.",
  hunter: "Nhắm đúng Sói khi bỏ phiếu vì bạn có thể kéo người đó theo.",
  tanner: "Làm cho mọi người nghi ngờ và bỏ phiếu loại bạn.",
  copy: "Mượn vai của một người khác. Từ đó bạn có cùng mục tiêu với vai vừa thấy.",
};
export const advanced: Record<Role, string> = {
  wolf: "Chỉ những người thức cùng bầy mới nhận ra nhau. Bạn không biết ai là Tay Sai.",
  minion:
    "Bạn không phải Sói. Nếu Sói còn sống, bạn có thể hy sinh để cứu bầy. Nếu không có Sói trong làng, bạn không thắng.",
  mason: "Hai lá luôn đi thành cặp trong bộ bài. Người Song Trùng sao chép vai này cũng thức cùng hội.",
  seer: "Bạn chỉ biết lá tại lúc soi. Hãy hỏi Đạo Tặc và Kẻ Gây Rối xem sau đó bài đi đâu.",
  robber: "Nếu bỏ qua, bài vẫn ở chỗ cũ. Nếu lấy lá Sói, hãy bảo vệ bầy Sói trừ khi bạn lại bị đổi bài.",
  trouble: "Bạn có thể giữ nguyên hai lá. Nếu chỉ còn một người khác trong ván, hãy chọn không tráo.",
  drunk: "Bạn không được bỏ lượt. Nếu đổi trúng lá Sói, bạn có thể trở thành Sói duy nhất.",
  awake:
    "Nếu nhìn thấy lá Song Trùng, bạn theo phe mà lá đó đã sao chép. Bạn không được xem lại lượt sao chép.",
  villager: "Nếu ai đó lấy bài của bạn, vai mới có thể đưa bạn sang phe khác dù bạn đã ngủ cả đêm.",
  hunter:
    "Nếu bạn bị loại, người bạn bỏ phiếu cũng bị loại. Quyền này thuộc người giữ lá Thợ Săn cuối đêm.",
  tanner:
    "Nếu Sói cũng bị loại, bạn cùng thắng với phe Dân. Phe Ma Sói và Tay Sai luôn thua khi bạn thắng.",
  copy: "Tiên Tri, Đạo Tặc, Kẻ Gây Rối, Say Rượu và Tay Sai dùng khả năng ngay. Sói, Hội Tam Điểm và Mất Ngủ chờ đúng lượt. Vai sao chép đi theo lá Song Trùng.",
};
export const allRoles = Object.keys(roles) as Role[];
export const order: Role[] = [
  "copy",
  "wolf",
  "minion",
  "mason",
  "seer",
  "robber",
  "trouble",
  "drunk",
  "awake",
];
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
