import type { Dataset } from "./types";
import { addPetronilaAncestors, needsPetronilaAncestors } from "./petronila-ancestors";
import { APP_CONFIG, databaseNameFor } from "@/lib/app-config";

// A fresh database name keeps this independent copy empty even if the Lovable
// template was previously opened in the same browser profile.
export const DB_NAME = databaseNameFor(APP_CONFIG.id);
const STORE = "kv";
const KEY = "dataset";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadDataset(): Promise<Dataset | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(KEY);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const stored = (request.result as Dataset) ?? null;
      db.close();
      const oldRoot = stored?.meta.root === "P1"
        ? stored.persons.find((p) => p.id === "P1" && (!p.fsId || p.fsId === "PVM6-RMZ")
          && p.name === "Maria Treviño Lopez" && p.birth === "1 JAN 1966")
        : undefined;
      if (stored && oldRoot) {
        void seedDataset().then(async (published) => {
          const root = published.persons.find((p) => p.id === oldRoot.id && p.fsId === "PVM6-RMZ");
          if (!root) return stored;
          const persons = stored.persons.map((p) => p === oldRoot
            ? { ...p, name: root.name, birth: root.birth } : p);
          const updated = addPetronilaAncestors({ ...stored, persons }, published);
          await saveDataset(updated);
          return updated;
        }).then(resolve).catch(() => resolve(stored));
        return;
      }
      if (!stored || (stored.meta.note !== "Versión pública. Los perfiles sin constancia de fallecimiento se muestran sin datos personales." &&
          stored.meta.note !== "Versión pública. Se muestran los nombres y las fechas genealógicas autorizados.")) {
        if (!stored || !needsPetronilaAncestors(stored)) { resolve(stored); return; }
        void seedDataset().then(async (published) => {
          const updated = addPetronilaAncestors(stored, published);
          if (updated !== stored) await saveDataset(updated);
          return updated;
        }).then(resolve).catch(() => resolve(stored));
        return;
      }
      void seedDataset().then(async (published) => {
        const byId = new Map(published.persons.map((p) => [p.id, p]));
        const persons = stored.persons.map((p) => {
          const fresh = byId.get(p.id);
          if (!fresh) return p;
          const wasPrivate = p.name === "Persona privada" || p.name === "Persona central (privada)";
          if (!wasPrivate) return p.name === fresh.name && !p.fsId ? { ...p, fsId: fresh.fsId } : p;
          return { ...p, name: fresh.name, fsId: p.fsId || fresh.fsId, birth: p.birth || fresh.birth, death: p.death || fresh.death,
            baptism: p.baptism || fresh.baptism, burial: p.burial || fresh.burial };
        });
        const updated = addPetronilaAncestors({ ...stored, persons, meta: { ...stored.meta, note: published.meta.note ?? "" } }, published);
        await saveDataset(updated);
        resolve(updated);
      }).catch(() => resolve(stored));
    };
  });
}

export async function saveDataset(ds: Dataset): Promise<void> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ ...ds, meta: { ...ds.meta, savedAt: new Date().toISOString() } }, KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function seedDataset(): Promise<Dataset> {
  const mod = await import("@/data/atlas.json");
  return structuredClone((mod.default ?? mod) as unknown as Dataset);
}
