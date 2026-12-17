import type { Database } from "@/infrastructure/index.js";
import type { Env } from "@/shared/config/index.js";

export type AppDeps = {
  env: Env;
  db?: Database;
};
