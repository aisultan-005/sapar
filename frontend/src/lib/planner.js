import { places } from "../data/places.js";
import { findLocation, isValidCoords } from "./geo.js";
import { buildSchedule, cityPoint, DAY_START, itemPoint, LIMITS } from "./schedule.js";
import { stayNear } from "./optimize.js";
import { roadLeg } from "./roads.js";
import { cleanItem } from "./share.js";
import { parseDurationHours, timeToMinutes } from "./time.js";

/** Интересы: value уходит на сервер (он понимает русские теги), cat — категория каталога. */
export const INTERESTS = [
    { value: "Природа", cat: "nature", labelKey: "tagNature" },
    { value: "Горы", cat: "mountains", labelKey: "tagMountains" },
    { value: "Озёра", cat: "lakes", labelKey: "tagLakes" },
    { value: "История", cat: "history", labelKey: "tagHistory" },
    { value: "Культура", cat: "culture", labelKey: "tagCulture" },
    { value: "Еда", cat: "food", labelKey: "tagFood" },
];

const MAX_LEG_MIN = 6 * 60; // дальше за один перегон не везём
const MAX_PER_DAY = 4;

const placePoint = (p) => ({ key: `p:${p.id}`, coords: p.coords });
/** Туда можно просто приехать: не на ремонте, дорога открыта, пропуск не нужен. */
const isOpen = (p) => !p.shut && !p.carClosed && !p.permit;
const drive = (a, b) => roadLeg(a, b)?.min ?? Infinity;

/** Один вариант плана: первым едем в first, дальше каждый раз к ближайшему подходящему месту. */
function draft({ first, pool, home, days, match }) {
    const used = new Set();
    const items = [];
    const perDay = [];
    let pos = home;
    let driveMin = 0;
    let score = 0;

    for (let day = 1; day <= days; day++) {
        const last = day === days;
        let clock = timeToMinutes(DAY_START);
        let today = 0;
        let prev = null;
        while (perDay[day - 1] === undefined || perDay[day - 1] < MAX_PER_DAY) {
            const forced = day === 1 && !prev ? first : null;
            const next = (forced ? [forced] : pool)
                .filter((p) => !used.has(p.id))
                .map((p) => ({ p, leg: drive(pos, placePoint(p)), back: drive(placePoint(p), home) }))
                .filter(({ p, leg, back }) => {
                    if (leg > (prev ? 3 * 60 : MAX_LEG_MIN)) return false;
                    const leave = clock + leg + p.stay;
                    if (last) return leave + back <= LIMITS.dayEndMin + 60 && today + leg + back <= LIMITS.driveMin;
                    // С каждым днём нельзя уезжать дальше, чем получится вернуться.
                    return leave <= LIMITS.dayEndMin && today + leg <= LIMITS.driveMin && back <= (days - day) * MAX_LEG_MIN;
                })
                .sort((a, b) => a.leg - 25 * match(a.p) - (b.leg - 25 * match(b.p)))[0];
            if (!next) break;
            used.add(next.p.id);
            items.push({ day, kind: "place", placeId: next.p.id, stay: next.p.stay });
            clock += next.leg + next.p.stay;
            today += next.leg;
            score += 10 + 3 * (match(next.p) - 1);
            pos = placePoint(next.p);
            prev = items.at(-1);
            perDay[day - 1] = (perDay[day - 1] ?? 0) + 1;
        }
        driveMin += today;
        if (!prev) break;
        if (last) {
            driveMin += drive(pos, home);
        } else {
            const stay = stayNear(prev);
            items.push({ ...stay, day });
            pos = itemPoint(stay) ?? pos;
        }
    }
    if (!items.length) return null;

    // Последняя ночёвка нужна, только если вернуться в тот же день слишком долго.
    let usedDays = items.at(-1).day;
    if (items.at(-1).kind === "stay") {
        const day = items.filter((it) => it.day === usedDays && it.kind === "place").map((it) => places.find((p) => p.id === it.placeId));
        let from = home;
        const before = items.filter((it) => it.day < usedDays).at(-1);
        if (before) from = itemPoint(before) ?? home;
        let clock = timeToMinutes(DAY_START);
        let wheel = 0;
        for (const p of day) {
            const leg = drive(from, placePoint(p));
            clock += leg + p.stay;
            wheel += leg;
            from = placePoint(p);
        }
        const back = drive(from, home);
        driveMin += back;
        if (clock + back <= LIMITS.dayEndMin && wheel + back <= LIMITS.driveMin) items.pop();
        else usedDays += 1;
    }
    return { items, usedDays, score: score - (driveMin / 60) * 1.5 - (days - usedDays) * 5 };
}

/**
 * Подбор маршрута по каталогу — работает без сервера и без интернета.
 * Пробуем начать с каждого подходящего места и берём лучший вариант:
 * больше мест по интересам, меньше часов за рулём, заняты все дни.
 * Возвращает { items, days }: days может быть меньше запрошенного, если мест рядом мало.
 * Если за столько дней не успеть ничего — пустой список и needDays: сколько дней хватит.
 */
export function planLocally(request, makeId) {
    const best = findPlan(request);
    if (best) return { items: best.items.map((it) => ({ ...it, id: makeId() })), days: best.usedDays };
    let needDays = null;
    for (let d = request.days + 1; d <= Math.max(3, request.days + 1) && !needDays; d++) {
        if (findPlan({ ...request, days: d })) needDays = d;
    }
    return { items: [], days: 0, needDays };
}

function findPlan({ start, days, interests }) {
    const cats = new Set(INTERESTS.filter((i) => interests.includes(i.value)).map((i) => i.cat));
    const match = (p) => p.cats.filter((c) => cats.has(c)).length;
    const home = cityPoint(start);
    const suits = places.filter((p) => p.sameCity !== start && isOpen(p) && (cats.size === 0 || match(p) > 0));
    // Из дома на несколько дней едут за город: места внутри своего города оставляем для однодневных поездок.
    const outside = days > 1 ? suits.filter((p) => p.city !== start) : suits;

    let best = null;
    for (const pool of [outside, suits]) {
        for (const first of pool) {
            const plan = draft({ first, pool, home, days, match });
            if (plan && plan.score > (best?.score ?? -Infinity)) best = plan;
        }
        if (best) break;
    }
    return best;
}

const FOOD_RE = /завтрак|обед|ужин|кафе|ресторан|таңғы|түскі|кешкі|тамақ|breakfast|lunch|dinner|café|cafe/i;

/**
 * Ответ сервера → пункты маршрута. Время от AI не берём, кроме начала дня:
 * дорогу и прибытие пересчитает расписание по реальным расстояниям.
 */
export function fromServer(data, makeId) {
    const rows = Array.isArray(data?.items) ? data.items : [];
    const dayStarts = {};
    const items = rows
        .map((r) => {
            const day = Number.isInteger(r?.day) && r.day > 0 ? r.day : 1;
            if (!dayStarts[day] && timeToMinutes(r?.time) != null) dayStarts[day] = r.time;
            const icon = r?.icon;
            const place = icon === "food" || icon === "stay" ? null : findLocation({ locId: r?.locId, title: r?.title });
            if (place && !isOpen(place)) return null; // ИИ назвал закрытое место — туда не ведём
            const kind = icon === "stay" ? "stay" : icon === "food" || FOOD_RE.test(r?.title ?? "") ? "food" : place ? "place" : "custom";
            const hours = parseDurationHours(r?.duration);
            return cleanItem(
                {
                    day,
                    kind,
                    placeId: kind === "place" ? place.id : undefined,
                    title: r?.title,
                    note: r?.subtitle,
                    coords: isValidCoords(r?.coords) ? r.coords : undefined,
                    stay: Math.round((hours || (kind === "food" ? 1 : (place?.stay ?? 60) / 60)) * 60),
                },
                makeId()
            );
        })
        .filter(Boolean);
    return { items, dayStarts, title: typeof data?.title === "string" ? data.title.trim().slice(0, 80) : null };
}

/**
 * Ответ сервера берём, только если его составил ИИ и по нему можно проехать: дней не больше, чем просили,
 * за рулём в день не дольше нормы плюс час, до ночлега или домой — до полуночи. Иначе null, и подбираем сами.
 * Без source отвечает старый сервер: без ключа ИИ он шлёт одну и ту же заготовку в любой город.
 */
export function planFromServer(data, { start, days }, makeId) {
    if (!data?.source || data.source === "demo") return null;
    const plan = fromServer(data, makeId);
    if (!plan.items.some((it) => it.kind === "place" || it.kind === "custom")) return null;
    const schedule = buildSchedule({ start, items: plan.items, dayStarts: plan.dayStarts });
    const fits = schedule.days.length <= days && schedule.days.every((d) => d.driveMin <= LIMITS.driveMin + 60 && d.endMin <= 24 * 60);
    return fits ? plan : null;
}
