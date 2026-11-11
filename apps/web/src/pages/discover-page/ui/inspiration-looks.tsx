import type { Product } from "@closet/shared";
import { preferencesResponseSchema } from "@closet/shared";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { buildInspirationLooks } from "@/pages/discover-page/model/inspiration-looks.js";
import { useApiClient } from "@/shared/hooks";
import { BottomSheet, Button } from "@/shared/ui";

export function InspirationLooks({ products }: { products: Product[] }) {
  const { t, i18n } = useTranslation();
  const api = useApiClient();
  const navigate = useNavigate();
  const looks = buildInspirationLooks(products);
  const cached = api.cached("/v1/users/me/preferences", (data) =>
    preferencesResponseSchema.parse(data),
  );
  const [saved, setSaved] = useState(cached?.preferences.savedDiscoverIds ?? []);
  const [ready, setReady] = useState(Boolean(cached));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = looks.find((look) => look.id === selectedId);
  useEffect(() => {
    let active = true;
    void api
      .getPreferences()
      .then(({ preferences }) => {
        if (active) {
          setSaved(preferences.savedDiscoverIds);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setError(t("common.error"));
        }
      });
    return () => {
      active = false;
    };
  }, [api, t]);
  async function toggle(id: string) {
    if (busy || !ready) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { preferences } = await api.fresh().getPreferences();
      const latest = preferences.savedDiscoverIds;
      const result = await api.updatePreferences({
        savedDiscoverIds: latest.includes(id)
          ? latest.filter((value) => value !== id)
          : [...latest, id],
      });
      setSaved(result.preferences.savedDiscoverIds);
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }
  const name = (product: Product) =>
    i18n.language.startsWith("fa") ? product.nameFa : product.name;
  const visible = onlySaved ? looks.filter((look) => saved.includes(look.id)) : looks;
  if (!looks.length) {
    return null;
  }
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-on-surface-variant">{t("inspiration.sample")}</p>
        <Button
          size="sm"
          variant="text"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          {t(onlySaved ? "inspiration.all" : "inspiration.saved")}
        </Button>
      </div>
      <p role="alert" className="text-error empty:hidden">
        {error}
      </p>
      {onlySaved && !visible.length ? <p>{t("experience.noSaved")}</p> : null}
      <div className="inspiration-grid">
        {visible.map((look) => (
          <article className="inspiration-card" key={look.id}>
            <button
              type="button"
              className="inspiration-board"
              onClick={() => setSelectedId(look.id)}
              aria-label={t("inspiration.open", {
                number: (looks.findIndex((entry) => entry.id === look.id) + 1).toLocaleString(
                  i18n.language,
                ),
              })}
            >
              {look.pieces.map((product) => (
                <img
                  key={product.id}
                  src={product.imageUrl}
                  alt={name(product)}
                  loading="lazy"
                  width="160"
                  height="160"
                />
              ))}
            </button>
            <div className="flex items-center justify-between gap-2 pt-2">
              <h3 className="text-sm font-semibold">
                {t("inspiration.look", {
                  number: (looks.findIndex((entry) => entry.id === look.id) + 1).toLocaleString(
                    i18n.language,
                  ),
                })}
              </h3>
              <button
                type="button"
                className="look-save"
                disabled={busy || !ready}
                aria-pressed={saved.includes(look.id)}
                aria-label={t(saved.includes(look.id) ? "inspiration.unsave" : "inspiration.save", {
                  number: (looks.findIndex((entry) => entry.id === look.id) + 1).toLocaleString(
                    i18n.language,
                  ),
                })}
                onClick={() => {
                  void toggle(look.id);
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill={saved.includes(look.id) ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="M6 3h12v18l-6-4-6 4V3Z" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-on-surface-variant">
              {t("inspiration.pieces", {
                number: look.pieces.length.toLocaleString(i18n.language),
              })}{" "}
              · {t(`onboarding.styles.${look.style}`, { defaultValue: look.style })}
            </p>
          </article>
        ))}
      </div>
      {selected ? (
        <BottomSheet open title={t("inspiration.details")} onClose={() => setSelectedId(null)}>
          <p className="mb-4 text-sm text-on-surface-variant">{t("inspiration.sampleHint")}</p>
          <div className="space-y-3">
            {selected.pieces.map((product) => (
              <div key={product.id} className="flex items-center gap-4">
                <img src={product.imageUrl} alt="" width="72" height="72" className="rounded-xl" />
                <span>{name(product)}</span>
              </div>
            ))}
          </div>
          <Button
            fullWidth
            className="mt-6"
            onClick={() => {
              void navigate(
                `/suggestions?inspiration=${encodeURIComponent(`${selected.style}: ${selected.pieces.map((p) => p.name).join(", ")}`)}`,
              );
            }}
          >
            {t("inspiration.tryMine")}
          </Button>
        </BottomSheet>
      ) : null}
    </section>
  );
}
