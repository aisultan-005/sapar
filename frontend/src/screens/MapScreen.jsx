import { useMemo, useRef, useState } from "react";
import { LocateFixed, Maximize, Minus, Plus, Route as RouteIcon, X } from "lucide-react";
import { Marker } from "react-leaflet";
import { Link, useSearchParams } from "react-router-dom";
import { cityById } from "../data/cities.js";
import { categories } from "../data/filters.js";
import { placeBySlug, places } from "../data/places.js";
import { useDesktop } from "../hooks/useMedia.js";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { clusterPlaces } from "../lib/cluster.js";
import { placeWarning, roadFrom, tripOrder, visiblePlaces } from "../lib/place.js";
import { itemPoint } from "../lib/schedule.js";
import { useApp } from "../state/AppState.jsx";
import { useShapes } from "../state/route.js";
import MapSheet from "../components/map/MapSheet.jsx";
import MapView, { RouteLines, RouteStops } from "../components/map/MapView.jsx";
import { clusterPin, mePin, placePin } from "../components/map/pins.jsx";
import { PlaceRow, RoadLine, WarningBadge } from "../components/place/PlaceCard.jsx";
import TripPreview from "../components/trip/TripPreview.jsx";
import Photo from "../components/ui/Photo.jsx";
import { Empty, Segmented } from "../components/ui/controls.jsx";
import { AddToRouteButton } from "../components/place/AddToRoute.jsx";

function SelectedCard({ place, onClose }) {
    const { t, L } = useLang();
    const { city } = useApp();
    const leg = roadFrom(city, place);
    return (
        <article className="anim-rise card absolute inset-x-3 bottom-3 z-[800] flex gap-3 p-3 sm:left-auto sm:right-4 sm:w-[400px]">
            <Link to={`/place/${place.slug}`} className="shrink-0" tabIndex={-1} aria-hidden="true">
                <Photo place={place} sizes="112px" className="h-full min-h-[124px] w-[104px] rounded-[16px]" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="pr-10 text-base font-bold leading-snug">{L(place.name)}</h2>
                <RoadLine leg={leg} className="mt-1" />
                <WarningBadge warning={placeWarning(place, leg.gapKm)} className="mt-1.5 self-start" />
                <div className="mt-auto flex gap-2 pt-3">
                    <Link to={`/place/${place.slug}`} className="btn btn-plain flex-1 px-3">{t("openPlace")}</Link>
                    <AddToRouteButton place={place} className="flex-1 px-3" compact />
                </div>
            </div>
            <button type="button" onClick={onClose} aria-label={t("close")} className="icon-btn absolute right-1.5 top-1.5 text-muted hover:text-ink">
                <X size={20} />
            </button>
        </article>
    );
}

export default function MapScreen() {
    const { t, tn, km, dur } = useLang();
    const { city, trip, notify } = useApp();
    const [params, setParams] = useSearchParams();
    const desktop = useDesktop();
    const map = useRef(null);
    const hasRoute = trip.route.items.length > 0;
    const mode = params.get("view") === "route" && hasRoute ? "route" : "places";
    const selected = placeBySlug(params.get("place"));
    const [cat, setCat] = useState(null);
    const [snap, setSnap] = useState("half");
    const [zoom, setZoom] = useState(5);
    const [me, setMe] = useState(null);
    useTitle(t("navMap"));

    const update = (next) => {
        const q = new URLSearchParams(params);
        for (const [k, v] of Object.entries(next)) v == null ? q.delete(k) : q.set(k, v);
        setParams(q, { replace: true });
    };
    const select = (place) => update({ place: place?.slug ?? null });

    const list = useMemo(() => {
        const base = visiblePlaces(places, city);
        return tripOrder(cat ? base.filter((p) => p.cats.includes(cat)) : base, city);
    }, [city, cat]);
    const groups = useMemo(() => {
        const list = places.filter((p) => (!cat || p.cats.includes(cat)) && p.id !== selected?.id);
        return clusterPlaces(list, zoom);
    }, [cat, zoom, selected]);
    const shapes = useShapes(trip.schedule, trip.route.start, trip.onRoads);

    const routePoints = useMemo(
        () => [cityById(trip.route.start).coords, ...trip.route.items.map(itemPoint).filter(Boolean).map((p) => p.coords)],
        [trip.route]
    );
    const [startPlace] = useState(selected);
    const points = mode === "route" ? routePoints : startPlace ? [startPlace.coords] : list.map((x) => x.place.coords);

    const locate = () => {
        if (!navigator.geolocation) return notify(t("cityLocateFail"));
        return navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const here = [coords.latitude, coords.longitude];
                setMe(here);
                map.current?.setView(here, 11);
            },
            () => notify(t("cityLocateFail")),
            { timeout: 10_000, maximumAge: 60_000 }
        );
    };

    // Сколько карты закрывает шторка: точки не должны прятаться под ней
    const below = desktop ? 70 : snap === "peek" ? 150 : 400;

    const modes = (
        <Segmented
            label={t("navMap")}
            value={mode}
            onChange={(v) => update({ view: v === "route" ? "route" : null, place: null })}
            options={[{ value: "places", label: t("mapPlaces") }, { value: "route", label: t("mapRoute") }]}
        />
    );
    const chips = mode === "places" && (
        <div className="rail pb-2 lg:!-mx-4 lg:!px-4" role="group" aria-label={t("places")}>
            <button type="button" className="chip bg-surface-2 shadow-none" aria-pressed={cat === null} onClick={() => setCat(null)}>{t("catAll")}</button>
            {categories.map((c) => (
                <button key={c.id} type="button" className="chip bg-surface-2 shadow-none" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
                    {t(c.labelKey)}
                </button>
            ))}
        </div>
    );
    const body = mode === "route" ? (
        <div className="px-2 pt-2">
            <p className="num mb-4 text-sm font-semibold text-ink-2">
                {tn("days", trip.schedule.days.length)} · {km(trip.schedule.km)} · {dur(trip.schedule.driveMin)} {t("onRoad")}
            </p>
            <TripPreview schedule={trip.schedule} start={trip.route.start} />
            <Link to="/route" className="btn btn-soft mt-5 w-full">{t("openRoute")}</Link>
        </div>
    ) : (
        <ul>
            {list.map(({ place, leg }) => (
                <li key={place.id}>
                    <PlaceRow
                        place={place}
                        leg={leg}
                        active={selected?.id === place.id}
                        onClick={() => {
                            select(place);
                            map.current?.setView(place.coords, Math.max(map.current.getZoom(), place.city ? 11 : 8));
                        }}
                    />
                </li>
            ))}
        </ul>
    );

    const tool = "icon-btn bg-surface text-ink shadow-e2 hover:bg-surface-2";

    return (
        <div className="map-screen relative flex overflow-hidden">
            <h1 className="sr-only">{t("navMap")}</h1>
            {desktop && (
                <aside className="flex w-[400px] shrink-0 flex-col border-r border-line bg-surface">
                    <div className="space-y-3 p-4 pb-1">{modes}{chips}</div>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-6">
                        {!hasRoute && mode === "route" ? <Empty icon={<RouteIcon size={30} />} title={t("routeEmpty")} hint={t("routeEmptyHint")} /> : body}
                    </div>
                </aside>
            )}
            <div className="absolute inset-0 lg:static lg:min-w-0 lg:flex-1">
                <MapView
                    points={points}
                    fitKey={`${mode}-${mode === "route" ? trip.route.items.map((i) => i.id).join() : `${cat}-${city}`}`}
                    padding={desktop ? [48, 48, 48, 48] : [48, 48, 400, 48]}
                    onZoom={setZoom}
                    onClick={() => selected && select(null)}
                    onMap={(m) => (map.current = m)}
                    attribution={desktop ? "bottomright" : "topleft"}
                >
                    {mode === "route" ? (
                        <>
                            <RouteLines shapes={shapes} />
                            <RouteStops schedule={trip.schedule} start={trip.route.start} onSelect={select} />
                        </>
                    ) : (
                        <>
                            {groups.map((g) =>
                                g.places.length === 1 ? (
                                    <PlacePin key={g.places[0].id} place={g.places[0]} onSelect={select} />
                                ) : (
                                    <GroupPin key={g.places.map((p) => p.id).join()} group={g} onOpen={(pts) => map.current?.fitBounds(pts, { paddingTopLeft: [70, 70], paddingBottomRight: [70, below], maxZoom: 13 })} />
                                )
                            )}
                            {selected && <PlacePin key={`on-${selected.id}`} place={selected} active onSelect={select} />}
                        </>
                    )}
                    {me && <Marker position={me} icon={mePin} alt={t("mapLocate")} keyboard={false} />}
                </MapView>
                <div className="absolute right-3 top-3 z-[600] flex flex-col gap-2 lg:right-4 lg:top-4">
                    <button type="button" className={tool} onClick={locate} aria-label={t("mapLocate")}><LocateFixed size={20} /></button>
                    <button type="button" className={`${tool} hidden lg:inline-flex`} onClick={() => map.current?.zoomIn()} aria-label={t("mapZoomIn")}><Plus size={20} /></button>
                    <button type="button" className={`${tool} hidden lg:inline-flex`} onClick={() => map.current?.zoomOut()} aria-label={t("mapZoomOut")}><Minus size={20} /></button>
                    <button
                        type="button"
                        className={tool}
                        aria-label={t("mapFit")}
                        onClick={() => map.current?.fitBounds(mode === "route" ? routePoints : list.map((x) => x.place.coords), { paddingTopLeft: [48, 48], paddingBottomRight: [48, below], maxZoom: 12 })}
                    >
                        <Maximize size={19} />
                    </button>
                </div>
            </div>
            {!desktop && (
                <MapSheet
                    snap={snap}
                    onSnap={setSnap}
                    hidden={Boolean(selected)}
                    header={<div className="space-y-3 px-4 pb-1">{hasRoute && modes}{chips}</div>}
                >
                    {body}
                </MapSheet>
            )}
            {selected && <SelectedCard key={selected.id} place={selected} onClose={() => select(null)} />}
        </div>
    );
}

function PlacePin({ place, active, onSelect }) {
    const { L } = useLang();
    const icon = useMemo(() => placePin(place.kind, active), [place.kind, active]);
    return (
        <Marker
            position={place.coords}
            icon={icon}
            alt={L(place.name)}
            title={L(place.name)}
            zIndexOffset={active ? 1000 : place.city ? 100 : 0}
            eventHandlers={{ click: () => onSelect(place) }}
        />
    );
}

/** Несколько мест рядом: по нажатию карта приближается так, чтобы их стало видно. */
function GroupPin({ group, onOpen }) {
    const { tn, L } = useLang();
    const icon = useMemo(() => clusterPin(group.places.length), [group.places.length]);
    const label = `${tn("places", group.places.length)}: ${group.places.map((p) => L(p.name)).join(", ")}`;
    return <Marker position={group.coords} icon={icon} alt={label} title={label} zIndexOffset={50} eventHandlers={{ click: () => onOpen(group.places.map((p) => p.coords)) }} />;
}
