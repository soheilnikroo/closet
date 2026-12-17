export type SignUpVerification = {
  strategy?: string | null;
  status?: string | null;
} | null;

export type SignUpLike = {
  status?: string | null;
  missingFields?: string[] | null;
  verifications?: {
    emailAddress?: SignUpVerification;
    externalAccount?: SignUpVerification;
  } | null;
} | null;
