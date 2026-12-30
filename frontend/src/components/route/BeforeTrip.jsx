import { Check, Phone } from "lucide-react";
import { useStored } from "../../hooks/useStored.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { checklistFor, tripKey } from "../../lib/checklist.js";
import { useApp } from "../../state/AppState.jsx";

const read = (raw) => {
    try {
        const v = JSON.parse(raw);
        return v && typeof v.trip === "string" && Array.isArray(v.done) ? v : { trip: "", done: [] };
    } catch {
        return { trip: "", done: [] };
    }
};

/** Сборы: список из самой поездки. Отметки живут на устройстве и начинаются заново с новым маршрутом. */
export default function BeforeTrip() {
    const { t } = useLang();
    const { trip } = useApp();
    const [saved, setSaved] = useStored("sapar_ready", read);
    const key = tripKey(trip.route);
    const done = saved.trip === key ? saved.done : [];
    const list = checklistFor(trip.route, trip.schedule);
    const toggle = (k) => setSaved({ trip: key, done: done.includes(k) ? done.filter((x) => x !== k) : [...done, k] });

    return (
        <section className="card p-5" aria-labelledby="h-ready">
            {list.length > 0 && (
                <>
                    <div className="flex items-baseline justify-between gap-3">
                        <h2 id="h-ready" className="text-xl font-bold">{t("readyTitle")}</h2>
                        <span className="num text-sm font-semibold text-muted">{done.filter((k) => list.includes(k)).length}/{list.length}</span>
                    </div>
                    <ul className="mt-2">
                        {list.map((k) => {
                            const on = done.includes(k);
                            return (
                                <li key={k}>
                                    <label className="flex min-h-[48px] cursor-pointer items-start gap-3 py-2.5">
                                        <input type="checkbox" checked={on} onChange={() => toggle(k)} className="peer sr-only" />
                                        <span className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${on ? "border-good bg-good text-white dark:text-bg" : "border-surface-3"}`} aria-hidden="true">{on && <Check size={15} strokeWidth={3} />}</span>
                                        <span className={`text-[15px] leading-snug ${on ? "text-muted line-through decoration-1" : ""}`}>{t(k)}</span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
            <a href="tel:112" className={`flex items-center gap-3 rounded-inner bg-bad-soft px-4 py-3 text-bad-ink ${list.length ? "mt-3" : ""}`}>
                <Phone size={19} className="shrink-0" aria-hidden="true" />
                <span className="text-[15px] leading-snug"><b className="font-semibold">112</b> {t("sos")}</span>
            </a>
        </section>
    );
}
