export type Role =
  | "wolf"
  | "minion"
  | "mason"
  | "seer"
  | "robber"
  | "trouble"
  | "drunk"
  | "awake"
  | "villager"
  | "hunter"
  | "tanner"
  | "copy";
export type Phase = "lobby" | "deal" | "night" | "day" | "vote" | "result";
export type Member = { id: string; name: string };
export type Result = {
  players: Member[];
  final: Record<string, Role>;
  original: Record<string, Role>;
  center: Role[];
  votes: Record<string, string>;
  killed: string[];
  winners: string[];
  reason: string;
  log: string[];
};
export type View = {
  code: string;
  me: string;
  host: string;
  players: Member[];
  deck: Role[];
  auto: boolean;
  phase: Phase;
  round: number;
  revision: number;
  until: number;
  turn?: Role;
  ready: string[];
  voted: number;
  vote?: string;
  result?: Result;
  mine?: Role;
  action?: Role;
  note?: string;
  copied?: Role;
};
export type Command = {
  op:
    | "create"
    | "join"
    | "sync"
    | "deck"
    | "resetDeck"
    | "kick"
    | "start"
    | "ready"
    | "act"
    | "advance"
    | "skipDay"
    | "vote"
    | "again"
    | "leave"
    | "claim";
  code?: string;
  name?: string;
  deck?: Role[];
  target?: string;
  choices?: string[];
  round?: number;
  phase?: Phase;
  turn?: Role;
  action?: Role;
  revision?: number;
};
