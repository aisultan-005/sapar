import { DEFAULT_CITY, isCityId } from "../data/cities.js";
import { findLocation } from "./geo.js";
import { compactDays } from "./schedule.js";
import { cleanBudget } from "./budget.js";
import { cleanDayStarts, cleanItem } from "./share.js";
import { isISODate, parseDurationHours, timeToMinutes } from "./time.js";

export const STORAGE_VERSION = 3;

export const emptyRoute = (start = DEFAULT_CITY) => ({
    title: null,
    start: isCityId(start) ? start : DEFAULT_CITY,
    returnHome: true,
    date: null,
    month: null, // когда едут, если точной даты ещё нет
    dayStarts: {},
    items: [],
    budget: cleanBudget(),
    source: null,
});

/** Прошлая версия сама сохраняла всем показательный маршрут. Нетронутый — не считаем маршрутом человека. */
const DEMO_V2 = ["Завтрак в Kaganat", "Чарынский каньон", "Обед у реки Чарын", "Кольсайские озёра", "Юрточный лагерь"];
const isDemo = (data) => !data.title && data.items.length === DEMO_V2.length && data.items.every((it, i) => it?.title === DEMO_V2[i]);

/** Маршрут прошлой версии: время и длительность строками, места — по locId или названию. */
function fromV2(data, makeId) {
    const dayStarts = {};
    const items = data.items
        .map((it) => {
            const day = Number.isInteger(it?.day) && it.day > 0 ? it.day : 1;
            if (!dayStarts[day] && timeToMinutes(it?.time) != null) dayStarts[day] = it.time.padStart(5, "0");
            const kind = it?.icon === "food" ? "food" : it?.icon === "stay" ? "stay" : null;
            const place = kind ? null : findLocation({ locId: it?.locId, title: it?.title });
            return cleanItem(
                {
                    day,
                    kind: kind ?? (place ? "place" : "custom"),
                    placeId: place?.id,
                    title: it?.title,
                    note: it?.subtitle,
                    coords: it?.coords,
                    stay: Math.round(parseDurationHours(it?.duration) * 60) || (place?.stay ?? 60),
                },
                makeId()
            );
        })
        .filter(Boolean);
    return { ...emptyRoute("almaty"), title: typeof data.title === "string" ? data.title : null, dayStarts, items: compactDays(items) };
}

/** Читает сохранённый маршрут любой версии. null — сохранять было нечего или данные повреждены. */
export function readRoute(raw, makeId) {
    let data;
    try {
        data = JSON.parse(raw);
    } catch {
        return null;
    }
    if (!data || !Array.isArray(data.items)) return null;
    if (data.v === 2) return isDemo(data) ? null : fromV2(data, makeId);
    if (data.v !== STORAGE_VERSION) return null;
    return {
        ...emptyRoute(data.start),
        title: typeof data.title === "string" ? data.title.slice(0, 80) : null,
        returnHome: data.returnHome !== false,
        date: isISODate(data.date) ? data.date : null,
        month: Number.isInteger(data.month) && data.month >= 1 && data.month <= 12 ? data.month : null,
        dayStarts: cleanDayStarts(data.dayStarts),
        items: compactDays(data.items.map((it) => cleanItem(it, it?.id ?? makeId())).filter(Boolean)),
        budget: cleanBudget(data.budget),
        source: typeof data.source === "string" ? data.source : null,
    };
}
