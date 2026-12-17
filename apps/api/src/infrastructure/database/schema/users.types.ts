import type { usersTable } from "@/infrastructure/database/schema/users.js";

export type UserRow = typeof usersTable.$inferSelect;

export type NewUserRow = typeof usersTable.$inferInsert;
