import { cityById } from "../data/cities.js";
import { places, placeById } from "../data/places.js";
import { isValidCoords } from "./geo.js";
import { roadLeg } from "./roads.js";
import { addDays, sunTimes, timeToMinutes } from "./time.js";

/**
 * Маршрут: {
 *   title, start: id города, returnHome, date: "ГГГГ-ММ-ДД"|null,
 *   dayStarts: { 1: "08:00" }, people,
 *   items: [{ id, day, kind: "place"|"food"|"stay"|"custom", placeId?, baseKey?, title?, note?, coords?, stay }]
 * }
 * Время прибытия нигде не хранится: оно всегда считается от выезда, дорог и остановок.
 */
export const DAY_START = "09:00";
export const LIMITS = {
    driveMin: 8 * 60,       // больше — день целиком за рулём
    lateMin: 22 * 60,       // позже — считаем поздним возвращением
    dayEndMin: 20 * 60 + 30, // до этого времени автоматическая раскладка заканчивает день
};

export const itemDay = (it) => (Number.isInteger(it?.day) && it.day > 0 ? it.day : 1);

/** Группирует пункты по дням, сохраняя порядок: [{ day, items: [{ item, index }] }]. */
export const groupByDay = (items = []) => {
    const groups = new Map();
    items.forEach((item, index) => {
        const day = itemDay(item);
        if (!groups.has(day)) groups.set(day, { day, items: [] });
        groups.get(day).items.push({ item, index });
    });
    return [...groups.values()].sort((a, b) => a.day - b.day);
};

/** Дни без пропусков и пункты в порядке дней: 1, 1, 3 → 1, 1, 2. */
export const compactDays = (items = []) =>
    groupByDay(items).flatMap((g, i) => g.items.map(({ item }) => (item.day === i + 1 ? item : { ...item, day: i + 1 })));

/** То же вместе со временем выезда: исчез первый день — второй сохраняет своё время. */
export const compactRoute = (items, dayStarts = {}) => {
    const starts = {};
    groupByDay(items).forEach((g, i) => {
        if (dayStarts[g.day]) starts[i + 1] = dayStarts[g.day];
    });
    // Время выезда домой после последней ночёвки: у этого дня нет своих остановок
    const lastDay = groupByDay(items).at(-1)?.day;
    const count = groupByDay(items).length;
    if (lastDay && dayStarts[lastDay + 1]) starts[count + 1] = dayStarts[lastDay + 1];
    return { items: compactDays(items), dayStarts: starts };
};

const bases = new Map(places.filter((p) => p.base).map((p) => [p.base.key, p.base]));
export const baseByKey = (key) => bases.get(key) ?? null;

export const cityPoint = (id) => {
    const c = cityById(id);
    return { key: `c:${c.id}`, coords: c.coords };
};

/** Где находится пункт. null — координат нет, считаем, что он там же, где предыдущий. */
export const itemPoint = (item) => {
    const place = item.placeId != null ? placeById(item.placeId) : null;
    if (place) return { key: `p:${place.id}`, coords: place.coords };
    const base = item.baseKey ? baseByKey(item.baseKey) : null;
    if (base) return { key: base.key, coords: base.coords };
    return isValidCoords(item.coords) ? { coords: item.coords } : null;
};

/** Вечер после заката. За полночь не считаем: там уже предупреждаем о слишком длинном дне. */
const isDark = (arrive, sun) => arrive > sun.sunset + 30 && arrive < 24 * 60;

const isSummer = (month) => month >= 4 && month <= 10;

function rowFlags({ item, index, leg, arrive, date, month, sun }) {
    const flags = [];
    const place = item.placeId != null ? placeById(item.placeId) : null;
    if (place?.shut) flags.push({ code: "shut", index, text: place.shut });
    if (place?.carClosed) flags.push({ code: "carClosed", index });
    if (place?.permit) flags.push({ code: "permit", index });
    if (leg?.gapKm > 0) flags.push({ code: place?.newRoad ? "newRoad" : place?.lift ? "lift" : "gap", index, km: leg.gapKm });
    if (place?.hours) {
        const [open, close] = place.hours[isSummer(month) ? "summer" : "winter"];
        if (arrive > timeToMinutes(close) - 30 || arrive < timeToMinutes(open) - 10) {
            flags.push({ code: "closed", index, open, close });
        }
    }
    if (sun && leg?.km > 30 && isDark(arrive, sun)) flags.push({ code: "dark", index, sunset: sun.sunset });
    if (date && place?.months && !place.months.includes(month)) flags.push({ code: "season", index });
    return flags;
}

/**
 * Считает маршрут по дням: когда выехать, когда приехать, сколько за рулём и на что обратить внимание.
 */
export function buildSchedule(route, { month: currentMonth = route.month ?? new Date().getMonth() + 1 } = {}) {
    const groups = groupByDay(route.items);
    const home = cityPoint(route.start);
    const returnHome = route.returnHome !== false;
    const days = [];
    let pos = home;

    const openDay = (day, i) => {
        const date = route.date ? addDays(route.date, i) : null;
        return {
            day,
            date,
            month: date ? Number(date.slice(5, 7)) : currentMonth,
            startMin: timeToMinutes(route.dayStarts?.[day]) ?? timeToMinutes(DAY_START),
            sun: date ? sunTimes(date, pos.coords) : null,
            from: pos,
            rows: [],
            back: null,
            driveMin: 0,
            driveKm: 0,
            flags: [],
        };
    };

    const goHome = (d, clock) => {
        const leg = roadLeg(pos, home);
        if (!leg || leg.km < 1) return clock;
        const arrive = clock + leg.min;
        d.back = { leg, depart: clock, arrive };
        d.driveMin += leg.min;
        d.driveKm += leg.km;
        if (d.sun && leg.km > 30 && isDark(arrive, d.sun)) {
            d.back.dark = d.sun.sunset;
        }
        return arrive;
    };

    groups.forEach((group, i) => {
        const d = openDay(group.day, i);
        const last = i === groups.length - 1;
        let clock = d.startMin;

        group.items.forEach(({ item, index }) => {
            const point = itemPoint(item);
            const leg = point ? roadLeg(pos, point) : null;
            const depart = clock;
            if (leg) {
                clock += leg.min;
                d.driveMin += leg.min;
                d.driveKm += leg.km;
            }
            const arrive = clock;
            const isStay = item.kind === "stay";
            if (!isStay) clock += item.stay ?? 0;
            d.rows.push({
                item,
                index,
                leg: leg && leg.km > 0 ? leg : null,
                depart,
                arrive,
                leave: isStay ? null : clock,
                flags: rowFlags({ item, index, leg, arrive, date: d.date, month: d.month, sun: d.sun }),
            });
            if (point) pos = point;
        });

        const endsWithStay = group.items.at(-1)?.item.kind === "stay";
        if (last && returnHome && !endsWithStay) clock = goHome(d, clock);
        d.endMin = clock;
        d.endsWithStay = endsWithStay;

        if (d.driveMin > LIMITS.driveMin) d.flags.push({ code: "longDrive", min: d.driveMin });
        if (d.endMin > LIMITS.lateMin) d.flags.push({ code: "late", min: d.endMin, home: Boolean(d.back) });
        if (!last && !endsWithStay) d.flags.push({ code: "noStay" });
        days.push(d);

        // Последняя ночёвка вдали от дома — дорога обратно занимает ещё один день.
        if (last && returnHome && endsWithStay) {
            const r = openDay(group.day + 1, i + 1);
            r.endMin = goHome(r, r.startMin);
            if (r.back) {
                r.endsWithStay = false;
                if (r.driveMin > LIMITS.driveMin) r.flags.push({ code: "longDrive", min: r.driveMin });
                if (r.endMin > LIMITS.lateMin) r.flags.push({ code: "late", min: r.endMin, home: true });
                days.push(r);
            }
        }
    });

    return {
        days,
        km: days.reduce((s, d) => s + d.driveKm, 0),
        driveMin: days.reduce((s, d) => s + d.driveMin, 0),
        nights: route.items.filter((it) => it.kind === "stay").length,
        exact: days.every((d) => [...d.rows, d.back].every((r) => !r?.leg || r.leg.exact)),
    };
}

/** Точки одного дня по порядку, без повторов подряд: для линии на карте и навигатора. */
export function dayPoints(day, home) {
    const pts = [day.from, ...day.rows.map((r) => itemPoint(r.item)), day.back ? home : null].filter(Boolean);
    return pts.filter((p, i) => i === 0 || p.coords.join() !== pts[i - 1].coords.join());
}
