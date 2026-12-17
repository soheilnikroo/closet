import { garmentBlob } from "@closet/shared/media-cache";
import { snapshotScope } from "@closet/shared/snapshots";
import { useEffect, useState } from "react";
import { Platform } from "react-native";

import { useSession } from "../session/session";
import { assets } from "./ui.utils";
import type { LoadedPhoto } from "./use-art-source.types";

export function useArtSource(uri?: string | null) {
  const { url, session, offline } = useSession();
  const privatePhoto = uri?.startsWith("/v1/wardrobe/media/");
  const key = snapshotScope(url, session.id);
  const [loaded, setLoaded] = useState<LoadedPhoto>();
  useEffect(() => {
    if (!privatePhoto || !uri) {
      return undefined;
    }
    let active = true;
    let blobUrl: string | undefined;
    async function resolvePhoto(path: string) {
      if (Platform.OS === "web") {
        const absolute = new URL(url + path, window.location.origin).href;
        const photo = await garmentBlob(key, absolute, session.token, offline);
        if (active) {
          blobUrl = URL.createObjectURL(photo);
          setLoaded({ path, source: { uri: blobUrl } });
        }
      } else {
        const token = offline ? null : await session.token();
        if (active && (token || offline)) {
          setLoaded({
            path,
            source: {
              uri: url + path,
              cacheKey: key + ":" + path,
              headers: token ? { Authorization: "Bearer " + token } : undefined,
            },
          });
        }
      }
    }
    void resolvePhoto(uri).catch(() => undefined);
    return () => {
      active = false;
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [privatePhoto, session, uri, key, offline, url]);
  const [failed, setFailed] = useState("");
  const source =
    uri && uri !== failed
      ? (assets[uri] ?? (privatePhoto ? (loaded?.path === uri ? loaded.source : null) : uri))
      : null;

  function onError() {
    if (!privatePhoto || !offline) {
      setFailed(uri ?? "");
    }
  }
  return { source, onError };
}
