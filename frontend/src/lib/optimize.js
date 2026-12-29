import { baseByKey, cityPoint, compactDays, DAY_START, groupByDay, itemPoint, LIMITS } from "./schedule.js";
import { roadLeg } from "./roads.js";
import { placeById } from "../data/places.js";
import { timeToMinutes } from "./time.js";

const legMin = (a, b) => (a && b ? roadLeg(a, b)?.min ?? 0 : 0);
const legKm = (a, b) => (a && b ? roadLeg(a, b)?.km ?? 0 : 0);

/**
 * Режем день на части: места переставляем, а обед едет вместе с местом, после которого стоит.
 * Начало дня до первого места (завтрак) и ночёвка в конце остаются на своих местах.
 */
function splitDay(items) {
    const head = [];
    const blocks = [];
    const tail = [];
    for (const it of items) {
        if (it.kind === "stay") tail.push(it);
        else if (it.kind === "food" && blocks.length === 0) head.push(it);
        else if (it.kind === "food") blocks.at(-1).push(it);
        else blocks.push([it]);
    }
    return { head, blocks, tail };
}

const blockPoint = (block) => itemPoint(block[0]);

function pathCost(from, order, to, metric) {
    let cost = 0;
    let pos = from;
    for (const b of order) {
        const p = blockPoint(b);
        if (!p) continue;
        cost += metric(pos, p);
        pos = p;
    }
    return cost + (to ? metric(pos, to) : 0);
}

/** До 7 мест перебираем все варианты, дальше — ближайший сосед и улучшение 2-opt. */
function bestOrder(from, blocks, to) {
    if (blocks.length < 2) return blocks;
    if (blocks.length <= 7) {
        let best = blocks;
        let bestCost = pathCost(from, blocks, to, legMin);
        const used = new Set();
        const walk = (path) => {
            if (path.length === blocks.length) {
                const c = pathCost(from, path, to, legMin);
                if (c < bestCost - 1) {
                    best = [...path];
                    bestCost = c;
                }
                return;
            }
            for (const b of blocks) {
                if (used.has(b)) continue;
                used.add(b);
                path.push(b);
                walk(path);
                path.pop();
                used.delete(b);
            }
        };
        walk([]);
        return best;
    }
    const left = [...blocks];
    const order = [];
    let pos = from;
    while (left.length) {
        left.sort((x, y) => legMin(pos, blockPoint(x)) - legMin(pos, blockPoint(y)));
        const next = left.shift();
        order.push(next);
        pos = blockPoint(next) ?? pos;
    }
    let improved = true;
    while (improved) {
        improved = false;
        for (let i = 0; i < order.length - 1; i++) {
            for (let j = i + 1; j < order.length; j++) {
                const cand = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)];
                if (pathCost(from, cand, to, legMin) < pathCost(from, order, to, legMin) - 1) {
                    order.splice(0, order.length, ...cand);
                    improved = true;
                }
            }
        }
    }
    return pathCost(from, order, to, legMin) < pathCost(from, blocks, to, legMin) ? order : blocks;
}

/** Переставляет места внутри каждого дня так, чтобы меньше быть за рулём. */
export function optimizeOrder(route) {
    const home = cityPoint(route.start);
    const groups = groupByDay(route.items);
    let pos = home;
    const total = { before: { km: 0, min: 0 }, after: { km: 0, min: 0 } };
    const items = groups.flatMap((g, gi) => {
        const day = g.items.map((x) => x.item);
        const { head, blocks, tail } = splitDay(day);
        const last = gi === groups.length - 1;
        const end = tail.length ? itemPoint(tail[0]) : last && route.returnHome !== false ? home : null;
        const from = head.map(itemPoint).filter(Boolean).at(-1) ?? pos;
        const order = bestOrder(from, blocks, end);
        for (const [name, list] of [["before", blocks], ["after", order]]) {
            total[name].km += pathCost(from, list, end, legKm);
            total[name].min += pathCost(from, list, end, legMin);
        }
        const result = [...head, ...order.flat(), ...tail];
        pos = result.map(itemPoint).filter(Boolean).at(-1) ?? pos;
        return result;
    });
    return {
        items,
        changed: items.some((it, i) => it.id !== route.items[i]?.id),
        savedKm: total.before.km - total.after.km,
        savedMin: total.before.min - total.after.min,
    };
}

/** Ночёвка рядом с местом: известный посёлок (для Кольсая и Каинды — Саты) или само место. */
export function stayNear(item) {
    const place = item?.placeId != null ? placeById(item.placeId) : null;
    if (place?.base && baseByKey(place.base.key)) return { kind: "stay", baseKey: place.base.key, stay: 0 };
    if (place) return { kind: "stay", nearId: place.id, coords: place.coords, stay: 0 };
    return { kind: "stay", stay: 0, ...(item?.coords ? { coords: item.coords } : {}) };
}

/** Набор мест → остановки: удобный порядок, дни и ночёвки. */
export function arrangePlaces(list, start, makeId) {
    const items = list.map((p) => ({ id: makeId(), day: 1, kind: "place", placeId: p.id, stay: p.stay }));
    return splitIntoDays({ start, items: optimizeOrder({ start, items }).items }, makeId);
}

/**
 * Раскладывает места по дням: день кончается до 20:30, между днями — ночёвки.
 * Порядок мест не меняется, старые ночёвки убираются и расставляются заново.
 */
export function splitIntoDays(route, makeId) {
    const home = cityPoint(route.start);
    const returnHome = route.returnHome !== false;
    const queue = compactDays(route.items).filter((it) => it.kind !== "stay");
    const out = [];
    let day = 1;
    let pos = home;
    let clock = timeToMinutes(route.dayStarts?.[1]) ?? timeToMinutes(DAY_START);
    let prev = null;
    let dayHasStops = false;

    const nextDay = () => {
        const stay = stayNear(prev);
        out.push({ ...stay, id: makeId(), day });
        pos = itemPoint(stay) ?? pos;
        day += 1;
        clock = timeToMinutes(route.dayStarts?.[day]) ?? timeToMinutes(DAY_START);
        dayHasStops = false;
    };

    for (const it of queue) {
        const p = itemPoint(it);
        let arrive = clock + (p ? legMin(pos, p) : 0);
        if (dayHasStops && it.kind !== "food" && arrive + (it.stay ?? 0) > LIMITS.dayEndMin) {
            nextDay();
            arrive = clock + (p ? legMin(pos, p) : 0);
        }
        out.push({ ...it, day });
        clock = arrive + (it.stay ?? 0);
        if (p) pos = p;
        prev = it.kind === "food" ? prev ?? it : it;
        dayHasStops = true;
    }
    if (returnHome && dayHasStops && clock + legMin(pos, home) > LIMITS.lateMin) {
        out.push({ ...stayNear(prev), id: makeId(), day });
    }
    return out;
}
