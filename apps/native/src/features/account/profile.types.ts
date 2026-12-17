import type { Run } from "../../layout/workspace.types";

export type ProfileProps = {
  setup?: boolean;
  name: string;
  setName: (v: string) => void;
  run: Run;
  done: () => Promise<void>;
};
