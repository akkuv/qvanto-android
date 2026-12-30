export const API_BASE = (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://132.226.187.171.sslip.io').replace(/\/$/, '');
export type ApiError = { code?: string; error?: string; message?: string; traceId?: string };
let tokenProvider: () => Promise<string | null> = async () => null;
export function setTokenProvider(fn: () => Promise<string | null>) { tokenProvider = fn; }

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
  const token = await tokenProvider();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers, signal: controller.signal });
  } catch (e) {
    clearTimeout(timeout);
    throw { code: 'NETWORK_ERROR', message: 'Check your connection and try again' } as ApiError;
  }
  clearTimeout(timeout);
  const text = await res.text();
  let data: unknown;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) {
    const err = data && typeof data === 'object' ? data as ApiError : { message: String(data || res.statusText) };
    throw err;
  }
  return data as T;
}
