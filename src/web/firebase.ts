import { initializeApp } from "firebase/app";
import {
  browserPopupRedirectResolver,
  inMemoryPersistence,
  initializeAuth,
} from "firebase/auth";

/** Same project as google-services.json. These values are public by design. */
const app = initializeApp({
  apiKey: "AIzaSyCUCxDd6cQIEPYulM_BFuikniyduuxAAwQ",
  authDomain: "damnanuj-pakhi-tunes.firebaseapp.com",
  projectId: "damnanuj-pakhi-tunes",
});

/**
 * Only used to get past Google; our own server keeps people signed in, so
 * nothing is stored here. Created early: iPhones block a popup that doesn't
 * open right at the tap.
 */
export const firebaseAuth =
  typeof window === "undefined"
    ? null
    : initializeAuth(app, {
        persistence: inMemoryPersistence,
        popupRedirectResolver: browserPopupRedirectResolver,
      });
