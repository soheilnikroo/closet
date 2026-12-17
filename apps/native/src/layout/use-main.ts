import type { ClothingItem } from "@closet/shared";
import { requestErrorMessage } from "@closet/shared/client";
import { saveFavourite } from "@closet/shared/client";
import { resources } from "@closet/shared/copy";
import { itemsQuery, categoryQuery } from "@closet/shared/state";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import type { MainProps } from "@/layout/main.types";
import type { WorkspaceData } from "@/layout/use-main.types";
import type { Page, Run } from "@/layout/workspace.types";
import { useSession } from "@/shared/session/session";

export function useMain({ local, demo }: MainProps) {
  const { store, api, session, c, lang, offline, fa } = useSession();
  const router = useRouter();
  const [data, setData] = useState<WorkspaceData>();
  const [setup, setSetup] = useState(false);
  const [name, setName] = useState(local ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const [menu, setMenu] = useState(false);
  const [editor, setEditor] = useState<ClothingItem | "new" | null>(null);
  const [index, setIndex] = useState(0);
  const [inspect, setInspect] = useState<ClothingItem | null>(null);
  const [toast, setToast] = useState("");
  const working = useRef(false);
  const queries = useQueryClient();
  const load = useCallback(
    async (fresh = false) => {
      const client = fresh ? api.fresh() : api;
      const [items, categories, today, collections] = await Promise.all([
        queries.fetchQuery(itemsQuery(client)),
        queries.fetchQuery(categoryQuery(client)).catch(() => ({ categories: [] })),
        client.getToday().catch(() => null),
        client.listCollections().catch(() => ({ collections: [] })),
      ]);
      return {
        items: items.items,
        categories: categories.categories,
        looks: today?.primary ? [today.primary, ...today.alternatives] : [],
        collections: collections.collections,
      };
    },
    [api, queries],
  );

  useEffect(() => {
    let active = true;
    async function boot() {
      setError("");
      const { profile } = await (retry && !offline ? api.fresh() : api).getProfile();
      if (!active) {
        return;
      }
      const pending = !profile.onboardingCompleted;
      if (pending && !offline && demo) {
        await api.seedDemo();
      } else if (pending && !offline && local) {
        await api.updateMe({ displayName: local, locale: lang });
      }
      const [initial, me] = await Promise.all([load(), api.getMe().catch(() => null)]);
      if (active) {
        setName(me?.user.displayName ?? local ?? "");
        setData(initial);
        setSetup(pending && !demo && !offline);
      }
    }
    void boot().catch(() => {
      if (active) {
        setError(offline ? c.pwa.offlineBrowsing : c.common.error);
      }
    });
    return () => {
      active = false;
    };
  }, [api, c, lang, load, local, offline, retry, demo]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => setToast(""), 1900);
    return () => clearTimeout(timer);
  }, [toast]);

  const run: Run = (task) => {
    if (working.current) {
      return;
    }
    if (offline) {
      setError(c.pwa.offlineBrowsing);
      return;
    }
    working.current = true;
    setBusy(true);
    setError("");
    void task()
      .catch((reason: unknown) => setError(requestErrorMessage(reason, lang)))
      .finally(() => {
        working.current = false;
        setBusy(false);
      });
  };

  const refresh = async () => {
    setData(await load(true));
    setIndex(0);
  };

  const tabs: [Page, string][] = [
    ["today", c.nav.today],
    ["closet", c.nav.closet],
    ["discover", c.nav.discover],
    ["saved", c.collections.nav],
    ["profile", c.experience.settings],
  ];

  const look = data?.looks[index];

  function advance(
    action: "like" | "dislike" | "worn",
    startExit?: () => Promise<void>,
    recover?: () => void,
  ) {
    if (!look) {
      return;
    }
    run(async () => {
      try {
        const exit = startExit?.();
        if (action === "like") {
          await saveFavourite(
            api,
            look.id,
            (_, options) => resources[options?.lng ?? lang].translation.deck.favourites,
          );
          const result = await api.listCollections();
          setData((previous) =>
            previous ? { ...previous, collections: result.collections } : previous,
          );
          setToast(c.today.celebrateSave);
        } else {
          await api.submitFeedback(look.id, { action });
          if (action === "worn") {
            setToast(c.challenge.success);
          }
        }
        await exit;
        setIndex((i) => i + 1);
      } catch (err) {
        recover?.();
        throw err;
      }
    });
  }

  const regenerate = () => {
    if (!data) {
      return;
    }
    run(async () => {
      const result = await api.createRecommendations({ regenerate: true });
      setData({ ...data, looks: [result.primary, ...result.alternatives] });
      setIndex(0);
    });
  };
  const seed = () =>
    run(async () => {
      await api.seedSampleCatalog();
      await refresh();
    });
  const swap = () => {
    if (!data || !look || !inspect) {
      return;
    }
    setInspect(null);
    run(async () => {
      const result = await api.replaceItem(look.id, {
        clothingItemId: inspect.id,
        role: inspect.slot,
      });
      setData({
        ...data,
        looks: data.looks.map((rec) => (rec.id === look.id ? result.recommendation : rec)),
      });
    });
  };
  const editorSaved = async () => {
    await refresh();
    if (editor === "new") {
      store.getState().clear();
    }
    setEditor(null);
    setToast(c.garment.saved);
  };
  const setupDone = async () => {
    await refresh();
    setSetup(false);
  };
  const profileSaved = async () => {
    await refresh();
    setToast(c.experience.settingsSaved);
  };
  function navigate(destination: Page) {
    switch (destination) {
      case "today":
        router.navigate("/");
        break;
      case "closet":
        router.navigate("/closet");
        break;
      case "saved":
        router.navigate("/saved");
        break;
      case "discover":
        router.navigate("/discover");
        break;
      case "profile":
        router.navigate("/profile");
        break;
    }
    setMenu(false);
    setError("");
  }
  return {
    navigate,
    addFromToday: () => {
      navigate("closet");
      setEditor("new");
    },
    regenerate,
    swap,
    seed,
    editorSaved,
    setupDone,
    profileSaved,

    logout: () =>
      void session.logout().catch((reason: unknown) => setError(requestErrorMessage(reason, lang))),
    c,
    lang,
    offline,
    fa,
    data,
    setup,
    name,
    setName,
    error,
    setError,
    busy,
    retry,
    setRetry,
    menu,
    setMenu,
    editor,
    setEditor,
    index,
    inspect,
    setInspect,
    toast,
    run,
    refresh,
    tabs,
    look,
    advance,
  };
}
