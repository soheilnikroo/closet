import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createMockAiProviders } from "@/infrastructure/ai/index.js";
import type { Database } from "@/infrastructure/database/index.js";
import { createInProcessJobQueue } from "@/infrastructure/queue/index.js";
import { createLocalObjectStorage } from "@/infrastructure/storage/index.js";
import { createMockWeatherClient } from "@/infrastructure/weather/index.js";
import { createStylingService } from "@/modules/styling/styling-service.js";
import { createProfileService } from "@/modules/users/profile-service.js";
import { createWardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
import { createWeatherService } from "@/modules/weather/weather-service.js";
import { createTestDatabase, createTestUser, deleteTestUser } from "@/shared/testing/test-db.js";

describe("styling service empty wardrobe", () => {
  let db: Database;
  let userId = "";
  let storageDir = "";

  beforeAll(async () => {
    db = await createTestDatabase();
    userId = (await createTestUser(db)).id;
    storageDir = await mkdtemp(path.join(tmpdir(), "closet-empty-"));
  });

  afterAll(async () => {
    if (userId) {
      await deleteTestUser(db, userId);
    }
    if (storageDir) {
      await rm(storageDir, { recursive: true, force: true });
    }
  });

  it("explains when wardrobe is empty or incomplete", async () => {
    const wardrobeService = createWardrobeService({
      db,
      storage: createLocalObjectStorage(storageDir),
      queue: createInProcessJobQueue(),
      ai: createMockAiProviders(),
    });
    const ai = createMockAiProviders();
    const parse = vi
      .spyOn(ai.llm, "parseStylistIntent")
      .mockRejectedValue(new Error("upstream unavailable"));
    const stylingService = createStylingService({
      db,
      wardrobeService,
      profileService: createProfileService(db),
      weatherService: createWeatherService({
        db,
        weatherClient: createMockWeatherClient(),
      }),
      ai,
    });

    const empty = await stylingService.getToday(userId);
    expect(empty.primary).toBeNull();
    expect(empty.message).toMatch(/a top.*a bottom.*shoes/i);

    const categories = await wardrobeService.listCategories();
    const top = categories.find((category) => category.slot === "top");
    expect(top).toBeTruthy();
    if (!top) {
      return;
    }
    await wardrobeService.createItem(userId, {
      categoryId: top.id,
      name: "Only top",
      primaryColor: "black",
    });

    const incomplete = await stylingService.getToday(userId);
    expect(incomplete.primary).toBeNull();
    expect(incomplete.message).toMatch(/a bottom.*shoes/i);

    const chat = await stylingService.chat(userId, {
      message: "formal party look",
      locale: "fa-IR",
    });
    expect(chat.reply).toContain("پایین‌تنه");
    expect(chat.reply).toContain("کفش");
    expect(parse).not.toHaveBeenCalled();
    await expect(
      stylingService.createRecommendations(userId, { occasionSlug: "work", regenerate: true }),
    ).rejects.toMatchObject({
      statusCode: 422,
      code: "wardrobe_too_limited",
      message: expect.stringContaining("a bottom"),
    });
  });

  it("builds a complete outfit with a dress and shoes, persists roles and ignores underwear", async () => {
    const user = await createTestUser(db);
    try {
      const ai = createMockAiProviders();
      const wardrobeService = createWardrobeService({
        db,
        storage: createLocalObjectStorage(storageDir),
        queue: createInProcessJobQueue(),
        ai,
      });
      const profileService = createProfileService(db);
      await profileService.updateStyleProfile(user.id, { clothingPreference: "women" });
      await profileService.updateStyleProfile(user.id, { preferredStyles: ["casual"] });
      expect((await profileService.getStyleProfile(user.id)).clothingPreference).toBe("women");
      const service = createStylingService({
        db,
        wardrobeService,
        profileService,
        weatherService: createWeatherService({ db, weatherClient: createMockWeatherClient() }),
        ai,
      });
      const categories = await wardrobeService.listCategories();
      expect(categories.find((c) => c.slug === "dress")?.audience).toBe("women");
      expect(categories.find((c) => c.slug === "tuxedo")?.audience).toBe("men");
      await Promise.all(
        ["dress", "heels", "bra"].map(async (slug) => {
          const cat = categories.find((c) => c.slug === slug);
          if (!cat) {
            throw new Error(slug);
          }
          await wardrobeService.createItem(user.id, {
            categoryId: cat.id,
            name: cat.name,
            primaryColor: "black",
          });
        }),
      );
      const result = await service.getToday(user.id);
      expect(result.primary?.outfit.items.map((entry) => entry.role)).toEqual([
        "one_piece",
        "shoes",
      ]);
      expect(result.primary?.outfit.name).not.toContain("undefined");
    } finally {
      await deleteTestUser(db, user.id);
    }
  });
});
