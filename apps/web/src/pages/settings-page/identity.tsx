import { useTranslation } from "react-i18next";

import type { IdentityProps } from "@/pages/settings-page/identity.types.js";
import { isClerkEnabled } from "@/shared/config";
import { ClosetMark } from "@/shared/ui/closet-brand.js";

export function Identity({ name, image, edit }: IdentityProps) {
  const { t, i18n } = useTranslation();
  return (
    <div className="profile-identity">
      <span className="profile-avatar" aria-hidden="true">
        {image && <img alt="" src={image} />}
        {!image && name && Array.from(name)[0]?.toLocaleUpperCase(i18n.language)}
        {!image && !name && <ClosetMark />}
      </span>
      <div>
        <h2 dir="auto">{name || t("welcomeAuth.profile")}</h2>
        {edit && (
          <button className="profile-link" onClick={edit} type="button">
            {t(isClerkEnabled() ? "welcomeAuth.account" : "welcomeAuth.edit")}
          </button>
        )}
      </div>
    </div>
  );
}
