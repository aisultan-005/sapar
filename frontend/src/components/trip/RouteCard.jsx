import { useMemo } from "react";
import { cityById } from "../../data/cities.js";
import { placeById } from "../../data/places.js";
import { buildSchedule } from "../../lib/schedule.js";
import { routeFromTemplate } from "../../lib/template.js";
import { commonMonths } from "../../lib/place.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { SeasonBadge } from "../place/PlaceCard.jsx";
import Photo from "../ui/Photo.jsx";

/** Нить с точками: сколько остановок в маршруте, видно без чтения. */
export function Thread({ count, className = "" }) {
    const dots = Math.min(count, 7);
    return (
        <span className={`flex items-center ${className}`} aria-hidden="true">
            {Array.from({ length: dots }, (_, i) => (
                <span key={i} className="flex items-center">
                    {i > 0 && <span className="h-[2px] w-5 bg-current" />}
                    <span className="h-2.5 w-2.5 rounded-full border-2 border-current" />
                </span>
            ))}
        </span>
    );
}

export const templateSchedule = (tpl) => {
    let n = 0;
    return buildSchedule(routeFromTemplate(tpl, () => `t${(n += 1)}`), { month: 6 });
};

/** Готовый маршрут. Километры и часы посчитаны расписанием, а не написаны руками. */
export default function RouteCard({ tpl, onOpen, eager, guide }) {
    const { t, tn, L, km, dur } = useLang();
    const s = useMemo(() => templateSchedule(tpl), [tpl]);
    const stops = tpl.days.flat().filter((x) => typeof x === "number").length;

    return (
        <button
            type="button"
            data-guide={guide}
            onClick={onOpen}
            className="group relative block h-[380px] w-[80vw] max-w-[320px] shrink-0 overflow-hidden rounded-[28px] text-left text-white shadow-e1 transition-shadow duration-200 hover:shadow-e2 lg:w-auto lg:max-w-none"
        >
            <Photo place={placeById(tpl.cover)} eager={eager} sizes="(min-width: 1024px) 380px, 300px" className="h-full w-full">
                <div className="on-photo absolute inset-0" />
            </Photo>
            <span className="absolute inset-x-4 top-4 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-black/45 px-3 py-1.5 text-sm font-medium backdrop-blur-sm">{L(cityById(tpl.start).from)}</span>
                <SeasonBadge months={commonMonths(tpl.days.flat().filter((x) => typeof x === "number"))} className="bg-black/45 !px-3 !text-sm backdrop-blur-sm" />
            </span>
            <span className="absolute inset-x-5 bottom-5 block">
                <Thread count={stops} className="mb-3 text-[#E2B457]" />
                <span className="block font-display text-[22px] font-bold leading-tight tracking-tight">{L(tpl.title)}</span>
                <span className="mt-1 block text-sm leading-snug text-white/85">{L(tpl.lead)}</span>
                <span className="num mt-3 block text-sm font-semibold">
                    {tn("days", s.days.length)} · {km(s.km)} · {dur(s.driveMin)} {t("onRoad")}
                </span>
            </span>
        </button>
    );
}
