import type { InterestRecord } from "./adminInterests";

export const INTERNAL_MARKETER_IDS = ["majed", "abdulrahman", "abdulkarim", "mohammed", "adel", "sarmad", "ahmed", "anas", "aysar", "abdulsalam"] as const;
export type InternalMarketerId = (typeof INTERNAL_MARKETER_IDS)[number];

export const INTERNAL_MARKETERS = [
  { id: "majed", name: "ماجد المظلوم", email: "majed@demo.com" },
  { id: "abdulrahman", name: "عبدالرحمن الزهارنة", email: "abdulrahman@demo.com" },
  { id: "ahmed", name: "أحمد يوسف", email: "ahmed@demo.com" },
  { id: "sarmad", name: "سرمد خالد", email: "sarmad@demo.com" },
  { id: "anas", name: "أنس المظلوم", email: "anas@demo.com" },
] as const satisfies readonly { id: InternalMarketerId; name: string; email: string }[];

/** Assignment dropdown options on /admin/interests, in the requested order. */
export const INTERNAL_ASSIGNMENT_MARKETERS = [
  { id: "majed", name: "ماجد المظلوم" },
  { id: "abdulrahman", name: "عبدالرحمن الزهارنة" },
  { id: "abdulkarim", name: "عبدالكريم الريمي" },
  { id: "mohammed", name: "محمد الزهارنة" },
  { id: "adel", name: "عادل الشبراوي" },
  { id: "sarmad", name: "سرمد خالد" },
  { id: "ahmed", name: "أحمد يوسف" },
  { id: "anas", name: "أنس المظلوم" },
  { id: "aysar", name: "أيسر وكيل" },
  { id: "abdulsalam", name: "عبدالسلام بن سويلم" },
] as const satisfies readonly { id: InternalMarketerId; name: string }[];

export type InternalMarketer = (typeof INTERNAL_MARKETERS)[number];

export function isInternalMarketerId(value: unknown): value is InternalMarketerId {
  return typeof value === "string" && INTERNAL_MARKETER_IDS.includes(value as InternalMarketerId);
}

export function getInternalMarketer(id: string) {
  return INTERNAL_MARKETERS.find((marketer) => marketer.id === id);
}

export const INTERNAL_CLIENT_STATUSES = ["processing", "uninterested", "registered"] as const;
export type InternalClientStatus = (typeof INTERNAL_CLIENT_STATUSES)[number];

export const INTERNAL_STATUS_LABEL: Record<InternalClientStatus, string> = {
  processing: "جاري المعالجة",
  uninterested: "لا يرغب",
  registered: "تم التسجيل",
};

export type InternalStatusHistory = {
  id: string;
  previousStatus: InternalClientStatus;
  newStatus: InternalClientStatus;
  changedBy: string;
  changedAt: string;
  note: string;
};

export type InternalClient = {
  id: string;
  sourceInterestId?: number | undefined;
  name: string;
  phone: string;
  program: string;
  city: string;
  assignedAt: string;
  status: InternalClientStatus;
  updatedAt: string;
  assignedTo: InternalMarketerId;
  externalReferrer: string;
  note: string;
  history: InternalStatusHistory[];
};

export type InternalClientStats = {
  total: number;
  processing: number;
  uninterested: number;
  registered: number;
};

const CLIENT_NAMES = [
  "فادي حسن المالكي", "فواز حسين الشهري", "سلطان أحمد البقمي", "تركي عادل الشمراني", "عبدالله سامي الغامدي",
  "خالد ناصر العتيبي", "عمر يوسف الحربي", "عبدالعزيز فيصل السبيعي", "فيصل منصور الثبيتي", "راكان سعد الدوسري",
  "بدر عبدالله القحطاني", "طلال فهد الزهراني", "راكان محمد الدوسري", "أنس رائد باعشن", "وليد صابر الحازمي",
  "سعد سعيد الشهري", "يزيد صالح المطيري", "ريان خالد الجهني", "نايف عمر الشريف", "مشعل تركي العنزي",
  "ماجد سالم الغامدي", "حسام وليد العمودي", "زياد سامي القرني", "معاذ إبراهيم الأنصاري", "عادل حمزة الصاعدي",
] as const;

const PROGRAMS = [
  "دبلوم إدارة الموارد البشرية",
  "دبلوم إدارة الأعمال",
  "دبلوم الأمن السيبراني",
  "دبلوم التسويق الرقمي",
  "دبلوم المحاسبة المالية",
] as const;
const CITIES = ["جدة", "الرياض", "مكة المكرمة", "ينبع"] as const;
const EXTERNAL_REFERRERS = ["أحمد السبيعي", "سالم الغامدي", "نورة العنزي", "ماجد العتيبي", "هند الدوسري"] as const;
const STATUS_PATTERN: readonly InternalClientStatus[] = ["processing", "registered", "processing", "uninterested", "registered"];

/** Fixed demo clients: five per internal marketer, with no database dependency. */
export function buildInternalClients(): InternalClient[] {
  return INTERNAL_MARKETERS.flatMap((marketer, marketerIndex) =>
    Array.from({ length: 5 }, (_, clientIndex): InternalClient => {
      const index = marketerIndex * 5 + clientIndex;
      const day = String(8 + (index % 18)).padStart(2, "0");
      const timestamp = `2026-11-${day}T${String(9 + (index % 8)).padStart(2, "0")}:30:00.000Z`;
      return {
        id: `internal-${index + 1}`,
        name: CLIENT_NAMES[index]!,
        phone: `05${String(51000000 + index * 13731).padStart(8, "0")}`,
        program: PROGRAMS[(index + marketerIndex) % PROGRAMS.length]!,
        city: CITIES[(index + clientIndex) % CITIES.length]!,
        assignedAt: timestamp,
        status: STATUS_PATTERN[(clientIndex + marketerIndex) % STATUS_PATTERN.length]!,
        updatedAt: timestamp,
        assignedTo: marketer.id,
        externalReferrer: EXTERNAL_REFERRERS[index % EXTERNAL_REFERRERS.length]!,
        note: "",
        history: [],
      };
    }),
  );
}

export function clientsForMarketer(records: InternalClient[], marketerId: InternalMarketerId) {
  return records.filter((client) => client.assignedTo === marketerId);
}

export function internalClientStats(records: InternalClient[], marketerId?: InternalMarketerId): InternalClientStats {
  const scoped = marketerId ? clientsForMarketer(records, marketerId) : records;
  return {
    total: scoped.length,
    processing: scoped.filter((client) => client.status === "processing").length,
    uninterested: scoped.filter((client) => client.status === "uninterested").length,
    registered: scoped.filter((client) => client.status === "registered").length,
  };
}

export function updateInternalClientStatus(
  records: InternalClient[],
  clientId: string,
  newStatus: InternalClientStatus,
  note: string,
  changedBy: string,
  changedAt: string,
) {
  return records.map((client) => {
    if (client.id !== clientId) return client;
    const entry: InternalStatusHistory = {
      id: `${client.id}-${changedAt}-${client.history.length + 1}`,
      previousStatus: client.status,
      newStatus,
      changedBy,
      changedAt,
      note: note.trim(),
    };
    return {
      ...client,
      status: newStatus,
      note: note.trim(),
      updatedAt: changedAt,
      history: [entry, ...client.history],
    };
  });
}

/** Assigning an interest never overwrites its external referral owner. */
export function assignInterestRecords(
  records: InternalClient[],
  interests: InterestRecord[],
  assignedTo: InternalMarketerId,
  changedAt: string,
) {
  const result = [...records];
  for (const interest of interests) {
    const id = `interest-${interest.id}`;
    const existingIndex = result.findIndex((client) => client.id === id);
    if (existingIndex >= 0) {
      const existing = result[existingIndex]!;
      result[existingIndex] = {
        ...existing,
        name: interest.name,
        phone: interest.phone,
        program: interest.program,
        city: interest.city,
        externalReferrer: interest.marketer,
        assignedTo,
        assignedAt: changedAt,
        updatedAt: changedAt,
      };
      continue;
    }
    result.unshift({
      id,
      sourceInterestId: interest.id,
      name: interest.name,
      phone: interest.phone,
      program: interest.program,
      city: interest.city,
      assignedAt: changedAt,
      status: interest.status,
      updatedAt: changedAt,
      assignedTo,
      externalReferrer: interest.marketer,
      note: "",
      history: [],
    });
  }
  return result;
}

export type InternalClientFilters = {
  query: string;
  status: "all" | InternalClientStatus;
  program: string;
  city: string;
};

export function filterInternalClients(records: InternalClient[], filters: InternalClientFilters) {
  const query = filters.query.trim();
  return records.filter((client) =>
    (!query || client.name.includes(query) || client.phone.includes(query)) &&
    (filters.status === "all" || client.status === filters.status) &&
    (filters.program === "all" || client.program === filters.program) &&
    (filters.city === "all" || client.city === filters.city),
  );
}
