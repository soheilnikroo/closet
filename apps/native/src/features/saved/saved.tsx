import { garmentName, isManualOutfit, toggleOutfitPiece } from "@closet/shared/wardrobe";
import { ScrollView, Text, Pressable, View } from "react-native";

import type { SavedProps } from "@/features/saved/saved.types";
import { useSaved } from "@/features/saved/use-saved";
import { s } from "@/shared/ui/theme";
import { Art, Action, Field, Sheet } from "@/shared/ui/ui";

export function Saved(props: SavedProps) {
  const { items, collections } = props;
  const {
    c,
    lang,
    offline,
    selected,
    setSelected,
    looks,
    builder,
    setBuilder,
    picked,
    setPicked,
    name,
    setName,
    busy,
    canSave,
    error,
    setError,
    open,
    save,
  } = useSaved(props);

  return (
    <ScrollView contentContainerStyle={s.body}>
      {selected && (
        <Action label={c.collections.back} tone="plain" press={() => setSelected(undefined)} />
      )}
      {error && <Text accessibilityRole="alert">{error}</Text>}
      <Action
        label={c.studio.build}
        disabled={offline || busy}
        press={() => {
          setBuilder(true);
          setError("");
        }}
      />
      {selected && (
        <>
          <Text style={s.title}>{selected.name}</Text>
          {looks.map((look) => (
            <View key={look.id} style={s.card}>
              {isManualOutfit(look) && look.outfit.name && (
                <Text style={s.h}>{look.outfit.name}</Text>
              )}
              <View style={s.grid}>
                {look.outfit.items.map((entry) => (
                  <View style={{ width: "46%" }} key={entry.clothingItemId}>
                    <Art uri={entry.item?.imageUrl} color={entry.item?.primaryColor} />
                    <Text style={s.label}>
                      {entry.item ? garmentName(entry.item, lang) : c.closet.slots[entry.role]}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </>
      )}
      {!selected &&
        collections.length > 0 &&
        collections.map((collection) => (
          <Action
            label={collection.name}
            key={collection.id}
            tone="soft"
            disabled={busy}
            press={() => void open(collection)}
          />
        ))}
      {!selected && collections.length === 0 && <Text style={s.copy}>{c.collections.first}</Text>}
      {builder && (
        <Sheet
          title={c.studio.build}
          close={() => {
            if (!busy) {
              setBuilder(false);
              setPicked([]);
              setName("");
            }
          }}
          footer={<Action label={c.studio.save} disabled={!canSave} press={() => void save()} />}
        >
          {error && <Text>{error}</Text>}
          <Field label={c.studio.outfit} value={name} change={setName} max={100} />
          <Text style={s.copy}>{c.studio.pickHint}</Text>
          <View style={s.grid}>
            {items.map((item) => (
              <Pressable
                accessibilityRole="button"
                key={item.id}
                accessibilityState={{ selected: picked.includes(item) }}
                style={[s.tile, { width: "47%" }, picked.includes(item) ? s.chosen : null]}
                onPress={() => setPicked(toggleOutfitPiece(picked, item))}
              >
                <Art uri={item.imageUrl} color={item.primaryColor} height={110} />
                <Text style={s.label}>{garmentName(item, lang)}</Text>
              </Pressable>
            ))}
          </View>
        </Sheet>
      )}
    </ScrollView>
  );
}
