import { Fragment, useEffect, useRef, useState } from "react";
import { AttributionControl, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { cityById } from "../../data/cities.js";
import { placeById } from "../../data/places.js";
import { itemPoint } from "../../lib/schedule.js";
import { itemTitle } from "../../lib/place.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { homePin, kindPin, stopPin } from "./pins.jsx";

const KZ_BOUNDS = [[40.6, 46.5], [55.4, 87.3]];

/** Показывает точки целиком. Меняется key — карта переезжает, иначе не мешаем человеку двигать её. */
function Fit({ points, fitKey, padding = [48, 48, 48, 48] }) {
    const map = useMap();
    useEffect(() => {
        const [top, right, bottom, left] = padding;
        const opts = { paddingTopLeft: [left, top], paddingBottomRight: [right, bottom], maxZoom: 12, animate: false };
        // Одна точка: ставим её в середину видимой части, а не под шторку
        if (points.length === 1) map.setView(map.unproject(map.project(points[0], 10).add([(right - left) / 2, (bottom - top) / 2]), 10), 10, { animate: false });
        else map.fitBounds(points.length ? points : KZ_BOUNDS, opts);
    }, [map, fitKey]);
    return null;
}

/** Leaflet не замечает смену размера контейнера сам. */
function Resize() {
    const map = useMap();
    useEffect(() => {
        const ro = new ResizeObserver(() => map.invalidateSize({ pan: false }));
        ro.observe(map.getContainer());
        return () => ro.disconnect();
    }, [map]);
    return null;
}

function Events({ onZoom, onClick }) {
    const map = useMapEvents({
        zoomend: () => onZoom?.(map.getZoom()),
        click: () => onClick?.(),
    });
    useEffect(() => onZoom?.(map.getZoom()), [map]);
    return null;
}

/** Нить маршрута. Пунктир — дорога ещё не пришла, линия условная. */
export function RouteLines({ shapes }) {
    return shapes.map((s) => (
        <Fragment key={`${s.day}-${s.exact}-${s.line.length}`}>
            {/* className Leaflet читает только при создании линии: через pathOptions он в сборке теряется */}
            <Polyline positions={s.line} className="route-case" weight={9} interactive={false} />
            <Polyline positions={s.line} className="route-line" weight={4} interactive={false} dashArray={s.exact ? null : "2 10"} />
        </Fragment>
    ));
}

/** Остановки по порядку. Ночёвка в той же точке, что и место, отдельной меткой не рисуется. */
export function RouteStops({ schedule, start, onSelect }) {
    const lang = useLang();
    const stops = [];
    let n = 0;
    for (const d of schedule.days) {
        for (const { item } of d.rows) {
            const point = itemPoint(item);
            if (!point || stops.at(-1)?.coords.join() === point.coords.join()) continue;
            const numbered = item.kind === "place" || item.kind === "custom";
            if (numbered) n += 1;
            stops.push({ item, coords: point.coords, icon: numbered ? stopPin(n) : kindPin(item.kind), label: `${numbered ? `${n}. ` : ""}${itemTitle(item, lang)}` });
        }
    }
    const city = cityById(start);
    return (
        <>
            <Marker position={city.coords} icon={homePin} alt={lang.L(city.name)} title={lang.L(city.name)} keyboard={false} />
            {stops.map((s) => (
                <Marker
                    key={s.item.id}
                    position={s.coords}
                    icon={s.icon}
                    alt={s.label}
                    title={s.label}
                    zIndexOffset={500}
                    eventHandlers={onSelect && s.item.placeId != null ? { click: () => onSelect(placeById(s.item.placeId)) } : undefined}
                />
            ))}
        </>
    );
}

export default function MapView({ points = [], fitKey = "", padding, interactive = true, onZoom, onClick, onMap, attribution = "bottomright", children, className = "" }) {
    const { t } = useLang();
    const [tilesFailed, setTilesFailed] = useState(false);
    const loaded = useRef(false);
    const lock = interactive
        ? {}
        : { dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false };

    return (
        <div className={`relative isolate h-full w-full ${className}`}>
            <MapContainer
                ref={onMap}
                center={[48, 67]}
                zoom={5}
                minZoom={4}
                maxZoom={17}
                zoomSnap={0.5}
                zoomControl={false}
                attributionControl={false}
                className="h-full w-full"
                {...lock}
            >
                <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    eventHandlers={{
                        tileload: () => {
                            loaded.current = true;
                            setTilesFailed(false);
                        },
                        tileerror: () => !loaded.current && setTilesFailed(true),
                    }}
                />
                <AttributionControl position={attribution} prefix={false} />
                <Resize />
                <Fit points={points} fitKey={fitKey} padding={padding} />
                <Events onZoom={onZoom} onClick={onClick} />
                {children}
            </MapContainer>
            {tilesFailed && (
                <p className="pointer-events-none absolute inset-x-0 top-1/2 z-[500] text-center text-sm font-medium text-muted">{t("mapNoTiles")}</p>
            )}
        </div>
    );
}
