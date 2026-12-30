export type PushRegistrationPayload = {
  token: string;
  platform: 'IOS' | 'ANDROID' | 'WEB';
  appVersion?: string;
  deviceLabel?: string;
};
export type BuiltPushRegistration =
  | { ok: true; payload: PushRegistrationPayload }
  | { ok: false; error: string };
export type BuiltRecoveryPreference =
  | { ok: true; payload: { channel: string; purpose: 'RECOVERY'; optedIn: boolean } }
  | { ok: false; error: string };
export type LogoutResult = {
  pushTokenRevoked: boolean;
  loggedOut: boolean;
  localTokenCleared: boolean;
  errors: string[];
};
export function normalizePlatform(value: string | undefined): 'IOS' | 'ANDROID' | 'WEB' | null;
export function buildPushRegistration(token: string | null | undefined, opts?: Record<string, string | undefined>): BuiltPushRegistration;
export function buildRecoveryPreferencePayload(channel: string, optedIn: boolean): BuiltRecoveryPreference;
export function performLogout(opts: {
  pushToken?: string | null;
  revokePushToken?: (token: string) => Promise<unknown>;
  logout?: () => Promise<unknown>;
  clearToken?: () => Promise<unknown>;
}): Promise<LogoutResult>;
