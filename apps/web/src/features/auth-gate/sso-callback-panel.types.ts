export type SsoCallbackPanelProps = {
  fallbackRedirectUrl: string;
};

export type CallbackOutcome = "signed-in" | "config-blocked" | "continue" | "idle" | "failed";
