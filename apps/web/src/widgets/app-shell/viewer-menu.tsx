import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import type { ViewerMenuProps } from "@/widgets/app-shell/viewer-menu.types.js";
export function ViewerMenu({ destinations, pathname }: ViewerMenuProps) {
  const { t } = useTranslation();
  return (
    <>
      {" "}
      <button
        type="button"
        className="viewer-menu-button"
        aria-label={t("deck.menu")}
        popoverTarget="viewer-menu"
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <nav id="viewer-menu" popover="auto" aria-label={t("deck.menu")}>
        {destinations
          .filter((item) => item.to !== pathname)
          .map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.icon}
              {item.label}
            </NavLink>
          ))}
      </nav>
    </>
  );
}
