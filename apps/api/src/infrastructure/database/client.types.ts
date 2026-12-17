import type { createDatabase } from "@/infrastructure/database/client.js";

export type Database = ReturnType<typeof createDatabase>;
