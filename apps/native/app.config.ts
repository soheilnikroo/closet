import type { ConfigContext } from "expo/config";
// Fail before a release build can bundle a mock session or placeholder configuration.
export default function configure({ config }: ConfigContext) {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (profile === "preview" || profile === "production") {
    const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
    const origin = process.env.EXPO_PUBLIC_API_URL ?? "";
    if (
      process.env.EXPO_PUBLIC_AUTH_PROVIDER !== "clerk" ||
      !/^pk_(test|live)_/.test(key) ||
      key.includes("replace_me") ||
      (profile === "production" && !key.startsWith("pk_live_")) ||
      !URL.canParse(origin) ||
      new URL(origin).protocol !== "https:" ||
      new URL(origin).hostname === "api.example.com"
    ) {
      throw new Error("Configure Clerk and an HTTPS API for the " + profile + " environment.");
    }
  }
  return config;
}
