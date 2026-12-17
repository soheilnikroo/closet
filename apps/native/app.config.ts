import type { ConfigContext, ExpoConfig } from "expo/config";

import english from "#locales/en.json";

// Fail before a release build can bundle a mock session or placeholder configuration.
export default function configure({ config }: ConfigContext): Partial<ExpoConfig> {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (profile === "preview" || profile === "production") {
    const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
    const origin = process.env.EXPO_PUBLIC_API_URL ?? "";
    const usingClerk = process.env.EXPO_PUBLIC_AUTH_PROVIDER === "clerk";
    const placeholder = key.includes("replace_me");
    const wrongMode = profile === "production" && !key.startsWith("pk_live_");
    const validKey = /^pk_(test|live)_/.test(key) && !placeholder && !wrongMode;
    const url = URL.canParse(origin) ? new URL(origin) : null;
    const secureApi = url?.protocol === "https:" && url.hostname !== "api.example.com";
    if (!usingClerk || !validKey || !secureApi) {
      throw new Error("Configure Clerk and an HTTPS API for the " + profile + " environment.");
    }
  }
  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      [
        "expo-image-picker",
        {
          cameraPermission: english.ios.NSCameraUsageDescription,
          photosPermission: english.ios.NSPhotoLibraryUsageDescription,
          microphonePermission: false,
        },
      ],
    ],
  };
}
