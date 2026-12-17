import { queryDefaults } from "@closet/shared/state";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import type { AccountStateProps } from "@/app/providers/account-state.types.js";
import { ClosetStoreContext, newClosetStore } from "@/shared/hooks/use-closet-store.js";

export function AccountState({ children }: AccountStateProps) {
  const [store] = useState(newClosetStore);
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: queryDefaults } }));
  return (
    <QueryClientProvider client={client}>
      <ClosetStoreContext value={store}>{children}</ClosetStoreContext>
    </QueryClientProvider>
  );
}
