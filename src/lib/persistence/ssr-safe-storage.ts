import { createJSONStorage } from "zustand/middleware";

/**
 * A zustand `persist` storage backed by `localStorage`, safe to reference
 * during Next.js SSR (where `window` doesn't exist). Shared by every
 * persisted store in this project instead of each redefining the same guard.
 */
export function createSsrSafeJSONStorage<T>() {
  return createJSONStorage<T>(() => ({
    getItem: (name) => (typeof window === "undefined" ? null : window.localStorage.getItem(name)),
    setItem: (name, value) => {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(name, value);
    },
    removeItem: (name) => {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(name);
    },
  }));
}
