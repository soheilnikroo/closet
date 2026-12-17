import { resources } from "@closet/shared/copy";
import { createClosetState, type ClosetState } from "@closet/shared/state";
import { createContext, useContext } from "react";
import { createStore } from "zustand";

import type { SessionContextValue } from "@/shared/session/session.types";

export function newClosetStore() {
  return createStore<ClosetState>()(createClosetState);
}
export const SessionContext = createContext<SessionContextValue | null>(null);
export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("Missing session");
  }
  return { ...context, c: resources[context.lang].translation, fa: context.lang === "fa-IR" };
}

export type { Language, Session } from "@/shared/session/session.types";
