import { useAppConfig } from "src/features/AppConfig/hooks/useAppConfig";
import { useAuth } from "src/features/auth/hooks/useAuth";

/**
 * Whether the recap can be opened right now, and for which year.
 * Signed-in users only, and only while the server has the recap window open.
 */
export function useRecapAvailability() {
  const { data: appConfig } = useAppConfig();
  const { user, isAuthenticated } = useAuth();

  const year = appConfig?.recap?.year ?? null;
  const available = Boolean(isAuthenticated && appConfig?.recap?.active && year);

  return { available, year, userId: isAuthenticated ? user?.id : undefined };
}
