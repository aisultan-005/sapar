import { useEffect, useMemo } from "react";
import { DEFAULT_CITY, isCityId } from "../data/cities.js";
import { useMedia } from "../hooks/useMedia.js";
import { useStored } from "../hooks/useStored.js";

const THEMES = ["system", "light", "dark"];

/** Старые настройки понимаем: darkMode из прошлой версии становится тёмной темой. */
const read = (raw) => {
    let s = {};
    try {
        s = JSON.parse(raw) ?? {};
    } catch {
        /* повреждённые настройки — берём обычные */
    }
    return {
        theme: THEMES.includes(s.theme) ? s.theme : s.darkMode ? "dark" : "system",
        city: isCityId(s.city) ? s.city : DEFAULT_CITY,
        dragHintSeen: Boolean(s.dragHintSeen),
        // Барсик показывает каждую часть один раз. Повтор — в профиле
        guideSeen: Boolean(s.guideSeen),
        routeGuideSeen: Boolean(s.routeGuideSeen),
    };
};

export function useSettings() {
    const [settings, setSettings] = useStored("sapar_settings", read);
    const systemDark = useMedia("(prefers-color-scheme: dark)");
    const dark = settings.theme === "dark" || (settings.theme === "system" && systemDark);

    useEffect(() => {
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0A1519" : "#F8F5EF");
    }, [dark]);

    return useMemo(
        () => ({ settings, dark, updateSettings: (patch) => setSettings((s) => ({ ...s, ...patch })) }),
        [settings, dark, setSettings]
    );
}
