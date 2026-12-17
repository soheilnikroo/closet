import { configureSnapshotStorage } from "@closet/shared/snapshots";
import { openDatabaseSync } from "expo-sqlite";
const db = openDatabaseSync("closet.db");
db.execSync(
  "PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS snapshots (scope TEXT, path TEXT, saved INTEGER, json TEXT, PRIMARY KEY(scope,path)); CREATE TABLE IF NOT EXISTS state (id TEXT PRIMARY KEY, value TEXT)",
);
export const storage = {
  get(key: string) {
    return (
      db.getFirstSync<{ value: string }>("SELECT value FROM state WHERE id=?", key)?.value ?? null
    );
  },
  set(key: string, value: string) {
    db.runSync("INSERT OR REPLACE INTO state(id,value) VALUES(?,?)", key, value);
  },
};
configureSnapshotStorage({
  async read(scope, path) {
    const row = await db.getFirstAsync<{ saved: number; json: string }>(
      "SELECT saved,json FROM snapshots WHERE scope=? AND path=?",
      scope,
      path,
    );
    if (row) {
      return { savedAt: row.saved, payload: JSON.parse(row.json) };
    }
    return null;
  },
  async write(scope, path, entry, limit) {
    await db.runAsync(
      "INSERT OR REPLACE INTO snapshots VALUES(?,?,?,?)",
      scope,
      path,
      entry.savedAt,
      JSON.stringify(entry.payload),
    );
    await db.runAsync(
      "DELETE FROM snapshots WHERE rowid IN (SELECT rowid FROM snapshots WHERE scope=? ORDER BY saved DESC LIMIT -1 OFFSET ?)",
      scope,
      limit,
    );
  },
  async clear(scope) {
    await db.runAsync("DELETE FROM snapshots WHERE scope=?", scope);
  },
  dirty(scope, time) {
    if (time !== undefined) {
      storage.set(scope, String(time));
      return time;
    }
    return Number(storage.get(scope) ?? 0);
  },
});
