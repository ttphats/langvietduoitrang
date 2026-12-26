import type { Role } from "../types/game";

export const teams = {
  village: "Phe Dân",
  wolves: "Phe Lang Nhân",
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
    "Sao chép Thầy Bói thì bạn soi ngay trong lượt này. Sao chép Lang Nhân thì bạn thức cùng bầy.",
  ),
  wolf: make(
    "Lang Nhân",
    0,
    "wolves",
    "Các Lang Nhân chỉ nhận mặt nhau. Nếu là Lang Nhân duy nhất, bạn phải xem đúng một lá giữa bàn.",
    "Khi thấy lá Dân Làng ở giữa, bạn có thể giả làm Dân Làng lúc tranh luận.",
  ),
  minion: make(
    "Tay Sai",
    1,
    "wolves",
    "Bạn biết ai là Lang Nhân, nhưng cả bầy không biết bạn là đồng đội.",
    "Nếu cả làng nghi An là Lang Nhân, bạn có thể cố tình khiến mọi người nghi ngờ mình để cứu An.",
  ),
  mason: make(
    "Huynh Đệ",
    2,
    "village",
    "Nhìn xem ai là huynh đệ của mình. Hai lá Huynh Đệ luôn đi thành cặp trong bộ bài.",
    "Nếu không thấy đồng đội, lá còn lại có thể nằm giữa bàn.",
  ),
  seer: make(
    "Thầy Bói",
    3,
    "village",
    "Xem bài của một người khác hoặc hai lá khác nhau giữa bàn. Không được đổi bài.",
    "Bạn soi thấy Nam giữ lá Lang Nhân. Đến sáng, lá ấy có thể đã sang tay người khác.",
  ),
  robber: make(
    "Đạo Chích",
    4,
    "village",
    "Bạn có thể đổi bài với một người khác rồi xem lá vừa lấy. Bạn không được dùng kỹ năng của lá mới.",
    "Nếu ăn trộm lá Lang Nhân của Lan và giữ đến sáng, bạn phải giúp cả bầy sống sót.",
  ),
  trouble: make(
    "Tráo Chủ",
    5,
    "village",
    "Chọn hai người khác để tráo bài cho nhau, hoặc chọn “Không tráo bài”. Bạn không được xem hai lá ấy.",
    "Bạn tráo bài của An và Hà. Nếu An giữ lá Lang Nhân ngay trước đó, giờ Hà giữ lá ấy.",
  ),
  drunk: make(
    "Bợm Rượu",
    6,
    "village",
    "Bạn phải đổi lá của mình với một lá giữa bàn. Bạn không được xem lá vừa lấy.",
    "Bạn có thể đổi trúng lá Lang Nhân mà chẳng hay biết.",
  ),
  awake: make(
    "Mất Ngủ",
    7,
    "village",
    "Cuối đêm bạn được nhìn lại lá bài trước mặt để biết vai hiện tại của mình.",
    "Nếu thấy lá Đạo Chích, rất có thể bạn đã bị lấy bài trong đêm.",
  ),
  villager: make(
    "Dân Làng",
    8,
    "village",
    "Bạn ngủ suốt đêm. Khi trời sáng, hãy nghe xem lời kể của mọi người có khớp nhau không.",
    "Hỏi ai đã đổi bài, rồi xếp các hành động theo thứ tự để tìm Lang Nhân.",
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
  village: "Phe Dân thắng nếu loại được ít nhất một Lang Nhân.",
  wolves: `Phải có ít nhất một Lang Nhân trong làng. Bạn thắng nếu cả bầy sống sót và ${roles.tanner.name} không bị loại.`,
  solo: "Bạn thắng nếu bị loại, kể cả khi bị Thợ Săn kéo theo.",
  copy: "Thắng theo vai đã sao chép. Khi bị đổi bài, thắng theo lá cuối cùng.",
};
export const mission: Record<Role, string> = {
  wolf: "Che giấu thân phận và giúp cả bầy sống sót.",
  minion: "Bảo vệ Lang Nhân bằng cách đánh lạc hướng dân làng.",
  mason: "Nhận mặt huynh đệ, cùng nhau đối chiếu lời kể của dân làng.",
  seer: "Soi bài để giúp làng lần ra dấu vết của Lang Nhân.",
  robber: "Nếu ăn trộm, hãy nhớ lá vừa lấy để biết mình theo phe nào.",
  trouble: "Nếu tráo bài, hãy nhớ tên hai người để đối chiếu lời kể khi trời sáng.",
  drunk: "Hỏi xem ai đã soi bài giữa bàn để đoán mình vừa đổi được lá gì.",
  awake: "Kiểm tra xem có ai tráo bài của bạn trong đêm.",
  villager: "Lắng nghe, tìm điểm mâu thuẫn và cùng làng tìm Lang Nhân.",
  hunter: "Nhắm đúng Lang Nhân khi bỏ phiếu vì bạn có thể kéo người đó theo.",
  tanner: "Làm cho mọi người nghi ngờ và bỏ phiếu loại bạn.",
  copy: "Mượn vai của một người khác. Từ đó bạn có cùng mục tiêu với vai vừa thấy.",
};
export const advanced: Record<Role, string> = {
  wolf: "Chỉ những người thức cùng bầy mới nhận ra nhau. Bạn không biết ai là Tay Sai.",
  minion:
    "Bạn có thể hy sinh để cứu cả bầy. Nếu không có Lang Nhân trong làng, một mình Tay Sai không thể thắng.",
  mason: "Nếu Người Song Trùng sao chép vai Huynh Đệ, người đó cũng thức cùng hai anh em.",
  seer: "Bạn chỉ biết lá bài lúc soi. Hãy hỏi Đạo Chích và Tráo Chủ xem sau đó bài đi đâu.",
  robber: "Nếu không ra tay, bài vẫn ở chỗ cũ. Nếu ăn trộm lá Lang Nhân, hãy bảo vệ cả bầy trừ khi bạn lại bị đổi bài.",
  trouble: "Bạn không thể tráo lá của mình. Nếu chỉ còn một người khác, hãy chọn “Không tráo bài”.",
  drunk: "Bạn không được bỏ lượt. Sau khi đổi bài, bạn có thể là Lang Nhân duy nhất trong làng.",
  awake:
    "Nếu nhìn thấy lá Song Trùng, bạn theo phe mà lá đó đã sao chép. Bạn không được xem lại lượt sao chép.",
  villager: "Nếu ai đó lấy bài của bạn, vai mới có thể đưa bạn sang phe khác dù bạn đã ngủ cả đêm.",
  hunter:
    "Nếu bạn bị loại, người bạn bỏ phiếu cũng bị loại. Quyền này thuộc người giữ lá Thợ Săn cuối đêm.",
  tanner:
    "Nếu Lang Nhân cũng bị loại, bạn cùng thắng với phe Dân. Lang Nhân và Tay Sai luôn thua khi bạn thắng.",
  copy: "Thầy Bói, Đạo Chích, Tráo Chủ, Bợm Rượu và Tay Sai dùng khả năng ngay. Lang Nhân, Huynh Đệ và Mất Ngủ chờ đúng lượt. Vai sao chép đi theo lá Song Trùng.",
};
export const allRoles = Object.keys(roles) as Role[];
export const maxPlayers = 29;
export const maxDeckCards = maxPlayers + 3;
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
  return [
    ...base,
    "minion",
    "mason",
    "mason",
    "drunk",
    ...more.slice(0, n - 6),
    ...Array.from({ length: Math.max(0, n - 15) }, () => "villager" as const),
  ];
}
export function maxCards(role: Role) {
  return role === "villager" ? maxDeckCards : role === "wolf" ? 4 : role === "mason" ? 2 : 1;
}
export function deckIssue(deck: Role[], n: number) {
  if (n < 3) return "Cần ít nhất 3 người";
  const diff = n + 3 - deck.length;
  if (diff) return diff > 0 ? "Chọn thêm " + diff + " lá" : "Bỏ bớt " + -diff + " lá";
  if (!deck.includes("wolf")) return `Cần ít nhất 1 lá ${roles.wolf.name}`;
  if (deck.filter((r) => r === "mason").length === 1) return `Cần đủ cặp ${roles.mason.name}`;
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
