import { useMemo } from "react";
import { Link2Off } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { cleanBudget } from "../lib/budget.js";
import { routeName } from "../lib/place.js";
import { buildSchedule } from "../lib/schedule.js";
import { decodeRoute } from "../lib/share.js";
import { newId } from "../state/route.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import TripPreview, { TripFacts } from "../components/trip/TripPreview.jsx";
import { Empty } from "../components/ui/controls.jsx";

/** Чужой маршрут сначала показываем: свой не заменяется, пока человек сам не нажмёт кнопку. */
export default function SharedScreen() {
    const lang = useLang();
    const { t } = lang;
    const { trip } = useApp();
    const { takeRoute } = useSheets();
    const { hash } = useLocation();
    const route = useMemo(() => decodeRoute(hash.slice(1), () => newId()), [hash]);
    const schedule = useMemo(() => (route ? buildSchedule(route) : null), [route]);
    useTitle(t("sharedTitle"));

    if (!route) {
        return (
            <div className="page page-end pt-8">
                <h1 className="sr-only">{t("sharedBroken")}</h1>
                <Empty icon={<Link2Off size={32} aria-hidden="true" />} title={t("sharedBroken")} hint={t("sharedBrokenHint")}>
                    <Link to="/" className="btn btn-primary">{t("toHome")}</Link>
                </Empty>
            </div>
        );
    }

    const save = () => takeRoute({ ...route, budget: cleanBudget(trip.route.budget), source: "shared" });

    return (
        <div className="page page-end max-w-[680px] pt-6 lg:pt-12">
            <p className="text-[15px] font-medium text-muted">{t("sharedTitle")}</p>
            <h1 className="mt-1 text-[30px] font-bold leading-tight">{routeName(route, lang)}</h1>
            <div className="mt-5"><TripFacts schedule={schedule} /></div>
            <button type="button" className="btn btn-primary mt-6 w-full sm:w-auto" onClick={save}>{t("sharedSave")}</button>
            {trip.route.items.length > 0 && <p className="mt-2 text-sm text-muted">{t("sharedReplace")}</p>}
            <div className="card mt-6 p-5"><TripPreview schedule={schedule} start={route.start} /></div>
        </div>
    );
}
