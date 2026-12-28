import { useMemo, useState } from "react";
import { Check, LocateFixed, Search } from "lucide-react";
import { cities } from "../../data/cities.js";
import { haversineKm, normalizeText } from "../../lib/geo.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import Sheet from "../ui/Sheet.jsx";

/** Геопозицию спрашиваем только по кнопке и никуда не отправляем: ищем ближайший город из списка. */
export default function CitySheet({ open, value, onPick, onClose }) {
    const { t, L } = useLang();
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("");

    const list = useMemo(() => {
        const q = normalizeText(query);
        return q ? cities.filter((c) => Object.values(c.name).some((n) => normalizeText(n).includes(q))) : cities;
    }, [query]);

    const pick = (id) => {
        onPick(id);
        onClose();
    };

    const locate = () => {
        if (!navigator.geolocation) return setStatus(t("cityLocateFail"));
        setStatus(t("cityLocating"));
        return navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const here = [coords.latitude, coords.longitude];
                const nearest = cities.map((c) => ({ c, d: haversineKm(here, c.coords) })).sort((a, b) => a.d - b.d)[0];
                if (nearest.d > 250) setStatus(t("cityLocateFar"));
                else pick(nearest.c.id);
            },
            () => setStatus(t("cityLocateFail")),
            { timeout: 10_000, maximumAge: 300_000 }
        );
    };

    return (
        <Sheet open={open} onClose={onClose} title={t("cityTitle")} hint={t("cityHint")}>
            <div className="sticky top-0 z-10 bg-surface pb-3">
                <label className="relative block">
                    <span className="sr-only">{t("cityFind")}</span>
                    <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                    <input className="field bg-surface-2 pl-11 shadow-none" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("cityFind")} />
                </label>
            </div>
            <button type="button" onClick={locate} className="btn btn-soft mb-2 w-full">
                <LocateFixed size={18} aria-hidden="true" />
                {t("cityLocate")}
            </button>
            <p className="min-h-[20px] text-sm text-muted" aria-live="polite">{status}</p>
            <ul className="grid grid-cols-1 xs:grid-cols-2 xs:gap-x-2">
                {list.map((c) => (
                    <li key={c.id}>
                        <button
                            type="button"
                            onClick={() => pick(c.id)}
                            aria-current={c.id === value ? "true" : undefined}
                            className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-inner px-3 text-left font-medium transition-colors ${
                                c.id === value ? "bg-accent-soft text-accent-ink" : "hover:bg-surface-2"
                            }`}
                        >
                            {L(c.name)}
                            {c.id === value && <Check size={18} aria-hidden="true" />}
                        </button>
                    </li>
                ))}
            </ul>
            {!list.length && <p className="py-8 text-center text-muted">{t("nothingFound")}</p>}
        </Sheet>
    );
}
