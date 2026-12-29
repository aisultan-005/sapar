import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeRoute, encodeRoute, MAX_ITEMS } from "../src/lib/share.js";
import { planFromServer, planLocally } from "../src/lib/planner.js";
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

test("места от ИИ: порядок, дни и ночёвки считаем сами, лишнее убираем с конца", () => {
    const pick = (places, start, days, source = "ai") => planFromServer({ places, source }, { start, days }, id);
    const ids = (plan) => plan.items.filter((x) => x.placeId).map((x) => x.placeId);

    // Кольсай, Каинды и Чарын вперемешку → удобный порядок и ночёвка в Саты
    const trip = pick([6, 5, 7], "almaty", 2);
    assert.deepEqual([...ids(trip)].sort(), [5, 6, 7]);
    assert.equal(trip.days, 2);
    assert.equal(trip.items.find((x) => x.kind === "stay").baseKey, "b:saty");
    const s = buildSchedule({ ...emptyRoute("almaty"), items: trip.items }, { month: 7 });
    assert.ok(s.days.every((d) => d.driveMin <= 8 * 60));

    // За день всё не успеть: остаётся то, что ИИ поставил первым
    assert.deepEqual(ids(pick([5, 6, 7], "almaty", 1)), [5]);
    // Повторы, свой город, закрытые места и чужие номера отбрасываем
    assert.deepEqual(ids(pick([1, 101, 103, 106, 106, 999, null, "x"], "almaty", 1)), [106]);

    // Слишком далеко, пусто, старый сервер или мусор — null, и приложение подбирает само
    assert.equal(pick([5], "astana", 2), null);
    for (const bad of [null, {}, { source: "ai" }, { source: "ai", places: [] }, { source: "ai", places: "5" }, { source: "demo", places: [5] }, { source: "groq", items: [{ title: "Чарынский каньон" }] }]) {
        assert.equal(planFromServer(bad, { start: "almaty", days: 2 }, id), null, JSON.stringify(bad));
    }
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
