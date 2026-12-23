"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// True when this page is shown inside another website (in an iframe).
// Browsers don't keep logins made inside another site's frame, so the login
// forms use this to continue in the full window instead.
export function useEmbedded() {
  return useSyncExternalStore(
    subscribe,
    () => window.self !== window.top,
    () => false,
  );
}
