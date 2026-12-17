import { useHomePage } from "@/pages/home-page/model/use-home-page.js";
import { HomeFooterCta } from "@/pages/home-page/ui/home-footer-cta.js";
import { HomeHeader } from "@/pages/home-page/ui/home-header.js";
import { HomeHero } from "@/pages/home-page/ui/home-hero.js";
import { SkipLink } from "@/shared/ui";

/**
 * Landing composition: brand + story up top, one clear primary action in the
 * thumb zone. Header stays light — no duplicated Get started / Sign in.
 */
export function HomePage() {
  const page = useHomePage();

  return (
    <div className="home-layout">
      <SkipLink label={page.t("a11y.skipToContent")} />

      <HomeHeader brand={page.t("brand")} clerkEnabled={page.clerkEnabled} />

      <HomeHero
        tagline={page.t("tagline")}
        title={page.t("home.title")}
        subtitle={page.t("home.subtitle")}
      />

      <div className="home-actions">
        <HomeFooterCta clerkEnabled={page.clerkEnabled} />
      </div>
    </div>
  );
}
