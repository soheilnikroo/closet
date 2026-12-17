import type { ApiClient } from "@closet/shared/client";
import type { resources } from "@closet/shared/copy";
import type { ClosetState } from "@closet/shared/state";
import type { StoreApi } from "zustand";

export type Language = keyof typeof resources;

export type Session = {
  id: string;
  token: () => Promise<string | null>;
  logout: () => Promise<void>;
};

export type SessionContextValue = {
  store: StoreApi<ClosetState>;
  api: ApiClient;
  session: Session;
  url: string;
  lang: Language;
  setLang: (lang: Language) => void;
  offline: boolean;
};
