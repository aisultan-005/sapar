import { CalendarRange, Car, Heart, TriangleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { placeWarning } from "../../lib/place.js";
import { roundTo } from "../../lib/time.js";
import Photo from "../ui/Photo.jsx";

export function LikeButton({ place, className = "" }) {
    const { likes, toggleLike } = useApp();
    const { t, L } = useLang();
    const liked = likes.includes(place.id);
    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleLike(place.id);
            }}
            aria-pressed={liked}
            aria-label={`${t(liked ? "unsave" : "save")}: ${L(place.name)}`}
            className={`icon-btn bg-black/35 text-white backdrop-blur-sm hover:bg-black/50 ${className}`}
        >
            <Heart size={20} fill={liked ? "currentColor" : "none"} className={liked ? "text-[#FF9C8F]" : ""} />
        </button>
    );
}

/** Дорога от города: главное, что нужно знать до поездки. */
export function RoadLine({ leg, className = "" }) {
    const { t, km, dur } = useLang();
    if (!leg) return null;
    return (
        <span className={`num inline-flex items-center gap-1.5 text-sm text-muted ${className}`}>
            <Car size={15} aria-hidden="true" className="shrink-0" />
            {/* От 10 часов минуты уже ничего не решают */}
            {leg.km < 1 ? t("inYourCity") : `${dur(leg.min >= 600 ? roundTo(leg.min, 60) : leg.min)} · ${km(leg.km)}`}
        </span>
    );
}

export function WarningBadge({ warning, className = "" }) {
    const { t } = useLang();
    if (!warning) return null;
    return (
        <span className={`badge ${warning.tone === "bad" ? "bg-bad-soft text-bad-ink" : "bg-warn-soft text-warn-ink"} ${className}`}>
            <TriangleAlert size={13} aria-hidden="true" />
            {t(warning.key)}
        </span>
    );
}

const thisMonth = () => new Date().getMonth() + 1;

/** Не сезон — говорим, когда ехать, а не просто «плохо». */
export function SeasonBadge({ months: list, month = thisMonth(), short, className = "" }) {
    const { t, months } = useLang();
    if (!list?.length || list.includes(month)) return null;
    return <span className={`badge ${className}`}><CalendarRange size={13} aria-hidden="true" className="shrink-0" />{short ? <><span className="sr-only">{t("seasonBest", { months: "" })}</span>{months(list)}</> : t("seasonBest", { months: months(list) })}</span>;
}

/** Карточка места в сетке: снимок на всю карточку, поверх — имя и дорога. */
export default function PlaceCard({ place, leg, eager }) {
    const { L } = useLang();
    const warning = placeWarning(place, leg?.gapKm);
    return (
        <article className="group relative">
            <Link to={`/place/${place.slug}`} className="block overflow-hidden rounded-[24px] text-white shadow-e1 transition-shadow duration-200 hover:shadow-e2">
                <Photo
                    place={place}
                    eager={eager}
                    sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
                    className="aspect-[3/4] [&>img]:transition-transform [&>img]:duration-500 [&>img]:ease-out group-hover:[&>img]:scale-[1.03]"
                >
                    <div className="on-photo absolute inset-0" />
                    <div className="absolute inset-x-3 bottom-3.5 sm:inset-x-4 sm:bottom-4">
                        {warning ? (
                            <WarningBadge warning={warning} className="mb-2" />
                        ) : (
                            <SeasonBadge short months={place.months} className="mb-2 bg-black/45 text-white backdrop-blur-sm" />
                        )}
                        <h3 className="text-[17px] font-bold leading-tight sm:text-[19px]">{L(place.name)}</h3>
                        <p className="mt-1 hidden truncate text-sm text-white/85 sm:block">{L(place.lead)}</p>
                        <RoadLine leg={leg} className="mt-1.5 !text-[13px] !text-white/90 sm:!text-sm" />
                    </div>
                </Photo>
            </Link>
            <LikeButton place={place} className="absolute right-2 top-2" />
        </article>
    );
}

/** Строка места в списках: карта, выбор остановки, «рядом». */
export function PlaceRow({ place, leg, onClick, to, active, trailing }) {
    const { L } = useLang();
    const warning = placeWarning(place, leg?.gapKm);
    const body = (
        <>
            <Photo place={place} sizes="72px" className="h-[68px] w-[68px] shrink-0 rounded-inner" />
            <span className="min-w-0 flex-1 text-left">
                <span className="block font-semibold leading-snug">{L(place.name)}</span>
                <RoadLine leg={leg} className="mt-1" />
                {warning ? <WarningBadge warning={warning} className="mt-1.5 !flex w-fit" /> : <SeasonBadge months={place.months} className="mt-1.5 !flex w-fit bg-surface-2 text-ink-2" />}
            </span>
            {trailing}
        </>
    );
    const cls = `flex w-full items-center gap-3 rounded-[18px] p-2 pr-3 transition-colors duration-200 ${active ? "bg-accent-soft" : "hover:bg-surface-2"}`;
    return to ? (
        <Link to={to} className={cls}>{body}</Link>
    ) : (
        <button type="button" onClick={onClick} className={cls}>{body}</button>
    );
}
