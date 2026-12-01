import test from "node:test";
import assert from "node:assert/strict";
import { BACKUP_TRANSACTION_JOURNAL_KEY, recoverAppStorageTransaction, replaceAppStorageFromBackup, updateStoredArray, type BackupStorage } from "../src/utils/deviceBackup.ts";

class MemoryStorage implements BackupStorage {
  values = new Map<string, string>();
  writesUntilFailure: number | null = null;
  blockedKeys = new Set<string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.blockedKeys.has(key)) throw new Error("persistent write failure");
    if (this.writesUntilFailure === 0) { this.writesUntilFailure = null; throw new Error("quota exceeded"); }
    if (this.writesUntilFailure !== null) this.writesUntilFailure -= 1;
    this.values.set(key, value);
  }
  removeItem(key: string) { this.values.delete(key); }
}

const isAppKey = (key: string) => key.startsWith("fridge-") || key.startsWith("fresh-");

test("backup import rolls back all old app data after a write failure", () => {
  const storage = new MemoryStorage();
  storage.setItem("fridge-favorites", '["old-favorite"]');
  storage.setItem("fridge-stock", '[{"id":"carrot"}]');
  storage.setItem("other-app-key", "keep");
  storage.writesUntilFailure = 1;

  assert.throws(() => replaceAppStorageFromBackup(storage, [
    ["fridge-favorites", ["new-favorite"]],
    ["fresh-shopping-list", []],
  ], isAppKey), /quota exceeded/);
  assert.equal(storage.getItem("fridge-favorites"), '["old-favorite"]');
  assert.equal(storage.getItem("fridge-stock"), '[{"id":"carrot"}]');
  assert.equal(storage.getItem("fresh-shopping-list"), null);
  assert.equal(storage.getItem("other-app-key"), "keep");
});

test("an empty backup cannot erase existing app data", () => {
  const storage = new MemoryStorage();
  storage.setItem("fridge-favorites", '["favorite"]');
  assert.throws(() => replaceAppStorageFromBackup(storage, [], isAppKey), /empty backup/i);
  assert.equal(storage.getItem("fridge-favorites"), '["favorite"]');
});

test("persisted array updates always start from the latest storage value", () => {
  const storage = new MemoryStorage();
  const add = (value: string) => updateStoredArray(storage, "fresh-shopping-list", [], (items: string[]) => [...items, value]);
  add("A");
  add("B");
  assert.deepEqual(JSON.parse(storage.getItem("fresh-shopping-list")!), ["A", "B"]);
});

test("a persistent failed import is recovered from its journal on next startup", () => {
  const storage = new MemoryStorage();
  storage.setItem("fridge-favorites", '["old"]');
  storage.setItem("fridge-stock", '[{"id":"carrot"}]');
  storage.setItem("fresh-shopping-list", '[{"id":"old-item"}]');
  storage.setItem("other-app-key", "keep");
  const original = new Map(storage.values);
  storage.blockedKeys.add("fresh-shopping-list");

  assert.throws(() => replaceAppStorageFromBackup(storage, [
    ["fridge-favorites", ["new"]],
    ["fresh-shopping-list", [{ id: "new-item" }]],
  ], isAppKey), /rollback was incomplete/i);
  assert.ok(storage.getItem(BACKUP_TRANSACTION_JOURNAL_KEY));

  storage.blockedKeys.clear(); // A refresh/startup after the persistent failure ends.
  assert.equal(recoverAppStorageTransaction(storage, isAppKey), true);
  assert.deepEqual(storage.values, original);
  assert.equal(storage.getItem(BACKUP_TRANSACTION_JOURNAL_KEY), null);
});

test("a failed recovery-journal write does not touch existing data", () => {
  const storage = new MemoryStorage();
  storage.setItem("fridge-favorites", '["old"]');
  storage.setItem("fridge-stock", '[{"id":"carrot"}]');
  const original = new Map(storage.values);
  storage.blockedKeys.add(BACKUP_TRANSACTION_JOURNAL_KEY);
  assert.throws(() => replaceAppStorageFromBackup(storage, [["fridge-favorites", ["new"]]], isAppKey), /persistent write failure/);
  assert.deepEqual(storage.values, original);
});
