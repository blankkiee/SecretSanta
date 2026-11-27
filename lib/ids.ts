import { randomBytes, randomInt } from "node:crypto";

/** URL-safe random string with `bytes` bytes of entropy. */
export function randomId(bytes = 16): string {
  return randomBytes(bytes).toString("base64url");
}

export function pickRandom<T>(items: T[]): T {
  return items[randomInt(items.length)];
}
