import { apiFetch } from './api';
import { clearToken } from './storage';
import { revokePushToken } from './recovery';
import { performLogout } from './recovery-state';

/** Logout flow: revoke this device's push token (if any), call logout, always clear the local token. */
export async function logoutMobile(pushToken?: string | null) {
  return performLogout({
    pushToken: pushToken || undefined,
    revokePushToken: (token: string) => revokePushToken(token),
    logout: () => apiFetch<Record<string, unknown>>('/api/auth/logout', { method: 'POST', body: '{}' }),
    clearToken,
  });
}

/** Account deletion flow: server suppresses/anonymises SRRIE data; device token is always cleared. */
export async function deleteAccountMobile(password: string, confirm: string) {
  const result = await apiFetch<Record<string, unknown>>('/api/profile/delete', {
    method: 'POST',
    body: JSON.stringify({ password, confirm }),
  });
  await clearToken();
  return result;
}
