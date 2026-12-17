import { NavLink } from "react-router";

import { AuthWelcome } from "@/features/auth-welcome/auth-welcome.js";
import type { DemoWelcomeProps } from "@/features/auth-welcome/demo-welcome.types.js";
import { useDemoWelcome } from "@/features/auth-welcome/use-demo-welcome.js";
import { guestId } from "@/shared/lib/demo-session.js";
import { Button, TextField } from "@/shared/ui";
import { ClosetMark } from "@/shared/ui/closet-brand.js";

export function DemoWelcome(props: DemoWelcomeProps) {
  const { signup } = props;
  const { t, i18n, profiles, name, setName, busy, error, setError, enter, other } =
    useDemoWelcome(props);

  return (
    <AuthWelcome signup={signup}>
      <h1>{t(signup ? "welcomeAuth.join" : "welcomeAuth.back")}</h1>
      <p className="account-hint">{t(signup ? "welcomeAuth.joinHint" : "welcomeAuth.backHint")}</p>
      {signup && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void enter();
          }}
        >
          <TextField
            autoComplete="nickname"
            dir="auto"
            maxLength={80}
            label={t("welcomeAuth.name")}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
          <Button type="submit" fullWidth size="lg" disabled={busy}>
            {t(busy ? "welcomeAuth.opening" : "welcomeAuth.create")}
          </Button>
        </form>
      )}
      {!signup && (
        <div className="account-list">
          {profiles.map((entry) => (
            <button
              type="button"
              key={entry.id}
              disabled={busy}
              onClick={() => void enter(entry.id)}
            >
              <span aria-hidden="true">
                {Array.from(entry.name)[0]?.toLocaleUpperCase(i18n.language)}
              </span>
              <bdi>{entry.name}</bdi>
              <span aria-hidden="true" className="profile-row-arrow">
                ›
              </span>
            </button>
          ))}
          <button type="button" disabled={busy} onClick={() => void enter(guestId)}>
            <span aria-hidden="true">
              <ClosetMark />
            </span>
            <bdi>{t("welcomeAuth.guest")}</bdi>
            <span aria-hidden="true" className="profile-row-arrow">
              ›
            </span>
          </button>
        </div>
      )}
      <p role="alert" className="text-sm text-error empty:hidden">
        {error}
      </p>
      <div className="account-switch">
        {t(signup ? "welcomeAuth.already" : "welcomeAuth.new")}{" "}
        <NavLink to={other}>{t(signup ? "home.ctaSignIn" : "welcomeAuth.create")}</NavLink>
      </div>
      <p className="demo-caption">{t("welcomeAuth.demoHint")}</p>
    </AuthWelcome>
  );
}
