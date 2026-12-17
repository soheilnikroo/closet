import Fastify from "fastify";
import { describe, expect, it, vi } from "vitest";

import { registerStylingRoutes } from "@/modules/styling/styling-routes.js";
import type { StylingService } from "@/modules/styling/styling-service.js";
import type { UsersService } from "@/modules/users/users-service.js";
import { testEnv } from "@/shared/config/test-env.js";

describe("styling routes", () => {
  it("returns today payload", async () => {
    const app = Fastify();
    const stylingService = {
      getToday: vi.fn().mockResolvedValue({
        primary: null,
        alternatives: [],
        weather: null,
        wardrobeItemCount: 0,
        message: "Add clothes",
      }),
      listOccasions: vi.fn().mockResolvedValue([]),
      createRecommendations: vi.fn(),
      submitFeedback: vi.fn(),
      replaceItem: vi.fn(),
      chat: vi.fn(),
    } satisfies StylingService;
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

    await registerStylingRoutes(app, {
      env: testEnv({}),
      usersService,
      stylingService,
      getAuth: () => ({ userId: "user_1" }),
    });

    const response = await app.inject({ method: "GET", url: "/v1/styling/today" });
    expect(response.statusCode).toBe(200);
    expect(response.json().message).toContain("Add clothes");
    await app.close();
  });
});
