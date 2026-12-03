import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Calendar, ChevronDown, ClipboardEdit, Filter, LogOut, MapPin, Search, UserRound, UsersRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
const logo = { url: "/images/admin/mukafaty-logo-white.png" } as const;
import { RequireMajedAuth, signOutMajed } from "@/lib/internal-marketer-auth";
import {
  PREVIEW_CITIES,
  PREVIEW_STATUS_LABELS,
  filterPreviewClients,
  type PreviewClient,
  type PreviewPeriod,
  type PreviewStatus,
} from "@/data/internalTeamPreview";
import { usePreviewClients } from "@/data/internalTeamPreviewStore";

export const Route = createFileRoute("/internal-marketer/clients")({
  head: () => ({
    meta: [
      { title: "عملائي — ماجد المظلوم | مكافآتي" },
      { name: "description", content: "صفحة ماجد المظلوم التجريبية لمتابعة العملاء وتحديث حالات التسجيل." },
      { property: "og:title", content: "عملائي — ماجد المظلوم | مكافآتي" },
      { property: "og:description", content: "متابعة عملاء المسوق الداخلي وحالات التسجيل في مكافآتي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MajedClientsRoute,
});

const STATUS_TONE: Record<PreviewStatus, string> = {
  processing: "bg-admin-blue/10 text-admin-blue ring-1 ring-admin-blue/15",
  uninterested: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
  registered: "bg-admin-green/10 text-admin-green ring-1 ring-admin-green/20",
};

const selectClass = "h-12 w-full cursor-pointer appearance-none rounded-2xl border border-border bg-card pr-9 pl-7 text-[13px] font-bold text-navy outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-100";

function SelectFilter({ label, icon: Icon, value, onChange, options, disabled = false }: {
  label: string;
  icon: typeof Filter;
  value: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div className="relative min-w-0">
      <Icon size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
      <select aria-label={label} value={value} onChange={(event) => onChange?.(event.target.value)} disabled={disabled} className={selectClass}>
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

function MajedClientsRoute() {
  return <RequireMajedAuth><MajedClientsPage /></RequireMajedAuth>;
}

function MajedClientsPage() {
  const navigate = useNavigate();
  const { clients, ready, updateStatus } = usePreviewClients();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | PreviewStatus>("all");
  const [city, setCity] = useState("all");
  const [period, setPeriod] = useState<PreviewPeriod>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<PreviewStatus>("processing");

  const ownClients = useMemo(() => clients.filter((client) => client.marketerId === "majed"), [clients]);
  const rows = useMemo(() => filterPreviewClients(ownClients, { query, marketer: "majed", status, city, period }), [ownClients, query, status, city, period]);
  const selected = ownClients.find((client) => client.id === selectedId) ?? null;

  const openUpdate = (client: PreviewClient) => {
    setSelectedId(client.id);
    setDraftStatus(client.status);
  };

  const save = () => {
    if (!selected) return;
    updateStatus(selected.id, draftStatus);
    setSelectedId(null);
  };

  const logout = async () => {
    await navigate({ to: "/admin", replace: true });
    signOutMajed();
  };

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-admin-canvas font-sans text-admin-navy">
      <header className="bg-admin-navy text-primary-foreground">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center gap-3 px-4 md:px-7">
          <img src={logo.url} alt="مكافآتي Mukafaty" className="h-11 w-auto object-contain" />
          <div className="ms-auto flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2 text-sm font-bold sm:text-base"><UserRound size={20} /> ماجد المظلوم</div>
            <Button type="button" onClick={() => void logout()} variant="outline" className="h-10 gap-2 border-primary-foreground/20 bg-transparent px-3 text-primary-foreground hover:bg-admin-navy-soft hover:text-primary-foreground sm:px-4">
              <LogOut size={17} className="rotate-180" /> تسجيل الخروج
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] space-y-5 p-4 md:p-7">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold md:text-3xl"><UsersRound className="text-admin-blue" size={28} /> عملائي</h1>
          <p className="mt-1 text-sm text-muted-foreground">متابعة عملاء ماجد المظلوم وتحديث حالات التسجيل</p>
        </div>

        <section className="min-w-0 rounded-3xl border border-border bg-card p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.35fr)_repeat(4,minmax(0,1fr))]">
            <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
              <Search size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="البحث عن عميل"
                aria-label="البحث عن عميل بالاسم أو رقم الجوال"
                className="h-12 w-full rounded-2xl border border-border bg-card pr-10 pl-4 text-sm font-bold text-navy outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
            </div>
            <SelectFilter label="المسوق" icon={UserRound} value="majed" disabled options={[{ value: "majed", label: "ماجد المظلوم" }]} />
            <SelectFilter label="الحالة" icon={Filter} value={status} onChange={(value) => setStatus(value as "all" | PreviewStatus)} options={[{ value: "all", label: "كل الحالات" }, ...Object.entries(PREVIEW_STATUS_LABELS).map(([value, label]) => ({ value, label }))]} />
            <SelectFilter label="المدينة" icon={MapPin} value={city} onChange={setCity} options={[{ value: "all", label: "كل المدن" }, ...PREVIEW_CITIES.map((item) => ({ value: item, label: item }))]} />
            <SelectFilter label="الفترة" icon={Calendar} value={period} onChange={(value) => setPeriod(value as PreviewPeriod)} options={[{ value: "all", label: "كل الفترات" }, { value: "7", label: "آخر 7 أيام" }, { value: "30", label: "آخر 30 يومًا" }, { value: "90", label: "آخر 90 يومًا" }]} />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">قائمة العملاء</h2>
            <p role="status" className="text-sm font-bold text-muted-foreground">عدد النتائج: <span className="text-admin-blue">{rows.length}</span> من {ownClients.length}</p>
          </div>

          <div className="mt-3 max-w-full overflow-x-auto rounded-2xl border border-border">
            <table className="w-full min-w-[1160px] border-collapse text-right">
              <thead>
                <tr className="bg-navy-deep text-primary-foreground">
                  {["الرقم", "اسم العميل", "رقم الجوال", "البرنامج التدريبي", "المدينة", "تاريخ الإحالة", "حالة التسجيل", "الإجراء"].map((header) => (
                    <th key={header} className="whitespace-nowrap border-l border-primary-foreground/20 px-4 py-3.5 text-center text-sm font-bold last:border-l-0">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((client, index) => (
                  <tr key={client.id} className="border-t border-balance-payments-divider odd:bg-card even:bg-brand-soft/70">
                    <td className="border-l border-balance-payments-divider px-4 py-3 text-center text-sm font-bold">{index + 1}</td>
                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-3 text-sm font-extrabold">{client.name}</td>
                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-3 text-center text-sm" dir="ltr">{client.phone ?? "—"}</td>
                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-3 text-sm">{client.program}</td>
                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-3 text-center text-sm">{client.city}</td>
                    <td className="whitespace-nowrap border-l border-balance-payments-divider px-4 py-3 text-center text-sm" dir="ltr">{formatDate(client.referredAt)}</td>
                    <td className="border-l border-balance-payments-divider px-4 py-3 text-center"><span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${STATUS_TONE[client.status]}`}>{PREVIEW_STATUS_LABELS[client.status]}</span></td>
                    <td className="px-4 py-3 text-center">
                      <Button type="button" onClick={() => openUpdate(client)} className="inline-flex h-9 gap-2 whitespace-nowrap rounded-lg bg-admin-blue px-3 text-xs font-bold text-primary-foreground hover:bg-admin-navy">
                        <ClipboardEdit size={15} /> تحديث الحالة
                      </Button>
                    </td>
                  </tr>
                ))}
                {ready && rows.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-sm font-bold text-muted-foreground">لا يوجد عملاء مطابقون للبحث أو الفلاتر المحددة</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
        <DialogContent dir="rtl" className="rounded-2xl text-right sm:max-w-lg">
          {selected && <>
            <DialogHeader className="text-right sm:text-right">
              <DialogTitle className="text-xl font-extrabold text-admin-navy">تحديث حالة التسجيل</DialogTitle>
              <DialogDescription>{selected.name} — الحالة الحالية: {PREVIEW_STATUS_LABELS[selected.status]}</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <label htmlFor="majed-client-status" className="text-sm font-bold">حالة التسجيل</label>
              <select id="majed-client-status" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as PreviewStatus)} className="h-12 w-full rounded-xl border border-border bg-card px-3 text-sm font-bold outline-none focus:border-brand">
                {Object.entries(PREVIEW_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={save} className="h-11 flex-1 rounded-xl bg-admin-blue text-sm font-bold text-primary-foreground hover:bg-admin-navy">حفظ</Button>
              <Button type="button" onClick={() => setSelectedId(null)} variant="outline" className="h-11 flex-1 rounded-xl text-sm font-bold">إلغاء</Button>
            </div>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
