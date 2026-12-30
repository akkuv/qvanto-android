const cache = new Map<string, { at: number; data: unknown }>();
export async function cachedFetch<T>(key: string, fetcher: () => Promise<T>, ttlMs = 60000): Promise<{ data: T; stale: boolean }> {
  try { const data = await fetcher(); cache.set(key, { at: Date.now(), data }); return { data, stale: false }; }
  catch (e) { const hit = cache.get(key); if (hit) return { data: hit.data as T, stale: true }; throw e; }
}
export function clearCache() { cache.clear(); }
