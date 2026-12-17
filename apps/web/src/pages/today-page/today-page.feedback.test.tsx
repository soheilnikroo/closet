import type { Recommendation } from "@closet/shared";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TodayPage } from "@/pages/today-page/today-page.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";
import { renderWithState as render } from "@/shared/testing/render-with-state.js";

const recommendation: Recommendation = {
  id: "00000000-0000-4000-8000-000000000030",
  outfit: {
    id: "00000000-0000-4000-8000-000000000031",
    name: "Smart casual",
    description: null,
    style: "casual",
    createdAt: "2026-11-01T10:00:00.000Z",
    items: [],
  },
  recommendationType: "daily",
  occasionId: null,
  occasionName: null,
  score: 0.8,
  explanation: "A clean everyday combination.",
  weather: null,
  generatedAt: "2026-11-01T10:00:00.000Z",
};

const mockApi = createMockApiClient({
  createRecommendations: vi.fn().mockResolvedValue({ primary: recommendation, alternatives: [] }),
  listCollections: vi.fn().mockResolvedValue({
    collections: [
      {
        id: "00000000-0000-4000-8000-000000000041",
        name: "Weekend",
        description: "",
        occasion: "",
        season: "any",
        color: "sage",
        count: 0,
        createdAt: "2026-11-01T10:00:00.000Z",
      },
    ],
  }),

  getToday: vi.fn().mockResolvedValue({
    primary: recommendation,
    alternatives: [],
    weather: null,
    wardrobeItemCount: 5,
    message: null,
  }),
});

vi.mock("@/shared/hooks/use-api-client.js", () => ({
  useApiClient: () => mockApi,
}));

vi.mock("@/features/user-auth-controls", () => ({
  UserAuthControls: () => null,
}));

describe("TodayPage feedback", () => {
  beforeEach(async () => {
    await initI18n();
    await i18n.changeLanguage("en-GB");
    vi.clearAllMocks();
  });

  it("supports dislike and save actions", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <TodayPage />
        </I18nextProvider>
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Dislike" }));
    await waitFor(() => expect(mockApi.submitFeedback).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Add to collection" })).toBeEnabled(),
    );
    await user.click(screen.getByRole("button", { name: "Add to collection" }));
    await user.click(await screen.findByRole("button", { name: /Weekend/ }));
    expect(mockApi.submitFeedback).toHaveBeenCalledTimes(1);
    expect(mockApi.saveCollectionOutfit).toHaveBeenCalledWith(
      "00000000-0000-4000-8000-000000000041",
      { recommendationId: recommendation.id, action: "save" },
    );
    expect(await screen.findByText(/saved to weekend/i)).toBeInTheDocument();
  });
});
