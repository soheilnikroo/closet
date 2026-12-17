import { ClerkIdentity } from "@/pages/settings-page/clerk-identity.js";
import { Identity } from "@/pages/settings-page/identity.js";
import type { ProfileIdentityProps } from "@/pages/settings-page/profile-identity.types.js";
import { useProfileIdentity } from "@/pages/settings-page/use-profile-identity.js";
import { isClerkEnabled } from "@/shared/config";
import { Button, BottomSheet, TextField } from "@/shared/ui";

export function ProfileIdentity(props: ProfileIdentityProps) {
  const { name } = props;
  const { t, offline, open, setOpen, draft, setDraft, busy, error, setError, save } =
    useProfileIdentity(props);

  if (offline) {
    return <Identity name={name} />;
  }

  if (isClerkEnabled()) {
    return <ClerkIdentity />;
  }

  return (
    <>
      <Identity
        name={name}
        edit={() => {
          setDraft(name);
          setError("");
          setOpen(true);
        }}
      />
      <BottomSheet
        title={t("welcomeAuth.edit")}
        open={open}
        onClose={() => {
          if (!busy) {
            setOpen(false);
          }
        }}
      >
        <form
          className="space-y-5 pt-2"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <TextField
            label={t("welcomeAuth.name")}
            dir="auto"
            maxLength={80}
            autoComplete="nickname"
            disabled={busy}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError("");
            }}
          />
          <p className="text-sm text-error empty:hidden" role="alert">
            {error}
          </p>
          <Button fullWidth type="submit" disabled={busy || !draft.trim()}>
            {t(busy ? "experience.saving" : "profileEdit.save")}
          </Button>
        </form>
      </BottomSheet>
    </>
  );
}
export { ProfileExit } from "@/pages/settings-page/profile-exit.js";
