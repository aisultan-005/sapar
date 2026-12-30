import { Compass, Heart, Map, Route, User } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useApp } from "../../state/AppState.jsx";
import { LANGS, useLang } from "../../i18n/LanguageContext.jsx";
import Shanyrak from "../ui/Shanyrak.jsx";

const TABS = [
    { to: "/", key: "navHome", icon: Compass, end: true },
    { to: "/map", key: "navMap", icon: Map },
    { to: "/route", key: "navRoute", icon: Route, count: "stops" },
    { to: "/saved", key: "navSaved", icon: Heart, count: "likes" },
    { to: "/profile", key: "navProfile", icon: User },
];

const useCounts = () => {
    const { trip, likes } = useApp();
    return { stops: trip.route.items.filter((it) => it.kind !== "stay").length, likes: likes.length };
};

/** onPhoto — логотип и язык лежат на снимке: белым и с тенью. */
export function Logo({ onPhoto = false }) {
    return (
        <Link to="/" className={`inline-flex min-h-[44px] items-center gap-2 ${onPhoto ? "text-white" : "text-accent"}`} aria-label="Sapar">
            <Shanyrak size={28} />
            <span className={`font-display text-[22px] font-extrabold tracking-tight ${onPhoto ? "" : "text-ink"}`}>Sapar</span>
        </Link>
    );
}

/** Язык виден сразу: в Казахстане его ищут в первую очередь. */
export function LangSwitch({ className = "", onPhoto = false }) {
    const { lang, setLang, t } = useLang();
    return (
        <div role="radiogroup" aria-label={t("language")} className={`flex ${className}`}>
            {LANGS.map((l) => (
                <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={lang === l}
                    onClick={() => setLang(l)}
                    className={`min-h-[44px] rounded-full px-2.5 text-[13px] font-semibold transition-colors ${
                        lang === l
                            ? `${onPhoto ? "text-white" : "text-accent-ink"} underline decoration-gold decoration-2 underline-offset-[6px]`
                            : onPhoto ? "text-white/80 hover:text-white" : "text-muted hover:text-ink"
                    }`}
                >
                    {l}
                </button>
            ))}
        </div>
    );
}

export function BottomNav() {
    const { t } = useLang();
    const counts = useCounts();
    return (
        <nav
            aria-label={t("navMain")}
            className="fixed inset-x-3 z-[1200] mx-auto max-w-[480px] rounded-[26px] bg-surface/95 shadow-nav backdrop-blur-xl lg:hidden"
            style={{ bottom: "calc(var(--safe-b) + 8px)" }}
        >
            <ul className="flex h-[calc(var(--nav-h)-12px)] items-stretch px-1.5">
                {TABS.map(({ to, key, icon: Icon, end, count }) => (
                    <li key={to} className="flex-1">
                        <NavLink
                            to={to}
                            end={end}
                            data-guide={key}
                            className={({ isActive }) =>
                                `flex h-full flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[22px] text-xs font-medium max-[374px]:text-[11px] transition-colors ${isActive ? "text-accent-ink" : "text-muted"}`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span className={`relative grid h-7 w-12 place-items-center rounded-full transition-colors duration-200 ${isActive ? "bg-accent-soft" : ""}`}>
                                        <Icon size={21} strokeWidth={isActive ? 2.3 : 1.9} aria-hidden="true" />
                                        {counts[count] > 0 && (
                                            <span className="num absolute -top-1 left-7 min-w-[18px] rounded-full bg-accent px-1 text-center text-[11px] font-bold leading-[18px] text-accent-on">
                                                {counts[count]}
                                            </span>
                                        )}
                                    </span>
                                    {t(key)}
                                </>
                            )}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export function TopBar() {
    const { t } = useLang();
    const counts = useCounts();
    return (
        <header className="sticky top-0 z-[1200] hidden border-b border-line bg-bg/85 backdrop-blur-md lg:block">
            <div className="page flex h-16 items-center gap-8">
                <Logo />
                <nav aria-label={t("navMain")} className="flex flex-1 items-center gap-1">
                    {TABS.map(({ to, key, end, count }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            data-guide={key}
                            className={({ isActive }) =>
                                `inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors ${
                                    isActive ? "bg-accent-soft text-accent-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                                }`
                            }
                        >
                            {t(key)}
                            {counts[count] > 0 && <span className="num rounded-full bg-surface-3 px-2 text-xs leading-5 text-ink-2">{counts[count]}</span>}
                        </NavLink>
                    ))}
                </nav>
                <LangSwitch />
            </div>
        </header>
    );
}
