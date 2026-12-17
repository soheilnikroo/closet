import { screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, expect, it, vi } from "vitest";

import { ShopSuggestions } from "@/features/shop-suggestions/shop-suggestions.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";
import { renderWithState as render } from "@/shared/testing/render-with-state.js";
const api = createMockApiClient();
vi.mock("@/shared/hooks/use-api-client.js", () => ({ useApiClient: () => api }));
beforeEach(async () => {
  await initI18n();
  await i18n.changeLanguage("en-GB");
});
it("converts rial prices to toman and links directly to the actual listing", async () => {
  vi.mocked(api.getShopOffers).mockResolvedValue({
    offers: [
      {
        id: "digikala:123",
        title: "Shirt",
        imageUrl: "https://dkstatics-public.digikala.com/shirt.jpg",
        url: "https://www.digikala.com/product/dkp-123/",
        merchant: "Digikala",
        seller: "Store",
        brand: "Brand",
        variant: "L",
        priceRial: 14990000,
      },
    ],
    checkedAt: "2026-11-11T10:00:00.000Z",
    stale: true,
  });
  render(
    <I18nextProvider i18n={i18n}>
      <ShopSuggestions />
    </I18nextProvider>,
  );
  expect(await screen.findByText("1,499,000 toman")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Shirt/ })).toHaveAttribute(
    "href",
    "https://www.digikala.com/product/dkp-123/",
  );
  expect(screen.getByText(/Saved prices from/)).toBeInTheDocument();
});
it("finishes loading with an honest fallback when the shop is offline", async () => {
  vi.mocked(api.getShopOffers).mockRejectedValue(new Error("offline"));
  render(
    <I18nextProvider i18n={i18n}>
      <ShopSuggestions />
    </I18nextProvider>,
  );
  expect(await screen.findByText(/Shop listings aren’t available/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Try again/ })).toBeInTheDocument();
});
