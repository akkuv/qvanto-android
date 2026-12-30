import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { registerPushToken } from './recovery';

export async function registerForPush(): Promise<string | null> {
  const settings = await Notifications.getPermissionsAsync();
  let status = settings.status;
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return null;
  const token = (await Notifications.getExpoPushTokenAsync()).data;
  return token;
}

/**
 * Requests push permission, obtains the Expo device token and registers it with the authenticated
 * backend account when a session token exists. Push delivery is still blocked server-side until a real
 * push provider adapter is configured; registration itself is stored encrypted/hash-only.
 */
export async function registerForPushAndBackend(): Promise<string | null> {
  const token = await registerForPush();
  if (!token) return null;
  const platform = Platform.OS === 'ios' ? 'IOS' : Platform.OS === 'android' ? 'ANDROID' : 'WEB';
  try {
    await registerPushToken(token, { platform, appVersion: '1.0.0' });
  } catch (e) {
    // Not signed in yet or offline; token remains local and can be retried after login.
  }
  return token;
}

export { routeFromNotification } from './deeplinks';
