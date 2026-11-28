import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { buildInterestRecords } from "./adminInterests";
import {
  INTERNAL_MARKETERS,
  assignInterestRecords,
  buildInternalClients,
  clientsForMarketer,
  filterInternalClients,
  internalClientStats,
  updateInternalClientStatus,
} from "./internalMarketers";

const seed = buildInternalClients();

describe("internal marketer mock clients", () => {
  test("the five marketers have 25 clients and all card totals come from their records", () => {
    assert.equal(INTERNAL_MARKETERS.length, 5);
    assert.deepEqual(internalClientStats(seed), { total: 25, processing: 10, uninterested: 5, registered: 10 });
    for (const marketer of INTERNAL_MARKETERS) assert.equal(clientsForMarketer(seed, marketer.id).length, 5);
  });

  test("a status update changes the same marketer summary and records actor, time and previous status", () => {
    const at = "2026-11-28T20:00:00.000Z";
    const next = updateInternalClientStatus(seed, "internal-1", "registered", "تم تأكيد التسجيل", "أحمد المدير", at);
    const client = next.find((item) => item.id === "internal-1")!;
    assert.equal(client.status, "registered");
    assert.equal(client.updatedAt, at);
    assert.deepEqual(client.history[0], {
      id: "internal-1-2026-11-28T20:00:00.000Z-1",
      previousStatus: "processing",
      newStatus: "registered",
      changedBy: "أحمد المدير",
      changedAt: at,
      note: "تم تأكيد التسجيل",
    });
    assert.deepEqual(internalClientStats(next, "majed"), { total: 5, processing: 1, uninterested: 1, registered: 3 });
  });

  test("a later correction is allowed and becomes the newest history entry", () => {
    const first = updateInternalClientStatus(seed, "internal-1", "registered", "", "أحمد المدير", "2026-11-28T20:00:00.000Z");
    const second = updateInternalClientStatus(first, "internal-1", "uninterested", "طلب إلغاء التسجيل", "ماجد المظلوم", "2026-11-28T21:00:00.000Z");
    const client = second.find((item) => item.id === "internal-1")!;
    assert.equal(client.status, "uninterested");
    assert.equal(client.history.length, 2);
    assert.equal(client.history[0]!.previousStatus, "registered");
    assert.equal(client.history[0]!.newStatus, "uninterested");
    assert.equal(client.history[0]!.changedBy, "ماجد المظلوم");
  });

  test("single and bulk assignment preserve the external referral owner and allow reassignment", () => {
    const interests = buildInterestRecords(new Date(2026, 10, 28, 12)).slice(0, 2);
    const assigned = assignInterestRecords(seed, interests, "ahmed", "2026-11-28T20:00:00.000Z");
    assert.equal(assigned.length, 27);
    const first = assigned.find((client) => client.id === `interest-${interests[0]!.id}`)!;
    assert.equal(first.assignedTo, "ahmed");
    assert.equal(first.externalReferrer, interests[0]!.marketer);
    const reassigned = assignInterestRecords(assigned, [interests[0]!], "anas", "2026-11-28T21:00:00.000Z");
    const moved = reassigned.find((client) => client.id === first.id)!;
    assert.equal(moved.assignedTo, "anas");
    assert.equal(moved.externalReferrer, interests[0]!.marketer);
    assert.equal(reassigned.length, 27);
  });

  test("client search and filters never include another internal marketer's clients", () => {
    const own = clientsForMarketer(seed, "sarmad");
    const target = own[0]!;
    assert.ok(filterInternalClients(own, { query: target.phone, status: "all", program: "all", city: "all" }).every((client) => client.assignedTo === "sarmad"));
    assert.equal(filterInternalClients(own, { query: "اسم غير موجود", status: "all", program: "all", city: "all" }).length, 0);
  });
});
