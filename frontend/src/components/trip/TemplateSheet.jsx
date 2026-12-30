import { useMemo } from "react";
import { cityById } from "../../data/cities.js";
import { placeById } from "../../data/places.js";
import { routeFromTemplate } from "../../lib/template.js";
import { tripBudget } from "../../lib/budget.js";
import { buildSchedule } from "../../lib/schedule.js";
import { newId } from "../../state/route.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { commonMonths } from "../../lib/place.js";
import { SeasonBadge } from "../place/PlaceCard.jsx";
import Photo from "../ui/Photo.jsx";
import Sheet from "../ui/Sheet.jsx";
import TripPreview, { TripFacts } from "./TripPreview.jsx";

/** Готовый маршрут: сначала показываем день по часам, потом предлагаем взять. */
export default function TemplateSheet({ tpl, onClose, onTake }) {
    const { t, L } = useLang();
    const { trip } = useApp();
    const { route, schedule, budget } = useMemo(() => {
        const r = { ...routeFromTemplate(tpl, newId), budget: trip.route.budget };
        const s = buildSchedule(r);
        return { route: r, schedule: s, budget: tripBudget(s, r.budget) };
    }, [tpl, trip.route.budget]);

    return (
        <Sheet
            open
            onClose={onClose}
            title={L(tpl.title)}
            hint={`${L(tpl.lead)}, ${L(cityById(tpl.start).from)}`}
            footer={
                <button type="button" className="btn btn-primary w-full" onClick={() => onTake(route)}>
                    {t("take")}
                </button>
            }
        >
            <Photo place={placeById(tpl.cover)} sizes="520px" className="mb-5 aspect-[16/9] rounded-[18px]" credit />
            <SeasonBadge months={commonMonths(route.items.map((it) => it.placeId).filter((x) => x != null))} className="mb-4 bg-warn-soft !text-sm text-warn-ink" />
            <div className="mb-6"><TripFacts schedule={schedule} budget={budget} /></div>
            <TripPreview schedule={schedule} start={route.start} />
        </Sheet>
    );
}
