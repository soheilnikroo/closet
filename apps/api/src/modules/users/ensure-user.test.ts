import { describe, expect, it, vi } from "vitest";

import { testEnv } from "@/shared/config/test-env.js";

vi.mock("@clerk/fastify", () => ({
  createClerkClient: () => ({
    users: {
      getUser: async () => ({
        emailAddresses: [{ id: "e1", emailAddress: "new@example.com" }],
        primaryEmailAddressId: "e1",
        phoneNumbers: [{ id: "p1", phoneNumber: "+98912" }],
        primaryPhoneNumberId: "p1",
        firstName: "New",
        lastName: "User",
        username: null,
        imageUrl: "",
      }),
    },
  }),
}));

import { ensureUserFromClerkId } from "@/modules/users/ensure-user.js";

describe("ensureUserFromClerkId", () => {
  it("throws when unauthenticated", async () => {
    await expect(
      ensureUserFromClerkId(
        null,
        { getByClerkUserId: vi.fn(), upsertFromClerk: vi.fn() },
        testEnv({}),
      ),
    ).rejects.toThrow(/Authentication required/);
  });

  it("returns an existing user", async () => {
    const existing = { id: "u1", clerkUserId: "c1" };
    const result = await ensureUserFromClerkId(
      "c1",
      {
        getByClerkUserId: vi.fn().mockResolvedValue(existing),
        upsertFromClerk: vi.fn(),
      },
      testEnv({}),
    );
    expect(result).toBe(existing);
  });

  it("upserts from clerk when missing locally", async () => {
    const upsertFromClerk = vi.fn().mockResolvedValue({ id: "u2", clerkUserId: "c2" });
    const result = await ensureUserFromClerkId(
      "c2",
      {
        getByClerkUserId: vi.fn().mockResolvedValue(null),
        upsertFromClerk,
      },
      testEnv({
        CLERK_SECRET_KEY: "sk_test_x",
        CLERK_PUBLISHABLE_KEY: "pk_test_x",
      }),
    );
    expect(result.id).toBe("u2");
    expect(upsertFromClerk).toHaveBeenCalledOnce();
  });
});
