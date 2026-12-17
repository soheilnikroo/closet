import type {
  ClothingCategory,
  ClothingItem,
  ConfirmMediaRequest,
  CreateClothingItemRequest,
  MediaAsset,
  UpdateClothingItemRequest,
} from "@closet/shared";

import type { AiProviders } from "@/infrastructure/ai/index.js";
import type { Database } from "@/infrastructure/database/index.js";
import type { InProcessJobQueue } from "@/infrastructure/queue/index.js";
import type { LocalObjectStorage } from "@/infrastructure/storage/index.js";

export type WardrobeService = {
  ensureWardrobe: (userId: string) => Promise<string>;
  listCategories: () => Promise<ClothingCategory[]>;
  listItems: (
    userId: string,
    filters?: {
      categorySlug?: string;
      color?: string;
      season?: string;
      style?: string;
    },
  ) => Promise<ClothingItem[]>;
  getItem: (userId: string, itemId: string) => Promise<ClothingItem>;
  createItem: (userId: string, input: CreateClothingItemRequest) => Promise<ClothingItem>;
  updateItem: (
    userId: string,
    itemId: string,
    input: UpdateClothingItemRequest,
  ) => Promise<ClothingItem>;
  deleteItem: (userId: string, itemId: string) => Promise<void>;
  uploadMedia: (
    userId: string,
    file: { bytes: Uint8Array; mimeType: string; filename: string },
  ) => Promise<MediaAsset>;
  getMedia: (userId: string, mediaId: string) => Promise<MediaAsset>;
  getMediaContent: (
    userId: string,
    mediaId: string,
  ) => Promise<{ bytes: Uint8Array; mimeType: string }>;
  analyzeMedia: (userId: string, mediaId: string) => Promise<MediaAsset>;
  confirmMedia: (
    userId: string,
    mediaId: string,
    input: ConfirmMediaRequest,
  ) => Promise<Array<{ id: string; name: string }>>;
  seedSampleCatalog: (userId: string) => Promise<Array<{ id: string; name: string }>>;
  registerVisionWorker: () => void;
};

export type WardrobeServiceDeps = {
  db: Database;
  storage: LocalObjectStorage;
  queue: InProcessJobQueue;
  ai: AiProviders;
};
