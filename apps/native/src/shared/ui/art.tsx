import { clothingColor } from "@closet/shared/wardrobe";
import { Image } from "expo-image";
import { Text, View } from "react-native";

import type { ArtProps } from "./art.types";
import { s } from "./theme";
import { useArtSource } from "./use-art-source";

export function Art({ uri, color, height = 132, category }: ArtProps) {
  const { source, onError } = useArtSource(uri);
  if (!source) {
    return (
      <View style={{ height, alignItems: "center", justifyContent: "center" }}>
        <View
          style={{
            width: height * 0.56,
            height: height * 0.56,
            backgroundColor: clothingColor(color ?? "grey"),
            borderRadius: height,
            borderWidth: 1,
            borderColor: "#0001",
          }}
        />
        {category ? <Text style={s.label}>{category}</Text> : null}
      </View>
    );
  }
  return (
    <Image
      style={{ height, width: "100%" }}
      source={source}
      contentFit="contain"
      cachePolicy="memory-disk"
      onError={onError}
    />
  );
}
