import { parkFees } from "../data/fees.js";
import { cityById } from "../data/cities.js";
import { inSeason, placeById, places } from "../data/places.js";
import { templateById } from "../data/templates.js";
import { baseByKey, cityPoint } from "./schedule.js";
import { roadLeg } from "./roads.js";

export const placePoint = (p) => ({ key: `p:${p.id}`, coords: p.coords });

/** Дорога от города до места: { km, min, gapKm }. */
export const roadFrom = (cityId, place) => roadLeg(cityPoint(cityId), placePoint(place));

/** Город, в котором живёт человек, самому себе не показываем как направление. */
export const visiblePlaces = (list, cityId) => list.filter((p) => p.sameCity !== cityId);

export const byRoad = (list, cityId) =>
    list
        .map((place) => ({ place, leg: roadFrom(cityId, place) }))
        .sort((a, b) => a.leg.min - b.leg.min);

/** Порядок для поездки: сначала места за городом от ближних к дальним, потом свой город. */
export const tripOrder = (list, cityId) => {
    const sorted = byRoad(list, cityId);
    return [...sorted.filter((x) => x.place.city !== cityId), ...sorted.filter((x) => x.place.city === cityId)];
};

/** Дальше этого за один день не съездить. */
const NEAR_MIN = 6 * 60;

/** Сначала то, что хорошо в этом месяце и не за сутки пути. Порядок внутри половин не меняется. */
export function seasonFirst(list, month) {
    const now = ({ place, leg }) => inSeason(place, month) && !place.shut && leg.min <= NEAR_MIN;
    return [...list.filter(now), ...list.filter((x) => !now(x))];
}

/** Месяцы, когда хороши все места поездки. null — круглый год. */
export function commonMonths(ids) {
    const lists = ids.map((id) => placeById(id)?.months).filter(Boolean);
    return lists.length ? lists.reduce((a, b) => a.filter((m) => b.includes(m))) : null;
}

/** Ближайшие по дороге места, куда логично заехать заодно. */
export function nearbyPlaces(place, limit = 4) {
    const from = placePoint(place);
    return places
        .filter((p) => p.id !== place.id && !p.shut && !(place.city && p.sameCity === place.city))
        .map((p) => ({ place: p, leg: roadLeg(from, placePoint(p)) }))
        .filter(({ leg }) => leg.min <= 4 * 60)
        .sort((a, b) => a.leg.min - b.leg.min)
        .slice(0, limit);
}

/** Главное ограничение места — одна метка на карточке. */
export function placeWarning(place, gapKm = 0) {
    if (place.shut) return { key: "badgeShut", tone: "bad" };
    if (place.carClosed) return { key: "badgeClosed", tone: "bad" };
    if (place.permit) return { key: "badgePermit", tone: "warn" };
    if (gapKm >= 2 && !place.newRoad && !place.lift) return { key: "badgeOffroad", tone: "warn" };
    return null;
}

export const placeFee = (place) => {
    const fee = place.park ? parkFees[place.park] : null;
    if (!fee) return null;
    return place.carClosed ? { amount: fee.person, per: "entryWalk" } : { amount: fee.car, max: fee.carWeekend, per: "entryCar" };
};

/** Название остановки на языке интерфейса. */
export function itemTitle(item, { t, L }) {
    const place = item.placeId != null ? placeById(item.placeId) : null;
    if (place) return L(place.name);
    if (item.kind === "stay") {
        const base = item.baseKey ? baseByKey(item.baseKey) : null;
        if (base) return t("stayAt", { name: L(base.name) });
        if (item.title) return item.title;
        const near = item.nearId != null ? placeById(item.nearId) : null;
        return near ? t("stayNear", { name: L(near.name) }) : t("stay");
    }
    return item.title || t(item.kind === "food" ? "food" : "addCustom");
}

/** Имя маршрута: своё, от готового маршрута (на языке интерфейса) или «Маршрут из Астаны». */
export function routeName(route, { t, L }) {
    if (route.title) return route.title;
    const tpl = route.source?.startsWith("template:") ? templateById(route.source.slice(9)) : null;
    return tpl ? L(tpl.title) : t("untitled", { from: L(cityById(route.start).from) });
}
