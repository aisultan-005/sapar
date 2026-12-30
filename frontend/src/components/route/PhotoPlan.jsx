import { useState } from "react";
import { Camera } from "lucide-react";
import { placeById } from "../../data/places.js";
import { shotsIn, shotsOf } from "../../data/shots.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { lightDate, shotTime } from "../../lib/light.js";
import { minutesToTime } from "../../lib/time.js";
import { useApp } from "../../state/AppState.jsx";
import ShotCard from "../photo/ShotCard.jsx";
import ShotSheet from "../photo/ShotSheet.jsx";
import { CheatSheet } from "../photo/PhotoGuide.jsx";

/** Успеваем ли к нужному свету: пересекается ли время на месте с временем кадра. */
export const inTime = (row, [from, to]) => row.arrive < to && row.leave > from;

/** Все кадры поездки по порядку остановок: что снять, при каком свете и успеваете ли вы к нему. */
export default function PhotoPlan() {
    const { t, L } = useLang();
    const { trip, shotsDone } = useApp();
    const [open, setOpen] = useState(null);
    const [cheat, setCheat] = useState(false);

    const stops = trip.schedule.days.flatMap((d) =>
        d.rows.map((row) => ({ row, place: placeById(row.item.placeId), date: d.date ?? lightDate(null, [d.month]), month: d.month })).filter((x) => x.place && shotsIn(x.place.slug, x.month).length)
    );
    if (!stops.length) return null;
    const all = stops.flatMap((s) => shotsIn(s.place.slug, s.month).map((shot) => ({ ...s, shot, i: shotsOf(s.place.slug).indexOf(shot) })));
    const taken = all.filter((x) => shotsDone.includes(x.shot.id)).length;

    return (
        <section aria-labelledby="h-plan" className="pt-6">
            <div className="flex items-end justify-between gap-3">
                <h2 id="h-plan" className="flex items-center gap-2.5 text-[22px] font-bold leading-tight"><Camera size={22} className="text-accent" aria-hidden="true" />{t("planPhotos")}</h2>
                <span className="num text-sm font-semibold text-muted">{taken}/{all.length}</span>
            </div>
            <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0" style={{ scrollbarWidth: "none", scrollPaddingInline: 16 }}>
                {all.map((x) => {
                    const time = shotTime(x.shot.when, x.date, x.place.coords);
                    const ok = inTime(x.row, time);
                    return (
                        <div key={`${x.row.item.id}-${x.shot.id}`} className="w-[44vw] min-w-[168px] max-w-[190px] shrink-0 snap-start">
                            <ShotCard shot={x.shot} slug={x.place.slug} place={x.place} done={shotsDone.includes(x.shot.id)} onOpen={() => setOpen(x)} small className="aspect-[4/5] w-full" />
                            <p className={`num mt-2 text-sm leading-snug ${ok ? "text-good-ink" : "text-muted"}`}>
                                <b className="font-semibold">{minutesToTime(time[0])}–{minutesToTime(time[1])}</b><br />
                                {t(ok ? "planInTime" : "planMiss", { time: minutesToTime(Math.round(x.row.arrive / 5) * 5) })}
                            </p>
                        </div>
                    );
                })}
            </div>
            <button type="button" onClick={() => setCheat(true)} className="btn btn-plain mt-2">{t("cheatTitle")}</button>
            {open && <ShotSheet place={open.place} start={open.i} date={open.date} onClose={() => setOpen(null)} />}
            {cheat && <CheatSheet onClose={() => setCheat(false)} />}
        </section>
    );
}
