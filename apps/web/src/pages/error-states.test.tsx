import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { StylistChatSheet } from "@/features/stylist-chat-sheet";
import { ClosetPage } from "@/pages/closet-page/closet-page.js";
import { DiscoverPage } from "@/pages/discover-page/discover-page.js";
import { TodayPage } from "@/pages/today-page/today-page.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";
import { renderWithState as render } from "@/shared/testing/render-with-state.js";

const mockApi = createMockApiClient({
  listItems: vi.fn().mockRejectedValue(new Error("closet failed")),
  getToday: vi.fn().mockRejectedValue(new Error("today failed")),
  getDiscoverGaps: vi.fn().mockRejectedValue(new Error("discover failed")),
  chat: vi.fn().mockRejectedValue(new Error("chat failed")),
  createRecommendations: vi.fn().mockRejectedValue(new Error("regen failed")),
});

vi.mock("@/shared/hooks/use-api-client.js", () => ({
  useApiClient: () => mockApi,
}));

vi.mock("@/features/user-auth-controls", () => ({
  UserAuthControls: () => null,
}));

describe("page error states", () => {
  beforeEach(async () => {
    await initI18n();
    await i18n.changeLanguage("en-GB");
    vi.clearAllMocks();
  });

  it("surfaces closet, today, discover, and chat failures", async () => {
    const user = userEvent.setup();

    const { unmount: unmountCloset } = render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <ClosetPage />
        </I18nextProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(i18n.t("common.error"))).toBeInTheDocument();
    expect(screen.queryByText(/closet failed/i)).not.toBeInTheDocument();
    unmountCloset();

    const { unmount: unmountToday } = render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <TodayPage />
        </I18nextProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(/Something went wrong/i)).toBeInTheDocument();
    unmountToday();

    // Incomplete closets should lead to adding pieces, without generating a failing request.
    mockApi.getToday = vi.fn().mockResolvedValue({
      primary: null,
      alternatives: [],
      weather: null,
      wardrobeItemCount: 0,
      message: "Add a few clothing items to get your first outfit.",
    });
    const { unmount: unmountTodayMessage } = render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <TodayPage />
        </I18nextProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(/add a few clothing items/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^add clothing$/i }));
    expect(mockApi.createRecommendations).not.toHaveBeenCalled();
    unmountTodayMessage();

    const { unmount: unmountDiscover } = render(
      <MemoryRouter>
        <I18nextProvider i18n={i18n}>
          <DiscoverPage />
        </I18nextProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText(i18n.t("common.error"))).toBeInTheDocument();
    expect(screen.queryByText(/discover failed/i)).not.toBeInTheDocument();
    unmountDiscover();

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <StylistChatSheet open onClose={vi.fn()} />
        </MemoryRouter>
      </I18nextProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Work" }));
    await user.click(screen.getByRole("button", { name: "Minimal" }));
    expect(await screen.findByText(i18n.t("common.error"))).toBeInTheDocument();
    expect(screen.queryByText(/chat failed/i)).not.toBeInTheDocument();
  });
});
