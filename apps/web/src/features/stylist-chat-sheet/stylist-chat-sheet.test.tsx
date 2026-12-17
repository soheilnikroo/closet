import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StylistChatSheet } from "@/features/stylist-chat-sheet/stylist-chat-sheet.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";

const mockApi = createMockApiClient();

vi.mock("@/shared/hooks/use-api-client.js", () => ({
  useApiClient: () => mockApi,
}));

describe("StylistChatSheet", () => {
  afterEach(cleanup);
  beforeEach(async () => {
    await initI18n();
    await i18n.changeLanguage("en-GB");
    vi.clearAllMocks();
  });

  it("skips to the next suggested look without losing the selected answers", async () => {
    const { primary } = await mockApi.createRecommendations({});
    vi.mocked(mockApi.chat).mockResolvedValueOnce({
      reply: "Ready",
      constraints: {
        occasionSlug: "work",
        excludeItemIds: [],
        preferredStyles: ["minimal"],
        notes: null,
      },
      recommendations: [primary, { ...primary, id: "00000000-0000-4000-8000-000000000099" }],
    });
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <StylistChatSheet open onClose={vi.fn()} />
        </MemoryRouter>
      </I18nextProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Work" }));
    await user.click(screen.getByRole("button", { name: "Minimal" }));
    expect(await screen.findByText("Look 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dislike" }));
    expect(await screen.findByText("Look 2 of 2")).toBeInTheDocument();
    expect(mockApi.submitFeedback).toHaveBeenCalledWith(primary.id, { action: "dislike" });
  });

  it("asks two simple questions before generating outfits", async () => {
    vi.mocked(mockApi.chat).mockResolvedValueOnce({
      reply: "Add a bottom and shoes to your closet.",
      constraints: { occasionSlug: null, excludeItemIds: [], preferredStyles: [], notes: null },
      recommendations: [],
    });
    const user = userEvent.setup();
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <StylistChatSheet open onClose={vi.fn()} />
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "University" }));
    expect(screen.getByRole("heading", { name: "What feels like you?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Minimal" }));
    expect(mockApi.chat).toHaveBeenCalledWith({
      message: expect.stringContaining("for university. My preferred style is minimal"),
      locale: "en-GB",
    });
    expect(await screen.findByText(/Add a bottom and shoes to your closet/)).toBeInTheDocument();
  });
});
