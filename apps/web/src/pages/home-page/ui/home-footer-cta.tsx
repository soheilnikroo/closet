import { ClerkHomeFooterActions } from "@/pages/home-page/ui/clerk-home-footer-actions.js";
import type { HomeFooterCtaProps } from "@/pages/home-page/ui/home-footer-cta.types.js";
import { HomeGuestActions } from "@/pages/home-page/ui/home-guest-actions.js";
import { OpenCloset } from "@/pages/home-page/ui/open-closet.js";
import { guestId } from "@/shared/lib/demo-session.js";
import { useOfflineAccount, useOfflineOnly } from "@/shared/lib/offline/offline-context.js";

export function HomeFooterCta({ clerkEnabled }: HomeFooterCtaProps) {
  const account = useOfflineAccount();
  const offline = useOfflineOnly();
  const localProfile = !clerkEnabled && account && account !== guestId;
  if (offline || localProfile) {
    return <OpenCloset />;
  }
  if (clerkEnabled) {
    return <ClerkHomeFooterActions />;
  }
  return <HomeGuestActions demo />;
}
