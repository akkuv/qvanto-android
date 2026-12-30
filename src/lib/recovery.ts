import { apiFetch } from './api';
import { buildPushRegistration, buildRecoveryPreferencePayload } from './recovery-state';

export type RecoveryOffer = {
  messageId?: string;
  subject?: string;
  message?: string;
  channel?: string;
  linkUrl?: string;
  linkTarget?: string;
  linkClicked?: boolean;
  couponCode?: string;
  couponStatus?: string;
  deliveredAt?: string;
  createdAt?: string;
  [key: string]: unknown;
};

export type PushTokenRecord = {
  id: string;
  platform: string;
  active: boolean;
  appVersion?: string | null;
  deviceLabel?: string | null;
  lastSeenAt?: string | null;
  createdAt?: string | null;
  revokedAt?: string | null;
};

export async function getRecoveryMe() {
  return apiFetch<Record<string, unknown>>('/api/recovery/me');
}

export async function getRecoveryOffers() {
  return apiFetch<{ offers?: RecoveryOffer[]; deliveryEnabled?: boolean; sendsEnabled?: boolean; pushDeliveryEnabled?: boolean; notice?: string }>('/api/recovery/offers');
}

export async function setRecoveryPreference(channel: string, optedIn: boolean) {
  const built = buildRecoveryPreferencePayload(channel, optedIn);
  if (!built.ok) return Promise.reject({ code: built.error, message: built.error });
  return apiFetch<Record<string, unknown>>('/api/notifications/preferences', {
    method: 'POST',
    body: JSON.stringify(built.payload),
  });
}

export async function listPushTokens() {
  return apiFetch<{ tokens?: PushTokenRecord[]; pushDeliveryEnabled?: boolean; message?: string }>('/api/recovery/push-tokens');
}

export async function registerPushToken(token: string, opts?: { platform?: string; appVersion?: string; deviceLabel?: string }) {
  const built = buildPushRegistration(token, opts);
  if (!built.ok) return Promise.reject({ code: built.error, message: built.error });
  return apiFetch<Record<string, unknown>>('/api/recovery/push-tokens', {
    method: 'POST',
    body: JSON.stringify(built.payload),
  });
}

export async function revokePushToken(token?: string | null) {
  return apiFetch<Record<string, unknown>>('/api/recovery/push-tokens/revoke', {
    method: 'POST',
    body: JSON.stringify(token ? { token } : {}),
  });
}
