import { useState } from "react";
import { photoOf } from "../../data/photos.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import KindIcon from "./KindIcon.jsx";

/** Рисунок вместо фото: нет снимка или нет сети. */
const Fallback = ({ kind }) => (
    <div className="absolute inset-0 grid place-items-center bg-accent-soft text-accent-ink">
        <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d="M0 92 34 58l22 20 34-44 32 38 20-18 26 26 32-30v70H0Z" fill="currentColor" opacity=".12" />
            <path d="M0 104 46 82l40 18 48-24 66 26v18H0Z" fill="currentColor" opacity=".16" />
        </svg>
        <KindIcon kind={kind} size={28} className="relative opacity-70" />
    </div>
);

/**
 * Фото места. sizes — ширина на экране, чтобы браузер не грузил лишнее.
 * Подпись с автором включает credit: на крупных снимках она обязательна по лицензии.
 */
export default function Photo({ place, sizes = "50vw", className = "", eager = false, credit = false, children }) {
    const { L, t } = useLang();
    const [failed, setFailed] = useState(null);
    const photo = photoOf(place.slug);
    const show = photo && failed !== place.slug;

    return (
        <div className={`relative overflow-hidden bg-surface-3 ${className}`}>
            {show ? (
                <img
                    key={place.slug}
                    src={photo.small}
                    srcSet={`${photo.small} 500w, ${photo.large} 1280w`}
                    sizes={sizes}
                    alt={L(place.name)}
                    crossOrigin="anonymous"
                    loading={eager ? "eager" : "lazy"}
                    decoding="async"
                    onError={() => setFailed(place.slug)}
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                <Fallback kind={place.kind} />
            )}
            {children}
            {credit && show && (
                <a
                    href={photo.page}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute right-3 top-3 max-w-[60%] truncate rounded-full bg-black/45 px-2.5 py-1 text-xs text-white/90 backdrop-blur-sm hover:bg-black/60 lg:bottom-3 lg:top-auto"
                >
                    {t("photoBy")}: {photo.author}, {photo.license}
                </a>
            )}
        </div>
    );
}
