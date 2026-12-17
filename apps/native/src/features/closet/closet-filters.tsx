import { CLOSET_SLOTS, MANUAL_SEASONS, type Filters } from "@closet/shared/wardrobe";
import { Text, View } from "react-native";

import { useSession } from "../../shared/session/session";
import { Swatches } from "../../shared/ui/swatches";
import { s } from "../../shared/ui/theme";
import { Action, Sheet } from "../../shared/ui/ui";
import type { ClosetFiltersProps } from "./closet-filters.types";

const sortOptions: NonNullable<Filters["sort"]>[] = ["new", "az", "unused"];
export function ClosetFilters({ filters, setFilters, close, brands }: ClosetFiltersProps) {
  const { c } = useSession();
  return (
    <Sheet
      title={c.studio.filters}
      close={close}
      footer={
        <>
          <Action label={c.studio.reset} tone="soft" press={() => setFilters({})} />
          <Action label={c.garment.apply} press={close} />
        </>
      }
    >
      <Text style={s.h}>{c.studio.category}</Text>
      <View style={s.row}>
        {CLOSET_SLOTS.map((slot) => (
          <Action
            key={slot}
            label={c.closet.slots[slot]}
            tone={filters.slot === slot ? "primary" : "soft"}
            press={() => setFilters({ ...filters, slot: filters.slot === slot ? undefined : slot })}
          />
        ))}
      </View>
      <Text style={s.h}>{c.studio.season}</Text>
      <View style={s.row}>
        {MANUAL_SEASONS.map((season) => (
          <Action
            key={season}
            label={c.closet.seasons[season]}
            tone={filters.season === season ? "primary" : "soft"}
            press={() =>
              setFilters({ ...filters, season: filters.season === season ? undefined : season })
            }
          />
        ))}
      </View>
      <Text style={s.h}>{c.deck.colour}</Text>
      <Swatches
        color={filters.color ?? ""}
        choose={(color) =>
          setFilters({ ...filters, color: filters.color === color ? undefined : color })
        }
      />
      {brands.length ? (
        <>
          <Text style={s.h}>{c.experience.brand}</Text>
          <View style={s.row}>
            {brands.map((brand) => (
              <Action
                label={brand}
                key={brand}
                tone={filters.brand === brand ? "primary" : "soft"}
                press={() =>
                  setFilters({ ...filters, brand: filters.brand === brand ? undefined : brand })
                }
              />
            ))}
          </View>
        </>
      ) : null}
      <Text style={s.h}>{c.studio.order}</Text>
      <View style={s.row}>
        {sortOptions.map((sort) => (
          <Action
            key={sort}
            label={c.studio[sort]}
            tone={filters.sort === sort ? "primary" : "soft"}
            press={() => setFilters({ ...filters, sort })}
          />
        ))}
      </View>
    </Sheet>
  );
}
