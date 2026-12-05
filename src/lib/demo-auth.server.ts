import { isDemoEmail } from "./demo-auth";

/** Server-only check for the public demo identity; the password never ships to the browser. */
export function verifyDemoCredentials(email: string, password: string) {
  return isDemoEmail(email) && password === "demo";
}
