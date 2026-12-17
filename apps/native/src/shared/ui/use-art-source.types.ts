export type LoadedPhoto = {
  path: string;
  source: { uri: string; headers?: Record<string, string>; cacheKey?: string };
};
