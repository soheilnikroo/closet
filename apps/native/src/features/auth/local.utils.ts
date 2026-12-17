import type { Profile } from "@/features/auth/local.types";

function isProfile(value: unknown): value is Profile {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    value.id.startsWith("mock:local-") &&
    "name" in value &&
    typeof value.name === "string" &&
    (!("demo" in value) || typeof value.demo === "boolean")
  );
}
export function readProfiles(raw: string | null): Profile[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter(isProfile);
  } catch {
    return [];
  }
}
