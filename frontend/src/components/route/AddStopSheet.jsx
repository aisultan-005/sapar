import { useMemo, useState } from "react";
import { BedDouble, Check, MapPin, Search, Utensils } from "lucide-react";
import { places, regions } from "../../data/places.js";
import { searchPlaces } from "../../lib/geo.js";
import { stayNear } from "../../lib/optimize.js";
import { itemTitle, placePoint } from "../../lib/place.js";
import { cityPoint, itemPoint } from "../../lib/schedule.js";
import { roadLeg } from "../../lib/roads.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { PlaceRow } from "../place/PlaceCard.jsx";
import Sheet from "../ui/Sheet.jsx";

/** Места отсортированы от последней остановки дня: сначала то, куда действительно по пути. */
export default function AddStopSheet({ day, onClose }) {
    const lang = useLang();
    const { t } = lang;
    const { trip, notify } = useApp();
    const [query, setQuery] = useState("");
    const [custom, setCustom] = useState(null);

    const dayItems = trip.route.items.filter((it) => it.day === day && it.kind !== "stay");
    const last = dayItems.at(-1);
    const from = [...trip.route.items].filter((it) => it.day <= day).map(itemPoint).filter(Boolean).at(-1) ?? cityPoint(trip.route.start);

    const list = useMemo(
        () => searchPlaces(query, regions)
            .filter((p) => !trip.placeIds.has(p.id) && p.sameCity !== trip.route.start)
            .map((place) => ({ place, leg: roadLeg(from, placePoint(place)) }))
            .sort((a, b) => a.leg.min - b.leg.min),
        [query, trip.placeIds, from.coords.join()]
    );

    const add = (item) => {
        const before = trip.route;
        trip.addItem({ ...item, day });
        notify(t("added", { name: itemTitle(item, lang) }), { undo: () => trip.setRoute(before) });
        onClose();
    };

    const hasStay = trip.route.items.some((it) => it.day === day && it.kind === "stay");

    return (
        <Sheet open onClose={onClose} guard={Boolean(custom?.trim())} title={t("addStop")} hint={t("dayN", { n: day })}>
            <div className="grid grid-cols-3 gap-2">
                <button type="button" className="btn btn-plain flex-col gap-1 rounded-[18px] px-2 py-3 text-sm" onClick={() => add({ kind: "food", stay: 60 })}>
                    <Utensils size={20} aria-hidden="true" />{t("addFood")}
                </button>
                <button type="button" disabled={hasStay || !last} className="btn btn-plain flex-col gap-1 rounded-[18px] px-2 py-3 text-sm" onClick={() => add(stayNear(last))}>
                    <BedDouble size={20} aria-hidden="true" />{t("addStayQuick")}
                </button>
                <button type="button" aria-expanded={custom !== null} className="btn btn-plain flex-col gap-1 rounded-[18px] px-2 py-3 text-sm" onClick={() => setCustom((v) => (v === null ? "" : null))}>
                    <MapPin size={20} aria-hidden="true" />{t("addCustom")}
                </button>
            </div>
            {custom !== null && (
                <form
                    className="anim-fade mt-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (custom.trim()) add({ kind: "custom", title: custom.trim().slice(0, 120), stay: 30 });
                    }}
                >
                    <label className="mb-1 block text-sm font-medium text-ink-2" htmlFor="custom-name">{t("customName")}</label>
                    <div className="flex gap-2">
                        <input id="custom-name" autoFocus value={custom} maxLength={120} onChange={(e) => setCustom(e.target.value)} placeholder={t("customPlaceholder")} className="field min-w-0 flex-1 bg-surface-2 shadow-none" />
                        <button type="submit" disabled={!custom.trim()} aria-label={t("add")} className="btn btn-primary h-12 px-4"><Check size={20} /></button>
                    </div>
                    <p className="mt-1.5 text-sm text-muted">{t("customHint")}</p>
                </form>
            )}
            <div className="sticky top-0 z-10 mt-5 bg-surface pb-2">
                <h3 className="mb-2 text-base font-bold">{t("addPlace")}</h3>
                <label className="relative block">
                    <span className="sr-only">{t("searchLabel")}</span>
                    <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("searchPlaceholder")} className="field bg-surface-2 pl-11 shadow-none" />
                </label>
            </div>
            <ul className="-mx-2">
                {list.map(({ place, leg }) => (
                    <li key={place.id}><PlaceRow place={place} leg={leg} onClick={() => add({ kind: "place", placeId: place.id, stay: place.stay })} /></li>
                ))}
            </ul>
            {!list.length && <p className="py-6 text-center text-muted">{t("nothingFound")}</p>}
        </Sheet>
    );
}
