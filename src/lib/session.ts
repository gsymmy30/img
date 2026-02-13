import { PersistedSession } from './types';

export const SESSION_STORAGE_KEY = 'pixelpop.session.v1';

export function loadPersistedSession(): PersistedSession | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSession;
    if (parsed?.version !== 1 || !parsed.image?.src) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePersistedSession(session: PersistedSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota/private mode failures.
  }
}

export function clearPersistedSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
