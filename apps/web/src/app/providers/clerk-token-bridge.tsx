import type { ClerkTokenBridgeProps } from "@/app/providers/clerk-token-bridge.types.js";
import { useClerkToken } from "@/app/providers/use-clerk-token.js";
import { AuthTokenContext } from "@/shared/hooks";
import { OfflineAccountContext } from "@/shared/lib/offline/offline-context.js";

export function ClerkTokenBridge({ children }: ClerkTokenBridgeProps) {
  const { account, getToken } = useClerkToken();
  return (
    <OfflineAccountContext key={account ?? "guest"} value={account}>
      <AuthTokenContext value={getToken}>{children}</AuthTokenContext>
    </OfflineAccountContext>
  );
}
