import { shopCategorySchema } from "@closet/shared";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useNavigate } from "react-router";

import { useDiscoverPage as useDiscoverData } from "@/pages/discover-page/model/use-discover-page.js";
import { isClerkEnabled } from "@/shared/config";

export function useDiscoverPage() {
  const page = useDiscoverData();
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const shop = params.get("view") === "shop";
  const setShop = (open: boolean) => {
    if (open !== shop) {
      setParams(open ? { view: "shop" } : {});
    }
  };

  const live = isClerkEnabled();
  const category = shopCategorySchema.safeParse(page.gaps[0]?.categorySlug);
  const navigate = useNavigate();
  return { page, query, setQuery, shop, setShop, live, category, navigate };
}
