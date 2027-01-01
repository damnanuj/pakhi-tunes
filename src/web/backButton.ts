import { router } from "expo-router";

const TABS = ["home", "explore", "library"];

/**
 * After a refresh or from a shared link there is no earlier screen, and the
 * app's back buttons would do nothing. They open the page's own tab instead.
 */
const goBack = router.back;

router.back = () => {
  if (router.canGoBack()) return goBack();
  const tab = window.location.pathname.split("/")[1];
  router.replace(TABS.includes(tab) ? `/${tab as "home"}` : "/home");
};
