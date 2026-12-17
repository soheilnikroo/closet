import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "@/infrastructure/database/schema/index.js";

export function createDatabase(databaseUrl: string) {
  const client = postgres(databaseUrl, {
    max: 10,
  });

  return drizzle(client, { schema });
}

export type { Database } from "@/infrastructure/database/client.types.js";
