/** Private snapshots are partitioned by API origin and authenticated account, never by token. */
export type Snapshot = { savedAt: number; payload: unknown };

export interface SnapshotStorage {
  read(scope: string, path: string): Promise<Snapshot | null>;
  write(scope: string, path: string, entry: Snapshot, limit: number): Promise<void>;
  clear(scope: string): Promise<void>;
  dirty(scope: string, time?: number): number;
}
