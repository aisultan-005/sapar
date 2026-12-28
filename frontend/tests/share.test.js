import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeRoute, encodeRoute, MAX_ITEMS } from "../src/lib/share.js";
import { fromServer, planFromServer, planLocally } from "../src/lib/planner.js";
import { buildSchedule } from "../src/lib/schedule.js";
import { emptyRoute } from "../src/lib/migrate.js";
import { dgisLeg, googleRoute, MAX_ROUTE_POINTS, yandexRoute } from "../src/lib/links.js";
import { fmtDur, fmtKm, fmtMoney, fmtMonths } from "../src/lib/format.js";

let n = 0;
const id = () => `t${++n}`;

test("маршрут проходит через ссылку без потерь", () => {
    const route = {
        ...emptyRoute("shymkent"),
        title: "Юг: Түркістан & «Отырар» 🏕",
        date: "2027-05-01",
        returnHome: false,
        dayStarts: { 1: "08:30" },
        items: [
            { id: "a", day: 1, kind: "place", placeId: 3, stay: 90 },
            { id: "b", day: 1, kind: "food", title: "Обед", stay: 60 },
            { id: "c", day: 1, kind: "stay", nearId: 3, coords: [43.2977, 68.271], stay: 0 },
            { id: "d", day: 2, kind: "custom", title: "Своя точка", coords: [43.5, 67.9], stay: 45 },
            { id: "e", day: 2, kind: "stay", baseKey: "b:saty", stay: 0 },
        ],
    };
    const code = encodeRoute(route);
    assert.match(code, /^[A-Za-z0-9_-]+$/);
    const back = decodeRoute(code);
    assert.equal(back.title, route.title);
    assert.equal(back.start, "shymkent");
    assert.equal(back.returnHome, false);
    assert.equal(back.date, "2027-05-01");
    assert.deepEqual(back.dayStarts, { 1: "08:30" });
    const strip = ({ id: _id, ...rest }) => rest;
    assert.deepEqual(back.items.map(strip), route.items.map(strip));
});

test("повреждённая или чужая ссылка не ломает приложение", () => {
    const enc = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
    for (const bad of ["", "???", "abc", enc(null), enc([2, "almaty"]), enc([1, "almaty", 1, 0, 0, {}, []]), enc([1, "almaty", 1, 0, 0, {}, [[1, 0, 60, 99999]]])]) {
        assert.equal(decodeRoute(bad), null, bad);
    }
    const r = decodeRoute(enc([1, "нет-города", 1, "2027-13-45", "x".repeat(500), { 1: "99:99", q: "08:00" }, [
        [999, 0, 99999, 5],
        [1, 3, 30, 0, 0, "<img src=x onerror=alert(1)>", [10, 10]],
        "мусор",
        ...Array.from({ length: 200 }, () => [1, 0, 60, 5]),
    ]]));
    assert.equal(r.start, "astana");
    assert.equal(r.date, null);
    assert.equal(r.title.length, 80);
    assert.deepEqual(r.dayStarts, {});
    assert.ok(r.items.length <= MAX_ITEMS);
    const custom = r.items.find((x) => x.kind === "custom");
    assert.equal(custom.coords, undefined, "точка вне Казахстана отброшена");
    assert.ok(r.items.every((x) => x.stay <= 1440));
});

test("подбор без сервера: реальные места, без ошибок в расписании", () => {
    for (const start of ["astana", "almaty", "shymkent", "karaganda", "aktau", "taraz"]) {
        for (const days of [1, 2, 3, 5]) {
            const plan = planLocally({ start, days, interests: ["Природа", "История"] }, id);
            if (start === "aktau" && days === 1) {
                // До Бозжыры и обратно 9 часов за рулём: за день не предлагаем, а подсказываем два.
                assert.deepEqual(plan, { items: [], days: 0, needDays: 2 });
                continue;
            }
            assert.ok(plan.items.length > 0, `${start} ${days}`);
            assert.ok(plan.days <= days);
            const s = buildSchedule({ ...emptyRoute(start), items: plan.items }, { month: 6 });
            assert.equal(s.days.length, plan.days, `${start} ${days}: дни совпадают`);
            assert.ok(!s.days.some((d) => d.flags.some((f) => f.code === "noStay" || f.code === "late")), `${start} ${days}`);
            const ids = plan.items.filter((x) => x.placeId).map((x) => x.placeId);
            assert.equal(new Set(ids).size, ids.length, "места не повторяются");
            assert.ok(!ids.includes(103) && !ids.includes(12), "закрытые места не предлагаем");
        }
    }
    assert.deepEqual(planLocally({ start: "aktobe", days: 1, interests: ["Озёра"] }, id), { items: [], days: 0, needDays: null });
});

test("ответ AI превращается в маршрут, время считается заново", () => {
    const r = fromServer({
        title: "Каньоны",
        items: [
            { day: 1, time: "08:00", title: "Завтрак", icon: "food", duration: "1ч" },
            { day: 1, time: "09:30", title: "Чарынский каньон", icon: "nature", duration: "3ч", locId: 5 },
            { day: 1, time: "13:00", title: "Смотровая", icon: "nature", duration: "40мин", coords: [43.36, 79.11] },
            { day: 1, time: "20:00", title: "Гостевой дом", icon: "stay", duration: "—", coords: [43.07, 78.41] },
            { day: 2, time: "09:00", title: "Кольсайские озёра", icon: "nature", duration: "4 часа" },
            null,
        ],
    }, id);
    assert.deepEqual(r.items.map((x) => x.kind), ["food", "place", "custom", "stay", "place"]);
    assert.equal(r.items[1].stay, 180);
    assert.equal(r.items[4].stay, 240);
    assert.equal(r.dayStarts[1], "08:00");
    const s = buildSchedule({ ...emptyRoute("almaty"), ...r }, { month: 7 });
    assert.ok(s.days[0].rows[1].arrive > 11 * 60 + 30, "до Чарына около трёх часов, что бы ни писал AI");
    assert.deepEqual(fromServer(null, id).items, []);
});

test("ответ сервера берём, только если по нему можно проехать", () => {
    const row = (title, icon) => ({ time: "09:00", title, icon, duration: icon === "stay" ? "—" : "2ч" });
    // Так живой сервер отвечал 28.12.2026 на запрос из Астаны: без day, locId и source
    const canned = {
        title: "AI-маршрут: Казахстан",
        isAI: true,
        items: [row("Чарынский каньон", "nature"), row("Обед у реки Чарын", "food"), row("Кольсайские озёра", "nature"), row("Юрточный лагерь", "stay")],
    };
    const ai = { ...canned, source: "groq" };
    const almaty = { start: "almaty", days: 2 };
    assert.equal(planFromServer(ai, almaty, id).items.length, 4);
    assert.equal(planFromServer(canned, almaty, id), null, "заготовка старого сервера");
    assert.equal(planFromServer({ ...ai, source: "demo" }, almaty, id), null, "заготовка нового сервера");
    assert.equal(planFromServer(ai, { start: "almaty", days: 1 }, id), null, "просили один день, а тут с ночёвкой");
    assert.equal(planFromServer(ai, { start: "astana", days: 2 }, id), null, "16 часов за рулём в день");
    for (const bad of [null, {}, { source: "groq" }, { source: "groq", items: [row("Обед", "food")] }]) assert.equal(planFromServer(bad, almaty, id), null);

    const mixed = { source: "groq", items: [row("Зелёный базар", "nature"), row("Медеу", "nature"), row("Большое Алматинское озеро", "nature")] };
    assert.deepEqual(planFromServer(mixed, { start: "almaty", days: 1 }, id).items.map((x) => x.placeId), [106], "закрытые места выпали");
});

test("ссылки на карты", () => {
    const pts = [[43.2389, 76.9455], [43.3564, 79.0545], [43.2389, 76.9455]];
    assert.equal(dgisLeg(pts[0], pts[1]), "https://2gis.kz/routeSearch/rsType/car/from/76.94550,43.23890/to/79.05450,43.35640");
    const g = new URL(googleRoute(pts));
    assert.equal(g.searchParams.get("origin"), "43.23890,76.94550");
    assert.equal(g.searchParams.get("waypoints"), "43.35640,79.05450");
    assert.equal(new URL(yandexRoute(pts)).searchParams.get("rtext").split("~").length, 3);
    const many = new URL(googleRoute(Array.from({ length: 20 }, () => pts[0])));
    assert.equal(many.searchParams.get("waypoints").split("|").length, MAX_ROUTE_POINTS - 2);
});

test("числа и длительности на трёх языках", () => {
    const plain = (s) => s.replace(/\u00A0/g, " ");
    assert.equal(plain(fmtDur(186)), "3 ч 05 мин");
    assert.equal(plain(fmtDur(120, "kk")), "2 сағ");
    assert.equal(plain(fmtDur(7, "en")), "7 min");
    assert.equal(plain(fmtDur(58)), "1 ч");
    assert.equal(plain(fmtKm(4.5)), "4,5 км");
    assert.equal(plain(fmtKm(1234, "en")), "1,234 km");
    assert.equal(plain(fmtMoney(24493)), "24 493 ₸");
    assert.equal(fmtMonths([4, 5, 6, 9, 10]), "апр–июн, сен–окт");
});
