import { createClosetState, type ClosetState } from "@closet/shared/state";
import { createContext, useContext } from "react";
import { createStore, useStore, type StoreApi } from "zustand";

export function newClosetStore() {
  return createStore<ClosetState>()(createClosetState);
}
export const ClosetStoreContext = createContext<StoreApi<ClosetState> | null>(null);
export function useClosetStore() {
  const store = useContext(ClosetStoreContext);
  if (!store) {
    throw new Error("Missing account state");
  }
  return useStore(store);
}
