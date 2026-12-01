export type PreviewStatus = "processing" | "uninterested" | "registered";
export type PreviewPeriod = "all" | "7" | "30" | "90";
export type PreviewClient = {
  id: string;
  marketerId: string;
  name: string;
  phone?: string;
  program: string;
  city: string;
  referredAt: string;
  status: PreviewStatus;
};
export type PreviewFilters = { query: string; marketer?: string; status: string; city: string; period: PreviewPeriod };

// A stable mock snapshot keeps SSR, filters and tests on the same calendar day.
export const PREVIEW_DATE = "2026-11-29";
export const PREVIEW_CITIES = ["جدة", "الرياض", "مكة المكرمة", "ينبع"];
export const PREVIEW_STATUS_LABELS = {
  processing: "جاري المعالجة",
  uninterested: "لا يرغب",
  registered: "تم التسجيل",
} as const;
export const PREVIEW_TEAM = [
  { id: "abdulrahman", name: "عبدالرحمن الزهارنة", counts: [6, 4, 8] },
  { id: "abdulkarim", name: "عبدالكريم الريمي", counts: [5, 2, 7] },
  { id: "mohammed", name: "محمد الزهارنة", counts: [6, 3, 7] },
  { id: "adel", name: "عادل الشبراوي", counts: [4, 2, 5] },
  { id: "sarmad", name: "سرمد خالد", counts: [3, 2, 4] },
  { id: "ahmed", name: "أحمد يوسف", counts: [6, 3, 6] },
  { id: "anas", name: "أنس المظلوم", counts: [4, 3, 5] },
  { id: "aysar", name: "أيسر وكيل", counts: [4, 2, 4] },
  { id: "abdulsalam", name: "عبدالسلام بن سويلم", counts: [5, 3, 5] },
  { id: "mahmoud", name: "محمود رمضان", counts: [3, 1, 4] },
  { id: "bakeer", name: "أحمد بكير", counts: [5, 2, 5] },
  { id: "majed", name: "ماجد المظلوم", counts: [7, 4, 6] },
] as const;
const names = ["فادي حسن", "سعد سعيد", "فواز حسين", "سعود محسن", "خالد ناصر", "بدر عبدالله", "طلال فهد", "نايف عمر", "عمر يوسف", "راكان محمد", "سلطان أحمد", "يزيد صالح", "عبدالعزيز فيصل", "حسام وليد", "مشعل تركي", "وليد صابر", "فيصل منصور", "عادل حمزة"];
const families = ["المالكي", "الشهري", "العتيبي", "الحارثي", "القحطاني", "الغامدي", "الزهراني", "الشريف", "الحربي", "الدوسري", "البقمي", "المطيري"];
const programs = ["دبلوم إدارة الموارد البشرية", "دبلوم إدارة الأعمال", "دبلوم الأمن السيبراني", "دبلوم التسويق الرقمي", "دبلوم الذكاء الاصطناعي", "دبلوم المحاسبة المالية"];
const ages = [0, 2, 5, 6, 7, 10, 16, 25, 29, 30, 42, 60, 75, 89, 90, 100, 120, 150];
const statuses: PreviewStatus[] = ["processing", "uninterested", "registered"];
export const PREVIEW_CLIENTS: PreviewClient[] = PREVIEW_TEAM.flatMap((marketer, teamIndex) => {
  let offset = 0;
  return marketer.counts.flatMap((count, statusIndex) => Array.from({ length: count }, () => {
    const index = offset++;
    const day = new Date(`${PREVIEW_DATE}T00:00:00Z`);
    day.setUTCDate(day.getUTCDate() - (ages[(index + teamIndex) % ages.length] ?? 0));
    return {
      id: `${marketer.id}-${index + 1}`,
      marketerId: marketer.id,
      name: `${names[index % names.length] ?? "فادي حسن"} ${families[(index + teamIndex) % families.length] ?? "المالكي"}`,
      program: programs[(index + teamIndex) % programs.length] ?? "دبلوم إدارة الأعمال",
      city: PREVIEW_CITIES[(index + teamIndex) % PREVIEW_CITIES.length] ?? "جدة",
      referredAt: day.toISOString().slice(0, 10),
      status: statuses[statusIndex] ?? "processing",
    };
  }));
});
export function filterPreviewClients(clients: readonly PreviewClient[], filters: PreviewFilters, referenceDate = PREVIEW_DATE) {
  const query = filters.query.trim();
  const today = Date.parse(`${referenceDate}T00:00:00Z`);
  return clients.filter((client) => {
    if (query && !client.name.includes(query) && !(client.phone ?? "").includes(query)) return false;
    if (filters.marketer && filters.marketer !== "all" && client.marketerId !== filters.marketer) return false;
    if (filters.status !== "all" && client.status !== filters.status) return false;
    if (filters.city !== "all" && client.city !== filters.city) return false;
    if (filters.period !== "all") {
      const age = (today - Date.parse(`${client.referredAt}T00:00:00Z`)) / 86400000;
      if (age < 0 || age >= Number(filters.period)) return false;
    }
    return true;
  });
}
export function previewClientStats(clients: readonly PreviewClient[]) {
  return {
    total: clients.length,
    processing: clients.filter((client) => client.status === "processing").length,
    uninterested: clients.filter((client) => client.status === "uninterested").length,
    registered: clients.filter((client) => client.status === "registered").length,
  };
}