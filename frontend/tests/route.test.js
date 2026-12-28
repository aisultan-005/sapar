import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSchedule, compactDays, dayPoints, cityPoint, groupByDay } from "../src/lib/schedule.js";
import { optimizeOrder, splitIntoDays } from "../src/lib/optimize.js";
import { roadLeg, resolveKey } from "../src/lib/roads.js";
import { tripBudget, cleanBudget } from "../src/lib/budget.js";
import { emptyRoute, readRoute } from "../src/lib/migrate.js";
import { minutesToTime, sunTimes, timeToMinutes, parseDurationHours, addDays, isWeekend } from "../src/lib/time.js";
import { findLocation, searchPlaces } from "../src/lib/geo.js";
import { placeById, regions } from "../src/data/places.js";

let n = 0;
const id = () => `t${++n}`;
const place = (placeId, day = 1, stay = placeById(placeId).stay) => ({ id: id(), day, kind: "place", placeId, stay });
const route = (start, items, extra = {}) => ({ ...emptyRoute(start), items, ...extra });
const CHARYN = 5, KOLSAI = 6, KAINDY = 7, BURABAY = 4, OKZHETPES = 10, BAO = 103, MEDEU = 101;

test("длительности и время разбираются из разных форматов", () => {
    assert.equal(parseDurationHours("1.5ч"), 1.5);
    assert.equal(parseDurationHours("1ч 30мин"), 1.5);
    assert.equal(parseDurationHours("3 сағ"), 3);
    assert.equal(parseDurationHours("—"), 0);
    assert.equal(timeToMinutes("08:05"), 485);
    assert.equal(timeToMinutes("25:00"), null);
    assert.equal(minutesToTime(24 * 60 + 40), "00:40");
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(isWeekend("2027-01-02"), true);
});

test("закат считается по местному времени UTC+5", () => {
    const almatyWinter = sunTimes("2026-12-28", [43.24, 76.95]);
    assert.ok(Math.abs(almatyWinter.sunset - timeToMinutes("16:23")) <= 6, minutesToTime(almatyWinter.sunset));
    const astanaSummer = sunTimes("2027-06-21", [51.13, 71.43]);
    assert.ok(Math.abs(astanaSummer.sunset - timeToMinutes("20:34")) <= 8, minutesToTime(astanaSummer.sunset));
});

test("дорога Алматы → Чарын берётся из таблицы, а не по прямой", () => {
    const leg = roadLeg(cityPoint("almaty"), { key: "p:5", coords: placeById(CHARYN).coords });
    assert.equal(leg.exact, true);
    assert.ok(leg.km > 200 && leg.km < 225, String(leg.km));
    assert.ok(leg.min > 165 && leg.min < 210, String(leg.min));
});

test("своя точка рядом с известным местом получает его дорогу, далёкая — оценку", () => {
    assert.equal(resolveKey({ coords: [43.357, 79.056] }), "p:5");
    const far = roadLeg(cityPoint("almaty"), { coords: [44.5, 79.9] });
    assert.equal(far.exact, false);
    assert.ok(far.km > 100);
});

test("расписание: прибытие = выезд + дорога + остановки", () => {
    const s = buildSchedule(route("almaty", [place(CHARYN)], { dayStarts: { 1: "07:00" } }), { month: 6 });
    assert.equal(s.days.length, 1);
    const [row] = s.days[0].rows;
    assert.equal(row.arrive, 7 * 60 + row.leg.min);
    assert.equal(row.leave, row.arrive + 180);
    assert.equal(s.days[0].back.arrive, row.leave + s.days[0].back.leg.min);
    assert.equal(s.km, row.leg.km + s.days[0].back.leg.km);
    assert.deepEqual(s.days[0].flags, []);
});

test("завтрак в Алматы в 8:00 и Чарын в 10:00 больше невозможны", () => {
    const s = buildSchedule(
        route("almaty", [{ id: "b", day: 1, kind: "food", title: "Завтрак", stay: 60 }, place(CHARYN)], { dayStarts: { 1: "08:00" } }),
        { month: 6 }
    );
    assert.ok(s.days[0].rows[1].arrive > 11 * 60 + 30);
});

test("второй день начинается там, где ночевали", () => {
    const items = [place(CHARYN, 1), { id: "s", day: 1, kind: "stay", baseKey: "b:saty", stay: 0 }, place(KOLSAI, 2)];
    const s = buildSchedule(route("almaty", items), { month: 7 });
    assert.equal(s.days.length, 2);
    assert.ok(s.days[1].rows[0].leg.km < 25, "из Саты до Кольсая рядом");
    assert.equal(s.nights, 1);
});

test("если последний пункт — ночёвка, дорога домой становится отдельным днём", () => {
    const s = buildSchedule(route("aktau", [place(9), { id: "s", day: 1, kind: "stay", nearId: 9, coords: placeById(9).coords, stay: 0 }]), { month: 5 });
    assert.equal(s.days.length, 2);
    assert.equal(s.days[1].rows.length, 0);
    assert.ok(s.days[1].back.leg.km > 200);
});

test("предупреждения: закрытая дорога, бездорожье, поздний возврат, нет ночёвки", () => {
    const bao = buildSchedule(route("almaty", [place(BAO)]), { month: 7 });
    assert.ok(bao.days[0].rows[0].flags.some((f) => f.code === "carClosed"));

    const rough = buildSchedule(route("aktau", [place(9)]), { month: 5 });
    const gap = rough.days[0].rows[0].flags.find((f) => f.code === "gap");
    assert.ok(gap.km > 4);
    assert.ok(rough.days[0].flags.some((f) => f.code === "longDrive"));

    const kaindy = buildSchedule(route("almaty", [place(KAINDY)]), { month: 7 });
    assert.ok(kaindy.days[0].rows[0].flags.some((f) => f.code === "newRoad"));

    const late = buildSchedule(route("almaty", [place(CHARYN), place(KOLSAI)]), { month: 7 });
    assert.ok(late.days[0].flags.some((f) => f.code === "late"));

    const noStay = buildSchedule(route("almaty", [place(CHARYN, 1), place(KOLSAI, 2)]), { month: 7 });
    assert.ok(noStay.days[0].flags.some((f) => f.code === "noStay"));
});

test("часы визит-центра Чарына зависят от сезона", () => {
    const items = [place(CHARYN)];
    const at = (start, month) =>
        buildSchedule(route("almaty", items, { dayStarts: { 1: start } }), { month }).days[0].rows[0].flags.some((f) => f.code === "closed");
    assert.equal(at("14:45", 7), false, "летом до 19:00");
    assert.equal(at("14:45", 12), true, "зимой до 18:00");
});

test("дата включает закат, сезон и тариф выходного дня", () => {
    const winter = buildSchedule(route("almaty", [place(CHARYN)], { date: "2026-12-28", dayStarts: { 1: "10:00" } }));
    assert.ok(winter.days[0].back.dark, "зимой обратно едем в темноте");
    assert.ok(winter.days[0].rows[0].flags.some((f) => f.code === "season"));

    const weekday = tripBudget(buildSchedule(route("astana", [place(BURABAY)], { date: "2027-07-05" })), {});
    const weekend = tripBudget(buildSchedule(route("astana", [place(BURABAY)], { date: "2027-07-03" })), {});
    assert.equal(weekday.entry, 1298);
    assert.equal(weekend.entry, 1730);
});

test("оптимизация сокращает дорогу и не теряет пункты", () => {
    const items = [place(KAINDY), place(CHARYN), place(KOLSAI)];
    const r = route("almaty", items);
    const o = optimizeOrder(r);
    assert.equal(o.changed, true);
    assert.ok(o.savedMin > 60, String(o.savedMin));
    assert.deepEqual(o.items.map((x) => x.id).sort(), items.map((x) => x.id).sort());
    assert.equal(optimizeOrder({ ...r, items: o.items }).changed, false, "повторно менять нечего");
});

test("оптимизация: обед едет вместе с местом, ночёвка остаётся в конце", () => {
    const lunch = { id: "lunch", day: 1, kind: "food", title: "Обед", stay: 60 };
    const stay = { id: "stay", day: 1, kind: "stay", baseKey: "b:saty", stay: 0 };
    const charyn = place(CHARYN);
    const o = optimizeOrder(route("almaty", [place(KOLSAI), charyn, lunch, stay]));
    const ids = o.items.map((x) => x.id);
    assert.equal(ids.at(-1), "stay");
    assert.equal(ids.indexOf("lunch"), ids.indexOf(charyn.id) + 1);
});

test("много мест за день: перебор не зависает и не ухудшает маршрут", () => {
    const items = [101, 106, 102, 105, 104, 20, 5, 6, 7, 19].map((x) => place(x));
    const t0 = performance.now();
    const o = optimizeOrder(route("almaty", items));
    assert.ok(performance.now() - t0 < 1500);
    assert.ok(o.savedMin >= 0);
    assert.equal(o.items.length, items.length);
});

test("раскладка по дням укладывает длинный день в несколько с ночёвками", () => {
    const r = route("almaty", [place(CHARYN), place(KOLSAI), place(KAINDY)]);
    const items = splitIntoDays(r, id);
    const s = buildSchedule({ ...r, items }, { month: 7 });
    assert.ok(s.days.length >= 2);
    assert.ok(s.days.every((d) => !d.flags.some((f) => f.code === "late" || f.code === "noStay")));
    assert.deepEqual(items.filter((x) => x.kind === "place").map((x) => x.placeId), [CHARYN, KOLSAI, KAINDY]);
});

test("дни идут без пропусков, порядок сохраняется", () => {
    const items = compactDays([place(MEDEU, 1), place(CHARYN, 4), place(KOLSAI, 2)]);
    assert.deepEqual(items.map((x) => [x.placeId, x.day]), [[MEDEU, 1], [KOLSAI, 2], [CHARYN, 3]]);
    assert.equal(groupByDay([{ day: 1 }, {}, { day: 2 }]).length, 2);
});

test("бюджет: парк платится раз в день, вход пешком — за каждого", () => {
    const s = buildSchedule(route("almaty", [place(KOLSAI), place(KAINDY)]), { month: 7 });
    const b = tripBudget(s, { people: 3, fuelPrice: 260, consumption: 10, foodPerDay: 0, lodging: 0 });
    assert.equal(b.entry, 2595, "Кольсай и Каинды — один нацпарк");
    assert.equal(b.fuel, Math.round((s.km / 100) * 10 * 260));
    assert.equal(b.perPerson, Math.round(b.total / 3));

    const walk = tripBudget(buildSchedule(route("almaty", [place(BAO)]), { month: 7 }), { people: 2 });
    assert.equal(walk.entry, 2 * 648);
    assert.equal(cleanBudget({ people: 99, fuelPrice: "abc" }).people, 8);
    assert.equal(cleanBudget({ fuelPrice: "abc" }).fuelPrice, 260);
});

test("точки дня для навигатора — без повторов подряд", () => {
    const s = buildSchedule(route("astana", [place(BURABAY), { id: "f", day: 1, kind: "food", title: "Обед", stay: 60 }, place(OKZHETPES)]), { month: 7 });
    const pts = dayPoints(s.days[0], cityPoint("astana"));
    assert.equal(pts.length, 4);
});

test("поиск понимает три языка, псевдонимы и регионы", () => {
    assert.equal(findLocation({ title: "Чарынский каньон" }).id, CHARYN);
    assert.equal(findLocation({ title: "Озеро Каинды и окрестности" }).id, KAINDY);
    assert.equal(findLocation({ locId: 107 }).id, CHARYN, "старый дубль");
    assert.equal(findLocation({ title: "Обед" }), null);
    assert.equal(searchPlaces("шарын", regions)[0].id, CHARYN);
    assert.equal(searchPlaces("kolsai", regions)[0].id, KOLSAI);
    assert.ok(searchPlaces("Туркестанская", regions).length >= 4);
    assert.equal(searchPlaces("нет такого места", regions).length, 0);
});

test("маршрут прошлой версии приложения не теряется", () => {
    const old = {
        v: 2, title: "Мой маршрут",
        items: [
            { id: 1, day: 1, time: "08:00", title: "Завтрак в Kaganat", subtitle: "Национальная кухня", duration: "1ч", icon: "food", coords: [43.2389, 76.8897] },
            { id: 2, day: 1, time: "10:00", title: "Чарынский каньон", duration: "3ч", icon: "nature", locId: 5 },
            { id: 3, day: 1, time: "13:00", title: "Наша стоянка", duration: "30мин", icon: "added", coords: [43.4, 79.0] },
            { id: 4, day: 2, time: "19:00", title: "Юрточный лагерь", duration: "—", icon: "stay", coords: [42.95, 78.35] },
        ],
    };
    const r = readRoute(JSON.stringify(old), id);
    assert.equal(r.title, "Мой маршрут");
    assert.equal(r.start, "almaty");
    assert.deepEqual(r.items.map((x) => x.kind), ["food", "place", "custom", "stay"]);
    assert.equal(r.items[1].placeId, CHARYN);
    assert.equal(r.items[2].stay, 30);
    assert.equal(r.dayStarts[1], "08:00");
    const demo = ["Завтрак в Kaganat", "Чарынский каньон", "Обед у реки Чарын", "Кольсайские озёра", "Юрточный лагерь"];
    assert.equal(readRoute(JSON.stringify({ v: 2, title: null, items: demo.map((title) => ({ title })) }), id), null, "показательный маршрут — не маршрут человека");
    assert.equal(readRoute("не json", id), null);
    assert.equal(readRoute('{"v":99,"items":[]}', id), null);
});
