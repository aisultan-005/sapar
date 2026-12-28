import { places, placeById } from "../data/places.js";

/** Коэффициент «дорога длиннее прямой» для мест, которых нет в таблице дорог. */
export const ROAD_FACTOR = 1.3;

const toRad = (deg) => (deg * Math.PI) / 180;

/** Формула гаверсинуса — расстояние по прямой между двумя точками, км. */
export const haversineKm = ([lat1, lon1], [lat2, lon2]) => {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/** Проверяет, что координаты — пара чисел примерно в пределах Казахстана. */
export const isValidCoords = (c) =>
    Array.isArray(c) &&
    c.length === 2 &&
    Number.isFinite(c[0]) &&
    Number.isFinite(c[1]) &&
    c[0] >= 39 && c[0] <= 57 &&
    c[1] >= 45 && c[1] <= 89;

/** Приводит строку к виду для поиска: регистр, ё, казахские буквы и знаки не мешают. */
export const normalizeText = (s) =>
    String(s || "")
        .toLowerCase()
        .replace(/ё/g, "е")
        .replace(/[«»"'’“”().,:;!?—–-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const searchIndex = places.map((place) => ({
    place,
    names: [...Object.values(place.name), ...(place.aliases ?? [])].map(normalizeText),
}));

/** Ищет место каталога по id или по названию на любом из трёх языков. */
export const findLocation = ({ placeId, locId, title } = {}) => {
    const byId = placeById(placeId ?? locId ?? NaN);
    if (byId) return byId;
    const t = normalizeText(title);
    if (t.length < 4) return null;
    const exact = searchIndex.find(({ names }) => names.includes(t));
    if (exact) return exact.place;
    // «Озеро Каинды и окрестности» → Каинды. Сначала самые длинные совпадения.
    let best = null;
    for (const { place, names } of searchIndex) {
        for (const n of names) {
            if (n.length >= 5 && t.includes(n) && n.length > (best?.len ?? 0)) best = { place, len: n.length };
        }
    }
    return best?.place ?? null;
};

/** Поиск по каталогу для строки поиска: название, псевдоним, регион или подзаголовок. */
export const searchPlaces = (query, regions) => {
    const q = normalizeText(query);
    if (!q) return places;
    return searchIndex
        .map(({ place, names }) => {
            const starts = names.some((n) => n.startsWith(q));
            const inName = starts || names.some((n) => n.includes(q));
            const rest = [...Object.values(place.lead), ...Object.values(regions?.[place.region] ?? {})].map(normalizeText);
            const inRest = !inName && rest.some((n) => n.includes(q));
            return { place, score: starts ? 3 : inName ? 2 : inRest ? 1 : 0 };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.place);
};
