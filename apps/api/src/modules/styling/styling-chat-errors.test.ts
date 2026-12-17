import type { InjectOptions } from "fastify";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";

import { buildApp } from "@/app.js";
import { loadEnv } from "@/shared/config/index.js";
import { createTestDatabase, deleteTestUser } from "@/shared/testing/test-db.js";

const db = await createTestDatabase();
const app = await buildApp({
  db,
  env: loadEnv({
    ...process.env,
    NODE_ENV: "test",
    AUTH_PROVIDER: "mock",
    AI_PROVIDER: "openai",
    OPENAI_API_KEY: "test-key-not-a-secret",
    WEATHER_PROVIDER: "mock",
  }),
});
const headers = { authorization: `Bearer mock:chat-errors-${crypto.randomUUID()}` };
let userId = "";
beforeAll(async () => {
  const result = await app.inject({ method: "GET", url: "/v1/users/me", headers });
  if (result.statusCode !== 200) {
    throw new Error("Failed to create isolated test account");
  }
  userId = result.json<{ user: { id: string } }>().user.id;
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
  if (userId) {
    await deleteTestUser(db, userId);
  }
  await app.close();
  await db.$client.end();
});
it("returns missing-clothes guidance without AI and a safe 503 for an AI outage with a complete closet", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValue(new Error("upstream failure with sensitive diagnostics"));
  vi.stubGlobal("fetch", fetcher);
  const request = {
    method: "POST",
    url: "/v1/styling/chat",
    headers,
    payload: {
      message: "Suggest outfits from my own wardrobe for work. My preferred style is minimal.",
      locale: "en-GB",
    },
  } satisfies InjectOptions;
  const incomplete = await app.inject(request);
  expect(incomplete.statusCode).toBe(200);
  expect(incomplete.json()).toMatchObject({
    recommendations: [],
    reply: expect.stringContaining("to your closet"),
  });
  expect(fetcher).not.toHaveBeenCalled();
  const recommendations = await app.inject({
    method: "POST",
    url: "/v1/styling/recommendations",
    headers,
    payload: { occasionSlug: "work", regenerate: true },
  });
  expect(recommendations.statusCode).toBe(422);
  expect(recommendations.json()).toMatchObject({ error: { code: "wardrobe_too_limited" } });
  const seed = await app.inject({ method: "POST", url: "/v1/demo/seed", headers });
  expect(seed.statusCode).toBe(200);
  const failed = await app.inject(request);
  expect(failed.statusCode).toBe(503);
  expect(failed.json()).toMatchObject({ error: { code: "service_unavailable" } });
  expect(failed.body).not.toContain("sensitive diagnostics");
});
