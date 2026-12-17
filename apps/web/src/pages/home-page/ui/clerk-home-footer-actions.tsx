import { useAuth } from "@clerk/clerk-react";

import { HomeGuestActions } from "@/pages/home-page/ui/home-guest-actions.js";
import { OpenCloset } from "@/pages/home-page/ui/open-closet.js";

export function ClerkHomeFooterActions() {
  const { isSignedIn, isLoaded } = useAuth();
  if (isLoaded && isSignedIn) {
    return <OpenCloset />;
  }
  return <HomeGuestActions />;
}
