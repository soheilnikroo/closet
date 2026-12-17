import { z } from "zod";

import { getApiBaseUrl, resolvePostAuthRedirect } from "@/shared/config";
import { persistLocale } from "@/shared/i18n/i18n.js";
import { createApiClient } from "@/shared/lib/api-client/index.js";
import type { DemoProfile } from "@/shared/lib/demo-session.types.js";

const profilesKey = "closet.demo.profiles.v1";
const activeKey = "closet.demo.active.v1";
export const profileSchema = z.object({
  id: z.string().regex(/^mock:local-[a-f0-9-]{36}$/),
  name: z.string().trim().min(1).max(120),
});
export const guestId = "mock:dev-user";

export function demoProfiles(): DemoProfile[] {
  try {
    return profileSchema.array().parse(JSON.parse(localStorage.getItem(profilesKey) ?? "[]"));
  } catch {
    return [];
  }
}

export function demoIdentity() {
  try {
    const active = localStorage.getItem(activeKey);
    return demoProfiles().find((entry) => entry.id === active)?.id ?? guestId;
  } catch {
    return guestId;
  }
}

export function rememberDemoProfile(profile: DemoProfile) {
  const others = demoProfiles().filter((entry) => entry.id !== profile.id);
  localStorage.setItem(profilesKey, JSON.stringify([profileSchema.parse(profile), ...others]));
}

function demoApi(id: string) {
  return createApiClient({
    baseUrl: getApiBaseUrl(),
    getToken: async () => id,
    offlineAccount: id,
  }).fresh();
}

// Start a new document so in-flight requests and React state stay bound to the old closet.
function activate(id: string, target: string) {
  if (id === guestId) {
    localStorage.removeItem(activeKey);
  } else {
    localStorage.setItem(activeKey, id);
  }
  window.location.replace(resolvePostAuthRedirect(target));
}

export async function createDemoProfile(name: string, language: string, target: string) {
  const entry = profileSchema.parse({ name, id: "mock:local-" + crypto.randomUUID() });
  const locale = language.startsWith("fa") ? "fa-IR" : "en-GB";
  await demoApi(entry.id).updateMe({ displayName: entry.name, locale });
  rememberDemoProfile(entry);
  activate(entry.id, target);
}

export async function openDemoProfile(id: string, target: string) {
  if (id !== guestId) {
    const { profile } = await demoApi(id).getProfile();
    persistLocale(profile.preferredLanguage);
    if (!profile.onboardingCompleted && target === "/today") {
      activate(id, "/onboarding");
      return;
    }
  }
  activate(id, target);
}

export function leaveDemoProfile() {
  localStorage.removeItem(activeKey);
  window.location.replace("/sign-in");
}

export type { DemoProfile } from "@/shared/lib/demo-session.types.js";
