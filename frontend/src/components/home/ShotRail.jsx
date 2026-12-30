import { useMemo, useState } from "react";
import { inSeason, placeBySlug } from "../../data/places.js";
import { shots, shotsIn } from "../../data/shots.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { useApp } from "../../state/AppState.jsx";
import ShotCard from "../photo/ShotCard.jsx";
import ShotSheet from "../photo/ShotSheet.jsx";
import { SectionTitle } from "../ui/controls.jsx";

/** «Ради кадра»: по одному кадру с места, сначала те, что получатся в этом месяце. */
export default function ShotRail({ className = "" }) {
    const { t } = useLang();
    const { shotsDone } = useApp();
    const [open, setOpen] = useState(null);
    const list = useMemo(() => {
        const month = new Date().getMonth() + 1;
        const all = Object.entries(shots).map(([slug, g]) => {
            const place = placeBySlug(slug);
            // Зимний кадр летнего места сейчас важнее летнего
            const now = shotsIn(slug, month).find((s) => s.months || inSeason(place, month));
            const shot = now ?? g.list[0];
            return { place, shot, now: Boolean(now), i: g.list.indexOf(shot) };
        });
        return [...all.filter((x) => x.now), ...all.filter((x) => !x.now)];
    }, []);
    return (
        <section aria-labelledby="h-shots" className={className}>
            <SectionTitle id="h-shots" title={t("shotsHome")} hint={t("shotsHomeHint")} />
            <div className="rail">
                {list.map(({ place, shot, i }) => (
                    <ShotCard key={shot.id} shot={shot} slug={place.slug} place={place} done={shotsDone.includes(shot.id)} onOpen={() => setOpen({ place, i })} className="h-[270px] w-[200px] shrink-0" />
                ))}
            </div>
            {open && <ShotSheet place={open.place} start={open.i} onClose={() => setOpen(null)} />}
        </section>
    );
}
