import { resources } from "@/copy.js";
import type { SnapshotStorage } from "@/snapshots.types.js";

let deviceStore: SnapshotStorage | undefined;
export function configureSnapshotStorage(adapter: SnapshotStorage) {
  deviceStore = adapter;
}
const prefix = "closet-snapshots-v1-";
const memory = new Map<string, Map<string, { savedAt: number; payload: unknown }>>();
const generations = new Map<string, number>();
const maxEntries = 100;
const maxAge = 30 * 24 * 60 * 60 * 1000;
export const offlineMessage = resources["en-GB"].translation.requestError.offline;
export function snapshotScope(baseUrl: string, account: string) {
  return `${prefix}${encodeURIComponent(baseUrl || "same-origin")}-${encodeURIComponent(account)}`;
}
function key(path: string) {
  return `https://closet-snapshot.invalid${path}`;
}
async function storage(scope: string) {
  try {
    if (typeof caches === "undefined") {
      return null;
    }
    return await caches.open(scope);
  } catch {
    return null;
  }
}
export async function readSnapshot(scope: string, path: string) {
  let entry = memory.get(scope)?.get(path);
  if (!entry) {
    try {
      if (deviceStore) {
        entry = (await deviceStore.read(scope, path)) ?? undefined;
      }
      const response = deviceStore ? null : await (await storage(scope))?.match(key(path));
      if (response) {
        entry = {
          savedAt: Number(response.headers.get("x-saved-at")),
          payload: await response.json(),
        };
      }
    } catch {
      /* Storage can be unavailable or evicted. */
    }
  }
  if (!entry || !Number.isFinite(entry.savedAt) || Date.now() - entry.savedAt > maxAge) {
    return null;
  }
  let bucket = memory.get(scope);
  if (!bucket) {
    bucket = new Map();
    memory.set(scope, bucket);
  }
  bucket.set(path, entry);
  return entry;
}
export async function writeSnapshot(
  scope: string,
  path: string,
  payload: unknown,
  generation: number,
) {
  if (generation !== snapshotGeneration(scope)) {
    return;
  }
  const savedAt = Date.now();
  let bucket = memory.get(scope);
  if (!bucket) {
    bucket = new Map();
    memory.set(scope, bucket);
  }
  bucket.delete(path);
  bucket.set(path, { savedAt, payload });
  const oldest = bucket.keys().next().value;
  if (bucket.size > maxEntries && oldest) {
    bucket.delete(oldest);
  }
  try {
    if (deviceStore) {
      await deviceStore.write(scope, path, { savedAt, payload }, maxEntries);
      return;
    }
    const cache = await storage(scope);
    if (!cache || generation !== snapshotGeneration(scope)) {
      return;
    }
    await cache.put(
      key(path),
      new Response(JSON.stringify(payload), {
        headers: { "Content-Type": "application/json", "x-saved-at": String(savedAt) },
      }),
    );
    if (generation !== snapshotGeneration(scope)) {
      await cache.delete(key(path));
      return;
    }
    const keys = await cache.keys();
    await Promise.all(
      keys.slice(0, Math.max(0, keys.length - maxEntries)).map((request) => cache.delete(request)),
    );
  } catch {
    /* Quota errors must not break an online request. */
  }
}
export function snapshotGeneration(scope: string) {
  return generations.get(scope) ?? 0;
}
export async function clearSnapshots(scope: string) {
  generations.set(scope, snapshotGeneration(scope) + 1);
  memory.delete(scope);
  try {
    if (deviceStore) {
      await deviceStore.clear(scope);
      return;
    }
    if (typeof caches !== "undefined") {
      await Promise.all([caches.delete(scope), caches.delete(`${scope}-images`)]);
    }
  } catch {
    /* Best effort. */
  }
}
const dirtyScopes = new Map<string, number>();
export function invalidateSnapshots(scope: string) {
  const now = Date.now();
  dirtyScopes.set(scope, now);
  try {
    if (deviceStore) {
      deviceStore.dirty(scope, now);
    } else {
      localStorage.setItem(scope + "-dirty", String(now));
    }
  } catch {
    /* Storage may be disabled. */
  }
  generations.set(scope, snapshotGeneration(scope) + 1);
}
export function snapshotsDirty(scope: string, savedAt: number) {
  let dirty = dirtyScopes.get(scope) ?? 0;
  try {
    dirty = Math.max(
      dirty,
      deviceStore ? deviceStore.dirty(scope) : Number(localStorage.getItem(scope + "-dirty") ?? 0),
    );
  } catch {
    /* Memory only. */
  }
  return savedAt <= dirty;
}

export function peekSnapshot(scope: string, path: string): unknown {
  const entry = memory.get(scope)?.get(path);
  if (entry && !snapshotsDirty(scope, entry.savedAt) && Date.now() - entry.savedAt <= maxAge) {
    return entry.payload;
  }
  return undefined;
}

export type { SnapshotStorage } from "@/snapshots.types.js";
