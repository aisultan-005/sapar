import { baseByKey } from "./schedule.js";
import { placeById } from "../data/places.js";
import { emptyRoute } from "./migrate.js";

/** Готовый маршрут → обычный маршрут пользователя. Город старта — из шаблона. */
export function routeFromTemplate(tpl, makeId) {
    const items = tpl.days.flatMap((stops, i) =>
        stops.map((s) => {
            const day = i + 1;
            if (typeof s === "number") {
                const place = placeById(s);
                return { id: makeId(), day, kind: "place", placeId: place.id, stay: place.stay };
            }
            if (s.base) return { id: makeId(), day, kind: "stay", stay: 0, baseKey: baseByKey(s.base).key };
            const near = placeById(s.near);
            return { id: makeId(), day, kind: "stay", stay: 0, nearId: near.id, coords: near.coords };
        })
    );
    return {
        ...emptyRoute(tpl.start),
        items,
        dayStarts: { ...tpl.dayStarts },
        returnHome: tpl.returnHome !== false,
        source: `template:${tpl.id}`,
    };
}
