import { test } from "node:test";
import { strict as assert } from "node:assert";
import { verifyAdminLogin } from "./admin-auth.server";

test("the admin account opens only with admin / admin", () => {
  assert.equal(verifyAdminLogin("admin", "admin"), true);
  assert.equal(verifyAdminLogin("admin", "admin321"), false);
  assert.equal(verifyAdminLogin("666", "666"), false);
  assert.equal(verifyAdminLogin("Admin", "admin"), false);
});
