import { Heart, Route as RouteIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { placeById } from "../data/places.js";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { emptyRoute } from "../lib/migrate.js";
import { optimizeOrder, splitIntoDays } from "../lib/optimize.js";
import { byRoad } from "../lib/place.js";
import { newId } from "../state/route.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import PlaceCard from "../components/place/PlaceCard.jsx";
import { Empty } from "../components/ui/controls.jsx";

export default function SavedScreen() {
    const { t, tn } = useLang();
    const { likes, city, trip } = useApp();
    const { takeRoute } = useSheets();
    const list = byRoad(likes.map(placeById).filter(Boolean), city);
    useTitle(t("savedTitle"));

    /** Избранное сразу в удобном порядке и по дням, а не просто списком. */
    const plan = () => {
        const route = {
            ...emptyRoute(city),
            budget: trip.route.budget,
            source: "saved",
            items: list.filter(({ place }) => place.sameCity !== city).map(({ place }) => ({ id: newId(), day: 1, kind: "place", placeId: place.id, stay: place.stay })),
        };
        const ordered = { ...route, items: optimizeOrder(route).items };
        takeRoute({ ...ordered, items: splitIntoDays(ordered, newId) });
    };

    return (
        <div className="page page-end pt-6 lg:pt-10">
            <header className="mb-5 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
                <div>
                    <h1 className="text-[30px] font-bold leading-tight lg:text-[38px]">{t("savedTitle")}</h1>
                    {list.length > 0 && <p className="mt-0.5 text-muted">{tn("places", list.length)}</p>}
                </div>
                {list.length > 1 && (
                    <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={plan}><RouteIcon size={18} aria-hidden="true" />{t("savedToRoute")}</button>
                )}
            </header>
            {list.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                    {list.map(({ place, leg }) => <PlaceCard key={place.id} place={place} leg={leg} />)}
                </div>
            ) : (
                <Empty icon={<Heart size={32} aria-hidden="true" />} title={t("savedEmpty")} hint={t("savedEmptyHint")}>
                    <Link to="/" className="btn btn-primary">{t("findPlaces")}</Link>
                </Empty>
            )}
        </div>
    );
}
