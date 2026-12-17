import type { Product, ShopOffersResponse } from "@closet/shared";
import { shopCategorySchema } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { discoverQuery, savedIdeasQuery, toggleSavedIdea, offersQuery } from "@closet/shared/state";
import { buildInspirationLooks, matchesCatalog } from "@closet/shared/wardrobe";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Linking } from "react-native";

import type { SelectedLook } from "@/features/discover/use-discover.types";
import { useSession } from "@/shared/session/session";

export function useDiscover() {
  const { api, c, fa, lang, offline } = useSession();
  const discovery = useQuery(discoverQuery(api));
  const products = discovery.data?.products ?? [];
  const [query, setQuery] = useState("");
  const [pieces, setPieces] = useState(false);
  const client = useQueryClient();
  const options = savedIdeasQuery(api);
  const saved = useQuery(options).data ?? [];
  const mutation = useMutation({
    ...toggleSavedIdea(api),
    onSuccess: async (ids) => {
      await client.cancelQueries({ queryKey: options.queryKey });
      client.setQueryData(options.queryKey, ids);
    },
  });

  const [selected, setSelected] = useState<SelectedLook>();
  const [mine, setMine] = useState<string[]>([]);
  const [actionError, setError] = useState("");
  const failure = discovery.error ?? mutation.error;
  const requestMessage = failure ? requestErrorMessage(failure, lang) : "";
  const error = actionError || requestMessage;
  const [busy, setBusy] = useState(false);
  const [offers, setOffers] = useState<ShopOffersResponse>();
  const [offerId, setOfferId] = useState("");
  const looks = pieces
    ? products.map((product) => ({ id: product.id, pieces: [product] }))
    : buildInspirationLooks(products);

  const visible = looks.filter((look) => matchesCatalog(look.pieces, query));
  const price = (rial: number) =>
    c.shopping.price.replace("{{amount}}", (rial / 10).toLocaleString(lang));

  function openOffer(url: string) {
    if (url.startsWith("https://")) {
      void Linking.openURL(url).catch(() => setError(c.shopping.unavailable));
    }
  }

  async function similar(product: Product) {
    const category = shopCategorySchema.safeParse(product.categorySlug);
    if (!category.success) {
      return;
    }
    setBusy(true);
    setOfferId(product.id);
    setOffers(undefined);
    try {
      setOffers(await client.fetchQuery(offersQuery(api, category.data)));
    } catch {
      setError(c.shopping.unavailable);
    } finally {
      setBusy(false);
    }
  }
  return {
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
    busy: busy || mutation.isPending,
    offers,
    setOffers,
    offerId,
    looks,
    visible,
    price,
    openOffer,
    toggle: mutation.mutate,
    similar,
  };
}
