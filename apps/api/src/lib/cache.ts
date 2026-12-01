interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export interface CacheStore {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown, ttlMs: number): Promise<void>;
}

export class MemoryCacheStore implements CacheStore {
  private readonly map = new Map<string, CacheEntry<unknown>>();
  private readonly maxEntries: number;

  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
  }

  get size(): number {
    return this.map.size;
  }

  get(key: string): Promise<unknown> {
    const entry = this.map.get(key);
    if (!entry) return Promise.resolve(undefined);
    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return Promise.resolve(undefined);
    }
    // Refresh insertion order for LRU eviction.
    this.map.delete(key);
    this.map.set(key, entry);
    return Promise.resolve(entry.value);
  }

  set(key: string, value: unknown, ttlMs: number): Promise<void> {
    const now = Date.now();
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxEntries) {
      this.pruneExpired(now);
      if (this.map.size >= this.maxEntries) {
        const oldestKey = this.map.keys().next().value;
        if (oldestKey !== undefined) {
          this.map.delete(oldestKey);
        }
      }
    }
    this.map.set(key, { value, expiresAt: now + ttlMs });
    return Promise.resolve();
  }

  private pruneExpired(now: number): void {
    for (const [k, entry] of this.map) {
      if (now > entry.expiresAt) {
        this.map.delete(k);
      }
    }
  }
}

/**
 * Optional Redis cache — falls back to memory when REDIS_URL is unset.
 * TODO: wire ioredis when REDIS_URL is provided.
 */
export function createCacheStore(redisUrl?: string): CacheStore {
  if (redisUrl) {
    // Placeholder: same in-memory until Redis dependency is added.
  }
  return new MemoryCacheStore();
}

export const CACHE_TTL_MS = {
  snapshot: 10 * 60 * 1000,
  geocode: 30 * 60 * 1000,
  daily: 60 * 60 * 1000,
} as const;
