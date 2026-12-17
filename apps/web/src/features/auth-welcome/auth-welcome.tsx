import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";

import type { AuthWelcomeProps } from "@/features/auth-welcome/auth-welcome.types.js";
import { LocaleSwitcher } from "@/features/locale-switcher";
import { ClosetBrand } from "@/shared/ui/closet-brand.js";

export function AuthWelcome({ signup, children }: AuthWelcomeProps) {
  const { t } = useTranslation();
  return (
    <main className="account-page">
      <header className="entry-header">
        <NavLink to="/">
          <ClosetBrand label={t("brand")} />
        </NavLink>
        <LocaleSwitcher />
      </header>
      <div className="account-content">
        <div aria-hidden="true" className="account-art">
          {(signup ? [5, 0, 4] : [8, 6, 10]).map((id) => (
            <img key={id} alt="" draggable={false} src={"/catalog/piece-" + id + ".webp"} />
          ))}
        </div>
        <section className="account-form">{children}</section>
      </div>
    </main>
  );
}

export { DemoWelcome } from "@/features/auth-welcome/demo-welcome.js";
