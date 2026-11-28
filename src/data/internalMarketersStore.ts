import { useEffect, useState } from "react";
import { z } from "zod";
import type { InterestRecord } from "./adminInterests";
import {
  INTERNAL_CLIENT_STATUSES,
  INTERNAL_MARKETER_IDS,
  assignInterestRecords,
  buildInternalClients,
  updateInternalClientStatus,
  type InternalClient,
  type InternalClientStatus,
  type InternalMarketerId,
} from "./internalMarketers";

const KEY = "mukafaty:internal-marketers-mock:v1";
const statusSchema = z.enum(INTERNAL_CLIENT_STATUSES);
const historySchema = z.object({
  id: z.string(),
  previousStatus: statusSchema,
  newStatus: statusSchema,
  changedBy: z.string(),
  changedAt: z.string(),
  note: z.string(),
});
const clientSchema = z.object({
  id: z.string(),
  sourceInterestId: z.number().int().positive().optional(),
  name: z.string(),
  phone: z.string(),
  program: z.string(),
  city: z.string(),
  assignedAt: z.string(),
  status: statusSchema,
  updatedAt: z.string(),
  assignedTo: z.enum(INTERNAL_MARKETER_IDS),
  externalReferrer: z.string(),
  note: z.string(),
  history: z.array(historySchema),
});

let records: InternalClient[] | null = null;
const listeners = new Set<() => void>();

function readClients() {
  if (records) return records;
  try {
    const parsed = z.array(clientSchema).min(1).safeParse(JSON.parse(localStorage.getItem(KEY) ?? "null"));
    if (parsed.success && new Set(parsed.data.map((client) => client.id)).size === parsed.data.length) {
      records = parsed.data;
    }
  } catch {
    // Use the isolated mock seed when browser storage is unavailable or invalid.
  }
  records ??= buildInternalClients();
  return records;
}

function writeClients(next: InternalClient[]) {
  records = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // The in-memory mock remains usable when storage is blocked.
  }
  listeners.forEach((listener) => listener());
}

export function useInternalClients() {
  const [clients, setClients] = useState<InternalClient[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setClients([...readClients()]);
      setReady(true);
    };
    const storageSync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) {
        records = null;
        sync();
      }
    };
    sync();
    listeners.add(sync);
    window.addEventListener("storage", storageSync);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("storage", storageSync);
    };
  }, []);

  const updateStatus = (
    clientId: string,
    status: InternalClientStatus,
    note: string,
    actorName: string,
    changedAt: string,
  ) => {
    writeClients(updateInternalClientStatus(readClients(), clientId, status, note, actorName, changedAt));
  };

  const assignInterests = (interests: InterestRecord[], marketerId: InternalMarketerId, changedAt: string) => {
    writeClients(assignInterestRecords(readClients(), interests, marketerId, changedAt));
  };

  return { clients, ready, updateStatus, assignInterests };
}
