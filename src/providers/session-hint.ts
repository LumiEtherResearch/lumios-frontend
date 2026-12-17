/**
 * "Lock" ends the session but remembers who was signed in, so the login page can
 * greet them and prefill their email. "Sign out" forgets it.
 */
const HINT_KEY = "lumios.lockHint";

export type LockHint = { email: string; name: string };

export function saveLockHint(hint: LockHint) {
  localStorage.setItem(HINT_KEY, JSON.stringify(hint));
}

export function readLockHint(): LockHint | null {
  try {
    const raw = localStorage.getItem(HINT_KEY);
    return raw ? (JSON.parse(raw) as LockHint) : null;
  } catch {
    return null;
  }
}

export function clearLockHint() {
  localStorage.removeItem(HINT_KEY);
}
