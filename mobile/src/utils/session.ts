
import * as SecureStore from 'expo-secure-store';
import type { LoginResponse } from '../types';

const SESSION_KEY = 'campusconnect_session';

export function getTokenExpiration(token: string): number {
  try {
    const payload = token.split('.')[1];

    const base64 = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const decoded = JSON.parse(atob(base64));

    if (
      typeof decoded.exp !== 'number' ||
      !Number.isFinite(decoded.exp)
    ) {
      return 0;
    }

    return decoded.exp * 1000;
  } catch {
    return 0;
  }
}

export function isTokenExpired(token: string): boolean {
  return getTokenExpiration(token) <= Date.now();
}

export async function saveSession(
  session: LoginResponse,
): Promise<void> {
  await SecureStore.setItemAsync(
    SESSION_KEY,
    JSON.stringify(session),
  );
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function loadSession(): Promise<LoginResponse | null> {
  try {
    const stored = await SecureStore.getItemAsync(SESSION_KEY);

    if (!stored) return null;

    const session = JSON.parse(stored) as LoginResponse;

    if (
      typeof session?.access_token !== 'string' ||
      !session.user ||
      !Number.isInteger(session.user.id) ||
      isTokenExpired(session.access_token)
    ) {
      await clearSession();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}
