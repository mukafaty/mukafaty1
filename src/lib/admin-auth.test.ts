import { test } from "node:test";
import { strict as assert } from "node:assert";
import { isPreviewHost, verifyAdminLogin } from "./admin-auth.server";

const STRONG = "s7!Qz-long-unique-value";

test("preview and local hosts open the admin demo with admin / admin", () => {
  for (const host of ["localhost", "id-preview--de63ceaa-cba1-4e3d-8045-8bb7e3ca8152.lovable.app"]) {
    assert.equal(verifyAdminLogin("admin", "admin", host, undefined), true);
    assert.equal(verifyAdminLogin("admin", "admin321", host, undefined), false);
  }
});

test("the published site rejects admin / admin and needs the strong secret password", () => {
  for (const host of ["mukafaty.com", "www.mukafaty.com", "mukafaty1.lovable.app"]) {
    assert.equal(isPreviewHost(host), false);
    assert.equal(verifyAdminLogin("admin", "admin", host, STRONG), false);
    assert.equal(verifyAdminLogin("admin", STRONG, host, STRONG), true);
    assert.equal(verifyAdminLogin("other", STRONG, host, STRONG), false);
    assert.equal(verifyAdminLogin("admin", "admin", host, undefined), false);
    assert.equal(verifyAdminLogin("admin", "admin", host, "admin"), false);
  }
});
