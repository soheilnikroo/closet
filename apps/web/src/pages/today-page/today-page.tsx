import * as motion from "motion/react-m";
import { useNavigate } from "react-router";

import { InteractiveOutfitCard } from "@/features/outfit-card/interactive-outfit-card.js";
import { useTodayPage } from "@/pages/today-page/model/use-today-page.js";
import { OccasionChips } from "@/pages/today-page/ui/occasion-chips.js";
import { TodayMessageCard } from "@/pages/today-page/ui/today-message-card.js";
import { TodayWeatherCard } from "@/pages/today-page/ui/today-weather-card.js";
import { fadeUp, Match } from "@/shared/lib";
import { Button, Card, CelebrationBurst, EmptyState } from "@/shared/ui";
import { PageSkeleton } from "@/shared/ui/page-skeleton.js";
import { AppShell } from "@/widgets/app-shell";

export function TodayPage() {
  const page = useTodayPage();
  const navigate = useNavigate();

  return (
    <AppShell
      onRefresh={page.busy || page.primary ? undefined : page.reload}
      title={page.t("challenge.daily")}
    >
      <motion.div className="today-layout" {...fadeUp}>
        {page.primary ? (
          <div className="look-context">
            <OccasionChips
              occasions={page.occasions}
              selectedOccasion={page.selectedOccasion}
              language={page.i18n.language}
              disabled={page.busy}
              onSelect={page.selectOccasion}
            />
            {page.weather ? <TodayWeatherCard weather={page.weather} /> : null}
          </div>
        ) : page.displayName ? (
          <h2 className="greeting-line">{page.t("greeting.named", { name: page.displayName })}</h2>
        ) : null}
        {page.error ? (
          <Card className={page.primary ? "look-notice" : "text-sm text-error"}>
            <p role="alert">{page.error}</p>
            {!page.primary ? (
              <Button
                variant="text"
                onClick={() => {
                  void page.reload().catch(() => undefined);
                }}
              >
                {page.t("challenge.retry")}
              </Button>
            ) : null}
          </Card>
        ) : null}

        <Match
          value={page.viewMode}
          cases={{
            loading: <PageSkeleton variant="outfit" label={page.t("experience.loading")} />,
            message: page.message ? (
              <TodayMessageCard
                message={page.message}
                regenerateLabel={page.t("closet.add")}
                onRegenerate={() => {
                  void navigate("/closet?add=new");
                }}
              />
            ) : null,
            empty: page.error ? null : (
              <EmptyState
                variant="stylist"
                title={page.t("today.emptyTitle")}
                description={page.t("today.emptyBody")}
                action={
                  <Button
                    fullWidth
                    onClick={() => {
                      void navigate("/closet?add=new");
                    }}
                  >
                    {page.t("closet.add")}
                  </Button>
                }
              />
            ),
            outfit: page.primary ? (
              <InteractiveOutfitCard
                recommendation={page.primary}
                challenge={page.challenge}
                busy={page.busy}
                next={page.next}
                onAdvance={page.advance}
                onRefill={page.refill}
              />
            ) : null,
          }}
        />
      </motion.div>

      <CelebrationBurst
        open={page.celebration.open}
        kind={page.celebration.kind}
        label={page.celebration.label}
        onDone={page.dismissCelebration}
      />
    </AppShell>
  );
}
