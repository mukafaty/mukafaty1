import { Fragment, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Calendar, ChevronDown, ChevronUp, Eye, FileSpreadsheet, Filter, MapPin, Search, UserRound, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PREVIEW_CITIES,
  PREVIEW_STATUS_LABELS,
  PREVIEW_TEAM,
  filterPreviewClients,
  previewClientStats,
  type PreviewFilters,
  type PreviewPeriod,
} from "@/data/internalTeamPreview";
import { usePreviewClients } from "@/data/internalTeamPreviewStore";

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

const selectClass = "h-12 w-full cursor-pointer appearance-none rounded-2xl border border-border bg-card pr-9 pl-7 text-[13px] font-bold text-navy outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15";

function SelectFilter({ label, icon: Icon, value, onChange, options }: { label: string; icon: typeof Filter; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="relative min-w-0">
      <Icon size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}-${month}-${year}`;
}

function InternalMarketersPage() {
  const [filters, setFilters] = useState<PreviewFilters>({ query: "", marketer: "all", status: "all", city: "all", period: "all" });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { clients: allClients } = usePreviewClients();
  const clients = useMemo(() => filterPreviewClients(allClients, filters), [allClients, filters]);
  const visibleTeam = filters.marketer && filters.marketer !== "all" ? PREVIEW_TEAM.filter((m) => m.id === filters.marketer) : PREVIEW_TEAM;
  const [exporting, setExporting] = useState(false);
  const exportExcel = async () => {
    setExporting(true);
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("المسوقون الداخليون", { views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }] });
      ws.columns = [
        { header: "الرقم", width: 8 }, { header: "اسم المسوق", width: 24 }, { header: "اسم العميل", width: 26 },
        { header: "البرنامج التدريبي", width: 30 }, { header: "المدينة", width: 14 }, { header: "تاريخ الإحالة", width: 16 }, { header: "حالة التسجيل", width: 16 },
      ];
      const names = new Map<string, string>(PREVIEW_TEAM.map((m) => [m.id, m.name]));
      let n = 0;
      for (const m of PREVIEW_TEAM) for (const c of clients) if (c.marketerId === m.id)
        ws.addRow([++n, names.get(c.marketerId) ?? "", c.name, c.program, c.city, formatDate(c.referredAt), PREVIEW_STATUS_LABELS[c.status]]);
      ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B1F4D" } };
      ws.eachRow((row) => row.eachCell((cell) => { cell.alignment = { horizontal: "center", vertical: "middle", readingOrder: "rtl" }; }));
      const buf = await wb.xlsx.writeBuffer();
      const url = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `المسوقون-الداخليون-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } finally { setExporting(false); }
  };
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_repeat(3,minmax(0,1fr))_auto]">
          <div className="relative min-w-0">
            <Search size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
            <input
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="البحث عن عميل"
              aria-label="البحث عن عميل"
              className="h-12 w-full rounded-2xl border border-border bg-card pr-10 pl-4 text-sm font-bold text-navy outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15"
            />
          </div>
          <SelectFilter label="المسوق" icon={UserRound} value={filters.marketer ?? "all"} onChange={(marketer) => { update({ marketer }); setExpandedId(null); }} options={[{ value: "all", label: "كل المسوقين" }, ...PREVIEW_TEAM.map((m) => ({ value: m.id, label: m.name }))]} />
          <SelectFilter label="الحالة" icon={Filter} value={filters.status} onChange={(status) => update({ status })} options={[{ value: "all", label: "كل الحالات" }, ...Object.entries(PREVIEW_STATUS_LABELS).map(([value, label]) => ({ value, label }))]} />
          <SelectFilter label="المدينة" icon={MapPin} value={filters.city} onChange={(city) => update({ city })} options={[{ value: "all", label: "كل المدن" }, ...PREVIEW_CITIES.map((city) => ({ value: city, label: city }))]} />
          <SelectFilter label="الفترة" icon={Calendar} value={filters.period} onChange={(period) => update({ period: period as PreviewPeriod })} options={[{ value: "all", label: "كل الفترات" }, { value: "7", label: "آخر 7 أيام" }, { value: "30", label: "آخر 30 يومًا" }, { value: "90", label: "آخر 90 يومًا" }]} />
          <Button type="button" onClick={exportExcel} disabled={exporting} className="h-12 cursor-pointer gap-2 whitespace-nowrap rounded-2xl bg-admin-green px-5 text-sm font-bold text-primary-foreground hover:bg-admin-green/90">
            <FileSpreadsheet size={18} /> تصدير Excel
          </Button>
        </div>

        <div className="mt-5 max-w-full overflow-x-auto">
          <table className="w-full min-w-[900px] table-fixed border-collapse overflow-hidden rounded-2xl text-right">
            <colgroup><col className="w-[20%]" /><col className="w-[15%]" /><col className="w-[15%]" /><col className="w-[15%]" /><col className="w-[15%]" /><col className="w-[20%]" /></colgroup>
            <thead>
              <tr className="bg-navy-deep text-primary-foreground">
                {["المسوق", "إجمالي العملاء", "جاري المعالجة", "لا يرغب", "تم التسجيل", "الإجراء"].map((header) => (
                  <th key={header} className={`whitespace-nowrap border-l border-white/20 py-3.5 text-sm font-bold align-middle last:border-l-0 ${header === "المسوق" ? "pr-5 pl-4 text-right" : "px-4 text-center"}`}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleTeam.map((marketer, index) => {
                const own = clients.filter((client) => client.marketerId === marketer.id);
                const stats = previewClientStats(own);
                const isOpen = expandedId === marketer.id;
                const panelId = `internal-clients-${marketer.id}`;
                return (
                  <Fragment key={marketer.id}>
                    <tr className={`border-t border-[#D6E0EC] ${isOpen ? "bg-balance-detail" : index % 2 ? "bg-brand-soft/70" : "bg-card"}`}>
                      <td className="truncate border-l border-[#D6E0EC] py-3 pr-5 pl-4 text-right align-middle text-sm font-extrabold text-navy">{marketer.name}</td>
                      <td className="border-l border-[#D6E0EC] px-4 py-3 text-center align-middle text-sm font-bold text-navy">{stats.total}</td>
                      <td className="border-l border-[#D6E0EC] px-4 py-3 text-center align-middle text-sm font-bold text-navy">{stats.processing}</td>
                      <td className="border-l border-[#D6E0EC] px-4 py-3 text-center align-middle text-sm font-bold text-navy">{stats.uninterested}</td>
                      <td className="border-l border-[#D6E0EC] px-4 py-3 text-center align-middle text-sm font-bold text-navy">{stats.registered}</td>
                      <td className="px-4 py-3 text-center align-middle">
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
                                    <th key={header} className="border-l border-[#D6E0EC] px-4 py-2.5 text-sm font-bold last:border-l-0">{header}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {own.map((client, row) => (
                                  <tr key={client.id} className="border-t border-[#D6E0EC]">
                                    <td className="border-l border-[#D6E0EC] px-4 py-2.5 text-sm font-bold text-navy">{row + 1}</td>
                                    <td className="whitespace-nowrap border-l border-[#D6E0EC] px-4 py-2.5 text-sm font-bold text-navy">{client.name}</td>
                                    <td className="whitespace-nowrap border-l border-[#D6E0EC] px-4 py-2.5 text-sm text-navy">{client.program}</td>
                                    <td className="border-l border-[#D6E0EC] px-4 py-2.5 text-sm text-navy">{client.city}</td>
                                    <td className="border-l border-[#D6E0EC] px-4 py-2.5 text-sm text-navy">{formatDate(client.referredAt)}</td>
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
