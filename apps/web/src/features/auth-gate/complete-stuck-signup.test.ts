import { expect, it, vi } from "vitest";

import { completeStuckSignUp } from "@/features/auth-gate/complete-stuck-signup.js";

it("leaves outstanding signup requirements to the user", async () => {
  const clerk = { setActive: vi.fn() };
  const signup = {
    reload: async () => ({ status: "missing_requirements", createdSessionId: null }),
  };
  expect(await completeStuckSignUp(clerk, signup)).toEqual({
    ok: false,
    reason: "still_incomplete",
  });
  expect(clerk.setActive).not.toHaveBeenCalled();
});
it("resumes only a completed signup with a session", async () => {
  const clerk = { setActive: vi.fn().mockResolvedValue(undefined) };
  const signup = { reload: async () => ({ status: "complete", createdSessionId: "session-id" }) };
  expect(await completeStuckSignUp(clerk, signup)).toEqual({ ok: true, sessionId: "session-id" });
  expect(clerk.setActive).toHaveBeenCalledWith({ session: "session-id" });
});
