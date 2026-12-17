import type { ObjectStorage } from "@/infrastructure/storage/object-storage.types.js";

export type LocalObjectStorage = ObjectStorage & {
  getObject: (key: string) => Promise<Uint8Array>;
  resolvePath: (key: string) => string;
};
