export function readUserId(value: unknown): { userId: string | null } | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "userId" in value &&
    (typeof value.userId === "string" || value.userId === null)
  ) {
    return { userId: value.userId };
  }
  return null;
}
