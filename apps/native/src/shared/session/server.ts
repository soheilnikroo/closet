import { Platform } from "react-native";
export const mock =
  process.env.EXPO_PUBLIC_AUTH_PROVIDER === "mock" ||
  (__DEV__ &&
    !process.env.EXPO_PUBLIC_AUTH_PROVIDER &&
    !process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);
export const server =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ??
  (mock
    ? Platform.select({
        android: "http://10.0.2.2:18080",
        ios: "http://127.0.0.1:18080",
        default: "",
      })
    : "");
