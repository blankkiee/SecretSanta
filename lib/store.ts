import { Redis } from "@upstash/redis";
import type { Exchange } from "./types";

/**
 * Storage layer.
 *
 * On Vercel, connect an Upstash Redis database from the Marketplace. It sets
 * KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL /
 * UPSTASH_REDIS_REST_TOKEN). Without those vars, data is kept in memory, which
 * is fine for local development but is lost on restart.
 */

const TTL_SECONDS = 60 * 60 * 24 * 180; // keep exchanges for ~6 months
const LOCK_MS = 5000;

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

export const usingMemoryStore = redis === null;

const memory: Map<string, Exchange> = ((globalThis as any).__santaStore ??= new Map());
const memoryLocks: Set<string> = ((globalThis as any).__santaLocks ??= new Set());

const key = (id: string) => `exchange:${id}`;

export async function getExchange(id: string): Promise<Exchange | null> {
  if (!redis) {
    const found = memory.get(id);
    return found ? structuredClone(found) : null;
  }
  return redis.get<Exchange>(key(id));
}

export async function saveExchange(exchange: Exchange): Promise<void> {
  if (!redis) {
    memory.set(exchange.id, structuredClone(exchange));
    return;
  }
  await redis.set(key(exchange.id), exchange, { ex: TTL_SECONDS });
}

/**
 * Run `fn` while holding a per-exchange lock, so two people opening boxes at
 * the same moment can't both draw the same person.
 */
export async function withLock<T>(id: string, fn: () => Promise<T>): Promise<T> {
  const lockKey = `lock:${id}`;
  const lockValue = crypto.randomUUID();
  const deadline = Date.now() + LOCK_MS;

  while (true) {
    const acquired = redis
      ? (await redis.set(lockKey, lockValue, { nx: true, px: LOCK_MS })) === "OK"
      : !memoryLocks.has(lockKey) && Boolean(memoryLocks.add(lockKey));
    if (acquired) break;
    if (Date.now() > deadline) throw new Error("Busy, please try again.");
    await new Promise((r) => setTimeout(r, 50 + Math.random() * 100));
  }

  try {
    return await fn();
  } finally {
    if (redis) {
      // Release only if we still own the lock.
      await redis.eval(
        `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`,
        [lockKey],
        [lockValue],
      );
    } else {
      memoryLocks.delete(lockKey);
    }
  }
}
