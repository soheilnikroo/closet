import { useAuth } from "@clerk/clerk-react";

import { HomeGuestActions } from "@/pages/home-page/ui/home-guest-actions.js";

import { OpenCloset } from "./open-closet.js";

export function ClerkHomeFooterActions() {
  const { isSignedIn, isLoaded } = useAuth();
  return isLoaded && isSignedIn ? <OpenCloset /> : <HomeGuestActions />;
}
