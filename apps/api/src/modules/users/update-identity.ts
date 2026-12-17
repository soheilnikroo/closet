import type { UpdateMeRequest } from "@closet/shared";
import { eq } from "drizzle-orm";

import { usersTable, type Database } from "@/infrastructure/database/index.js";
export async function updateIdentity(db: Database, userId: string, input: UpdateMeRequest) {
  const updated = await db
    .update(usersTable)
    .set({
      ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
      ...(input.locale !== undefined ? { locale: input.locale } : {}),
      updatedAt: new Date(),
    })
    .where(eq(usersTable.id, userId))
    .returning();

  const row = updated[0];
  return row;
}
