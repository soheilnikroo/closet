import { render } from "@testing-library/react";
import type { ReactElement } from "react";

import { AccountState } from "@/app/providers/account-state.js";
export function renderWithState(element: ReactElement) {
  return render(element, { wrapper: AccountState });
}
