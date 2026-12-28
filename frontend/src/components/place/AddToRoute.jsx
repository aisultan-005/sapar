import { Check, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";

/** Добавляет место в маршрут. Уже добавленное — ссылка на маршрут, а не мёртвая кнопка. */
export function AddToRouteButton({ place, className = "", compact }) {
    const { t, L } = useLang();
    const { trip, city, notify } = useApp();

    if (trip.placeIds.has(place.id)) {
        return (
            <Link to="/route" className={`btn bg-good-soft text-good-ink hover:bg-good-soft/70 ${className}`}>
                <Check size={18} aria-hidden="true" />
                {t(compact ? "navRoute" : "inRoute")}
            </Link>
        );
    }
    return (
        <button
            type="button"
            className={`btn btn-primary ${className}`}
            onClick={() => {
                const before = trip.route;
                trip.addItem({ kind: "place", placeId: place.id, stay: place.stay }, city);
                notify(t("added", { name: L(place.name) }), { undo: () => trip.setRoute(before) });
            }}
        >
            <Plus size={18} aria-hidden="true" />
            {t(compact ? "add" : "addToRoute")}
        </button>
    );
}
