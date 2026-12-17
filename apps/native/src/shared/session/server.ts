import { Platform } from "react-native";
const provider = process.env.EXPO_PUBLIC_AUTH_PROVIDER;
const hasClerkKey = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);
const useDevFallback = __DEV__ && !provider && !hasClerkKey;
export const mock = provider === "mock" || useDevFallback;
const localServer = Platform.select({
  android: "http://10.0.2.2:18080",
  ios: "http://127.0.0.1:18080",
  default: "",
});
export const server =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ?? (mock ? localServer : "");
