import { pickRandom } from "./ids";
import type { Exchange, Participant } from "./types";

/**
 * Decide who `giver` gets when they open a box.
 *
 * Boxes are anonymous: the receiver is chosen when the box is opened, from the
 * people nobody has drawn yet. The choice must keep the rest of the draw
 * completable. Each giver can draw anyone except themselves, so by Hall's
 * theorem a valid matching of the remaining givers to the remaining receivers
 * always exists, except when one giver is left and the only receiver left is
 * that same person. That can only happen at the second-to-last pick. So if the
 * other remaining giver hasn't been drawn yet, the current giver must draw them.
 */
export function chooseReceiver(exchange: Exchange, giver: Participant): Participant {
  const { participants } = exchange;
  const drawn = new Set(participants.map((p) => p.receiverId).filter(Boolean));
  const remainingGivers = participants.filter((p) => p.receiverId === null);
  const available = participants.filter((p) => !drawn.has(p.id));

  let candidates = available.filter((p) => p.id !== giver.id);

  if (remainingGivers.length === 2) {
    const other = remainingGivers.find((p) => p.id !== giver.id)!;
    if (available.some((p) => p.id === other.id)) candidates = [other];
  }

  if (candidates.length === 0) {
    throw new Error("No valid receiver left. This should never happen.");
  }
  return pickRandom(candidates);
}
