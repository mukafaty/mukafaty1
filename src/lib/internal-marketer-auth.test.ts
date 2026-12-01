import { test } from "node:test";
import { strict as assert } from "node:assert";
import { isMajedAuthenticated, signInMajed, signOutMajed, verifyMajedCredentials } from "./internal-marketer-auth";
import { isAuthenticated, signOut } from "./temp-auth";

test("Majed's demo login accepts only the requested lowercase credentials", () => {
  assert.equal(verifyMajedCredentials("majed", "majed"), true);
  assert.equal(verifyMajedCredentials("Majed", "majed"), false);
  assert.equal(verifyMajedCredentials("majed", "Majed"), false);
  assert.equal(verifyMajedCredentials("admin", "admin321"), false);
});

test("Majed's session does not authenticate the temporary admin account", () => {
  signOut();
  signOutMajed();
  signInMajed();
  assert.equal(isMajedAuthenticated(), true);
  assert.equal(isAuthenticated(), false);
  signOutMajed();
  assert.equal(isMajedAuthenticated(), false);
});
