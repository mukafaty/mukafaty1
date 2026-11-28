import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, Search, UsersRound } from "lucide-react";
import { InternalStatsCards } from "@/components/internal-marketers/InternalStatsCards";
import { INTERNAL_MARKETERS, internalClientStats } from "@/data/internalMarketers";
import { useInternalClients } from "@/data/internalMarketersStore";

export const Route = createFileRoute("/admin/internal-marketers")({
  head: () => ({
    meta: [
      { title: "المسوقون (داخلي) — لوحة الإدارة مكافآتي" },
      { name: "description", content: "متابعة فريق المسوقين الداخليين وأعداد العملاء وحالاتهم في مكافآتي." },
      { property: "og:title", content: "المسوقون (داخلي) — مكافآتي" },
      { property: "og:description", content: "متابعة فريق المسوقين الداخليين وأعداد العملاء وحالاتهم." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InternalMarketersPage,
});

const card = "rounded-2xl border border-admin-navy/5 bg-card shadow-[0_2px_10px_-4px_rgb(15_30_70/0.12)]";
const HEADERS = ["المسوق", "إجمالي العملاء", "جاري المعالجة", "لا يرغب", "تم التسجيل", "الإجراء"];

function InternalMarketersPage() {
  const { clients, ready } = useInternalClients();
  const [query, setQuery] = useState("");
  const stats = useMemo(() => internalClientStats(clients), [clients]);
  const marketers = INTERNAL_MARKETERS.filter((marketer) => marketer.name.includes(query.trim()));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold md:text-3xl">
          <UsersRound className="text-admin-blue" size={28} /> المسوقون (داخلي)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">متابعة فريق المتابعة الداخلي والعملاء المسندين إلى كل مسوق</p>
      </div>

      <InternalStatsCards stats={stats} ready={ready} />

      <div className={`${card} p-4`}>
        <div className="relative max-w-xl">
          <Search size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="بحث باسم المسوق"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="بحث باسم المسوق"
            className="h-11 w-full rounded-xl border border-admin-navy/10 bg-card pe-3 ps-10 text-sm outline-none focus:border-admin-blue"
          />
        </div>
      </div>

      <section className={`${card} min-w-0 p-4 md:p-5`}>
        <h2 className="mb-4 text-lg font-extrabold">فريق المسوقين الداخليين</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-right text-sm">
            <thead>
              <tr className="bg-admin-canvas text-admin-navy">
                {HEADERS.map((header) => <th key={header} className="whitespace-nowrap px-4 py-3 font-bold">{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {marketers.map((marketer) => {
                const marketerStats = internalClientStats(clients, marketer.id);
                return (
                  <tr key={marketer.id} className="border-b border-admin-navy/5 last:border-0">
                    <td className="whitespace-nowrap px-4 py-4 font-bold">{marketer.name}</td>
                    <td className="px-4 py-4 font-bold">{ready ? marketerStats.total : "—"}</td>
                    <td className="px-4 py-4">{ready ? marketerStats.processing : "—"}</td>
                    <td className="px-4 py-4">{ready ? marketerStats.uninterested : "—"}</td>
                    <td className="px-4 py-4">{ready ? marketerStats.registered : "—"}</td>
                    <td className="px-4 py-4">
                      <Link to="/admin/internal-marketers/$id" params={{ id: marketer.id }} className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg bg-admin-blue px-4 text-xs font-bold text-primary-foreground hover:bg-admin-navy">
                        <Eye size={16} /> عرض العملاء
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {ready && marketers.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">لا يوجد مسوق مطابق للبحث.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
