import { garmentName } from "@closet/shared/wardrobe";
import { ScrollView, Text, Pressable, View } from "react-native";

import { s } from "../../shared/ui/theme";
import { Art, Action, Field, Sheet } from "../../shared/ui/ui";
import type { DiscoverProps } from "./discover.types";
import { useDiscover } from "./use-discover";

export function Discover(props: DiscoverProps) {
  const { items } = props;
  const {
    c,
    fa,
    lang,
    offline,
    products,
    query,
    setQuery,
    pieces,
    setPieces,
    saved,
    selected,
    setSelected,
    mine,
    setMine,
    error,
    busy,
    offers,
    setOffers,
    offerId,
    visible,
    price,
    toggle,
    similar,
    openOffer,
  } = useDiscover();

  return (
    <ScrollView contentContainerStyle={s.body}>
      <View style={s.row}>
        <Action
          label={c.shopping.looks}
          tone={pieces ? "soft" : "primary"}
          press={() => setPieces(false)}
        />
        <Action
          label={c.challenge.pieces}
          tone={pieces ? "primary" : "soft"}
          press={() => setPieces(true)}
        />
      </View>
      <Field label={c.studio.find} value={query} change={setQuery} />
      <Text style={s.copy}>{products[0]?.demoOffer ? c.studio.example : c.inspiration.sample}</Text>
      {error ? <Text>{error}</Text> : null}
      {!visible.length && query ? <Text>{c.studio.empty}</Text> : null}
      <View style={s.grid}>
        {visible.map((look, index) => (
          <Pressable
            style={[s.tile, { width: "48%" }]}
            key={look.id}
            accessibilityRole="button"
            accessibilityLabel={c.inspiration.open.replace("{{number}}", String(index + 1))}
            onPress={() => {
              setSelected(look);
              setMine([]);
              setOffers(undefined);
            }}
          >
            <View style={[s.grid, { justifyContent: "center", gap: 3 }]}>
              {look.pieces.map((p) => (
                <View key={p.id} style={{ width: pieces ? "100%" : "47%" }}>
                  <Art uri={p.imageUrl} height={pieces ? 138 : 84} />
                </View>
              ))}
            </View>
            <Text style={s.label}>
              {saved.includes(look.id) ? "♥ " : ""}
              {pieces
                ? look.pieces.map((p) => (fa ? p.nameFa : p.name)).join("")
                : c.inspiration.look.replace("{{number}}", String(index + 1))}
            </Text>
          </Pressable>
        ))}
      </View>
      {selected ? (
        <Sheet
          title={c.inspiration.details}
          close={() => setSelected(undefined)}
          footer={
            <Action
              label={saved.includes(selected.id) ? c.experience.saved : c.experience.saveIdea}
              selected={saved.includes(selected.id)}
              disabled={offline || busy}
              press={() => toggle(selected.id)}
            />
          }
        >
          <Text style={s.copy}>
            {selected.pieces[0]?.demoOffer ? c.studio.example : c.inspiration.sampleHint}
          </Text>
          {error ? <Text>{error}</Text> : null}
          {selected.pieces.map((p) => {
            const match =
              items.find((i) => i.imageUrl === p.imageUrl) ??
              items.find((i) => i.categorySlug === p.categorySlug);
            const own = mine.includes(p.id) && match;
            return (
              <View style={s.card} key={p.id}>
                <Art
                  uri={own ? own.imageUrl : p.imageUrl}
                  color={own ? own.primaryColor : undefined}
                  height={118}
                />
                <Text style={s.h}>{own ? garmentName(own, lang) : fa ? p.nameFa : p.name}</Text>
                {own ? null : p.demoOffer ? (
                  <Text style={s.copy}>
                    {[
                      price(p.demoOffer.priceRial),
                      p.demoOffer.brand,
                      p.demoOffer.seller,
                      p.demoOffer.sizes,
                    ].join(" · ")}
                  </Text>
                ) : (
                  <Action label={c.studio.suggest} disabled={busy} press={() => void similar(p)} />
                )}
                {match ? (
                  <Action
                    tone="soft"
                    label={own ? c.studio.undoMine : c.studio.useMine}
                    press={() => setMine(own ? mine.filter((id) => id !== p.id) : [...mine, p.id])}
                  />
                ) : null}
                {offerId === p.id && !own && offers ? (
                  <>
                    <Text style={s.copy}>
                      {offers.checkedAt
                        ? c.shopping.cached.replace(
                            "{{date}}",
                            new Date(offers.checkedAt).toLocaleString(lang),
                          )
                        : c.shopping.unavailable}
                    </Text>
                    {offers.offers.map((offer) => (
                      <View key={offer.id}>
                        <Art uri={offer.imageUrl} />
                        <Text>
                          {[
                            offer.title,
                            offer.seller,
                            offer.brand,
                            offer.variant,
                            price(offer.priceRial),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Text>
                        <Action label={c.shopping.buy} press={() => openOffer(offer.url)} />
                      </View>
                    ))}
                  </>
                ) : null}
              </View>
            );
          })}
          {selected.pieces.every((p) => p.demoOffer) ? (
            <Text style={s.h}>
              {mine.length ? c.studio.remaining : c.studio.total} ·{" "}
              {price(
                selected.pieces.reduce(
                  (sum, p) => sum + (mine.includes(p.id) ? 0 : (p.demoOffer?.priceRial ?? 0)),
                  0,
                ),
              )}
            </Text>
          ) : null}
        </Sheet>
      ) : null}
    </ScrollView>
  );
}
