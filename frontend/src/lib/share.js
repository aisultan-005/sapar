import { cities, isCityId } from "../data/cities.js";
import { placeById } from "../data/places.js";
import { isValidCoords } from "./geo.js";
import { baseByKey, compactDays } from "./schedule.js";
import { isISODate, timeToMinutes } from "./time.js";

/**
 * Маршрут целиком помещается в ссылку: сервер и вход не нужны.
 * Данные лежат после «#», поэтому не попадают в журналы сервера.
 */
const VERSION = 1;
const KINDS = ["place", "food", "stay", "custom"];
export const MAX_ITEMS = 60;

const toBase64Url = (str) => {
    let bin = "";
    for (const b of new TextEncoder().encode(str)) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromBase64Url = (s) => {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

const trimEnd = (arr) => {
    const a = [...arr];
    while (a.length && (a.at(-1) === 0 || a.at(-1) === "")) a.pop();
    return a;
};

export function encodeRoute(route) {
    const items = route.items.map((it) =>
        trimEnd([
            it.day,
            KINDS.indexOf(it.kind),
            it.stay ?? 0,
            it.placeId ?? it.nearId ?? 0,
            it.baseKey ?? 0,
            it.title ?? "",
            it.coords && it.placeId == null && !it.baseKey ? it.coords.map((x) => Math.round(x * 1e4) / 1e4) : 0,
        ])
    );
    return toBase64Url(
        JSON.stringify([VERSION, route.start, route.returnHome === false ? 0 : 1, route.date ?? 0, route.title ?? 0, route.dayStarts ?? {}, items])
    );
}

const text = (v, max) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
const int = (v, lo, hi, def) => (Number.isInteger(v) && v >= lo && v <= hi ? v : def);

/** Приводит пункт из ссылки, хранилища или ответа AI к безопасному виду. null — пункт не разобрать. */
export function cleanItem(raw, id) {
    if (!raw || typeof raw !== "object") return null;
    const place = raw.placeId != null ? placeById(raw.placeId) : null;
    const kind = KINDS.includes(raw.kind) ? raw.kind : place ? "place" : "custom";
    const near = raw.nearId != null ? placeById(raw.nearId) : null;
    const baseKey = typeof raw.baseKey === "string" && baseByKey(raw.baseKey) ? raw.baseKey : undefined;
    const title = text(raw.title, 120);
    if (kind === "place" && !place) return null;
    if (kind === "custom" && !title) return null;
    const item = { id: String(id ?? raw.id), day: int(raw.day, 1, 30, 1), kind, stay: kind === "stay" ? 0 : int(raw.stay, 0, 24 * 60, 60) };
    if (place) item.placeId = place.id;
    if (near) item.nearId = near.id;
    if (baseKey) item.baseKey = baseKey;
    if (title && !place) item.title = title;
    const note = text(raw.note, 160);
    if (note) item.note = note;
    if (!place && !baseKey) {
        if (isValidCoords(raw.coords)) item.coords = raw.coords;
        else if (near) item.coords = near.coords;
    }
    return item;
}

export function cleanDayStarts(raw) {
    const out = {};
    if (raw && typeof raw === "object") {
        for (const [d, time] of Object.entries(raw)) {
            if (/^\d{1,2}$/.test(d) && timeToMinutes(time) != null) out[Number(d)] = time;
        }
    }
    return out;
}

/** Разбирает ссылку. Чужим данным не верим: всё неизвестное отбрасываем. null — ссылка повреждена. */
export function decodeRoute(encoded, makeId = (i) => `s${i}`) {
    try {
        const data = JSON.parse(fromBase64Url(String(encoded || "")));
        if (!Array.isArray(data) || data[0] !== VERSION || !Array.isArray(data[6])) return null;
        const [, start, returnHome, date, title, dayStarts, rows] = data;
        const items = rows
            .slice(0, MAX_ITEMS)
            .map((r, i) => {
                if (!Array.isArray(r)) return null;
                const [day, k, stay = 0, ref = 0, baseKey = 0, name = "", coords = 0] = r;
                const kind = KINDS[k];
                return cleanItem(
                    {
                        day, kind, stay, title: name, baseKey: baseKey || undefined, coords,
                        ...(kind === "place" ? { placeId: ref } : ref ? { nearId: ref } : {}),
                    },
                    makeId(i)
                );
            })
            .filter(Boolean);
        if (!items.length) return null;
        return {
            title: text(title, 80) ?? null,
            start: isCityId(start) ? start : cities[0].id,
            returnHome: returnHome !== 0,
            date: isISODate(date) ? date : null,
            dayStarts: cleanDayStarts(dayStarts),
            items: compactDays(items),
        };
    } catch {
        return null;
    }
}
