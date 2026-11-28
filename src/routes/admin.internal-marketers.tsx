import { createFileRoute } from "@tanstack/react-router";
import { Eye, UsersRound } from "lucide-react";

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

const TEAM_HEADERS = ["المسوق", "إجمالي العملاء", "جاري المعالجة", "لا يرغب", "تم التسجيل", "الإجراء"];

/** Fixed demo numbers for the visual review only — no accounts, no database. */
const TEAM_ROWS = [
  { name: "ماجد المظلوم", total: 12, processing: 5, uninterested: 3, registered: 4 },
  { name: "عبدالرحمن الزهارنة", total: 9, processing: 4, uninterested: 2, registered: 3 },
  { name: "أحمد يوسف", total: 15, processing: 6, uninterested: 3, registered: 6 },
  { name: "سرمد خالد", total: 7, processing: 2, uninterested: 3, registered: 2 },
  { name: "أنس المظلوم", total: 11, processing: 4, uninterested: 2, registered: 5 },
];

const CLIENT_HEADERS = ["اسم العميل", "البرنامج التدريبي", "الحالة"];

const EXAMPLE_CLIENTS = [
  { name: "فادي حسن المالكي", program: "دبلوم إدارة الموارد البشرية", status: "processing" },
  { name: "سلطان أحمد البقمي", program: "دبلوم الأمن السيبراني", status: "uninterested" },
  { name: "خالد ناصر العتيبي", program: "دبلوم التسويق الرقمي", status: "registered" },
] as const;

const STATUS_LABEL = {
  processing: "جاري المعالجة",
  uninterested: "لا يرغب",
  registered: "تم التسجيل",
} as const;

const STATUS_TONE = {
  processing: "bg-admin-amber/15 text-admin-amber",
  uninterested: "bg-admin-red/10 text-admin-red",
  registered: "bg-admin-green/10 text-admin-green",
} as const;

function InternalMarketersPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold md:text-3xl">
          <UsersRound className="text-admin-blue" size={28} /> المسوقون (داخلي)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">متابعة فريق المتابعة الداخلي والعملاء المسندين إلى كل مسوق</p>
      </div>

      <section className={`${card} min-w-0 p-4 md:p-5`}>
        <h2 className="mb-4 text-lg font-extrabold">فريق المسوقين الداخليين</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-right text-sm">
            <thead>
              <tr className="bg-admin-canvas text-admin-navy">
                {TEAM_HEADERS.map((header) => <th key={header} className="whitespace-nowrap px-4 py-3 font-bold">{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {TEAM_ROWS.map((row) => (
                <tr key={row.name} className="border-b border-admin-navy/5 last:border-0">
                  <td className="whitespace-nowrap px-4 py-4 font-bold">{row.name}</td>
                  <td className="px-4 py-4 font-bold">{row.total}</td>
                  <td className="px-4 py-4">{row.processing}</td>
                  <td className="px-4 py-4">{row.uninterested}</td>
                  <td className="px-4 py-4">{row.registered}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      aria-label={`عرض عملاء ${row.name}`}
                      className="inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-admin-blue px-4 text-xs font-bold text-primary-foreground hover:bg-admin-navy"
                    >
                      <Eye size={16} /> عرض العملاء
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${card} min-w-0 p-4 md:p-5`}>
        <h2 className="mb-4 text-lg font-extrabold">عملاء أحمد يوسف — مثال توضيحي</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[620px] text-right text-sm">
            <thead>
              <tr className="bg-admin-canvas text-admin-navy">
                {CLIENT_HEADERS.map((header) => <th key={header} className="whitespace-nowrap px-4 py-3 font-bold">{header}</th>)}
              </tr>
            </thead>
            <tbody>
              {EXAMPLE_CLIENTS.map((client) => (
                <tr key={client.name} className="border-b border-admin-navy/5 last:border-0">
                  <td className="whitespace-nowrap px-4 py-4 font-bold">{client.name}</td>
                  <td className="whitespace-nowrap px-4 py-4">{client.program}</td>
                  <td className="px-4 py-4">
                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${STATUS_TONE[client.status]}`}>
                      {STATUS_LABEL[client.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
