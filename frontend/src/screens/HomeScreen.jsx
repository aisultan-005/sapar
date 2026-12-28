import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search, SearchX, Sparkles, X } from "lucide-react";
import { Link } from "react-router-dom";
import { cityById } from "../data/cities.js";
import { categories } from "../data/filters.js";
import { places, regions } from "../data/places.js";
import { templates } from "../data/templates.js";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { searchPlaces } from "../lib/geo.js";
import { routeName, tripOrder, visiblePlaces } from "../lib/place.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import { LangSwitch, Logo } from "../components/layout/Nav.jsx";
import PlaceCard from "../components/place/PlaceCard.jsx";
import RouteCard, { Thread } from "../components/trip/RouteCard.jsx";
import { Empty, SectionTitle } from "../components/ui/controls.jsx";

const FIRST = 8;

/** Город прямо в заголовке: «Куда поедем из Астаны?» — от него зависят все цифры на странице. */
function Headline({ city, onClick }) {
    const { t, L } = useLang();
    const [before, after] = t("homeTitle").split("{from}");
    return (
        <h1 className="text-[34px] font-bold leading-[1.08] sm:text-[44px] lg:text-[52px]">
            {before}
            <button
                type="button"
                onClick={onClick}
                aria-label={`${L(cityById(city).from)}. ${t("changeCity")}`}
                className="inline-flex items-baseline gap-1 text-left font-bold tracking-[inherit] text-accent underline decoration-gold decoration-[3px] underline-offset-[7px] hover:text-accent-hover"
            >
                {L(cityById(city).from)}
                <ChevronDown className="h-[.62em] w-[.62em] self-center" strokeWidth={3} aria-hidden="true" />
            </button>
            {after}
        </h1>
    );
}

function CurrentRoute() {
    const { trip } = useApp();
    const lang = useLang();
    const { t, tn, km, dur } = lang;
    const { route, schedule } = trip;
    if (!route.items.length) return null;
    const stops = route.items.filter((it) => it.kind !== "stay").length;
    return (
        <Link to="/route" className="card mt-5 flex items-center gap-4 p-4 pr-3 transition-shadow hover:shadow-e2 lg:max-w-[560px]">
            <span className="min-w-0 flex-1">
                <span className="block text-sm text-muted">{t("yourRoute")}</span>
                <span className="mt-0.5 block truncate font-display text-lg font-bold">
                    {routeName(route, lang)}
                </span>
                <span className="num mt-1 block text-sm text-ink-2">
                    {tn("days", schedule.days.length)} · {km(schedule.km)} · {dur(schedule.driveMin)} {t("onRoad")}
                </span>
                <Thread count={stops} className="mt-3 text-gold" />
            </span>
            <ChevronRight size={22} className="shrink-0 text-muted" aria-hidden="true" />
        </Link>
    );
}

/** Вход в подбор: сразу с числом дней, чтобы начать одним нажатием. */
function PlanBlock({ className = "" }) {
    const { t, tn } = useLang();
    const { openPlanner } = useSheets();
    return (
        <section className={`rounded-[24px] bg-accent p-5 text-accent-on dark:bg-accent-soft dark:text-ink sm:p-7 ${className}`}>
            <h2 className="text-[24px] font-bold leading-tight">{t("planTitle")}</h2>
            <p className="mt-2 text-[15px] opacity-90">{t("planText")}</p>
            <div className="mt-5 flex flex-wrap gap-2">
                {[1, 2, 3].map((d) => (
                    <button key={d} type="button" onClick={() => openPlanner(d)} className="btn bg-accent-on px-4 text-accent hover:opacity-90 dark:bg-accent dark:text-accent-on">
                        {d === 1 && <Sparkles size={17} aria-hidden="true" />}
                        {tn("days", d)}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default function HomeScreen() {
    const { t, tn } = useLang();
    const { city } = useApp();
    const { openCity, openTemplate } = useSheets();
    const [query, setQuery] = useState("");
    const [cat, setCat] = useState(null);
    const [all, setAll] = useState(false);
    useTitle("");

    const searching = query.trim() !== "" || cat !== null;
    const found = useMemo(() => {
        const base = query.trim() ? searchPlaces(query, regions) : visiblePlaces(places, city);
        return tripOrder(cat ? base.filter((p) => p.cats.includes(cat)) : base, city);
    }, [query, cat, city]);
    const shown = all || searching ? found : found.slice(0, FIRST);

    // Сначала маршруты из своего города, потом остальные
    const routes = useMemo(() => [...templates].sort((a, b) => (b.start === city) - (a.start === city)), [city]);

    const reset = () => {
        setQuery("");
        setCat(null);
    };

    return (
        <div className="page page-end">
            <div className="flex items-center justify-between pt-3 lg:hidden">
                <Logo />
                <LangSwitch className="-mr-2" />
            </div>

            <section className="pb-7 pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-12 lg:pb-12 lg:pt-12">
                <div>
                    <Headline city={city} onClick={openCity} />
                    <div role="search" className="relative mt-6 lg:max-w-[560px]">
                        <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                        <input
                            type="text"
                            inputMode="search"
                            enterKeyHint="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t("searchPlaceholder")}
                            aria-label={t("searchLabel")}
                            className="field h-14 pl-12 pr-12"
                        />
                        {query && (
                            <button type="button" onClick={() => setQuery("")} aria-label={t("searchClear")} className="icon-btn absolute right-1.5 top-1.5 text-muted hover:text-ink">
                                <X size={20} />
                            </button>
                        )}
                    </div>
                    {!searching && <CurrentRoute />}
                </div>
                <PlanBlock className="hidden lg:block" />
            </section>

            {!searching && (
                <>
                    <section aria-labelledby="h-routes" className="mb-8 lg:mb-14">
                        <SectionTitle id="h-routes" title={t("readyRoutes")} hint={t("readyRoutesHint")} />
                        <div className="rail lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
                            {routes.map((tpl, i) => (
                                <RouteCard key={tpl.id} tpl={tpl} eager={i < 2} onOpen={() => openTemplate(tpl)} />
                            ))}
                        </div>
                    </section>

                    <PlanBlock className="mb-9 lg:hidden" />
                </>
            )}

            <section aria-labelledby="h-places">
                <SectionTitle
                    id="h-places"
                    title={t("places")}
                    hint={searching ? tn("places", found.length) : t("placesHint")}
                />
                <div className="rail pb-5" role="group" aria-label={t("places")}>
                    <button type="button" className="chip" aria-pressed={cat === null} onClick={() => setCat(null)}>{t("catAll")}</button>
                    {categories.map((c) => (
                        <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
                            {t(c.labelKey)}
                        </button>
                    ))}
                </div>

                {found.length === 0 ? (
                    <Empty icon={<SearchX size={32} aria-hidden="true" />} title={t("nothingFound")} hint={t("nothingFoundHint")}>
                        <button type="button" className="btn btn-soft" onClick={reset}>{t("resetSearch")}</button>
                    </Empty>
                ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                        {shown.map(({ place, leg }) => <PlaceCard key={place.id} place={place} leg={leg} />)}
                    </div>
                )}
                {shown.length < found.length && (
                    <div className="mt-6 text-center">
                        <button type="button" className="btn btn-plain" onClick={() => setAll(true)}>
                            {t("showAll")}
                            <span className="num text-muted">{found.length}</span>
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}
