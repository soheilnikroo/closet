import type { ReactNode } from "react";

import type { useMain } from "./use-main";
import type { WorkspaceData } from "./use-main.types";
import type { Page } from "./workspace.types";

export type ScreenState = ReturnType<typeof useMain> & { data: WorkspaceData };
export type ScreenFrameProps = { page: Page; children: ReactNode };
