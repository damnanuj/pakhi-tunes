import type { ReactNode } from "react";

/** The web version has no push notifications. */
export default function NotificationProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
