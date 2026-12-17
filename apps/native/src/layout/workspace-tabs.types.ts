import type { Page } from "./workspace.types";
export type WorkspaceTabsProps = {
  page: Page;
  tabs: [Page, string][];
  vertical?: boolean;
  navigate: (page: Page) => void;
};
