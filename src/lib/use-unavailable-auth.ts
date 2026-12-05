import { useEffect } from "react";
import { toast } from "sonner";

export const UNAVAILABLE_MESSAGE = "هذه الخدمة غير متاحة الآن";

/** Account services are not available in this frontend-only preview. */
export function unavailableDemoService(): true {
  toast.error(UNAVAILABLE_MESSAGE);
  return true;
}

/** Direct navigation retains the original form but announces its temporary lock. */
export function useUnavailableAuth() {
  useEffect(() => {
    toast.error(UNAVAILABLE_MESSAGE);
  }, []);
}
