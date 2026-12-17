import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, it, vi } from "vitest";

import { SettingsPage } from "@/pages/settings-page/settings-page.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";
const api = createMockApiClient();
vi.mock("@/shared/hooks/use-api-client.js", () => ({ useApiClient: () => api }));
vi.mock("@/features/user-auth-controls", () => ({ UserAuthControls: () => null }));
beforeEach(async () => {
  vi.clearAllMocks();
  await initI18n();
  await i18n.changeLanguage("en-GB");
});
it("keeps profile edits focused and discards cancelled style changes", async () => {
  render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>
        <SettingsPage />
      </I18nextProvider>
    </MemoryRouter>,
  );
  const row = await screen.findByRole("button", { name: /What feels like you/i });
  vi.mocked(api.updateStyleProfile).mockClear();
  vi.mocked(api.updateProfile).mockClear();
  vi.mocked(api.updatePreferences).mockClear();
  fireEvent.click(row);
  const dialog = await screen.findByRole("dialog");
  const minimal = within(dialog).getByRole("button", { name: "Minimal" });
  const previous = minimal.getAttribute("aria-pressed");
  fireEvent.click(minimal);
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(api.updateStyleProfile).not.toHaveBeenCalled();
  fireEvent.click(row);
  expect(
    within(await screen.findByRole("dialog")).getByRole("button", { name: "Minimal" }),
  ).toHaveAttribute("aria-pressed", previous);
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(api.updateStyleProfile).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(api.updateProfile).not.toHaveBeenCalled();
  expect(api.updatePreferences).not.toHaveBeenCalled();
});
