import { InternalClientsPanel } from "./InternalClientsPanel";
import { getInternalMarketer, type InternalMarketerId } from "@/data/internalMarketers";
import { useInternalClients } from "@/data/internalMarketersStore";

export function InternalDashboardClients({ marketerId }: { marketerId: InternalMarketerId }) {
  const marketer = getInternalMarketer(marketerId);
  const { clients, ready, updateStatus } = useInternalClients();
  if (!marketer) return null;
  return (
    <InternalClientsPanel
      marketer={marketer}
      clients={clients}
      ready={ready}
      actorName={marketer.name}
      title="عملائي"
      description="العملاء المسندون إليك فقط، مع إمكانية تحديث الحالة وإضافة ملاحظات المتابعة."
      onUpdateStatus={updateStatus}
    />
  );
}
