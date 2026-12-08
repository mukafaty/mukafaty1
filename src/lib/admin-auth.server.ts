/** Server-only admin demo gate; neither password ships to the browser. */
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LIVE_PREVIEW_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const LIVE_SUFFIXES = [".lovableproject.com", ".lovableproject-dev.com"];
const MIN_PUBLIC_PASSWORD_LENGTH = 12;

/** True only for local development and Lovable preview hosts, never the published site. */
export function isPreviewHost(hostname: string) {
  const host = hostname.trim().toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
  if (LIVE_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;
  const suffix = PREVIEW_SUFFIXES.find((s) => host.endsWith(s));
  if (!suffix) return false;
  const labels = host.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length === 1) return PREVIEW_LABEL.test(first) || /^project--.+-dev$/.test(first);
  return labels.length === 2 && LIVE_PREVIEW_LABEL.test(first);
}

function sameText(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/**
 * Preview hosts accept the simple demo password; the published site accepts only
 * the strong password stored as a secret, and nothing when that secret is missing.
 */
export function verifyAdminLogin(username: string, password: string, hostname: string, publicPassword: string | undefined) {
  if (username.trim() !== "admin") return false;
  if (isPreviewHost(hostname)) return password === "admin";
  if (!publicPassword || publicPassword.length < MIN_PUBLIC_PASSWORD_LENGTH) return false;
  return sameText(password, publicPassword);
}
