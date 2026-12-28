import { useCallback, useEffect, useMemo, useState } from "react";
import { useStored } from "../hooks/useStored.js";
import { emptyRoute, readRoute, STORAGE_VERSION } from "../lib/migrate.js";
import { buildSchedule, cityPoint, compactRoute, dayPoints, itemDay } from "../lib/schedule.js";
import { tripBudget } from "../lib/budget.js";
import { cachedShape, fetchShape } from "../lib/roads.js";

const STORAGE_KEY = "sapar_itinerary";

let seq = 0;
export const newId = () => `${Date.now().toString(36)}${(seq++).toString(36)}`;

const write = (route) => JSON.stringify({ v: STORAGE_VERSION, ...route });

/** Куда попадёт новая остановка: после ночёвки начинается следующий день. */
export const nextDayFor = (items) => {
    const last = items.at(-1);
    return last ? itemDay(last) + (last.kind === "stay" ? 1 : 0) : 1;
};

/** Вставляем пункт в конец дня, но до ночёвки. */
function insertIntoDay(items, item) {
    const day = item.day;
    let at = items.length;
    for (let i = 0; i < items.length; i++) {
        if (itemDay(items[i]) > day || (itemDay(items[i]) === day && items[i].kind === "stay" && item.kind !== "stay")) {
            at = i;
            break;
        }
    }
    return [...items.slice(0, at), item, ...items.slice(at)];
}

export function useRoute(city) {
    const [route, setRoute] = useStored(STORAGE_KEY, (raw) => readRoute(raw, newId) ?? emptyRoute(city), write);
    const [roadsVersion, setRoadsVersion] = useState(0);

    const patch = useCallback(
        (change) => setRoute((r) => ({ ...r, ...(typeof change === "function" ? change(r) : change) })),
        [setRoute]
    );
    const setItems = useCallback((fn) => patch((r) => compactRoute(fn(r.items), r.dayStarts)), [patch]);

    const actions = useMemo(
        () => ({
            setRoute,
            patch,
            setItems,
            /** Пустой маршрут начинается из города, выбранного на главной. */
            addItem: (item, startCity) =>
                patch((r) => ({
                    ...(r.items.length === 0 ? { ...emptyRoute(startCity), budget: r.budget } : {}),
                    ...compactRoute(insertIntoDay(r.items, { id: newId(), ...item, day: item.day ?? nextDayFor(r.items) }), r.dayStarts),
                })),
            removeItem: (id) => setItems((items) => items.filter((it) => it.id !== id)),
            updateItem: (id, change) => setItems((items) => items.map((it) => (it.id === id ? { ...it, ...change } : it))),
            moveToDay: (id, day) =>
                setItems((items) => {
                    const item = items.find((it) => it.id === id);
                    return insertIntoDay(items.filter((it) => it.id !== id), { ...item, day });
                }),
            setDayStart: (day, time) => patch((r) => ({ dayStarts: { ...r.dayStarts, [day]: time } })),
            setBudget: (change) => patch((r) => ({ budget: { ...r.budget, ...change } })),
        }),
        [setRoute, patch, setItems]
    );

    // roadsVersion: пришли точные дороги для своих точек — пересчитываем время
    const schedule = useMemo(() => buildSchedule(route), [route, roadsVersion]);
    const budget = useMemo(() => tripBudget(schedule, route.budget), [schedule, route.budget]);
    const placeIds = useMemo(() => new Set(route.items.map((it) => it.placeId).filter((x) => x != null)), [route.items]);
    const onRoads = useCallback(() => setRoadsVersion((v) => v + 1), []);

    return { route, schedule, budget, placeIds, onRoads, ...actions };
}

/**
 * Линии дорог для карты по дням. Пока OSRM не ответил или нет интернета — прямые отрезки:
 * они рисуются пунктиром, чтобы не выдавать их за дорогу.
 */
export function useShapes(schedule, start, onRoads) {
    const [, redraw] = useState(0);
    const days = useMemo(() => {
        const home = cityPoint(start);
        return schedule.days.map((d) => ({ day: d.day, points: dayPoints(d, home) })).filter((d) => d.points.length > 1);
    }, [schedule, start]);
    const key = days.map((d) => d.points.map((p) => p.coords.join()).join(";")).join("|");

    useEffect(() => {
        const missing = days.filter((d) => !cachedShape(d.points));
        if (!missing.length || !navigator.onLine) return undefined;
        const ctrl = new AbortController();
        // Ждём, пока человек закончит менять маршрут, чтобы не спрашивать дорогу на каждый клик
        const timer = setTimeout(() => {
            for (const d of missing) {
                fetchShape(d.points, ctrl.signal)
                    .then(() => {
                        if (ctrl.signal.aborted) return;
                        redraw((n) => n + 1);
                        onRoads?.();
                    })
                    .catch(() => {
                        /* останутся прямые линии, время в пути уже есть в таблице */
                    });
            }
        }, 600);
        return () => {
            clearTimeout(timer);
            ctrl.abort();
        };
    }, [key, onRoads]);

    return days.map((d) => {
        const line = cachedShape(d.points);
        return { day: d.day, line: line ?? d.points.map((p) => p.coords), exact: Boolean(line) };
    });
}
