import { Fragment, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Calendar, ChevronDown, ChevronUp, Eye, Filter, MapPin, Search, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PREVIEW_CITIES,
  PREVIEW_CLIENTS,
  PREVIEW_STATUS_LABELS,
  PREVIEW_TEAM,
  filterPreviewClients,
  previewClientStats,
  type PreviewFilters,
  type PreviewPeriod,
} from "@/data/internalTeamPreview";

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

const STATUS_TONE = {
  processing: "bg-admin-blue/10 text-admin-blue ring-1 ring-admin-blue/15",
  uninterested: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
  registered: "bg-admin-green/10 text-admin-green ring-1 ring-admin-green/20",
} as const;

const selectClass = "h-12 w-full cursor-pointer appearance-none rounded-2xl border border-border bg-card pr-10 pl-10 text-sm font-bold text-navy outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15";

function SelectFilter({ label, icon: Icon, value, onChange, options }: { label: string; icon: typeof Filter; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="relative min-w-0">
      <Icon size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}-${month}-${year}`;
}

function InternalMarketersPage() {
  const [filters, setFilters] = useState<PreviewFilters>({ query: "", status: "all", city: "all", period: "all" });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const clients = useMemo(() => filterPreviewClients(PREVIEW_CLIENTS, filters), [filters]);
  const update = (patch: Partial<PreviewFilters>) => setFilters((current) => ({ ...current, ...patch }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold md:text-3xl">
          <UsersRound className="text-admin-blue" size={28} /> المسوقون (داخلي)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">متابعة فريق التسويق الداخلي والعملاء المسندين لكل مسوق</p>
      </div>

      <section className="min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
          <div className="relative min-w-0">
            <Search size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
            <input
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="البحث عن عميل..."
              aria-label="البحث عن عميل"
              className="h-12 w-full rounded-2xl border border-border bg-card pr-10 pl-4 text-sm font-bold text-navy outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>
          <SelectFilter label="الحالة" icon={Filter} value={filters.status} onChange={(status) => update({ status })} options={[{ value: "all", label: "كل الحالات" }, ...Object.entries(PREVIEW_STATUS_LABELS).map(([value, label]) => ({ value, label }))]} />
          <SelectFilter label="المدينة" icon={MapPin} value={filters.city} onChange={(city) => update({ city })} options={[{ value: "all", label: "كل المدن" }, ...PREVIEW_CITIES.map((city) => ({ value: city, label: city }))]} />
          <SelectFilter label="الفترة" icon={Calendar} value={filters.period} onChange={(period) => update({ period: period as PreviewPeriod })} options={[{ value: "all", label: "كل الفترات" }, { value: "7", label: "آخر 7 أيام" }, { value: "30", label: "آخر 30 يومًا" }, { value: "90", label: "آخر 90 يومًا" }]} />
        </div>

        <div className="mt-5 max-w-full overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse overflow-hidden rounded-2xl text-right">
            <thead>
              <tr className="bg-navy-deep text-primary-foreground">
                {["المسوق", "إجمالي العملاء", "جاري المعالجة", "لا يرغب", "تم التسجيل", "الإجراء"].map((header) => (
                  <th key={header} className="whitespace-nowrap px-4 py-3.5 text-sm font-bold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PREVIEW_TEAM.map((marketer, index) => {
                const own = clients.filter((client) => client.marketerId === marketer.id);
                const stats = previewClientStats(own);
                const isOpen = expandedId === marketer.id;
                const panelId = `internal-clients-${marketer.id}`;
                return (
                  <Fragment key={marketer.id}>
                    <tr className={isOpen ? "bg-balance-detail" : index % 2 ? "bg-brand-soft/70" : "bg-card"}>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-extrabold text-navy">{marketer.name}</td>
                      <td className="px-4 py-3 text-sm font-bold text-navy">{stats.total}</td>
                      <td className="px-4 py-3 text-sm font-bold text-navy">{stats.processing}</td>
                      <td className="px-4 py-3 text-sm font-bold text-navy">{stats.uninterested}</td>
                      <td className="px-4 py-3 text-sm font-bold text-navy">{stats.registered}</td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : marketer.id)}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          className="inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-admin-blue px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-admin-navy"
                        >
                          {isOpen ? <ChevronUp size={16} /> : <Eye size={16} />}
                          {isOpen ? "إخفاء العملاء" : "عرض العملاء"}
                          {!isOpen && <ChevronDown size={14} />}
                        </Button>
                      </td>
                    </tr>
                      <tr className="bg-balance-detail">
                        <td colSpan={6} className="p-0">
                          <div id={panelId} aria-hidden={!isOpen} inert={!isOpen} className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                          <div className="min-h-0 overflow-hidden">
                          <div className="px-3 pb-4 sm:px-5">
                          <div className="overflow-hidden rounded-2xl border-4 border-card bg-balance-payments-row">
                            <table className="w-full min-w-[760px] border-collapse text-right">
                              <thead>
                                <tr className="bg-balance-payments-head text-navy">
                                  {["الرقم", "اسم العميل", "البرنامج التدريبي", "المدينة", "تاريخ الإحالة", "حالة التسجيل"].map((header) => (
                                    <th key={header} className="border-l border-balance-payments-divider px-4 py-2.5 text-sm font-bold last:border-l-0">{header}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {own.map((client, row) => (
                                  <tr key={client.id} className="border-t border-balance-payments-divider">
                                    <td className="border-l border-balance-payments-divider px-4 py-2.5 text-sm font-bold text-navy">{row + 1}</td>
                                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-2.5 text-sm font-bold text-navy">{client.name}</td>
                                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-2.5 text-sm text-navy">{client.program}</td>
                                    <td className="border-l border-balance-payments-divider px-4 py-2.5 text-sm text-navy">{client.city}</td>
                                    <td className="border-l border-balance-payments-divider px-4 py-2.5 text-sm text-navy">{formatDate(client.referredAt)}</td>
                                    <td className="px-4 py-2.5">
                                      <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${STATUS_TONE[client.status]}`}>{PREVIEW_STATUS_LABELS[client.status]}</span>
                                    </td>
                                  </tr>
                                ))}
                                {own.length === 0 && (
                                  <tr><td colSpan={6} className="px-4 py-6 text-center text-sm font-bold text-navy">لا يوجد عملاء مطابقون للفلاتر المحددة</td></tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                          </div>
                          </div>
                          </div>
                        </td>
                      </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
