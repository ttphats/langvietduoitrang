import { randomInt } from "node:crypto";
import type { Command, Role } from "../types/game";
import { applyCommand, type State } from "./gameEngine";

export { GameError, outcome, view, type State } from "./gameEngine";

// Only the server chooses the order of the cards in a real room.
function shuffle(cards: Role[]) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

export function change(old: State | null, uid: string, c: Command): State {
  return applyCommand(old, uid, c, shuffle);
}
