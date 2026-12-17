import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DemoWelcome } from "@/features/auth-welcome/auth-welcome.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createDemoProfile, openDemoProfile } from "@/shared/lib/demo-session.js";

vi.mock("@/shared/lib/demo-session.js", () => ({
  createDemoProfile: vi.fn(),
  openDemoProfile: vi.fn(),
  guestId: "mock:dev-user",
  demoProfiles: () => [{ id: "mock:local-1", name: "Jo" }],
}));
function welcome(signup = true) {
  render(
    <MemoryRouter>
      <I18nextProvider i18n={i18n}>
        <DemoWelcome signup={signup} redirectTo={signup ? "/onboarding" : "/today"} />
      </I18nextProvider>
    </MemoryRouter>,
  );
}
describe("local profiles", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await initI18n();
    await i18n.changeLanguage("en-GB");
  });
  it("rejects blank and duplicate names before creating a closet", () => {
    welcome();
    const input = screen.getByRole("textbox");
    const submit = screen.getByRole("button", { name: "Create account" });
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a name");
    fireEvent.change(input, { target: { value: " JO " } });
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent("taken");
    expect(createDemoProfile).not.toHaveBeenCalled();
  });
  it("keeps the form usable after a failed request", async () => {
    vi.mocked(createDemoProfile).mockRejectedValueOnce(new Error("offline"));
    welcome();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " Alex " } });
    const submit = screen.getByRole("button", { name: "Create account" });
    fireEvent.click(submit);
    await waitFor(() => expect(submit).toBeEnabled());
    expect(createDemoProfile).toHaveBeenCalledWith("Alex", "en-GB", "/onboarding");
    expect(screen.getByRole("alert")).not.toBeEmptyDOMElement();
  });
  it("opens the selected profile without a password", () => {
    welcome(false);
    fireEvent.click(screen.getByRole("button", { name: "Jo" }));
    expect(openDemoProfile).toHaveBeenCalledWith("mock:local-1", "/today");
  });
});
