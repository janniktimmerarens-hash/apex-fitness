/**
 * APEX local database foundation.
 * All data stays in this browser using IndexedDB. No external database.
 */
const DB_NAME = "apex-fitness";
const DB_VERSION = 1;

export type SettingRecord = {
  key: string;
  value: unknown;
  updatedAt: string;
};

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Die lokale Datenbank ist nur im Browser verfügbar."));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains("workouts")) {
        const store = db.createObjectStore("workouts", { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
      }
      if (!db.objectStoreNames.contains("activities")) {
        const store = db.createObjectStore("activities", { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
      }
      if (!db.objectStoreNames.contains("meals")) {
        const store = db.createObjectStore("meals", { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Datenbank konnte nicht geöffnet werden."));
    request.onblocked = () => reject(new Error("Datenbank-Update blockiert. Bitte andere APEX-Tabs schließen."));
  });
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("settings", "readwrite");
    tx.objectStore("settings").put({ key, value, updatedAt: new Date().toISOString() } satisfies SettingRecord);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("settings", "readonly");
    const request = tx.objectStore("settings").get(key);
    request.onsuccess = () => resolve((request.result as SettingRecord | undefined)?.value as T | undefined);
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => db.close();
  });
}

export async function exportBackup(): Promise<string> {
  const db = await openDatabase();
  const names = ["settings", "workouts", "activities", "meals"] as const;
  const backup: Record<string, unknown[]> = {};

  for (const name of names) {
    backup[name] = await new Promise((resolve, reject) => {
      const tx = db.transaction(name, "readonly");
      const request = tx.objectStore(name).getAll();
      request.onsuccess = () => resolve(request.result as unknown[]);
      request.onerror = () => reject(request.error);
    });
  }
  db.close();
  return JSON.stringify({ app: "APEX", version: DB_VERSION, exportedAt: new Date().toISOString(), data: backup }, null, 2);
}
