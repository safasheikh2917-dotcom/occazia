export const DEFAULT_OWNER_PIN = '2026';

const SESSION_KEY = 'occazia_owner_session_v1';
const PIN_STORAGE_KEY = 'occazia_owner_pin_v1';

export const OWNER_AUTH_EVENT = 'occazia-owner-auth-changed';

export function getOwnerPin(): string {
  try {
    const saved = localStorage.getItem(PIN_STORAGE_KEY);
    return saved && saved.trim().length >= 4 ? saved.trim() : DEFAULT_OWNER_PIN;
  } catch {
    return DEFAULT_OWNER_PIN;
  }
}

export function isOwnerAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'unlocked';
  } catch {
    return false;
  }
}

export function verifyOwnerPin(inputPin: string): boolean {
  const normalized = inputPin.trim();
  if (!normalized || normalized !== getOwnerPin()) {
    return false;
  }
  try {
    sessionStorage.setItem(SESSION_KEY, 'unlocked');
    window.dispatchEvent(new Event(OWNER_AUTH_EVENT));
  } catch {
    // Ignore storage access errors gracefully
  }
  return true;
}

export function lockOwnerDesk(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(OWNER_AUTH_EVENT));
  } catch {
    // Ignore storage access errors gracefully
  }
}

export function updateOwnerPin(
  currentPin: string,
  nextPin: string
): { ok: boolean; error?: string } {
  if (currentPin.trim() !== getOwnerPin()) {
    return { ok: false, error: 'Current owner PIN does not match.' };
  }
  const cleanNext = nextPin.trim();
  if (cleanNext.length < 4) {
    return { ok: false, error: 'New PIN must be at least 4 characters.' };
  }
  try {
    localStorage.setItem(PIN_STORAGE_KEY, cleanNext);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to save PIN on this browser.' };
  }
}
