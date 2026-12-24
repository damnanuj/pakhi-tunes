import { useEffect, type ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRefreshHomeOnLogin } from "../hooks/useRefreshHomeOnLogin";
import { watchAccountChange } from "../services/accountCleanup";

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps) {
  const { isHydrated } = useAuth();
  useRefreshHomeOnLogin(isHydrated);
  useEffect(watchAccountChange, []);

  if (!isHydrated) {
    return null;
  }

  return children;
}
