import type { ReactNode } from "react";

import type { useMain } from "@/layout/use-main";
import type { WorkspaceData } from "@/layout/use-main.types";
import type { Page } from "@/layout/workspace.types";

export type ScreenState = ReturnType<typeof useMain> & { data: WorkspaceData };
export type ScreenFrameProps = { page: Page; children: ReactNode };
