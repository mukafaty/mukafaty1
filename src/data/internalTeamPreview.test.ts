import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { PREVIEW_CLIENTS, PREVIEW_TEAM, filterPreviewClients, previewClientStats, type PreviewClient } from "./internalTeamPreview";

const all = { query: "", status: "all", city: "all", period: "all" as const };

describe("internal team visual preview", () => {
  test("shows the twelve requested marketers in order", () => {
    assert.deepEqual(PREVIEW_TEAM.map((m) => m.name), ["عبدالرحمن الزهارنة", "عبدالكريم الريمي", "محمد الزهارنة", "عادل الشبراوي", "سرمد خالد", "أحمد يوسف", "أنس المظلوم", "أيسر وكيل", "عبدالسلام بن سويلم", "محمود رمضان", "أحمد بكير", "ماجد المظلوم"]);
  });

  test("each marketer summary comes from that marketer's clients", () => {
    const own = PREVIEW_CLIENTS.filter((client) => client.marketerId === "abdulrahman");
    assert.deepEqual(previewClientStats(own), { total: 18, processing: 6, uninterested: 4, registered: 8 });
    for (const marketer of PREVIEW_TEAM) {
      const stats = previewClientStats(PREVIEW_CLIENTS.filter((client) => client.marketerId === marketer.id));
      assert.deepEqual([stats.processing, stats.uninterested, stats.registered], [...marketer.counts]);
      assert.equal(stats.total, stats.processing + stats.uninterested + stats.registered);
    }
  });

  test("search finds matching client names across all marketers", () => {
    const rows = filterPreviewClients(PREVIEW_CLIENTS, { ...all, query: "فادي حسن" });
    assert.equal(rows.length, 12);
    assert.equal(new Set(rows.map((client) => client.marketerId)).size, 12);
  });

  for (const period of ["7", "30", "90"] as const) {
    test(`last ${period} days includes today and excludes the preceding boundary`, () => {
      const makeClient = (age: number): PreviewClient => {
        const date = new Date("2026-11-29T00:00:00Z");
        date.setUTCDate(date.getUTCDate() - age);
        return { id: String(age), marketerId: "ahmed", name: "عميل", program: "برنامج", city: "جدة", referredAt: date.toISOString().slice(0, 10), status: "processing" };
      };
      const days = Number(period);
      assert.deepEqual(filterPreviewClients([makeClient(0), makeClient(days - 1), makeClient(days), makeClient(-1)], { ...all, period }).map((client) => client.id), ["0", String(days - 1)]);
    });
  }

  test("search also matches a mock phone number when one exists", () => {
    const source = PREVIEW_CLIENTS.find((client) => client.marketerId === "majed")!;
    const withPhone = { ...source, phone: "0501234567" };
    const rows = filterPreviewClients([withPhone], { ...all, marketer: "majed", query: "0501234567" });
    assert.deepEqual(rows.map((client) => client.id), [source.id]);
  });

  test("status, city and period filters all apply", () => {
    const rows = filterPreviewClients(PREVIEW_CLIENTS, { ...all, status: "registered", city: "جدة", period: "30" });
    assert.ok(rows.length > 0);
    assert.ok(rows.every((client) => client.status === "registered" && client.city === "جدة"));
    assert.equal(filterPreviewClients(PREVIEW_CLIENTS, { ...all, query: "اسم غير موجود" }).length, 0);
  });
});

test("marketer filter keeps only that marketer's clients", () => {
  const out = filterPreviewClients(PREVIEW_CLIENTS, { query: "", marketer: "ahmed", status: "all", city: "all", period: "all" });
  assert.equal(out.length, 15);
  assert.ok(out.every((c) => c.marketerId === "ahmed"));
});
