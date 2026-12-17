import type { usersTable } from "./users.js";

export type UserRow = typeof usersTable.$inferSelect;

export type NewUserRow = typeof usersTable.$inferInsert;
