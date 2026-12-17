import { Button } from "@/shared/ui";

import { useDemoButton } from "./use-demo-button.js";

export function DemoButton() {
  const { t, busy, error, startDemo } = useDemoButton();

  return (
    <div>
      <Button variant="text" disabled={busy} onClick={startDemo}>
        {busy ? t("experience.loading") : t("experience.demoButton")}
      </Button>
      <p role="alert" className="mt-2 text-sm text-error empty:hidden">
        {error}
      </p>
    </div>
  );
}
