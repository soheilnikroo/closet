export type Page = "today" | "closet" | "discover" | "saved" | "profile";

export type Run = (task: () => Promise<void>) => void;

import type { Session } from "../shared/session/session";

export type WorkspaceProps = {
  session: Session;
  local?: string;
  demo?: boolean;
};
