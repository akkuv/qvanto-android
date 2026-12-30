const test = require('node:test');
const assert = require('node:assert');
const {
  normalizePlatform,
  buildPushRegistration,
  buildRecoveryPreferencePayload,
  performLogout,
} = require('../src/lib/recovery-state.js');

test('normalize platform accepts supported values', () => {
  assert.strictEqual(normalizePlatform('ios'), 'IOS');
  assert.strictEqual(normalizePlatform('ANDROID'), 'ANDROID');
  assert.strictEqual(normalizePlatform('web'), 'WEB');
  assert.strictEqual(normalizePlatform('windows'), null);
});

test('push registration payload strips/limits safe optional fields', () => {
  const built = buildPushRegistration(' ExponentPushToken[abcdef1234567890] ', { platform: 'android', appVersion: ' 1.2.3 ', deviceLabel: 'My phone' });
  assert.strictEqual(built.ok, true);
  assert.deepStrictEqual(built.payload, {
    token: 'ExponentPushToken[abcdef1234567890]',
    platform: 'ANDROID',
    appVersion: '1.2.3',
    deviceLabel: 'My phone',
  });
});

test('push registration rejects invalid tokens and platforms', () => {
  assert.deepStrictEqual(buildPushRegistration('short', { platform: 'IOS' }), { ok: false, error: 'invalid_push_token' });
  assert.deepStrictEqual(buildPushRegistration('has whitespace token', { platform: 'IOS' }), { ok: false, error: 'invalid_push_token' });
  assert.deepStrictEqual(buildPushRegistration('ExponentPushToken[abcdef1234567890]', { platform: 'SYMBIAN' }), { ok: false, error: 'invalid_platform' });
});

test('recovery preference payload is explicit purpose=RECOVERY', () => {
  assert.deepStrictEqual(buildRecoveryPreferencePayload('push', true), {
    ok: true,
    payload: { channel: 'PUSH', purpose: 'RECOVERY', optedIn: true },
  });
  assert.deepStrictEqual(buildRecoveryPreferencePayload('FAX', true), { ok: false, error: 'invalid_channel' });
});

test('performLogout revokes push token, logs out and clears local token', async () => {
  const calls = [];
  const result = await performLogout({
    pushToken: 'ExponentPushToken[logout-1234567890]',
    revokePushToken: async t => { calls.push('revoke:' + t); },
    logout: async () => { calls.push('logout'); },
    clearToken: async () => { calls.push('clear'); },
  });
  assert.deepStrictEqual(result, { pushTokenRevoked: true, loggedOut: true, localTokenCleared: true, errors: [] });
  assert.deepStrictEqual(calls, ['revoke:ExponentPushToken[logout-1234567890]', 'logout', 'clear']);
});

test('performLogout still clears local token when network calls fail', async () => {
  const result = await performLogout({
    pushToken: 'ExponentPushToken[logout-1234567890]',
    revokePushToken: async () => { throw new Error('offline'); },
    logout: async () => { throw new Error('offline'); },
    clearToken: async () => {},
  });
  assert.strictEqual(result.pushTokenRevoked, false);
  assert.strictEqual(result.loggedOut, false);
  assert.strictEqual(result.localTokenCleared, true);
  assert.deepStrictEqual(result.errors, ['push_revoke_failed', 'logout_failed']);
});
