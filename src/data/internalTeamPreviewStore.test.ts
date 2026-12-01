import { test } from "node:test";
import { strict as assert } from "node:assert";
import { PREVIEW_CLIENTS, previewClientStats } from "./internalTeamPreview";
import { applyPreviewStatusOverrides, withPreviewStatus } from "./internalTeamPreviewStore";

test("Majed's fixed preview has the requested 17 clients and status totals", () => {
  const own = PREVIEW_CLIENTS.filter((client) => client.marketerId === "majed");
  assert.deepEqual(previewClientStats(own), { total: 17, processing: 7, uninterested: 4, registered: 6 });
  assert.deepEqual(own.map((client) => client.id), Array.from({ length: 17 }, (_, index) => `majed-${index + 1}`));
});

test("a status override is keyed by client id and recalculates both pages' source records", () => {
  const own = PREVIEW_CLIENTS.filter((client) => client.marketerId === "majed");
  const overrides = withPreviewStatus({}, "majed-1", "registered");
  const updated = applyPreviewStatusOverrides(own, overrides);
  assert.equal(updated[0]?.status, "registered");
  assert.deepEqual(previewClientStats(updated), { total: 17, processing: 6, uninterested: 4, registered: 7 });
  assert.equal(PREVIEW_CLIENTS.find((client) => client.id === "majed-1")?.status, "processing");
});
