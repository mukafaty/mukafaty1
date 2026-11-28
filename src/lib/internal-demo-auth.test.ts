import { test } from "node:test";
import { strict as assert } from "node:assert";
import { INTERNAL_MARKETERS } from "@/data/internalMarketers";
import {
  DEMO_SESSION_KEY,
  INTERNAL_DEMO_PASSWORD,
  INTERNAL_DEMO_ACCOUNTS,
  isAnyDemoEmail,
  isInternalDemoSession,
  readDemoSession,
  verifyInternalDemoCredentials,
} from "./demo-auth";

test("all five internal demo accounts have independent valid credentials", () => {
  assert.equal(INTERNAL_DEMO_ACCOUNTS.length, 5);
  for (const marketer of INTERNAL_MARKETERS) {
    assert.equal(isAnyDemoEmail(marketer.email.toUpperCase()), true);
    assert.equal(verifyInternalDemoCredentials(marketer.email, INTERNAL_DEMO_PASSWORD), true);
    assert.equal(verifyInternalDemoCredentials(marketer.email, "wrong"), false);
  }
  assert.equal(verifyInternalDemoCredentials("demo@gmail.com", INTERNAL_DEMO_PASSWORD), false);
});

test("an internal session marker restores only the matching internal identity", () => {
  const storage = {
    getItem: (key: string) => key === DEMO_SESSION_KEY
      ? JSON.stringify({ kind: "internal-demo", marketerId: "sarmad" })
      : null,
  };
  const session = readDemoSession(storage);
  assert.equal(isInternalDemoSession(session), true);
  if (isInternalDemoSession(session)) {
    assert.equal(session.name, "سرمد خالد");
    assert.equal(session.marketerId, "sarmad");
    assert.equal(session.accountType, "مسوق داخلي");
  }
});

test("unknown internal identities and tokens never become demo sessions", () => {
  for (const marker of [
    { kind: "internal-demo", marketerId: "unknown" },
    { kind: "internal-demo", access_token: "not-a-session" },
    { kind: "admin", marketerId: "majed" },
  ]) {
    assert.equal(readDemoSession({ getItem: () => JSON.stringify(marker) }), null);
  }
});
