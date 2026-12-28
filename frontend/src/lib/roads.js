import { roadKeys, roadKm, roadMin, roadGap } from "../data/roads.js";
import { cities } from "../data/cities.js";
import { places } from "../data/places.js";
import { haversineKm, isValidCoords, ROAD_FACTOR } from "./geo.js";
import { legMinutes } from "./retime.js";

/**
 * Точка маршрута: { key?, coords }. key — «c:astana», «p:5» или «b:saty»: такие точки есть
 * в таблице дорог, поэтому время в пути известно сразу и без интернета.
 */
const index = new Map(roadKeys.map((k, i) => [k, i]));

const knownPoints = [
    ...cities.map((c) => ({ key: `c:${c.id}`, coords: c.coords })),
    ...places.map((p) => ({ key: `p:${p.id}`, coords: p.coords })),
    ...places.filter((p) => p.base).map((p) => ({ key: p.base.key, coords: p.base.coords })),
].filter((p) => index.has(p.key));

const SNAP_KM = 2.5;
/** По бездорожью и пешком от конца дороги считаем осторожно. */
const GAP_KMH = 15;

/** Ключ точки в таблице дорог: свой или ближайшей известной точки в радиусе 2,5 км. */
export function resolveKey(point) {
    if (!point) return null;
    if (point.key && index.has(point.key)) return point.key;
    if (!isValidCoords(point.coords)) return null;
    let best = null;
    for (const p of knownPoints) {
        const d = haversineKm(point.coords, p.coords);
        if (d <= SNAP_KM && d < (best?.d ?? Infinity)) best = { key: p.key, d };
    }
    return best?.key ?? null;
}

const pairKey = (a, b) => `${a.coords.map((x) => x.toFixed(4))}|${b.coords.map((x) => x.toFixed(4))}`;

/** Точные отрезки, которые уже спросили у OSRM для своих точек пользователя. */
const live = new Map();
export const rememberLeg = (a, b, leg) => live.set(pairKey(a, b), leg);

const estimateSpeed = (km) => (km < 30 ? 35 : km < 150 ? 60 : 75);

/**
 * Дорога между двумя точками.
 * exact=false — оценка по прямой: точки нет в таблице, а интернета или ответа OSRM ещё не было.
 * gapKm — сколько до точки от последней дороги на карте.
 */
export function roadLeg(a, b) {
    if (!a || !b || !isValidCoords(a.coords) || !isValidCoords(b.coords)) return null;
    const ka = resolveKey(a);
    const kb = resolveKey(b);
    const same = ka && ka === kb;
    if (same || haversineKm(a.coords, b.coords) < 0.3) return { km: 0, min: 0, gapKm: 0, exact: true };

    const gapA = roadGap[ka] ?? 0;
    const gapKm = roadGap[kb] ?? 0;
    const gapMin = Math.round(((gapA + gapKm) / GAP_KMH) * 60);

    if (ka && kb) {
        const km = roadKm[index.get(ka)][index.get(kb)];
        const min = roadMin[index.get(ka)][index.get(kb)];
        if (km >= 0) return { km: Math.round(km + gapA + gapKm), min: min + gapMin, gapKm, exact: true };
    }
    const known = live.get(pairKey(a, b));
    if (known) return { ...known, exact: true };

    const km = Math.max(1, Math.round(haversineKm(a.coords, b.coords) * ROAD_FACTOR));
    return { km, min: Math.max(3, Math.round((km / estimateSpeed(km)) * 60)), gapKm: 0, exact: false };
}

// ─── Живой запрос к OSRM: линия дороги для карты и точные отрезки для своих точек ───

const OSRM = (import.meta.env?.VITE_OSRM_URL || "https://router.project-osrm.org").replace(/\/$/, "");
const SHAPES_KEY = "sapar_shapes_v1";
const MAX_SHAPES = 24;

const shapeKey = (points) => points.map((p) => p.coords.map((x) => x.toFixed(4)).join(",")).join(";");

const shapes = new Map();
try {
    for (const [k, v] of JSON.parse(localStorage.getItem(SHAPES_KEY) || "[]")) shapes.set(k, v);
} catch {
    /* нет хранилища (тесты, приватный режим) — работаем без кеша */
}

const saveShapes = () => {
    try {
        localStorage.setItem(SHAPES_KEY, JSON.stringify([...shapes].slice(-MAX_SHAPES)));
    } catch {
        /* места нет — линия просто загрузится заново */
    }
};

export const cachedShape = (points) => shapes.get(shapeKey(points)) ?? null;

let queue = Promise.resolve();
/** Публичный OSRM просит не чаще запроса в секунду — выстраиваем очередь. */
const enqueue = (job) => {
    const run = queue.then(job, job);
    queue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1100)));
    return run;
};

/** Линия дороги через точки дня: [[lat, lon], …]. Без сети — ошибка, рисуем прямые. */
export function fetchShape(points, signal) {
    const key = shapeKey(points);
    if (shapes.has(key)) return Promise.resolve(shapes.get(key));
    return enqueue(async () => {
        if (shapes.has(key)) return shapes.get(key);
        const path = points.map((p) => `${p.coords[1]},${p.coords[0]}`).join(";");
        // Время по участкам нужно только для своих точек: остальные уже есть в таблице
        const detail = points.every(resolveKey) ? "" : "&annotations=duration,distance";
        const res = await fetch(`${OSRM}/route/v1/driving/${path}?overview=simplified&geometries=geojson${detail}`, { signal });
        const data = await res.json();
        const route = data.routes?.[0];
        if (data.code !== "Ok" || !route) throw new Error(data.code || "OSRM");
        const line = route.geometry.coordinates.map(([lon, lat]) => [+lat.toFixed(4), +lon.toFixed(4)]);
        route.legs.forEach((leg, i) => {
            const a = points[i];
            const b = points[i + 1];
            if (!resolveKey(a) || !resolveKey(b)) {
                rememberLeg(a, b, {
                    km: Math.round(leg.distance / 1000),
                    min: Math.round(legMinutes(leg)),
                    gapKm: data.waypoints[i + 1].distance > 700 ? Math.round(data.waypoints[i + 1].distance / 100) / 10 : 0,
                });
            }
        });
        shapes.set(key, line);
        saveShapes();
        return line;
    });
}
