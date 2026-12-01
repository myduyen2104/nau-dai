export type BackupEntry = readonly [string, unknown];

export interface BackupStorage {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const BACKUP_TRANSACTION_JOURNAL_KEY = "__naudaidi-device-backup-transaction-v1__";

export function isDeviceBackupStorageKey(key: string) {
  return key.startsWith("fridge-") || key.startsWith("fresh-") || key.startsWith("naudaidi-") || key === "nau-dai-explore-daily-seen";
}

/** Restore an interrupted backup transaction. Safe to call on every app startup. */
export function recoverAppStorageTransaction(storage: BackupStorage, isAppKey: (key: string) => boolean) {
  const raw = storage.getItem(BACKUP_TRANSACTION_JOURNAL_KEY);
  if (!raw) return false;
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).version !== 1 || !Array.isArray((parsed as { original?: unknown }).original)) {
    throw new Error("Backup recovery journal is invalid.");
  }
  const original = (parsed as { original: unknown[] }).original;
  if (!original.every((entry) => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string" && isAppKey(entry[0]) && typeof entry[1] === "string")) {
    throw new Error("Backup recovery journal is invalid.");
  }
  const originals = new Map(original as [string, string][]);
  if (originals.size !== original.length) throw new Error("Backup recovery journal has duplicate keys.");

  const currentKeys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    .filter((key): key is string => key !== null && isAppKey(key));
  currentKeys.forEach((key) => storage.removeItem(key));
  originals.forEach((value, key) => storage.setItem(key, value));
  originals.forEach((value, key) => {
    if (storage.getItem(key) !== value) throw new Error(`Could not restore ${key}.`);
  });
  storage.removeItem(BACKUP_TRANSACTION_JOURNAL_KEY);
  return true;
}

/** Replace app-owned storage as one recoverable operation. */
export function replaceAppStorageFromBackup(
  storage: BackupStorage,
  entries: readonly BackupEntry[],
  isAppKey: (key: string) => boolean,
) {
  recoverAppStorageTransaction(storage, isAppKey);
  const oldKeys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    .filter((key): key is string => key !== null && isAppKey(key));
  if (!entries.length && oldKeys.length) throw new Error("An empty backup cannot replace existing app data.");

  const importedKeys = new Set(entries.map(([key]) => key));
  if (importedKeys.size !== entries.length) throw new Error("Backup contains duplicate keys.");
  const original = new Map<string, string>();
  oldKeys.forEach((key) => {
    const value = storage.getItem(key);
    if (value !== null) original.set(key, value);
  });

  // Persist a complete rollback image before touching any app data. If this
  // write fails, the original data is still untouched.
  storage.setItem(BACKUP_TRANSACTION_JOURNAL_KEY, JSON.stringify({ version: 1, original: [...original] }));
  if (!storage.getItem(BACKUP_TRANSACTION_JOURNAL_KEY)) throw new Error("Could not save backup recovery journal.");

  try {
    for (const [key, value] of entries) {
      const serialized = JSON.stringify(value);
      if (serialized === undefined) throw new Error(`Backup value for ${key} is not serializable.`);
      storage.setItem(key, serialized);
      if (storage.getItem(key) !== serialized) throw new Error(`Backup value for ${key} was not saved.`);
    }
    for (const key of oldKeys) {
      if (!importedKeys.has(key)) storage.removeItem(key);
    }
    for (const key of oldKeys) {
      if (!importedKeys.has(key) && storage.getItem(key) !== null) throw new Error(`Old app value ${key} was not removed.`);
    }
    storage.removeItem(BACKUP_TRANSACTION_JOURNAL_KEY);
  } catch (error) {
    let rollbackError: unknown;
    try {
      recoverAppStorageTransaction(storage, isAppKey);
    } catch (restoreError) {
      rollbackError = restoreError;
    }
    if (rollbackError) {
      const failure = new Error("Backup import failed and rollback was incomplete.");
      (failure as Error & { cause?: unknown }).cause = { original: error, rollback: rollbackError };
      throw failure;
    }
    throw error;
  }
}

/** Read the latest persisted array before applying a mutation, avoiding stale tab snapshots. */
export function updateStoredArray<T>(
  storage: Pick<BackupStorage, "getItem" | "setItem">,
  key: string,
  fallback: readonly T[],
  update: (current: T[]) => T[],
): T[] {
  let current = [...fallback];
  try {
    const raw = storage.getItem(key);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) current = parsed as T[];
    }
  } catch { /* Keep the current in-memory fallback if existing data cannot be read. */ }
  const next = update(current);
  storage.setItem(key, JSON.stringify(next));
  return next;
}
