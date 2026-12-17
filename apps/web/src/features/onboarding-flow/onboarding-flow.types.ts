export type OnboardingFlowProps = {
  onComplete: () => void;
};

export type OnboardingStep = "styles" | "city" | "clothing" | "review" | "first_outfit";
