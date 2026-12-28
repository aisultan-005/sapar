import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useLang } from "../i18n/LanguageContext.jsx";

const positions = new Map();

/** «Назад» возвращает на то же место списка, новая страница открывается сверху. */
export function useScrollMemory() {
    const location = useLocation();
    const type = useNavigationType();
    const current = useRef(location.key);

    useEffect(() => {
        window.history.scrollRestoration = "manual";
        const save = () => positions.set(current.current, window.scrollY);
        window.addEventListener("scroll", save, { passive: true });
        return () => window.removeEventListener("scroll", save);
    }, []);

    useLayoutEffect(() => {
        current.current = location.key;
        window.scrollTo(0, type === "POP" ? positions.get(location.key) ?? 0 : 0);
    }, [location.key, type]);
}

/** Заголовок вкладки. Без названия экрана — «Sapar — маршруты по Казахстану» на языке интерфейса. */
export function useTitle(title) {
    const { t } = useLang();
    const tagline = t("tagline");
    useEffect(() => {
        document.title = title ? `${title} — Sapar` : `Sapar — ${tagline}`;
    }, [title, tagline]);
}
