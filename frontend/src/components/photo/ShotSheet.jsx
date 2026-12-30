import { useState } from "react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, PersonStanding } from "lucide-react";
import { moreShots, shotPhoto, shots } from "../../data/shots.js";
import { useSnapRail } from "../../hooks/useSnapRail.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { lightDate, shotTime } from "../../lib/light.js";
import { minutesToTime } from "../../lib/time.js";
import { useApp } from "../../state/AppState.jsx";
import Sheet from "../ui/Sheet.jsx";
import { WhenChip } from "./ShotCard.jsx";
import StandMark from "./StandMark.jsx";

/** Кадр целиком, без обрезки: иначе метка «встаньте сюда» указывала бы мимо. */
function Frame({ shot, slug, mark }) {
    const { L, t } = useLang();
    const p = shotPhoto(shot, slug);
    const ratio = p.w ? p.w / p.h : null;
    return (
        <figure className="flex w-full flex-col items-center px-4">
            <div className="relative max-h-[50dvh] max-w-full overflow-hidden rounded-[20px] bg-surface-3" style={ratio ? { aspectRatio: ratio, width: `min(100%, calc(50dvh * ${ratio}))` } : { width: "100%", aspectRatio: 1.5 }}>
                <img src={p.large} alt={L(shot.title)} crossOrigin="anonymous" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                {mark && (
                    <>
                        {/* Сетка третей, как в камере телефона */}
                        <span className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "linear-gradient(90deg,transparent 33.2%,#fff8 33.2% 33.5%,transparent 33.5% 66.5%,#fff8 66.5% 66.8%,transparent 66.8%),linear-gradient(transparent 33.1%,#fff8 33.1% 33.5%,transparent 33.5% 66.5%,#fff8 66.5% 66.9%,transparent 66.9%)" }} />
                        {shot.stand && ratio && <StandMark stand={shot.stand} ratio={ratio} />}
                    </>
                )}
            </div>
            <figcaption className="mt-2 text-xs text-muted">
                <a href={p.page} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{t("photoBy")}: {p.author}, {p.license}</a>
            </figcaption>
        </figure>
    );
}

/** Просмотр кадров места: листаются пальцем, стрелками и клавишами. date — день поездки; нет поездки — считаем на лучший месяц кадра. */
export default function ShotSheet({ place, start = 0, date: tripDate, onClose }) {
    const { t, L, date: fmtDate } = useLang();
    const { shotsDone, toggleShot } = useApp();
    const list = shots[place.slug].list;
    const [index, setIndex] = useState(start);
    const [mark, setMark] = useState(true);
    const rail = useSnapRail(index, setIndex);
    const shot = list[index];
    const date = tripDate ?? lightDate(null, shot.months ?? place.months);
    const photo = shotPhoto(shot, place.slug);
    const [from, to] = shotTime(shot.when, date, place.coords);
    const done = shotsDone.includes(shot.id);
    const more = moreShots(L(place.name));

    return (
        <Sheet
            open
            flush
            onClose={onClose}
            title={L(place.name)}
            hint={t("shotOf", { n: index + 1, total: list.length })}
            footer={
                <div className="flex gap-2">
                    <button type="button" onClick={() => toggleShot(shot.id)} aria-pressed={done} className={`btn flex-1 ${done ? "bg-good-soft text-good-ink" : "btn-primary"}`}>
                        <Check size={18} aria-hidden="true" />{t(done ? "shotDone" : "shotMark")}
                    </button>
                    {list.length > 1 && (
                        <>
                            <button type="button" onClick={() => rail.go(-1)} disabled={index === 0} aria-label={t("shotPrev")} className="icon-btn bg-surface-2 hover:bg-surface-3 disabled:opacity-40"><ChevronLeft size={21} /></button>
                            <button type="button" onClick={() => rail.go(1)} disabled={index === list.length - 1} aria-label={t("shotNext")} className="icon-btn bg-surface-2 hover:bg-surface-3 disabled:opacity-40"><ChevronRight size={21} /></button>
                        </>
                    )}
                </div>
            }
        >
            <div ref={rail.ref} onScroll={rail.onScroll} className="snap-rail relative items-start !overflow-y-hidden transition-[height] duration-200" style={{ height: `calc(min((min(100vw, 520px) - 32px) / ${photo.w ? photo.w / photo.h : 1.5}, 50dvh) + 26px)` }}>
                {list.map((s) => <Frame key={s.id} shot={s} slug={place.slug} mark={mark} />)}
            </div>
            <div className="px-5 pt-4" aria-live="polite">
                <div className="flex flex-wrap items-center gap-2">
                    <WhenChip when={shot.when} className="bg-gold-soft !text-sm text-gold-ink" />
                    <span className="num text-sm font-semibold text-ink-2">{t("shotTime", { from: minutesToTime(from), to: minutesToTime(to), date: fmtDate(date) })}</span>
                </div>
                <h3 className="mt-3 text-[22px] font-bold leading-tight">{L(shot.title)}</h3>
                <p className="mt-2 text-base leading-relaxed text-ink-2">{L(shot.how)}</p>
                <button type="button" onClick={() => setMark((v) => !v)} aria-pressed={mark} className="chip mt-4 min-h-[44px] bg-surface-2 shadow-none">
                    <PersonStanding size={18} aria-hidden="true" />{t(shot.stand ? "shotStand" : "shotGrid")}
                </button>
                {shots[place.slug].rule && <p className="mt-4 rounded-inner bg-warn-soft px-4 py-3 text-[15px] text-warn-ink">{L(shots[place.slug].rule)}</p>}
                <p className="mt-5 text-sm text-muted">{t("shotMore")}</p>
                <div className="mt-1.5 flex gap-2">
                    <a href={more.pinterest} target="_blank" rel="noreferrer" className="btn btn-plain px-4 text-sm">Pinterest<ArrowUpRight size={15} aria-hidden="true" /></a>
                    <a href={more.instagram} target="_blank" rel="noreferrer" className="btn btn-plain px-4 text-sm">Instagram<ArrowUpRight size={15} aria-hidden="true" /></a>
                </div>
            </div>
        </Sheet>
    );
}
