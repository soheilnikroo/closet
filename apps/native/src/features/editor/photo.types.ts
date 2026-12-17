// Expo supports local URI parts on iOS and Android. The web adapter sends a Blob.
export type LocalPhotoPart = { uri: string; name: string; type: "image/jpeg" };

declare global {
  interface FormData {
    append(name: string, value: LocalPhotoPart): void;
  }
}
