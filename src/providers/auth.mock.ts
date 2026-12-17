import type { AuthProvider } from "@refinedev/core";
import type { OsIdentity } from "../os/identity";
import { clearLockHint, saveLockHint } from "./session-hint";

/**
 * TEMPORARY mock auth provider used until Supabase is connected.
 * Any non-empty email + password signs in; the session lives in localStorage
 * (or sessionStorage when "Keep me signed in" is unchecked).
 */
const SESSION_KEY = "lumios.session";

type Session = { email: string; createdAt: string };

const readSession = (): Session | null => {
  const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
};

/** "jane.doe@corp.com" → "Jane Doe" */
const nameFromEmail = (email: string) =>
  email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ") || email;

/** Deterministic placeholder wallet address derived from the email (mock only). */
const walletFromEmail = (email: string) => {
  let h = 2166136261;
  let hex = "";
  for (let round = 0; hex.length < 40; round++) {
    for (const ch of `${email}#${round}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    hex += h.toString(16).padStart(8, "0");
  }
  return `0x${hex.slice(0, 40)}`;
};

const identityOf = (session: Session): OsIdentity => {
  const name = nameFromEmail(session.email);
  return {
    id: session.email,
    name,
    email: session.email,
    role: "Operator",
    initials: name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase(),
    wallet: walletFromEmail(session.email),
  };
};

const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
};

export const mockAuthProvider: AuthProvider = {
  login: async ({ email, password, remember = true }) => {
    if (!email?.trim() || !password) {
      return {
        success: false,
        error: { name: "LoginError", message: "login.error.required" },
      };
    }
    const session: Session = { email: email.trim(), createdAt: new Date().toISOString() };
    clearSession();
    clearLockHint();
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true, redirectTo: "/" };
  },
  /** `{ lock: true }` keeps a hint of who was signed in for the login page. */
  logout: async (params?: { lock?: boolean }) => {
    const session = readSession();
    if (params?.lock && session) {
      const { email, name } = identityOf(session);
      saveLockHint({ email, name });
    } else {
      clearLockHint();
    }
    clearSession();
    return { success: true, redirectTo: "/login" };
  },
  check: async () =>
    readSession()
      ? { authenticated: true }
      : { authenticated: false, logout: true, redirectTo: "/login" },
  getIdentity: async () => {
    const session = readSession();
    return session ? identityOf(session) : null;
  },
  getPermissions: async () => null,
  onError: async (error) => {
    if (error?.status === 401) return { logout: true, redirectTo: "/login" };
    return {};
  },
};

export default mockAuthProvider;
