import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardEdit, RotateCcw, Search, UsersRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  INTERNAL_STATUS_LABEL,
  clientsForMarketer,
  filterInternalClients,
  internalClientStats,
  type InternalClient,
  type InternalClientStatus,
  type InternalMarketer,
} from "@/data/internalMarketers";
import { InternalStatsCards } from "./InternalStatsCards";

const card = "rounded-2xl border border-admin-navy/5 bg-card shadow-[0_2px_10px_-4px_rgb(15_30_70/0.12)]";
const field = "h-11 w-full rounded-xl border border-admin-navy/10 bg-card px-3 text-sm outline-none focus:border-admin-blue";
const statusTone: Record<InternalClientStatus, string> = {
  processing: "bg-admin-amber/15 text-admin-amber",
  uninterested: "bg-admin-red/10 text-admin-red",
  registered: "bg-admin-green/10 text-admin-green",
};
const HEADERS = ["اسم العميل", "رقم الجوال", "البرنامج التدريبي", "المدينة", "تاريخ الإسناد", "الحالة", "آخر تحديث", "الإجراء"];

export function formatInternalDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type Props = {
  marketer: InternalMarketer;
  clients: InternalClient[];
  ready: boolean;
  actorName: string;
  title?: string;
  description?: string;
  showBack?: boolean;
  onUpdateStatus: (
    clientId: string,
    status: InternalClientStatus,
    note: string,
    actorName: string,
    changedAt: string,
  ) => void;
};

export function InternalClientsPanel({
  marketer,
  clients,
  ready,
  actorName,
  title,
  description,
  showBack = false,
  onUpdateStatus,
}: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | InternalClientStatus>("all");
  const [program, setProgram] = useState("all");
  const [city, setCity] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<InternalClientStatus>("processing");
  const [note, setNote] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const scoped = useMemo(() => clientsForMarketer(clients, marketer.id), [clients, marketer.id]);
  const stats = useMemo(() => internalClientStats(scoped), [scoped]);
  const rows = useMemo(() => filterInternalClients(scoped, { query, status, program, city }), [scoped, query, status, program, city]);
  const programs = useMemo(() => Array.from(new Set(scoped.map((client) => client.program))), [scoped]);
  const cities = useMemo(() => Array.from(new Set(scoped.map((client) => client.city))), [scoped]);
  const selected = scoped.find((client) => client.id === selectedId) ?? null;

  const reset = () => {
    setQuery("");
    setStatus("all");
    setProgram("all");
    setCity("all");
  };

  const openUpdate = (client: InternalClient) => {
    setSelectedId(client.id);
    setDraftStatus(client.status);
    setNote("");
    setSavedMessage("");
  };

  const save = () => {
    if (!selected) return;
    onUpdateStatus(selected.id, draftStatus, note, actorName, new Date().toISOString());
    setSavedMessage(`تم تحديث حالة ${selected.name} وحفظ سجل المتابعة.`);
    setSelectedId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold md:text-3xl">
            <UsersRound className="text-admin-blue" size={28} />
            {title ?? `عملاء ${marketer.name}`}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{description ?? `العملاء المسندون إلى ${marketer.name} فقط`}</p>
        </div>
        {showBack && (
          <Link to="/admin/internal-marketers" className="inline-flex h-10 items-center gap-2 rounded-xl border border-admin-navy/15 bg-card px-4 text-sm font-bold hover:bg-admin-canvas">
            <ArrowRight size={17} /> رجوع إلى جدول الفريق
          </Link>
        )}
      </div>

      <InternalStatsCards stats={stats} ready={ready} />

      <div className={`${card} grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[1.7fr_1fr_1.2fr_1fr_auto]`}>
        <div className="relative sm:col-span-2 xl:col-span-1">
          <Search size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            aria-label="بحث باسم العميل أو رقم الجوال"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="بحث باسم العميل أو رقم الجوال"
            className={`${field} pe-3 ps-10`}
          />
        </div>
        <select aria-label="فلترة حسب الحالة" value={status} onChange={(event) => setStatus(event.target.value as "all" | InternalClientStatus)} className={field}>
          <option value="all">جميع الحالات</option>
          {Object.entries(INTERNAL_STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select aria-label="فلترة حسب البرنامج التدريبي" value={program} onChange={(event) => setProgram(event.target.value)} className={field}>
          <option value="all">جميع البرامج التدريبية</option>
          {programs.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select aria-label="فلترة حسب المدينة" value={city} onChange={(event) => setCity(event.target.value)} className={field}>
          <option value="all">جميع المدن</option>
          {cities.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="button" onClick={reset} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-admin-navy/10 px-4 text-sm font-bold text-admin-navy hover:bg-admin-canvas">
          <RotateCcw size={16} /> مسح الفلاتر
        </button>
      </div>

      {savedMessage && <p role="status" className="rounded-xl bg-admin-green/10 px-4 py-3 text-sm font-bold text-admin-green">{savedMessage}</p>}

      <section className={`${card} min-w-0 p-4 md:p-5`}>
        <h2 className="mb-4 text-lg font-extrabold">قائمة العملاء <span className="text-sm font-medium text-muted-foreground">({rows.length})</span></h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1120px] text-right text-sm">
            <thead>
              <tr className="bg-admin-canvas text-admin-navy">
                {HEADERS.map((header) => <th key={header} className="whitespace-nowrap px-3 py-3 font-bold">{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((client) => (
                <tr key={client.id} className="border-b border-admin-navy/5 last:border-0">
                  <td className="whitespace-nowrap px-3 py-3 font-bold">{client.name}</td>
                  <td className="whitespace-nowrap px-3 py-3" dir="ltr">{client.phone}</td>
                  <td className="whitespace-nowrap px-3 py-3">{client.program}</td>
                  <td className="whitespace-nowrap px-3 py-3">{client.city}</td>
                  <td className="whitespace-nowrap px-3 py-3" dir="ltr">{formatInternalDate(client.assignedAt)}</td>
                  <td className="px-3 py-3"><span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${statusTone[client.status]}`}>{INTERNAL_STATUS_LABEL[client.status]}</span></td>
                  <td className="whitespace-nowrap px-3 py-3" dir="ltr">{formatInternalDate(client.updatedAt)}</td>
                  <td className="px-3 py-3">
                    <button type="button" onClick={() => openUpdate(client)} className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg bg-admin-blue px-3 text-xs font-bold text-primary-foreground hover:bg-admin-navy">
                      <ClipboardEdit size={15} /> تحديث الحالة
                    </button>
                  </td>
                </tr>
              ))}
              {ready && rows.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-10 text-center text-muted-foreground">لا توجد عملاء مطابقون للبحث أو الفلاتر.</td></tr>
              )}
              {!ready && (
                <tr><td colSpan={8} className="px-3 py-10 text-center text-muted-foreground">جارٍ تحميل العملاء...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-2xl text-right sm:max-w-xl">
          {selected && (
            <>
              <DialogHeader className="text-right sm:text-right">
                <DialogTitle className="text-xl font-extrabold text-admin-navy">تحديث حالة العميل</DialogTitle>
                <DialogDescription>{selected.name} — الحالة الحالية: {INTERNAL_STATUS_LABEL[selected.status]}</DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <label htmlFor="internal-client-status" className="text-sm font-bold">الحالة الجديدة</label>
                <select id="internal-client-status" value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as InternalClientStatus)} className={field}>
                  {Object.entries(INTERNAL_STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="internal-client-note" className="text-sm font-bold">ملاحظة متابعة <span className="font-normal text-muted-foreground">(اختيارية)</span></label>
                <textarea id="internal-client-note" value={note} onChange={(event) => setNote(event.target.value)} rows={3} placeholder="أضف تفاصيل المتابعة أو سبب تعديل الحالة" className="w-full resize-none rounded-xl border border-admin-navy/10 bg-card p-3 text-sm outline-none focus:border-admin-blue" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={save} className="h-11 flex-1 rounded-xl bg-admin-blue px-5 text-sm font-bold text-primary-foreground hover:bg-admin-navy">حفظ</button>
                <button type="button" onClick={() => setSelectedId(null)} className="h-11 flex-1 rounded-xl border border-admin-navy/15 px-5 text-sm font-bold hover:bg-admin-canvas">إلغاء</button>
              </div>
              <div className="border-t border-admin-navy/10 pt-4">
                <h3 className="mb-3 text-sm font-extrabold">سجل تغييرات الحالة</h3>
                {selected.history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">لا توجد تعديلات سابقة لهذا العميل.</p>
                ) : (
                  <div className="max-h-56 space-y-3 overflow-y-auto">
                    {selected.history.map((entry) => (
                      <div key={entry.id} className="rounded-xl bg-admin-canvas p-3 text-xs leading-6">
                        <div className="font-bold">{INTERNAL_STATUS_LABEL[entry.previousStatus]} إلى {INTERNAL_STATUS_LABEL[entry.newStatus]}</div>
                        <div>بواسطة: {entry.changedBy} — <span dir="ltr">{formatInternalDate(entry.changedAt)}</span></div>
                        {entry.note && <div>الملاحظة: {entry.note}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
