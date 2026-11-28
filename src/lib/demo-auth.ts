import { INTERNAL_MARKETERS, type InternalMarketerId } from "@/data/internalMarketers";

/** Public demonstration identities only; never Supabase users or access tokens. */
export const DEMO_ACCOUNT = Object.freeze({
  name: "أحمد السبيعي",
  email: "demo@gmail.com",
  memberNumber: "MK0001",
  accountType: "مسوق خارجي",
});
export const DEMO_SESSION_KEY = "mukafaty:external-demo-session:v1";
export const DEMO_AUTH_EVENT = "mukafaty:external-demo-auth";
export const INTERNAL_DEMO_PASSWORD = "demo2026";

export type InternalDemoAccount = {
  kind: "internal-demo";
  marketerId: InternalMarketerId;
  name: string;
  email: string;
  accountType: "مسوق داخلي";
};
export type DemoSession = typeof DEMO_ACCOUNT | InternalDemoAccount;

export const INTERNAL_DEMO_ACCOUNTS: readonly InternalDemoAccount[] = INTERNAL_MARKETERS.map((marketer) =>
  Object.freeze({
    kind: "internal-demo" as const,
    marketerId: marketer.id,
    name: marketer.name,
    email: marketer.email,
    accountType: "مسوق داخلي" as const,
  }),
);

export function isDemoEmail(email: string) {
  return email.trim().toLowerCase() === DEMO_ACCOUNT.email;
}

export function getInternalDemoAccountByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  return INTERNAL_DEMO_ACCOUNTS.find((account) => account.email === normalized);
}

export function isInternalDemoEmail(email: string) {
  return getInternalDemoAccountByEmail(email) !== undefined;
}

export function isAnyDemoEmail(email: string) {
  return isDemoEmail(email) || isInternalDemoEmail(email);
}

export function verifyDemoCredentials(email: string, password: string) {
  return isDemoEmail(email) && password === "demo2026";
}

export function verifyInternalDemoCredentials(email: string, password: string) {
  return isInternalDemoEmail(email) && password === INTERNAL_DEMO_PASSWORD;
}

export function isInternalDemoSession(session: DemoSession | null): session is InternalDemoAccount {
  return session !== null && "kind" in session && session.kind === "internal-demo";
}

export function readDemoSession(storage: Pick<Storage, "getItem">): DemoSession | null {
  try {
    const raw = storage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const marker = value as Record<string, unknown>;
    if (marker["kind"] === "external-demo" && marker["memberNumber"] === "MK0001") return DEMO_ACCOUNT;
    if (marker["kind"] === "internal-demo" && typeof marker["marketerId"] === "string") {
      return INTERNAL_DEMO_ACCOUNTS.find((account) => account.marketerId === marker["marketerId"]) ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export function getDemoSession() {
  if (typeof window === "undefined") return null;
  try {
    return readDemoSession(window.localStorage);
  } catch {
    return null;
  }
}

export function startDemoSession(email: string, password: string) {
  if (!verifyDemoCredentials(email, password)) return false;
  window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ kind: "external-demo", memberNumber: "MK0001" }));
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
  return true;
}

export function startInternalDemoSession(email: string, password: string) {
  const account = getInternalDemoAccountByEmail(email);
  if (!account || !verifyInternalDemoCredentials(email, password)) return false;
  window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ kind: "internal-demo", marketerId: account.marketerId }));
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
  return true;
}

export function clearDemoSession() {
  window.localStorage.removeItem(DEMO_SESSION_KEY);
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
}
