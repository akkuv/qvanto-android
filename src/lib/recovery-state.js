const RECOVERY_CHANNELS = ['EMAIL', 'IN_APP', 'SMS', 'WHATSAPP', 'PUSH'];

function normalizePlatform(value) {
  const p = String(value || '').trim().toUpperCase();
  if (p === 'IOS' || p === 'ANDROID' || p === 'WEB') return p;
  return null;
}

function buildPushRegistration(token, opts) {
  const raw = typeof token === 'string' ? token.trim() : '';
  if (raw.length < 8 || raw.length > 400 || /\s/.test(raw)) {
    return { ok: false, error: 'invalid_push_token' };
  }
  const platform = normalizePlatform(opts && opts.platform);
  if (!platform) return { ok: false, error: 'invalid_platform' };
  const payload = { token: raw, platform };
  if (opts && typeof opts.appVersion === 'string' && opts.appVersion.trim()) {
    payload.appVersion = opts.appVersion.trim().slice(0, 40);
  }
  if (opts && typeof opts.deviceLabel === 'string' && opts.deviceLabel.trim()) {
    payload.deviceLabel = opts.deviceLabel.trim().slice(0, 100);
  }
  return { ok: true, payload };
}

function buildRecoveryPreferencePayload(channel, optedIn) {
  const ch = String(channel || '').trim().toUpperCase();
  if (!RECOVERY_CHANNELS.includes(ch)) return { ok: false, error: 'invalid_channel' };
  return { ok: true, payload: { channel: ch, purpose: 'RECOVERY', optedIn: optedIn === true } };
}

/**
 * Logout orchestration: best-effort revoke the device push token, call logout, and always clear the
 * local secure token even if the network calls fail (so the device never keeps a stale session).
 */
async function performLogout(opts) {
  const { pushToken, revokePushToken, logout, clearToken } = opts || {};
  const errors = [];
  let pushTokenRevoked = false;
  let loggedOut = false;
  let localTokenCleared = false;
  if (pushToken && typeof revokePushToken === 'function') {
    try { await revokePushToken(pushToken); pushTokenRevoked = true; }
    catch (e) { errors.push('push_revoke_failed'); }
  }
  if (typeof logout === 'function') {
    try { await logout(); loggedOut = true; }
    catch (e) { errors.push('logout_failed'); }
  }
  if (typeof clearToken === 'function') {
    try { await clearToken(); localTokenCleared = true; }
    catch (e) { errors.push('clear_token_failed'); }
  }
  return { pushTokenRevoked, loggedOut, localTokenCleared, errors };
}

module.exports = {
  RECOVERY_CHANNELS,
  normalizePlatform,
  buildPushRegistration,
  buildRecoveryPreferencePayload,
  performLogout,
};
