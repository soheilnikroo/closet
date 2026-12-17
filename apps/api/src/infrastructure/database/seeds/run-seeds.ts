import { sql } from "drizzle-orm";

import type { Database } from "@/infrastructure/database/client.js";
import {
  citiesTable,
  clothingCategoriesTable,
  occasionsTable,
} from "@/infrastructure/database/schema/index.js";
import {
  CLOTHING_CATEGORIES,
  IRAN_CITIES,
  OCCASIONS,
} from "@/infrastructure/database/seeds/index.js";

export async function runSeeds(db: Database): Promise<void> {
  await db.transaction(async (tx) => {
    // Multiple API workers can boot together. Cities have no unique name constraint.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('closet:reference-data'))`);
    const existing = new Set(
      (await tx.select({ name: citiesTable.name }).from(citiesTable)).map((row) => row.name),
    );
    const missing = IRAN_CITIES.filter((city) => !existing.has(city.name));
    if (missing.length) {
      await tx.insert(citiesTable).values(missing);
    }
    await tx
      .insert(clothingCategoriesTable)
      .values([...CLOTHING_CATEGORIES])
      .onConflictDoNothing();
    await tx
      .insert(occasionsTable)
      .values([...OCCASIONS])
      .onConflictDoNothing();
  });
}
