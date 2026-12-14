import type { LoginResponse } from '../types';

const SESSION_KEY = 'campusconnect_session';

// RETRIEVE JWT EXPIRATION

export function getTokenExpiration(
  token: string,
): number {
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

// CHECK TOKEN EXPIRATION

export function isTokenExpired(
  token: string,
): boolean {
  return getTokenExpiration(token) <= Date.now();
}

// SAVE SESSION

export function saveSession(
  session: LoginResponse,
): void {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify(session),
  );
}

// REMOVE SESSION

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// RESTORE SESSION

export function loadSession(): LoginResponse | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);

    if (!stored) {
      return null;
    }

    const session = JSON.parse(stored) as LoginResponse;

    if (
      typeof session?.access_token !== 'string' ||
      !session.user ||
      !Number.isInteger(session.user.id) ||
      isTokenExpired(session.access_token)
    ) {
      clearSession();
      return null;
    }

    return session;
  } catch {
    clearSession();
    return null;
  }
}