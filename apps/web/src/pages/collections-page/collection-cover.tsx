import type { CollectionCoverProps } from "@/pages/collections-page/collection-cover.types.js";
import { useCollectionCover } from "@/pages/collections-page/use-collection-cover.js";
import { GarmentArt } from "@/shared/ui/garment-art.js";

export function CollectionCover({ collection }: CollectionCoverProps) {
  const pieces = useCollectionCover(collection);
  return (
    <span aria-hidden="true" className={`collection-cover collection-${collection.color}`}>
      {pieces.map((piece) => (
        <GarmentArt
          key={piece.clothingItemId}
          slot={piece.role}
          category={piece.item?.categorySlug}
          color={piece.item?.primaryColor}
          imageUrl={piece.item?.imageUrl}
          className="garment-drawing"
        />
      ))}
      {pieces.length === 0 && (
        <span className="font-display text-4xl opacity-50">{collection.name.slice(0, 1)}</span>
      )}
    </span>
  );
}
