import { describe, expect, it } from "vitest";

import { createAiProviders } from "@/infrastructure/ai/index.js";
import { testEnv } from "@/shared/config/test-env.js";

describe("createAiProviders", () => {
  it("falls back to mock providers without an API key", () => {
    const providers = createAiProviders(
      testEnv({
        OPENAI_API_KEY: undefined,
      }),
    );
    expect(providers.vision.name).toBe("mock");
    expect(providers.llm.name).toBe("mock");
  });

  it("selects openai providers when a key exists", () => {
    const providers = createAiProviders(
      testEnv({
        OPENAI_API_KEY: "sk-test-12345678",
        OPENAI_VISION_MODEL: "gpt-4o-mini",
        OPENAI_CHAT_MODEL: "gpt-4o-mini",
      }),
    );
    expect(providers.vision.name).toBe("openai");
    expect(providers.llm.name).toBe("openai");
  });

  it("stays on mock when AI_PROVIDER is mock, even with a key", () => {
    const providers = createAiProviders(
      testEnv({
        AI_PROVIDER: "mock",
        OPENAI_API_KEY: "sk-test-12345678",
      }),
    );
    expect(providers.vision.name).toBe("mock");
    expect(providers.llm.name).toBe("mock");
  });
});
