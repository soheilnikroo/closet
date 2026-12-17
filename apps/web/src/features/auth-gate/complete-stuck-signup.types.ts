export type SessionActivator = {
  setActive: (input: { session: string }) => Promise<unknown>;
};
export type SignUpReader = {
  reload: () => Promise<{ status: string | null; createdSessionId: string | null }>;
};

export type CompleteStuckSignUpResult =
  | { ok: true; sessionId: string }
  | { ok: false; reason: "still_incomplete" | "error" | "timeout" };
