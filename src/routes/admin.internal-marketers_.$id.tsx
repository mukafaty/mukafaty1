import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, UsersRound } from "lucide-react";
import { InternalClientsPanel } from "@/components/internal-marketers/InternalClientsPanel";
import { getInternalMarketer } from "@/data/internalMarketers";
import { useInternalClients } from "@/data/internalMarketersStore";

export const Route = createFileRoute("/admin/internal-marketers_/$id")({
  head: () => ({
    meta: [
      { title: "عملاء المسوق الداخلي — لوحة الإدارة مكافآتي" },
      { name: "description", content: "عرض العملاء المسندين إلى مسوق داخلي وتحديث حالات المتابعة." },
      { property: "og:title", content: "عملاء المسوق الداخلي — مكافآتي" },
      { property: "og:description", content: "عرض العملاء المسندين إلى مسوق داخلي وتحديث حالات المتابعة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InternalMarketerClientsPage,
});

function InternalMarketerClientsPage() {
  const { id } = Route.useParams();
  const marketer = getInternalMarketer(id);
  const { clients, ready, updateStatus } = useInternalClients();

  if (!marketer) {
    return (
      <div className="rounded-2xl border border-admin-navy/5 bg-card p-8 text-center">
        <UsersRound className="mx-auto mb-3 text-admin-blue" size={32} />
        <h1 className="text-xl font-extrabold">المسوق الداخلي غير موجود</h1>
        <Link to="/admin/internal-marketers" className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-admin-blue px-4 text-sm font-bold text-primary-foreground">
          <ArrowRight size={17} /> رجوع إلى جدول الفريق
        </Link>
      </div>
    );
  }

  return (
    <InternalClientsPanel
      marketer={marketer}
      clients={clients}
      ready={ready}
      actorName="أحمد المدير"
      showBack
      onUpdateStatus={updateStatus}
    />
  );
}
