import type { Profile } from "@/features/auth/local.types";

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (!("id" in value) || typeof value.id !== "string") {
    return false;
  }
  if (!value.id.startsWith("mock:local-")) {
    return false;
  }
  if (!("name" in value) || typeof value.name !== "string") {
    return false;
  }
  return !("demo" in value) || typeof value.demo === "boolean";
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
