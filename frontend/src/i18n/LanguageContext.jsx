import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ru from "./ru.js";
import kk from "./kk.js";
import en from "./en.js";
import * as format from "../lib/format.js";

/** Коды в хранилище и на сервере остались прежними: РУС, ҚАЗ, ENG. */
const LANG_CODE = { "ҚАЗ": "kk", "РУС": "ru", "ENG": "en" };
const DICT = { ru, kk, en };
export const LANGS = Object.keys(LANG_CODE);

/** one / few / many: для русского три формы, для английского две, в казахском форма одна. */
export function pluralForm(code, n) {
    const abs = Math.abs(n);
    if (code !== "ru") return abs === 1 ? "one" : "many";
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 === 1 && mod100 !== 11) return "one";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "few";
    return "many";
}

export const fill = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));

const LanguageContext = createContext(null);

function readStored() {
    try {
        const v = localStorage.getItem("sapar_lang");
        if (LANGS.includes(v)) return v;
    } catch {
        /* приватный режим */
    }
    const nav = typeof navigator === "undefined" ? "" : navigator.language || "";
    return nav.startsWith("kk") ? "ҚАЗ" : nav.startsWith("en") ? "ENG" : "РУС";
}

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(readStored);
    const code = LANG_CODE[lang];

    useEffect(() => {
        document.documentElement.lang = code;
    }, [code]);

    const setLang = useCallback((next) => {
        setLangState(next);
        try {
            localStorage.setItem("sapar_lang", next);
        } catch {
            /* приватный режим — язык останется до закрытия вкладки */
        }
    }, []);

    const value = useMemo(() => {
        const t = (key, vars) => fill(DICT[code][key] ?? ru[key] ?? key, vars);
        return {
            lang,
            code,
            setLang,
            t,
            /** tn("days", 3) → «3 дня» */
            tn: (key, n) => t(`${key}_${pluralForm(code, n)}`, { n }),
            /** Перевод из данных: { ru, kk, en } → строка */
            L: (obj) => obj?.[code] ?? obj?.ru ?? "",
            km: (v) => format.fmtKm(v, code),
            dur: (v, o) => format.fmtDur(v, code, o),
            money: (v) => format.fmtMoney(v, code),
            months: (v) => format.fmtMonths(v, code),
            monthName: (v) => format.fmtMonthName(v, code),
            date: (v) => format.fmtDate(v, code),
        };
    }, [lang, code, setLang]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLang: нужен LanguageProvider");
    return ctx;
}
