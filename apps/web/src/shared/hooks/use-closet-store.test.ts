import { preferencesSchema } from "@closet/shared";
import { toggleSavedIdea } from "@closet/shared/state";
import { expect, it, vi } from "vitest";

import { newClosetStore } from "@/shared/hooks/use-closet-store.js";
import { createMockApiClient } from "@/shared/testing/mock-api.js";

it("keeps searches and filters private to each account and clears both together", () => {
  const first = newClosetStore();
  const second = newClosetStore();
  first.getState().setQuery("coat");
  first.getState().setFilters({ season: "winter" });
  expect(first.getState()).toMatchObject({ query: "coat", filters: { season: "winter" } });
  expect(second.getState().query).toBe("");
  expect(second.getState().filters).toEqual({});
  first.getState().clear();
  expect(first.getState().query).toBe("");
  expect(first.getState().filters).toEqual({});
});

it("toggles only the requested idea using the latest saved choices", async () => {
  const fresh = createMockApiClient();
  const api = createMockApiClient({ fresh: () => fresh });
  const { mutationFn } = toggleSavedIdea(api);
  vi.mocked(fresh.getPreferences).mockResolvedValueOnce({
    preferences: preferencesSchema.parse({ savedDiscoverIds: ["other-tab"] }),
  });
  expect(await mutationFn("new")).toEqual(["other-tab", "new"]);
  vi.mocked(fresh.getPreferences).mockResolvedValueOnce({
    preferences: preferencesSchema.parse({ savedDiscoverIds: ["other-tab", "new", "another"] }),
  });
  expect(await mutationFn("new")).toEqual(["other-tab", "another"]);
  expect(api.getPreferences).not.toHaveBeenCalled();
});

it("preserves saved choices if the latest list cannot be read", async () => {
  const api = createMockApiClient();
  vi.mocked(api.getPreferences).mockRejectedValueOnce(new Error("offline"));
  await expect(toggleSavedIdea(api).mutationFn("new")).rejects.toThrow("offline");
  expect(api.updatePreferences).not.toHaveBeenCalled();
});
