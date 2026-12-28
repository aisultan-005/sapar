import { parkFees } from "../data/fees.js";
import { placeById } from "../data/places.js";
import { isWeekend } from "./time.js";

/**
 * Исходные цифры бюджета. Бензин — АИ-92 в Астане, 258–261 ₸ (Kazinform, 21.12.2026).
 * Расход, еда и ночёвка — отправная точка: у каждого своя, поэтому всё правится на экране.
 */
export const BUDGET_DEFAULTS = {
    people: 2,
    fuelPrice: 260,
    consumption: 9,
    foodPerDay: 6000,
    lodging: 25000,
    other: 0,
};

export const BUDGET_LIMITS = {
    people: [1, 8],
    fuelPrice: [0, 2000],
    consumption: [1, 40],
    foodPerDay: [0, 100000],
    lodging: [0, 500000],
    other: [0, 5000000],
};

const clamp = (v, [lo, hi], fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
};

export const cleanBudget = (raw = {}) =>
    Object.fromEntries(
        Object.entries(BUDGET_DEFAULTS).map(([k, def]) => [k, clamp(raw[k] ?? def, BUDGET_LIMITS[k], def)])
    );

/** Въезд в нацпарки: один раз в день за каждый парк, пассажиры входят в тариф машины. */
export function parkEntries(schedule, people) {
    const list = [];
    for (const d of schedule.days) {
        const seen = new Set();
        for (const { item } of d.rows) {
            const place = item.placeId != null ? placeById(item.placeId) : null;
            const fee = place?.park ? parkFees[place.park] : null;
            if (!fee || seen.has(place.park)) continue;
            seen.add(place.park);
            const amount = place.carClosed
                ? (fee.person ?? 0) * people
                : d.date && isWeekend(d.date) && fee.carWeekend
                    ? fee.carWeekend
                    : fee.car;
            list.push({ park: place.park, placeId: place.id, day: d.day, amount, onFoot: Boolean(place.carClosed) });
        }
    }
    return list;
}

export function tripBudget(schedule, raw) {
    const b = cleanBudget(raw);
    const parks = parkEntries(schedule, b.people);
    const fuel = Math.round((schedule.km / 100) * b.consumption * b.fuelPrice);
    const food = schedule.days.length * b.people * b.foodPerDay;
    const lodging = schedule.nights * b.lodging;
    const entry = parks.reduce((s, p) => s + p.amount, 0);
    const total = fuel + food + lodging + entry + b.other;
    return {
        inputs: b,
        parks,
        fuel,
        food,
        lodging,
        entry,
        other: b.other,
        total,
        perPerson: Math.round(total / b.people),
    };
}
