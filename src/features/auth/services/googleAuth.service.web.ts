import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import {
  getGuestDeviceId,
  markGuestConverted,
} from "src/features/guest/store/guestStore";
import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import { firebaseAuth } from "src/web/firebase";
import type { AuthResponse, GoogleAuthResult } from "../types/auth.types";

const FALLBACK_MESSAGE = "Unable to continue with Google. Please try again.";

const MESSAGES: Record<string, string> = {
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/user-cancelled": "Google sign-in was cancelled.",
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow popups for this site and try again.",
  "auth/unauthorized-domain": "Google sign-in isn't set up for this web address yet.",
  "auth/network-request-failed": "Please check your internet connection and try again.",
};

/**
 * Google popup → Firebase Auth → backend JWT session, as in the mobile app.
 */
export async function signInWithGoogle(): Promise<GoogleAuthResult> {
  if (!firebaseAuth) throw new Error(FALLBACK_MESSAGE);

  try {
    const provider = new GoogleAuthProvider();
    // → always let people choose the account
    provider.setCustomParameters({ prompt: "select_account" });

    // → nothing may wait before this line, or iPhones block the popup
    const { user } = await signInWithPopup(firebaseAuth, provider);
    const idToken = await user.getIdToken();
    void signOut(firebaseAuth);

    const response = await apiClient.post<AuthResponse>(endpoints.auth.google, {
      idToken,
      deviceId: getGuestDeviceId(),
    });

    markGuestConverted();
    return { session: response.data.data, isNewUser: response.status === 201 };
  } catch (error) {
    // → our server's own errors are explained by the sign-in button
    if (!(error instanceof FirebaseError)) throw error;
    throw new Error(MESSAGES[error.code] ?? FALLBACK_MESSAGE);
  }
}
