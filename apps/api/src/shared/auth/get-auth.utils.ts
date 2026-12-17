export function readUserId(value: unknown): { userId: string | null } | null {
  if (!value || typeof value !== "object" || !("userId" in value)) {
    return null;
  }
  const { userId } = value;
  if (typeof userId === "string" || userId === null) {
    return { userId };
  }
  return null;
}
