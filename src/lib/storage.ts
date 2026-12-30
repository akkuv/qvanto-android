import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'qvanto_access_token';
const REFRESH_KEY = 'qvanto_refresh_token';
const USER_KEY = 'qvanto_user';
const GUEST_KEY = 'qvanto_guest_token';

async function safeGet(key: string): Promise<string | null> {
  try { return await SecureStore.getItemAsync(key); } catch { return null; }
}
async function safeSet(key: string, value: string): Promise<void> {
  try { await SecureStore.setItemAsync(key, value); } catch {}
}
async function safeDel(key: string): Promise<void> {
  try { await SecureStore.deleteItemAsync(key); } catch {}
}

export async function saveToken(token: string) { await safeSet(TOKEN_KEY, token); }
export async function getToken(): Promise<string | null> { return safeGet(TOKEN_KEY); }
export async function clearToken() { await safeDel(TOKEN_KEY); }
export async function saveRefreshToken(token: string) { await safeSet(REFRESH_KEY, token); }
export async function getRefreshToken(): Promise<string | null> { return safeGet(REFRESH_KEY); }
export async function clearRefreshToken() { await safeDel(REFRESH_KEY); }

export async function saveUser(user: unknown) { await safeSet(USER_KEY, JSON.stringify(user)); }
export async function getUser<T = unknown>(): Promise<T | null> {
  const raw = await safeGet(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
}
export async function clearUser() { await safeDel(USER_KEY); }

export async function saveGuestToken(token: string) { await safeSet(GUEST_KEY, token); }
export async function getGuestToken(): Promise<string | null> { return safeGet(GUEST_KEY); }
export async function clearGuestToken() { await safeDel(GUEST_KEY); }

export async function clearSessionStorage() {
  await Promise.all([clearToken(), clearRefreshToken(), clearUser()]);
}
