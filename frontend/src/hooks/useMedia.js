import { useSyncExternalStore } from "react";

export function useMedia(query) {
    return useSyncExternalStore(
        (cb) => {
            const m = window.matchMedia(query);
            m.addEventListener("change", cb);
            return () => m.removeEventListener("change", cb);
        },
        () => window.matchMedia(query).matches
    );
}

export const useDesktop = () => useMedia("(min-width: 1024px)");

export const useOnline = () =>
    useSyncExternalStore(
        (cb) => {
            window.addEventListener("online", cb);
            window.addEventListener("offline", cb);
            return () => {
                window.removeEventListener("online", cb);
                window.removeEventListener("offline", cb);
            };
        },
        () => navigator.onLine
    );
