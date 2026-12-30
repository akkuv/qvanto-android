export const API_BASE = (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://132.226.187.171.sslip.io').replace(/\/$/, '');
export type ApiError = { code?: string; error?: string; message?: string; traceId?: string };
let tokenProvider: () => Promise<string | null> = async () => null;
export function setTokenProvider(fn: () => Promise<string | null>) { tokenProvider = fn; }

let refreshHandler: (() => Promise<string | null>) | null = null;
let refreshInFlight: Promise<string | null> | null = null;
export function setRefreshHandler(fn: (() => Promise<string | null>) | null) { refreshHandler = fn; }
async function tryRefreshToken(): Promise<string | null> {
  if (!refreshHandler) return null;
  if (!refreshInFlight) {
    const handler = refreshHandler;
    refreshInFlight = Promise.resolve()
      .then(() => handler())
      .catch(() => null)
      .finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}
function buildHeaders(init: RequestInit, token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function assetUrl(path?: string): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function errorMessage(e: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!e) return fallback;
  if (typeof e === 'string') return e;
  const anyE = e as ApiError & { message?: string };
  return anyE.message || anyE.error || anyE.code || fallback;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const run = async (token: string | null): Promise<Response> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      return await fetch(`${API_BASE}${path}`, { ...init, headers: buildHeaders(init, token), signal: controller.signal });
    } catch {
      throw { code: 'NETWORK_ERROR', message: 'Check your connection and try again' } as ApiError;
    } finally {
      clearTimeout(timeout);
    }
  };

  const token = await tokenProvider();
  let res = await run(token);
  let preReadText: string | null = null;
  if (res.status === 401 && refreshHandler && !path.startsWith('/api/auth/')) {
    preReadText = await res.text();
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      res = await run(refreshed);
    } else {
      let data: unknown;
      try { data = JSON.parse(preReadText); } catch { data = preReadText; }
      const err = data && typeof data === 'object' ? data as ApiError : { message: String(data || res.statusText) };
      throw err;
    }
  }
  const text = await res.text();
  let data: unknown;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const err = data && typeof data === 'object' ? data as ApiError : { message: String(data || res.statusText) };
    throw err;
  }
  return data as T;
}
