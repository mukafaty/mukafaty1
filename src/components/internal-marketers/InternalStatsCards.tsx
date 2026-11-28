import { Clock, UserCheck, UserX, Users } from "lucide-react";
import type { InternalClientStats } from "@/data/internalMarketers";

const card = "rounded-2xl border border-admin-navy/5 bg-card shadow-[0_2px_10px_-4px_rgb(15_30_70/0.12)]";

export function InternalStatsCards({ stats, ready = true }: { stats: InternalClientStats; ready?: boolean }) {
  const cards = [
    { title: "إجمالي العملاء", value: stats.total, icon: Users, cls: "bg-admin-blue/10 text-admin-blue" },
    { title: "جاري المعالجة", value: stats.processing, icon: Clock, cls: "bg-admin-amber/15 text-admin-amber" },
    { title: "لا يرغب", value: stats.uninterested, icon: UserX, cls: "bg-admin-red/10 text-admin-red" },
    { title: "تم التسجيل", value: stats.registered, icon: UserCheck, cls: "bg-admin-green/10 text-admin-green" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => (
        <div key={item.title} className={`${card} flex items-center justify-between p-5`}>
          <div>
            <div className="text-[15px] font-bold">{item.title}</div>
            <div className="mt-2 text-3xl font-extrabold">{ready ? item.value.toLocaleString("en-US") : "—"}</div>
          </div>
          <span className={`grid h-14 w-14 place-items-center rounded-full ${item.cls}`}>
            <item.icon size={26} />
          </span>
        </div>
      ))}
    </div>
  );
}
