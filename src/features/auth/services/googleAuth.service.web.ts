import type { GoogleAuthResult } from "../types/auth.types";

/** Google sign-in needs its own browser setup, which isn't done yet. */
export async function signInWithGoogle(): Promise<GoogleAuthResult> {
  throw new Error("Google sign-in isn't available on the web yet. Please use your email.");
}
