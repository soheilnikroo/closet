import { useTranslation } from "react-i18next";

import { Button } from "@/shared/ui";
import {
  ClosetIcon,
  DiscoverIcon,
  NavigationBar,
  SkipLink,
  TodayIcon,
  TopAppBar,
} from "@/shared/ui";
import type { AppShellProps } from "@/widgets/app-shell/app-shell.types.js";
import { useAppShell } from "@/widgets/app-shell/use-app-shell.js";
import { ViewerMenu } from "@/widgets/app-shell/viewer-menu.js";

export function AppShell({ title, children, onRefresh, action }: AppShellProps) {
  const { t } = useTranslation();
  const { pathname, main, pull, toggleStylist } = useAppShell(onRefresh);
  const showRefresh = onRefresh && (pull.distance > 0 || pull.refreshing);
  const releaseLabel = pull.ready ? t("refresh.release") : "";
  const pullLabel = pull.refreshing ? t("refresh.refreshing") : releaseLabel;
  let refreshStatus = "";
  if (pull.refreshing) {
    refreshStatus = t("refresh.refreshing");
  } else if (pull.result === "success") {
    refreshStatus = t("refresh.done");
  } else if (pull.result === "error") {
    refreshStatus = t("refresh.error");
  }
  const showStylist = pathname === "/today" || pathname === "/suggestions";
  const destinations = [
    {
      to: "/today",
      label: t("nav.today"),
      icon: <TodayIcon className="size-6" />,
    },
    {
      to: "/closet",
      label: t("nav.closet"),
      icon: <ClosetIcon className="size-6" />,
    },
    {
      to: "/discover",
      label: t("nav.discover"),
      icon: <DiscoverIcon className="size-6" />,
    },
    {
      to: "/collections",
      label: t("collections.nav"),
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M6 3h12v18l-6-4-6 4V3Z" />
        </svg>
      ),
    },
    {
      to: "/settings",
      label: t("experience.settings"),
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 21v-3a7 7 0 0 1 14 0v3" />
        </svg>
      ),
    },
  ];

  return (
    <div className="closet-shell mx-auto flex h-dvh w-full max-w-lg flex-col overflow-hidden overscroll-none bg-surface">
      <SkipLink label={t("a11y.skipToContent")} />
      <ViewerMenu destinations={destinations} pathname={pathname} />
      <TopAppBar
        title={title}
        trailing={
          action ??
          (showStylist && (
            <div className="flex items-center gap-3">
              <Button variant="tonal" size="sm" onClick={toggleStylist}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                >
                  <path d="M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3ZM19 1v8m-4-4h8" />
                </svg>
                {t(pathname === "/suggestions" ? "challenge.back" : "experience.askStylist")}
              </Button>
            </div>
          ))
        }
      />

      <main
        ref={main}
        id="main-content"
        aria-label={title}
        tabIndex={-1}
        className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-5 pt-1 pb-3 outline-none"
        style={{
          paddingBottom: "calc(4.5rem + env(safe-area-inset-bottom, 0px) + 0.75rem)",
        }}
      >
        {showRefresh && (
          <div
            className="pointer-events-none fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top,0px))] z-40 mx-auto flex w-fit items-center gap-2 rounded-full bg-surface-container-lowest px-4 py-3 text-primary shadow-elevation-2"
            style={{ transform: `translateY(${Math.max(4, pull.distance / 2)}px)` }}
            aria-hidden="true"
          >
            <span
              className={
                pull.refreshing
                  ? "inline-block animate-spin motion-reduce:animate-none"
                  : "inline-block"
              }
              style={{ rotate: `${pull.distance * 3}deg` }}
            >
              ↻
            </span>
            <span className="md-label-medium">{pullLabel}</span>
          </div>
        )}
        {children}
        {onRefresh && (
          <div className="sr-only focus-within:not-sr-only">
            <p role="status" className="md-body-small text-on-surface-variant">
              {refreshStatus}
            </p>
            <Button
              variant="tonal"
              size="sm"
              disabled={pull.refreshing}
              onClick={() => {
                void pull.run();
              }}
            >
              {t("refresh.button")}
            </Button>
          </div>
        )}
      </main>

      <NavigationBar className="closet-nav" items={destinations} />
    </div>
  );
}
