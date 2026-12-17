import type { ClothingItem, ClothingCategory } from "@closet/shared";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ClosetPage } from "@/pages/closet-page/closet-page.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";
import { renderWithState as render } from "@/shared/testing/render-with-state.js";

const category: ClothingCategory = {
  id: "00000000-0000-4000-8000-000000000040",
  parentId: null,
  name: "T-shirt",
  nameFa: "تی‌شرت",
  slug: "t-shirt",
  slot: "top",
};

const item: ClothingItem = {
  id: "00000000-0000-4000-8000-000000000032",
  wardrobeId: "00000000-0000-4000-8000-000000000033",
  categoryId: "00000000-0000-4000-8000-000000000034",
  categorySlug: "shirt",
  slot: "top",
  name: "White shirt",
  primaryColor: "white",
  colors: ["white"],
  pattern: "solid",
  styleTags: ["casual"],
  seasons: ["all_season"],
  material: null,
  formality: "casual",
  fit: "regular",
  cut: null,
  length: null,
  warmthLevel: 2,
  size: null,
  brand: null,
  sourceType: "sample_catalog",
  status: "active",
  imageUrl: null,
  createdAt: "2026-11-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
  lastWornAt: null,
};

const mockApi = createMockApiClient({
  listItems: vi.fn().mockResolvedValue({ items: [item] }),
  listCategories: vi.fn().mockResolvedValue({ categories: [category] }),
  createItem: vi.fn().mockResolvedValue({ item }),
  deleteItem: vi.fn().mockResolvedValue(undefined),
  seedSampleCatalog: vi.fn().mockResolvedValue({
    items: [{ id: item.id, name: item.name }],
    count: 1,
  }),
});

vi.mock("@/shared/hooks/use-api-client.js", () => ({
  useApiClient: () => mockApi,
}));

vi.mock("@/features/user-auth-controls", () => ({
  UserAuthControls: () => null,
}));

describe("ClosetPage interactions", () => {
  beforeEach(async () => {
    await initI18n();
    await i18n.changeLanguage("en-GB");
    vi.clearAllMocks();
  });

  it("lists items, filters by slot, deletes, and seeds samples", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <ClosetPage />
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/white shirt/i)).toBeInTheDocument();
    const search = screen.getByRole("searchbox", { name: /search your closet/i });
    await user.type(search, "missing piece");
    expect(screen.queryByText(/white shirt/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /clear search and filters/i }));
    expect(screen.getByText(/white shirt/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^filters$/i }));
    await user.click(screen.getByRole("button", { name: /^tops$/i }));
    await user.click(screen.getByRole("button", { name: "Apply changes" }));
    expect(screen.getByText(/white shirt/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /white shirt/i }));
    await user.click(screen.getByRole("button", { name: /^delete$/i }));
    expect(mockApi.deleteItem).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirm delete" }));
    expect(mockApi.deleteItem).toHaveBeenCalledWith(item.id);

    const addButtons = screen.getAllByRole("button", { name: /^add clothing$/i });
    const addButton = addButtons[0];
    expect(addButton).toBeTruthy();
    if (addButton) {
      await user.click(addButton);
    }
    await user.click(screen.getByRole("button", { name: /use sample/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mockApi.seedSampleCatalog).toHaveBeenCalled();
  });

  it("adds a piece by answering type, color, and name", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <ClosetPage />
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/white shirt/i)).toBeInTheDocument();
    const addButtons = screen.getAllByRole("button", { name: /^add clothing$/i });
    const addButton = addButtons[0];
    expect(addButton).toBeTruthy();
    if (addButton) {
      await user.click(addButton);
    }
    await user.click(screen.getByRole("button", { name: /add it myself/i }));
    await user.click(await screen.findByRole("button", { name: /^t-shirt$/i }));
    await user.click(screen.getByRole("button", { name: /^blue$/i }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByText("Optional details"));
    const label = screen.getByRole("textbox", { name: /^label$/i });
    await user.type(label, "Office");
    await user.click(screen.getByRole("button", { name: /^add$/i }));
    await user.click(screen.getByRole("button", { name: /save to closet/i }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mockApi.createItem).toHaveBeenCalledWith({
      categoryId: category.id,
      name: "Blue t-shirt",
      primaryColor: "blue",
      colors: ["blue"],
      seasons: ["all_season"],
      size: null,
      material: null,
      labels: ["Office"],
    });
  });
});
