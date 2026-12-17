import { FlatList, View, Text } from "react-native";

import { GarmentSheet } from "../../shared/ui/garment-sheet";
import { s } from "../../shared/ui/theme";
import { Action, Field } from "../../shared/ui/ui";
import { ClosetFilters } from "./closet-filters";
import type { ClosetProps } from "./closet.types";
import { GarmentTile } from "./garment-tile";
import { useCloset } from "./use-closet";

export function Closet(props: ClosetProps) {
  const { items, edit } = props;
  const {
    brands,
    c,
    clear,
    query,
    setQuery,
    filters,
    setFilters,
    open,
    setOpen,
    detail,
    setDetail,
    categoryLabel,
    columns,
    results,
  } = useCloset(props);

  return (
    <>
      <View style={[s.top, { alignItems: "flex-end" }]}>
        <View style={s.flex}>
          <Field label={c.experience.searchCloset} value={query} change={setQuery} />
        </View>
        <Action
          tone={Object.values(filters).some(Boolean) ? "primary" : "soft"}
          label={c.studio.filters}
          press={() => setOpen(true)}
        />
      </View>
      <FlatList
        data={results}
        key={columns}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        initialNumToRender={12}
        ListEmptyComponent={
          <View style={s.body}>
            <Text style={s.h}>{items.length ? c.studio.empty : c.closet.emptyTitle}</Text>
            {items.length ? <Action label={c.studio.reset} press={clear} /> : null}
          </View>
        }
        renderItem={({ item }) => (
          <GarmentTile item={item} columns={columns} label={categoryLabel(item)} open={setDetail} />
        )}
      />
      {open ? (
        <ClosetFilters
          filters={filters}
          setFilters={setFilters}
          close={() => setOpen(false)}
          brands={brands}
        />
      ) : null}
      {detail ? (
        <GarmentSheet
          item={detail}
          category={categoryLabel(detail)}
          close={() => setDetail(null)}
          actionLabel={c.garment.edit}
          onAction={() => {
            setDetail(null);
            edit(detail);
          }}
        />
      ) : null}
    </>
  );
}
