import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";

import { usePullRefresh } from "@/shared/hooks/use-pull-refresh.js";
import type { AppShellProps } from "@/widgets/app-shell/app-shell.types.js";

const scrollPositions = new Map<string, number>();
export function useAppShell(onRefresh: AppShellProps["onRefresh"]) {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const pull = usePullRefresh(main, onRefresh);
  useLayoutEffect(() => {
    const node = main.current;
    if (!node) {
      return undefined;
    }
    node.scrollTop = scrollPositions.get(pathname) ?? 0;
    return () => {
      scrollPositions.set(pathname, node.scrollTop);
    };
  }, [pathname]);
  const navigate = useNavigate();

  function toggleStylist() {
    void navigate(pathname === "/suggestions" ? "/today" : "/suggestions");
  }
  return { pathname, main, pull, toggleStylist };
}
