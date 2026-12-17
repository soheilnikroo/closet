import type { User } from "@closet/shared";

export type UpsertUserInput = {
  clerkUserId: string;
  email: string | null;
  phone: string | null;
  displayName: string | null;
  avatarUrl: string | null;
};

export type UsersService = {
  upsertFromClerk: (input: UpsertUserInput) => Promise<User>;
  getByClerkUserId: (clerkUserId: string) => Promise<User | null>;
};
