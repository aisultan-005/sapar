import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { placeAliases, placeById } from "../data/places.js";
import { useStored } from "../hooks/useStored.js";
import { useSettings } from "./settings.js";
import { useRoute } from "./route.js";
import ToastHost from "../components/ui/ToastHost.jsx";

const AppContext = createContext(null);

const readLikes = (raw) => {
    try {
        const ids = JSON.parse(raw);
        return Array.isArray(ids) ? [...new Set(ids.map((id) => placeAliases[id] ?? id))].filter((id) => placeById(id)) : [];
    } catch {
        return [];
    }
};

/** Снятые кадры: только известные приложению. */
const readShots = (raw) => {
    try {
        const ids = JSON.parse(raw);
        return Array.isArray(ids) ? ids.filter((id) => typeof id === "string").slice(0, 200) : [];
    } catch {
        return [];
    }
};

export function AppStateProvider({ children }) {
    const { settings, dark, updateSettings } = useSettings();
    const [likes, setLikes] = useStored("sapar_likes", readLikes);
    const [shotsDone, setShotsDone] = useStored("sapar_shots", readShots);
    const trip = useRoute(settings.city);
    const [toast, setToast] = useState(null);
    const toastId = useRef(0);

    /** Сообщение внизу экрана. undo — вернуть как было. */
    const notify = useCallback((text, { undo, tone } = {}) => {
        toastId.current += 1;
        setToast({ id: toastId.current, text, undo, tone });
    }, []);

    const toggleLike = useCallback(
        (id) => setLikes((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])),
        [setLikes]
    );

    const toggleShot = useCallback((id) => setShotsDone((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])), [setShotsDone]);

    const value = useMemo(
        () => ({ settings, dark, updateSettings, city: settings.city, likes, toggleLike, shotsDone, toggleShot, trip, notify }),
        [settings, dark, updateSettings, likes, toggleLike, shotsDone, toggleShot, trip, notify]
    );

    return (
        <AppContext.Provider value={value}>
            {children}
            <ToastHost toast={toast} onClose={() => setToast(null)} />
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp: нужен AppStateProvider");
    return ctx;
}
