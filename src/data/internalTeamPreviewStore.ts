import { useEffect, useState } from "react";
import {
  PREVIEW_CLIENTS,
  type PreviewClient,
  type PreviewStatus,
} from "./internalTeamPreview";

export const PREVIEW_STATUS_OVERRIDES_KEY = "mukafaty:internal-team-preview-statuses:v1";
const EVENT = "mukafaty:internal-team-preview-statuses-change";

export type PreviewStatusOverrides = Record<string, PreviewStatus>;
let cachedOverrides: PreviewStatusOverrides | null = null;
const listeners = new Set<() => void>();

function isPreviewStatus(value: unknown): value is PreviewStatus {
  return value === "processing" || value === "uninterested" || value === "registered";
}

function readOverrides(): PreviewStatusOverrides {
  if (cachedOverrides) return cachedOverrides;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PREVIEW_STATUS_OVERRIDES_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const knownIds = new Set(PREVIEW_CLIENTS.map((client) => client.id));
    cachedOverrides = Object.fromEntries(
      Object.entries(parsed).filter(([id, status]) => knownIds.has(id) && isPreviewStatus(status)),
    ) as PreviewStatusOverrides;
  } catch {
    cachedOverrides = {};
  }
  return cachedOverrides;
}

export function applyPreviewStatusOverrides(
  clients: readonly PreviewClient[],
  overrides: PreviewStatusOverrides,
): PreviewClient[] {
  return clients.map((client) => {
    const status = overrides[client.id];
    return status ? { ...client, status } : { ...client };
  });
}

export function withPreviewStatus(
  overrides: PreviewStatusOverrides,
  clientId: string,
  status: PreviewStatus,
): PreviewStatusOverrides {
  return { ...overrides, [clientId]: status };
}

function updateStatus(clientId: string, status: PreviewStatus) {
  if (!PREVIEW_CLIENTS.some((client) => client.id === clientId)) return;
  cachedOverrides = withPreviewStatus(readOverrides(), clientId, status);
  try {
    localStorage.setItem(PREVIEW_STATUS_OVERRIDES_KEY, JSON.stringify(cachedOverrides));
  } catch {
    // The in-memory override remains usable when browser storage is blocked.
  }
  listeners.forEach((listener) => listener());
}

/** Shared only by the internal-team admin preview and Majed's demo clients page. */
export function usePreviewClients() {
  const [clients, setClients] = useState<PreviewClient[]>(PREVIEW_CLIENTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setClients(applyPreviewStatusOverrides(PREVIEW_CLIENTS, readOverrides()));
      setReady(true);
    };
    const storageSync = (event: StorageEvent) => {
      if (event.key === PREVIEW_STATUS_OVERRIDES_KEY || event.key === null) {
        cachedOverrides = null;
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

  return { clients, ready, updateStatus };
}
