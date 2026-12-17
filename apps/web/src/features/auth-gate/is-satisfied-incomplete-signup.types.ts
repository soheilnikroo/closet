export type SignUpLike = {
  status?: string | null;
  missingFields?: string[] | null;
  unverifiedFields?: string[] | null;
  emailAddress?: string | null;
  passwordEnabled?: boolean | null;
  hasPassword?: boolean | null;
  verifications?: {
    emailAddress?: { status?: string | null } | null;
  } | null;
} | null;
