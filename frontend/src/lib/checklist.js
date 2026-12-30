import { placeById } from "../data/places.js";
import { itemPoint } from "./schedule.js";

/** Перед Саты стоит военный пост, у БАО рядом граница: без документа дальше не пустят. */
const NEED_ID = new Set(["kolsai", "kaindy", "big-almaty-lake"]);
const MOUNTAIN = new Set(["mountain", "ski", "lake", "canyon", "forest"]);

/**
 * Что сделать перед выездом. Список собирается из самой поездки: в городе вода и тёплая одежда ни к чему.
 * Возвращает ключи словаря по порядку важности.
 */
export function checklistFor(route, schedule) {
    const places = route.items.map((it) => placeById(it.placeId)).filter(Boolean);
    const has = (fn) => places.some(fn);
    const far = schedule.km > 120;
    const month = schedule.days[0]?.month;
    return [
        has((p) => NEED_ID.has(p.slug)) && "readyId",
        far && "readyFuel",
        far && "readyOffline",
        far && "readyWater",
        has((p) => p.kind === "desert") && "readyDesert",
        has((p) => MOUNTAIN.has(p.kind) && !p.city) && "readyWarm",
        has((p) => p.park) && "readyPark",
        route.items.some((it) => it.kind === "stay") && "readyStay",
        far && "readyCash",
        far && (month >= 11 || month <= 3) && "readyWinter",
        far && "readyTell",
    ].filter(Boolean);
}

/** К какой поездке относятся отметки: сменились места — список начинается заново. */
export const tripKey = (route) => [route.start, route.date ?? route.month ?? "", ...route.items.map((it) => it.placeId ?? it.kind)].join("-");

/** Точка дня для прогноза: первая остановка с координатами, иначе место выезда. */
export const dayPoint = (day) => day.rows.map((r) => itemPoint(r.item)).find(Boolean) ?? day.from;
