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
  emptyCards: Record<string, Role>;
  final: Record<string, Role>;
  original: Record<string, Role>;
  center: Role[];
  votes: Record<string, string>;
  killed: string[];
  winners: string[];
  reason: string;
  log: string[];
};
export type Effect = {
  kind: "reveal" | "swap" | "recognize" | "copy" | "pass";
  targets: Member[];
  shown?: Record<string, Role>;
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
  privateRevision: number;
  paused: boolean;
  vacancies: Member[];
  effects?: Effect[];
  revote?: boolean;
  turn?: Role;
  ready: string[];
  voted: number;
  awaitingVotes?: string[];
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
    | "restore"
    | "sync"
    | "deck"
    | "resetDeck"
    | "kick"
    | "start"
    | "ready"
    | "act"
    | "finishTurn"
    | "pause"
    | "resume"
    | "cancelGame"
    | "transferHost"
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
