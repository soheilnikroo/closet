import { garmentName } from "@closet/shared/wardrobe";
import { ScrollView, Text, Pressable, View } from "react-native";

import type { DiscoverProps } from "@/features/discover/discover.types";
import { useDiscover } from "@/features/discover/use-discover";
import { s } from "@/shared/ui/theme";
import { Art, Action, Field, Sheet } from "@/shared/ui/ui";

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

  const nameKey = fa ? "nameFa" : "name";
  let offerStatus = c.shopping.unavailable;
  if (offers?.checkedAt) {
    const date = new Date(offers.checkedAt).toLocaleString(lang);
    offerStatus = c.shopping.cached.replace("{{date}}", date);
  }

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
      {error && <Text>{error}</Text>}
      {!visible.length && query && <Text>{c.studio.empty}</Text>}
      <View style={s.grid}>
        {visible.map((look, index) => (
          <Pressable
            style={[s.tile, { width: "48%" }]}
            key={look.id}
            accessibilityRole="button"
            accessibilityLabel={c.inspiration.open.replace(
              "{{number}}",
              (index + 1).toLocaleString(lang),
            )}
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
                ? look.pieces.map((p) => p[nameKey]).join("")
                : c.inspiration.look.replace("{{number}}", (index + 1).toLocaleString(lang))}
            </Text>
          </Pressable>
        ))}
      </View>
      {selected && (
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
          {error && <Text>{error}</Text>}
          {selected.pieces.map((p) => {
            const match =
              items.find((i) => i.imageUrl === p.imageUrl) ??
              items.find((i) => i.categorySlug === p.categorySlug);
            const own = mine.includes(p.id) && match;
            const productName = p[nameKey];
            const showOffers = offerId === p.id && !own;
            return (
              <View style={s.card} key={p.id}>
                <Art
                  uri={own ? own.imageUrl : p.imageUrl}
                  color={own ? own.primaryColor : undefined}
                  height={118}
                />
                <Text style={s.h}>{own ? garmentName(own, lang) : productName}</Text>
                {!own && p.demoOffer && (
                  <Text style={s.copy}>
                    {[
                      price(p.demoOffer.priceRial),
                      p.demoOffer.brand,
                      p.demoOffer.seller,
                      p.demoOffer.sizes,
                    ].join(" · ")}
                  </Text>
                )}
                {!own && !p.demoOffer && (
                  <Action label={c.studio.suggest} disabled={busy} press={() => void similar(p)} />
                )}
                {match && (
                  <Action
                    tone="soft"
                    label={own ? c.studio.undoMine : c.studio.useMine}
                    press={() => setMine(own ? mine.filter((id) => id !== p.id) : [...mine, p.id])}
                  />
                )}
                {showOffers && offers && (
                  <>
                    <Text style={s.copy}>{offerStatus}</Text>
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
                )}
              </View>
            );
          })}
          {selected.pieces.every((p) => p.demoOffer) && (
            <Text style={s.h}>
              {mine.length ? c.studio.remaining : c.studio.total} ·{" "}
              {price(
                selected.pieces.reduce(
                  (sum, p) => sum + (mine.includes(p.id) ? 0 : (p.demoOffer?.priceRial ?? 0)),
                  0,
                ),
              )}
            </Text>
          )}
        </Sheet>
      )}
    </ScrollView>
  );
}
