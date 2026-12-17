import type { DetectedGarment } from "@closet/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OnboardingFlow } from "@/features/onboarding-flow/onboarding-flow.js";
import { i18n, initI18n } from "@/shared/i18n/i18n.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";

const garment: DetectedGarment = {
  tempId: "temp-1",
  categorySlug: "shirt",
  name: "Detected shirt",
  primaryColor: "blue",
  colors: ["blue"],
  pattern: "solid",
  styleTags: ["casual"],
  seasons: ["all_season"],
  material: "cotton",
  formality: "casual",
  fit: "regular",
  warmthLevel: 2,
  confidence: 0.9,
};

const mockApi = createMockApiClient({
  uploadMedia: vi.fn().mockResolvedValue({
    media: {
      id: "00000000-0000-4000-8000-000000000050",
      processingStatus: "ready",
      mimeType: "image/jpeg",
      sizeBytes: 3,
      contentUrl: "/v1/wardrobe/media/x/content",
      detections: [garment],
      error: null,
      createdAt: "2026-11-01T10:00:00.000Z",
    },
  }),
  confirmMedia: vi.fn().mockResolvedValue({
    items: [{ id: "00000000-0000-4000-8000-000000000032", name: "Detected shirt" }],
  }),
});

vi.mock("@/shared/hooks/use-api-client.js", () => ({
  useApiClient: () => mockApi,
}));

describe("OnboardingFlow upload path", () => {
  beforeEach(async () => {
    await initI18n();
    await i18n.changeLanguage("en-GB");
    vi.clearAllMocks();
  });

  it("finishes a partial upload without asking for an impossible outfit", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <I18nextProvider i18n={i18n}>
        <OnboardingFlow onComplete={onComplete} />
      </I18nextProvider>,
    );

    await user.click(await screen.findByRole("button", { name: /^skip$/i }));
    await user.click(await screen.findByRole("button", { name: /^skip$/i }));

    await user.click(await screen.findByRole("button", { name: /upload a photo/i }));
    const fileInput = await screen.findByLabelText(/choose from gallery/i);
    const file = new File([new Uint8Array([1, 2, 3])], "look.jpg", { type: "image/jpeg" });
    await user.upload(fileInput, file);

    expect(await screen.findByText(/detected shirt/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /confirm/i }));
    expect(mockApi.confirmMedia).toHaveBeenCalled();
    expect(mockApi.createRecommendations).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalled();
  });
});
