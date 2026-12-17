import Fastify from "fastify";
import { describe, expect, it, vi } from "vitest";

import type { UsersService } from "@/modules/users/users-service.js";
import { registerWardrobeRoutes } from "@/modules/wardrobe/wardrobe-routes.js";
import type { WardrobeService } from "@/modules/wardrobe/wardrobe-service.js";
import { testEnv } from "@/shared/config/test-env.js";

describe("wardrobe routes", () => {
  it("lists items for an authenticated user", async () => {
    const app = Fastify();
    const wardrobeService = {
      listItems: vi.fn().mockResolvedValue([]),
      listCategories: vi.fn().mockResolvedValue([]),
      ensureWardrobe: vi.fn(),
      getItem: vi.fn(),
      createItem: vi.fn(),
      updateItem: vi.fn(),
      deleteItem: vi.fn(),
      uploadMedia: vi.fn(),
      getMedia: vi.fn(),
      getMediaContent: vi.fn(),
      analyzeMedia: vi.fn(),
      confirmMedia: vi.fn(),
      seedSampleCatalog: vi.fn(),
      registerVisionWorker: vi.fn(),
    } satisfies WardrobeService;
    const usersService = {
      getByClerkUserId: vi.fn().mockResolvedValue({
        id: "00000000-0000-4000-8000-000000000001",
        clerkUserId: "user_1",
        email: null,
        phone: null,
        displayName: "Test",
        avatarUrl: null,
        locale: "en-GB",
        status: "active",
        createdAt: "2026-11-01T10:00:00.000Z",
        updatedAt: "2026-11-01T10:00:00.000Z",
      }),
      upsertFromClerk: vi.fn(),
    } satisfies UsersService;

    await registerWardrobeRoutes(app, {
      env: testEnv({}),
      usersService,
      wardrobeService,
      getAuth: () => ({ userId: "user_1" }),
    });

    const response = await app.inject({ method: "GET", url: "/v1/wardrobe/items" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ items: [] });
    await app.close();
  });
});
