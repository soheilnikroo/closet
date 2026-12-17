import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";

import { Gate } from "./gate";
import type { LiveProps } from "./live.types";

export default function Live({ publishableKey }: LiveProps) {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <Gate />
    </ClerkProvider>
  );
}
