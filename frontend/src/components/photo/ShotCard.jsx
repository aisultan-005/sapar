import { Check, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { shotPhoto } from "../../data/shots.js";
import { useLang } from "../../i18n/LanguageContext.jsx";

const ICONS = { sunrise: Sunrise, morning: Sunrise, day: Sun, any: Sun, sunset: Sunset, blue: Moon };
export const WHEN = { sunrise: "whenSunrise", morning: "whenMorning", day: "whenDay", sunset: "whenSunset", blue: "whenBlue", any: "whenAny" };

export function WhenChip({ when, className = "" }) {
    const { t } = useLang();
    const Icon = ICONS[when];
    return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}><Icon size={14} aria-hidden="true" />{t(WHEN[when])}</span>;
}

/** Кадр-пример. Подпись — какой свет нужен, название — что снимаем. */
export default function ShotCard({ shot, slug, place, done, onOpen, small, className = "" }) {
    const { L } = useLang();
    const photo = shotPhoto(shot, slug);
    return (
        <button type="button" onClick={onOpen} className={`group relative block overflow-hidden rounded-[24px] bg-surface-3 text-left text-white shadow-e1 ${className}`}>
            <img src={photo.small} srcSet={`${photo.small} 500w, ${photo.large} 1280w`} sizes="260px" alt="" loading="lazy" decoding="async" crossOrigin="anonymous" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
            <span className="on-photo absolute inset-0" />
            <WhenChip when={shot.when} className="absolute left-3 top-3 bg-black/45 backdrop-blur-sm" />
            {done && <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white text-[#11603A]"><Check size={17} strokeWidth={3} aria-hidden="true" /></span>}
            <span className="absolute inset-x-4 bottom-4 block">
                <span className={`line-clamp-3 font-display font-bold leading-tight ${small ? "text-base" : "text-[19px]"}`}>{L(shot.title)}</span>
                {place && <span className="mt-1 block text-sm text-white/85">{L(place.name)}</span>}
            </span>
        </button>
    );
}
