import { resources } from "@closet/shared/copy";

const guestName = resources["en-GB"].translation.welcomeAuth.profile.toLowerCase();

export function profileName(value?: string | null) {
  const name = value?.trim() ?? "";
  if (name.toLowerCase() === guestName) {
    return "";
  }
  return name;
}

export function greetingName(value?: string | null) {
  return profileName(value).split(/\s+/)[0] ?? "";
}
