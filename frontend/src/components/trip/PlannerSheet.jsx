import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Sparkles } from "lucide-react";
import { itineraryApi } from "../../api/itinerary.api.js";
import { hasServer } from "../../api/client.js";
import { cityById } from "../../data/cities.js";
import { emptyRoute } from "../../lib/migrate.js";
import { fromServer, INTERESTS, planLocally } from "../../lib/planner.js";
import { compactDays } from "../../lib/schedule.js";
import { newId } from "../../state/route.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import Sheet from "../ui/Sheet.jsx";

const DAYS = [1, 2, 3, 4, 5, 7];

export default function PlannerSheet({ initialDays = 2, onClose, onPlan, onCity }) {
    const { t, tn, L, lang } = useLang();
    const { city, trip } = useApp();
    const [days, setDays] = useState(initialDays);
    const [interests, setInterests] = useState(["Природа"]);
    const [busy, setBusy] = useState(false);
    const [slow, setSlow] = useState(false);
    const [error, setError] = useState("");
    const request = useRef(null);

    // Закрыли окно, не дождавшись ответа, — маршрут человека не трогаем
    useEffect(
        () => () => {
            request.current?.abort();
            request.current = null;
        },
        []
    );
    // Город или условия поменялись — прошлая ошибка больше не про них
    useEffect(() => setError(""), [city, days, interests]);

    const toggle = (v) => setInterests((list) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]));

    const finish = (items, extra, message) =>
        onPlan({ ...emptyRoute(city), budget: trip.route.budget, items: compactDays(items), ...extra }, message);

    const local = () => {
        const plan = planLocally({ start: city, days, interests }, newId);
        if (!plan.items.length) {
            setBusy(false);
            setError(plan.needDays ? t("aiNeedDays", { days: tn("days", days), need: tn("days", plan.needDays) }) : t("aiNothing"));
            return;
        }
        finish(plan.items, { source: "catalog" }, plan.days < days ? t("aiFewer", { days: tn("days", plan.days) }) : t("aiLocal"));
    };

    const generate = async () => {
        if (!interests.length) {
            setError(t("aiPick"));
            return;
        }
        setError("");
        if (!hasServer || !navigator.onLine) {
            local();
            return;
        }
        setBusy(true);
        const ctrl = new AbortController();
        request.current = ctrl;
        const slowTimer = setTimeout(() => setSlow(true), 3500);
        const stop = setTimeout(() => ctrl.abort(), 40_000);
        const c = cityById(city);
        let result = null;
        try {
            const res = await itineraryApi.generate(
                { tags: interests, days, duration: `${days}д`, region: "Казахстан", lang, start: { name: c.name.ru, coords: c.coords } },
                { signal: ctrl.signal }
            );
            // source: "demo" — на сервере нет ключа ИИ, свой подбор точнее: он знает дороги
            if (res?.data?.source !== "demo") result = fromServer(res?.data, newId);
        } catch {
            /* сервер спит, недоступен или человек не стал ждать — подберём сами */
        } finally {
            clearTimeout(slowTimer);
            clearTimeout(stop);
            setSlow(false);
        }
        if (request.current !== ctrl) return;
        if (result?.items.length) {
            finish(result.items, { title: result.title, dayStarts: result.dayStarts, source: "ai" }, t("aiDone"));
        } else {
            local();
        }
    };

    return (
        <Sheet
            open
            onClose={onClose}
            title={t("aiTitle")}
            footer={
                <>
                    {error && <p className="mb-3 rounded-inner bg-warn-soft px-4 py-3 text-sm font-medium text-warn-ink" role="alert">{error}</p>}
                    <button type="button" className="btn btn-primary w-full" onClick={generate} disabled={busy}>
                        {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}
                        {t(busy ? "aiGenerating" : "aiGenerate")}
                    </button>
                    {slow && (
                        <div className="pt-2 text-center">
                            <p className="text-sm text-muted">{t("aiSlow")}</p>
                            <button type="button" onClick={() => request.current?.abort()} className="min-h-[44px] px-3 text-sm font-semibold text-accent">
                                {t("aiSkip")}
                            </button>
                        </div>
                    )}
                </>
            }
        >
            <div className="space-y-6">
                <div>
                    <h3 className="mb-2 text-base font-bold">{t("tripFrom")}</h3>
                    <button type="button" onClick={onCity} className="btn btn-plain">
                        {L(cityById(city).name)}
                        <ChevronDown size={18} aria-hidden="true" />
                    </button>
                </div>
                <fieldset>
                    <legend className="mb-2 font-display text-base font-bold">{t("aiDays")}</legend>
                    <div className="grid grid-cols-6 gap-2">
                        {DAYS.map((d) => (
                            <button
                                key={d}
                                type="button"
                                onClick={() => setDays(d)}
                                aria-pressed={days === d}
                                aria-label={tn("days", d)}
                                className={`num h-12 rounded-inner text-base font-semibold transition-colors ${days === d ? "bg-ink text-bg" : "bg-surface-2 hover:bg-surface-3"}`}
                            >
                                {d}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <fieldset>
                    <legend className="mb-2 font-display text-base font-bold">{t("aiInterests")}</legend>
                    <div className="flex flex-wrap gap-2">
                        {INTERESTS.map((i) => (
                            <button
                                key={i.value}
                                type="button"
                                onClick={() => toggle(i.value)}
                                aria-pressed={interests.includes(i.value)}
                                className="chip min-h-[44px] bg-surface-2 shadow-none"
                            >
                                {t(i.labelKey)}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <p className="text-sm text-muted">{t("aiHint")}</p>
            </div>
        </Sheet>
    );
}
