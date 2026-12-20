import Redis from "ioredis";

type MemoryEntry = { value: string; expiresAt: number };
const memoryCache = new Map<string, MemoryEntry>();

let redisClient: Redis | null = null;
let redisHealthy = false;

function getRedis(): Redis | null {
  if (!process.env.REDIS_URL) return null;
  if (!redisClient) {
    try {
      redisClient = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: 1000,
        lazyConnect: true,
      });
      redisClient.on("ready", () => {
        redisHealthy = true;
      });
      redisClient.on("error", () => {
        redisHealthy = false;
      });
      redisClient.connect().catch(() => {
        redisHealthy = false;
      });
    } catch {
      redisHealthy = false;
    }
  }
  return redisHealthy ? redisClient : null;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (client) {
    try {
      const raw = await client.get(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      // fall back to memory cache
    }
  }
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return JSON.parse(entry.value) as T;
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  const serialized = JSON.stringify(value);
  const client = getRedis();
  if (client) {
    try {
      await client.set(key, serialized, "EX", ttlSeconds);
      return;
    } catch {
      // fallback
    }
  }
  memoryCache.set(key, { value: serialized, expiresAt: Date.now() + ttlSeconds * 1000 });
}

export async function cacheDel(keyOrPrefix: string): Promise<void> {
  const client = getRedis();
  if (client) {
    try {
      if (keyOrPrefix.endsWith("*")) {
        const keys = await client.keys(keyOrPrefix);
        if (keys.length) await client.del(...keys);
      } else {
        await client.del(keyOrPrefix);
      }
    } catch {
      // ignore
    }
  }
  if (keyOrPrefix.endsWith("*")) {
    const prefix = keyOrPrefix.slice(0, -1);
    for (const k of memoryCache.keys()) {
      if (k.startsWith(prefix)) memoryCache.delete(k);
    }
  } else {
    memoryCache.delete(keyOrPrefix);
  }
}

export async function cached<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) return hit;
  const fresh = await loader();
  await cacheSet(key, fresh, ttlSeconds);
  return fresh;
}
