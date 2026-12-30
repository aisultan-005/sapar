import { useState } from "react";
import { BookOpen, Camera } from "lucide-react";
import { shots } from "../../data/shots.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { lightAt, lightDate, lightTimes } from "../../lib/light.js";
import { useApp } from "../../state/AppState.jsx";
import Sheet from "../ui/Sheet.jsx";
import ShotCard from "./ShotCard.jsx";
import ShotSheet from "./ShotSheet.jsx";
import SunArc from "./SunArc.jsx";

/** Совет для места без своих примеров: что работает на озере, в степи, у мавзолея. */
const KIND_TIP = {
    lake: "tipWater", beach: "tipWater", mountain: "tipMountain", canyon: "tipMountain", forest: "tipMountain", ski: "tipMountain", desert: "tipDesert",
    ruins: "tipDesert", landmark: "tipBuilding", museum: "tipBuilding", view: "tipCity", city: "tipCity", market: "tipMarket", bird: "tipBird", petroglyph: "tipBuilding", park: "tipMountain", space: "tipBuilding",
};
const TIPS = ["cheatSmall", "cheatClothes", "cheatBack", "cheatLight", "cheatLens", "cheatSeries", "cheatSafe"];

export function CheatSheet({ onClose }) {
    const { t } = useLang();
    return (
        <Sheet open onClose={onClose} title={t("cheatTitle")} hint={t("cheatHint")}>
            <ol className="space-y-4">
                {TIPS.map((k, i) => (
                    <li key={k} className="flex gap-3.5">
                        <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-soft font-display text-sm font-bold text-gold-ink">{i + 1}</span>
                        <p className="pt-1 text-base leading-snug">{t(k)}</p>
                    </li>
                ))}
            </ol>
            <h3 className="mt-7 text-lg font-bold">{t("droneTitle")}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{t("droneText")}</p>
            <p className="mt-3 text-sm text-muted">
                {t("sources")}: <a className="underline underline-offset-2" href="https://tengrinews.kz/news/shtrafyi-zapretnyie-zonyi-v-kazahstane-reguliruyut-602612/" target="_blank" rel="noreferrer">tengrinews.kz</a>, <a className="underline underline-offset-2" href="https://www.zakon.kz/obshestvo/6542973-novogodnie-poezdki-v-natsparki-kakie-pravila-nuzhno-soblyudat-kazakhstantsam.html" target="_blank" rel="noreferrer">zakon.kz</a>, <a className="underline underline-offset-2" href="https://petapixel.com/photography-tips-for-landscapes-with-people-in-them/" target="_blank" rel="noreferrer">petapixel.com</a>
            </p>
        </Sheet>
    );
}

/** «Как снять красиво» на странице места: свет по часам и кадры-примеры. */
export default function PhotoGuide({ place }) {
    const { t, L, date: fmtDate } = useLang();
    const { trip, shotsDone } = useApp();
    const [open, setOpen] = useState(null);
    const [cheat, setCheat] = useState(false);
    const guide = shots[place.slug];

    // Место уже в маршруте — считаем свет на день приезда и показываем, во сколько вы там
    const day = trip.schedule.days.find((d) => d.rows.some((r) => r.item.placeId === place.id));
    const row = day?.rows.find((r) => r.item.placeId === place.id);
    const date = lightDate(day?.date, day && !day.date ? [day.month] : place.months);
    const light = lightTimes(date, place.coords);
    const now = row ? lightAt(date, (row.arrive + row.leave) / 2, place.coords) : null;

    return (
        <section aria-labelledby="h-photo" className="mt-9">
            <h2 id="h-photo" className="flex items-center gap-2.5 text-[22px] font-bold leading-tight"><Camera size={22} className="text-accent" aria-hidden="true" />{t("photoTitle")}</h2>
            <div className="card mt-4 p-4 sm:p-5">
                <p className="mb-1 text-sm text-muted">{day?.date ? t("lightOnTrip", { date: fmtDate(date) }) : t("lightOnDate", { date: fmtDate(date) })}</p>
                <SunArc light={light} visit={row ? [row.arrive, row.leave] : null} />
                {now && <p className="mt-3 border-t border-line pt-3 text-[15px] font-medium">{t(`visit_${now}`)}</p>}
            </div>
            {guide ? (
                <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0" style={{ scrollbarWidth: "none", scrollPaddingInline: 16 }}>
                    {guide.list.map((s, i) => (
                        <ShotCard key={s.id} shot={s} slug={place.slug} done={shotsDone.includes(s.id)} onOpen={() => setOpen(i)} className="aspect-[3/4] w-[62vw] max-w-[250px] shrink-0 snap-start lg:w-auto lg:max-w-none" />
                    ))}
                </div>
            ) : (
                <p className="mt-4 text-base leading-relaxed text-ink-2">{t(KIND_TIP[place.kind] ?? "tipBuilding")}</p>
            )}
            <button type="button" onClick={() => setCheat(true)} className="btn btn-plain mt-3"><BookOpen size={18} aria-hidden="true" />{t("cheatTitle")}</button>
            {open !== null && <ShotSheet place={place} start={open} date={day ? date : undefined} onClose={() => setOpen(null)} />}
            {cheat && <CheatSheet onClose={() => setCheat(false)} />}
        </section>
    );
}
