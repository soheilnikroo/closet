import { detectedGarmentSchema, mediaAssetSchema, type MediaAsset } from "@closet/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import {
  clothingImagesTable,
  mediaAssetsTable,
  type Database,
} from "@/infrastructure/database/index.js";
import { notFound } from "@/shared/errors/index.js";

export function mapMedia(row: typeof mediaAssetsTable.$inferSelect): MediaAsset {
  const detections = z
    .array(detectedGarmentSchema)
    .catch([])
    .parse(row.detections ?? []);
  return mediaAssetSchema.parse({
    id: row.id,
    processingStatus: row.processingStatus,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    contentUrl: `/v1/wardrobe/media/${row.id}/content`,
    detections,
    error: row.error,
    createdAt: row.createdAt.toISOString(),
  });
}

export async function attachPhoto(
  tx: Parameters<Parameters<Database["transaction"]>[0]>[0],
  userId: string,
  itemId: string,
  mediaId: string,
) {
  const [asset] = await tx
    .select({ id: mediaAssetsTable.id })
    .from(mediaAssetsTable)
    .where(and(eq(mediaAssetsTable.id, mediaId), eq(mediaAssetsTable.userId, userId)));
  if (!asset) {
    throw notFound("Photo not found");
  }
  await tx
    .delete(clothingImagesTable)
    .where(
      and(eq(clothingImagesTable.clothingItemId, itemId), eq(clothingImagesTable.isPrimary, true)),
    );
  await tx.insert(clothingImagesTable).values({
    clothingItemId: itemId,
    mediaAssetId: asset.id,
    imageType: "primary",
    isPrimary: true,
  });
}
