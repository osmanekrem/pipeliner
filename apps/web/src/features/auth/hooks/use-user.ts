import { useQuery } from "@tanstack/react-query";
import type { authClient } from "@/lib/auth-client";
import { authQueries } from "../lib/queries";

export const useAuthentication = (): {
  userSession: UserSession | null | undefined;
  isAuthenticated: boolean;
} => {
  const { data: session } = useQuery(authQueries.user());

  return { userSession: session?.data, isAuthenticated: !!session?.data };
};

export const useAuthenticatedUser = (): UserSession | null => {
  const { userSession, isAuthenticated } = useAuthentication();

  if (!(isAuthenticated && userSession)) {
    return null;
  }

  return userSession;
};

export type UserSession = typeof authClient.$Infer.Session;
export type User = UserSession["user"];
export type Session = UserSession["session"];
