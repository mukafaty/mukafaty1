/** Server-only check for the demo admin account; the password never ships to the browser. */
export function verifyAdminLogin(username: string, password: string) {
  return username.trim() === "admin" && password === "admin";
}
