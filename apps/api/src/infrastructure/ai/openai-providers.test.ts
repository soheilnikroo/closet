import { afterEach, describe, expect, it, vi } from "vitest";

import { createOpenAiProviders } from "@/infrastructure/ai/openai-providers.js";
import { testEnv } from "@/shared/config/test-env.js";

describe("openai providers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["authorization", "network", "invalid-json", "invalid-schema"])(
    "turns %s failures into a safe retryable error",
    async (failure) => {
      const secret = "private-upstream-key";
      const response =
        failure === "authorization"
          ? { ok: false, status: 401, text: async () => secret }
          : {
              ok: true,
              json: async () => ({
                choices: [{ message: { content: failure === "invalid-json" ? "not json" : "{}" } }],
              }),
            };
      const fetcher = vi.fn();
      if (failure === "network") {
        fetcher.mockRejectedValue(new Error(secret));
      } else {
        fetcher.mockResolvedValue(response);
      }
      vi.stubGlobal("fetch", fetcher);
      const providers = createOpenAiProviders(
        testEnv({
          OPENAI_API_KEY: secret,
          OPENAI_CHAT_MODEL: "gpt-4o-mini",
        }),
      );
      await expect(providers.llm.parseStylistIntent("work", "en-GB")).rejects.toMatchObject({
        statusCode: 503,
        code: "service_unavailable",
        message: "The stylist service is temporarily unavailable. Please try again shortly.",
      });
      expect(fetcher).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      );
    },
  );

  it("uses the AvalAI credential even when an unrelated OpenAI key is inherited", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                occasionSlug: "work",
                excludeKeywords: [],
                preferredStyles: ["minimal"],
                notes: null,
              }),
            },
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetcher);
    const providers = createOpenAiProviders(
      testEnv({
        AI_PROVIDER: "avalai",
        AVALAI_API_KEY: "avalai-test-credential",
        OPENAI_API_KEY: "unrelated-openai-credential",
        OPENAI_BASE_URL: "https://api.openai.com/v1",
        OPENAI_CHAT_MODEL: "gpt-4o-mini",
      }),
    );
    await providers.llm.parseStylistIntent("work", "en-GB");
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.avalai.ir/v1/chat/completions",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer avalai-test-credential" }),
      }),
    );
  });

  it("analyzes clothing and explains outfits", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    garments: [
                      {
                        tempId: "g1",
                        categorySlug: "shirt",
                        name: "Shirt",
                        primaryColor: "white",
                        colors: ["white"],
                        pattern: "solid",
                        styleTags: ["casual"],
                        seasons: ["all_season"],
                        material: null,
                        formality: "casual",
                        fit: "regular",
                        warmthLevel: 2,
                        confidence: 0.9,
                      },
                    ],
                  }),
                },
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    occasionSlug: "work",
                    excludeKeywords: [],
                    preferredStyles: ["minimal"],
                    notes: "office",
                  }),
                },
              },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            choices: [
              {
                message: {
                  content: JSON.stringify({ explanation: "A sharp look." }),
                },
              },
            ],
          }),
        }),
    );

    const providers = createOpenAiProviders(
      testEnv({
        OPENAI_API_KEY: "sk-test-12345678",
        OPENAI_VISION_MODEL: "gpt-4o-mini",
        OPENAI_CHAT_MODEL: "gpt-4o-mini",
      }),
    );

    const garments = await providers.vision.analyzeClothing({
      imageBytes: new Uint8Array([1, 2, 3]),
      mimeType: "image/jpeg",
    });
    expect(garments[0]?.name).toBe("Shirt");

    const intent = await providers.llm.parseStylistIntent("office look", "en-GB");
    expect(intent.occasionSlug).toBe("work");

    const explanation = await providers.llm.explainOutfit({
      itemNames: ["Shirt"],
      weatherSummary: null,
      occasion: "Work",
      locale: "en-GB",
    });
    expect(explanation).toContain("sharp");
  });
});
