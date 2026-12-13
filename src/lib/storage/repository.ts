import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { DEFAULT_CMS_STORE } from "@/lib/storage/defaults";
import { CmsStore } from "@/lib/types/cms";
import {
  LeadNote,
  LeadRecord,
  LeadStatus,
  PropertyAlertRecord,
  SavedPropertyRecord,
  TrackingEventRecord,
} from "@/lib/types/crm";

type CollectionKey = "cms" | "leads" | "events" | "alerts" | "saved";

const writeQueues = new Map<string, Promise<unknown>>();
let resolvedDataDir: string | null = null;

async function resolveDataDir(): Promise<string> {
  if (resolvedDataDir) return resolvedDataDir;
  const projectDataDir = path.resolve(process.cwd(), "data");
  try {
    await fs.mkdir(projectDataDir, { recursive: true });
    const probe = path.join(projectDataDir, ".write-probe");
    await fs.writeFile(probe, "ok", "utf8");
    await fs.unlink(probe);
    resolvedDataDir = projectDataDir;
    return resolvedDataDir;
  } catch {
    // Fallback for read-only serverless runtimes (e.g. Vercel without Supabase configured yet)
    const tmpDir = path.join("/tmp", "justin-idoine-data");
    await fs.mkdir(tmpDir, { recursive: true });
    resolvedDataDir = tmpDir;
    return resolvedDataDir;
  }
}

function enqueueWrite<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(key) || Promise.resolve();
  const next = prev.then(fn, fn);
  writeQueues.set(key, next.catch(() => undefined));
  return next;
}

async function readJsonFile<T>(key: CollectionKey, fallback: T): Promise<T> {
  const dir = await resolveDataDir();
  const filePath = path.join(dir, `${key}.json`);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    // Also check project root /data for read-only seeded defaults when running in /tmp
    const seededPath = path.resolve(process.cwd(), "data", `${key}.json`);
    if (seededPath !== filePath) {
      try {
        const seededRaw = await fs.readFile(seededPath, "utf8");
        return JSON.parse(seededRaw) as T;
      } catch {
        // Fall through to default
      }
    }
    await writeJsonFile(key, fallback);
    return fallback;
  }
}

async function writeJsonFile<T>(key: CollectionKey, data: T): Promise<void> {
  return enqueueWrite(key, async () => {
    const dir = await resolveDataDir();
    const filePath = path.join(dir, `${key}.json`);
    const tmpPath = path.join(dir, `${key}.${crypto.randomUUID()}.tmp`);
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpPath, filePath);
  });
}

function getStorageMode(): "supabase" | "json" {
  const provider = (process.env.DATA_STORAGE_PROVIDER || "json").toLowerCase();
  if (
    provider === "supabase" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return "supabase";
  }
  return "json";
}

async function supabaseFetch(table: string, init?: RequestInit & { query?: string }) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const url = `${baseUrl.replace(/\/$/, "")}/rest/v1/${table}${init?.query || ""}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init?.headers || {}),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText);
    throw new Error(`Supabase REST error (${res.status}): ${msg}`);
  }
  return res.json();
}

export const storageRepo = {
  getStorageInfo() {
    const mode = getStorageMode();
    return {
      provider: mode,
      isProductionPersistent: mode === "supabase" || !process.env.VERCEL,
    };
  },

  // ---------------- CMS ----------------
  async getCms(): Promise<CmsStore> {
    if (getStorageMode() === "supabase") {
      try {
        const rows = (await supabaseFetch("cms_documents", {
          query: "?id=eq.main&select=payload",
        })) as Array<{ payload: CmsStore }>;
        if (rows[0]?.payload) return rows[0].payload;
      } catch (err) {
        console.error("Supabase getCms fallback:", err);
      }
    }
    return readJsonFile<CmsStore>("cms", DEFAULT_CMS_STORE);
  },

  async saveCms(store: CmsStore): Promise<CmsStore> {
    if (getStorageMode() === "supabase") {
      await supabaseFetch("cms_documents", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify({ id: "main", payload: store, updated_at: new Date().toISOString() }),
      });
      return store;
    }
    await writeJsonFile("cms", store);
    return store;
  },

  // ---------------- LEADS (CRM) ----------------
  async listLeads(): Promise<LeadRecord[]> {
    if (getStorageMode() === "supabase") {
      const rows = (await supabaseFetch("leads", {
        query: "?select=*&order=created_at.desc",
      })) as Array<{ payload: LeadRecord }>;
      return rows.map((r) => r.payload);
    }
    const leads = await readJsonFile<LeadRecord[]>("leads", []);
    return leads.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async createLead(lead: LeadRecord): Promise<LeadRecord> {
    if (getStorageMode() === "supabase") {
      await supabaseFetch("leads", {
        method: "POST",
        body: JSON.stringify({
          id: lead.id,
          category: lead.category,
          status: lead.status,
          email: lead.email,
          gclid: lead.attribution.gclid || null,
          utm_campaign: lead.attribution.utm_campaign || null,
          created_at: lead.createdAt,
          payload: lead,
        }),
      });
      return lead;
    }
    const leads = await readJsonFile<LeadRecord[]>("leads", []);
    leads.unshift(lead);
    await writeJsonFile("leads", leads);
    return lead;
  },

  async updateLead(
    id: string,
    updates: { status?: LeadStatus; note?: LeadNote }
  ): Promise<LeadRecord | null> {
    const leads = await this.listLeads();
    const index = leads.findIndex((l) => l.id === id);
    if (index === -1) return null;

    const current = { ...leads[index] };
    if (updates.status) current.status = updates.status;
    if (updates.note) current.notes = [updates.note, ...current.notes];
    current.updatedAt = new Date().toISOString();

    if (getStorageMode() === "supabase") {
      await supabaseFetch("leads", {
        method: "PATCH",
        query: `?id=eq.${encodeURIComponent(id)}`,
        body: JSON.stringify({
          status: current.status,
          updated_at: current.updatedAt,
          payload: current,
        }),
      });
      return current;
    }

    leads[index] = current;
    await writeJsonFile("leads", leads);
    return current;
  },

  async deleteLead(id: string): Promise<boolean> {
    if (getStorageMode() === "supabase") {
      await supabaseFetch("leads", {
        method: "DELETE",
        query: `?id=eq.${encodeURIComponent(id)}`,
      });
      return true;
    }
    const leads = await readJsonFile<LeadRecord[]>("leads", []);
    const filtered = leads.filter((l) => l.id !== id);
    if (filtered.length === leads.length) return false;
    await writeJsonFile("leads", filtered);
    return true;
  },

  // ---------------- TRACKING EVENTS ----------------
  async listEvents(): Promise<TrackingEventRecord[]> {
    if (getStorageMode() === "supabase") {
      const rows = (await supabaseFetch("tracking_events", {
        query: "?select=*&order=created_at.desc&limit=500",
      })) as Array<{ payload: TrackingEventRecord }>;
      return rows.map((r) => r.payload);
    }
    const events = await readJsonFile<TrackingEventRecord[]>("events", []);
    return events.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async logEvent(event: TrackingEventRecord): Promise<TrackingEventRecord> {
    if (getStorageMode() === "supabase") {
      await supabaseFetch("tracking_events", {
        method: "POST",
        body: JSON.stringify({
          id: event.id,
          event_name: event.eventName,
          lead_id: event.leadId || null,
          created_at: event.createdAt,
          payload: event,
        }),
      });
      return event;
    }
    const events = await readJsonFile<TrackingEventRecord[]>("events", []);
    events.unshift(event);
    await writeJsonFile("events", events.slice(0, 2000));
    return event;
  },

  // ---------------- PROPERTY ALERTS ----------------
  async listAlerts(): Promise<PropertyAlertRecord[]> {
    if (getStorageMode() === "supabase") {
      const rows = (await supabaseFetch("property_alerts", {
        query: "?select=*&order=created_at.desc",
      })) as Array<{ payload: PropertyAlertRecord }>;
      return rows.map((r) => r.payload);
    }
    return readJsonFile<PropertyAlertRecord[]>("alerts", []);
  },

  async createAlert(alert: PropertyAlertRecord): Promise<PropertyAlertRecord> {
    if (getStorageMode() === "supabase") {
      await supabaseFetch("property_alerts", {
        method: "POST",
        body: JSON.stringify({
          id: alert.id,
          email: alert.email,
          created_at: alert.createdAt,
          payload: alert,
        }),
      });
      return alert;
    }
    const alerts = await readJsonFile<PropertyAlertRecord[]>("alerts", []);
    alerts.unshift(alert);
    await writeJsonFile("alerts", alerts);
    return alert;
  },

  // ---------------- SAVED PROPERTIES ----------------
  async listSaved(sessionId: string): Promise<SavedPropertyRecord[]> {
    const all = await readJsonFile<SavedPropertyRecord[]>("saved", []);
    return all.filter((item) => item.sessionId === sessionId);
  },

  async toggleSaved(item: SavedPropertyRecord): Promise<{ saved: boolean; items: SavedPropertyRecord[] }> {
    const all = await readJsonFile<SavedPropertyRecord[]>("saved", []);
    const exists = all.some(
      (s) => s.sessionId === item.sessionId && s.listingId === item.listingId
    );
    const updated = exists
      ? all.filter(
          (s) => !(s.sessionId === item.sessionId && s.listingId === item.listingId)
        )
      : [item, ...all];
    await writeJsonFile("saved", updated);
    return {
      saved: !exists,
      items: updated.filter((s) => s.sessionId === item.sessionId),
    };
  },
};
