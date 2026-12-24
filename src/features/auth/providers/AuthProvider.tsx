import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRefreshHomeOnLogin } from "../hooks/useRefreshHomeOnLogin";

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps) {
  const { isHydrated } = useAuth();
  useRefreshHomeOnLogin(isHydrated);

  if (!isHydrated) {
    return null;
  }

  return children;
}
