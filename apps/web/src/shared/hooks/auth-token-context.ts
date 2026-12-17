import { createContext, useContext } from "react";

import type { GetAuthToken } from "./auth-token-context.types.js";

const defaultGetAuthToken: GetAuthToken = async () => null;

export const AuthTokenContext = createContext<GetAuthToken>(defaultGetAuthToken);

export function useAuthToken(): GetAuthToken {
  return useContext(AuthTokenContext);
}

export type { GetAuthToken } from "./auth-token-context.types.js";
