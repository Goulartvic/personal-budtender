export const REFERENCE_HOUR_MS = 60 * 60 * 1000;
export const REFERENCE_DAY_MS = 24 * REFERENCE_HOUR_MS;

export type ReferenceClock = {
  now(): number;
};

export const systemClock: ReferenceClock = {
  now: () => Date.now(),
};

type Entry = {
  value: unknown;
  expiresAt: number;
};

export type ReferenceCache = {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T, intervalMs: number): void;
  expiry(key: string): number | undefined;
};

export function createReferenceCache(clock: ReferenceClock): ReferenceCache {
  const entries = new Map<string, Entry>();

  return {
    get<T>(key: string): T | undefined {
      const expiresAt = this.expiry(key);
      if (expiresAt === undefined || clock.now() >= expiresAt) return undefined;
      return entries.get(key)?.value as T;
    },
    set<T>(key: string, value: T, intervalMs: number): void {
      entries.set(key, { value, expiresAt: clock.now() + intervalMs });
    },
    expiry(key: string): number | undefined {
      return entries.get(key)?.expiresAt;
    },
  };
}
