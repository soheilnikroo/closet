import { eq } from "drizzle-orm";

import { usersTable, type Database } from "@/infrastructure/database/index.js";
import { mapUserRowToUser } from "@/modules/users/user-mapper.js";
import type { UsersService } from "@/modules/users/users-service.types.js";

export function createUsersService(db: Database): UsersService {
  return {
    async getByClerkUserId(clerkUserId) {
      const rows = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.clerkUserId, clerkUserId))
        .limit(1);

      const row = rows[0];
      if (row) {
        return mapUserRowToUser(row);
      }
      return null;
    },

    async upsertFromClerk(input) {
      const existing = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.clerkUserId, input.clerkUserId))
        .limit(1);

      const existingRow = existing[0];

      if (existingRow) {
        const updated = await db
          .update(usersTable)
          .set({
            email: input.email,
            phone: input.phone,
            displayName: input.displayName,
            avatarUrl: input.avatarUrl,
            updatedAt: new Date(),
          })
          .where(eq(usersTable.id, existingRow.id))
          .returning();

        const row = updated[0];
        if (!row) {
          throw new Error("Failed to update user");
        }

        return mapUserRowToUser(row);
      }

      const inserted = await db
        .insert(usersTable)
        .values({
          clerkUserId: input.clerkUserId,
          email: input.email,
          phone: input.phone,
          displayName: input.displayName,
          avatarUrl: input.avatarUrl,
        })
        .onConflictDoUpdate({
          target: usersTable.clerkUserId,
          set: {
            email: input.email,
            phone: input.phone,
            displayName: input.displayName,
            avatarUrl: input.avatarUrl,
            updatedAt: new Date(),
          },
        })
        .returning();

      const row = inserted[0];
      if (!row) {
        throw new Error("Failed to create user");
      }

      return mapUserRowToUser(row);
    },
  };
}

export type { UpsertUserInput, UsersService } from "@/modules/users/users-service.types.js";
