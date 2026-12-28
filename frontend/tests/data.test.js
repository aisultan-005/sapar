import { test } from "node:test";
import assert from "node:assert/strict";
import { cities } from "../src/data/cities.js";
import { places, regions } from "../src/data/places.js";
import { templates } from "../src/data/templates.js";
import { parkFees } from "../src/data/fees.js";
import { categories } from "../src/data/filters.js";
import { roadKeys, roadKm, roadMin } from "../src/data/roads.js";
import { allLocations, nearbyPlaces } from "../src/data/locations.js";
import { isValidCoords } from "../src/lib/geo.js";
import { routeFromTemplate } from "../src/lib/template.js";
import { buildSchedule } from "../src/lib/schedule.js";
import { INTERESTS, planLocally } from "../src/lib/planner.js";
import { nearbyPlaces as near, placeWarning } from "../src/lib/place.js";
import { flagText } from "../src/components/route/flags.js";
import { roadLeg } from "../src/lib/roads.js";
import { legMinutes, TRACK_KMH } from "../src/lib/retime.js";

const LANGS = ["ru", "kk", "en"];
const full = (obj, where) => LANGS.forEach((l) => assert.ok(obj?.[l]?.trim(), `${where}: нет перевода ${l}`));

test("у каждого места есть названия и описания на трёх языках, координаты и источник", () => {
    assert.equal(new Set(places.map((p) => p.id)).size, places.length, "id не повторяются");
    assert.equal(new Set(places.map((p) => p.slug)).size, places.length, "slug не повторяются");
    for (const p of places) {
        for (const key of ["name", "lead", "about"]) full(p[key], `${p.slug}.${key}`);
        if (p.tip) full(p.tip, `${p.slug}.tip`);
        if (p.shut) full(p.shut, `${p.slug}.shut`);
        full(regions[p.region], `${p.slug}.region`);
        assert.ok(isValidCoords(p.coords), p.slug);
        assert.ok(p.stay >= 30, p.slug);
        assert.ok(p.sources?.length, `${p.slug}: нет источника`);
        if (p.park) assert.ok(parkFees[p.park], `${p.slug}: нет тарифа ${p.park}`);
        // Правило каталога: ничего выдуманного
        for (const banned of ["rating", "reviews", "openNow", "verified"]) assert.ok(!(banned in p), `${p.slug}.${banned}`);
    }
});

test("города переведены и попали в таблицу дорог", () => {
    for (const c of cities) {
        full(c.name, c.id);
        full(c.from, `${c.id}.from`);
        assert.ok(roadKeys.includes(`c:${c.id}`), c.id);
    }
});

test("таблица дорог полная и без мусора", () => {
    for (const p of places) assert.ok(roadKeys.includes(`p:${p.id}`), `${p.slug}: запустите npm run roads`);
    assert.equal(roadKm.length, roadKeys.length);
    roadKm.forEach((row, i) => {
        assert.equal(row.length, roadKeys.length);
        row.forEach((km, j) => {
            assert.ok(km >= 0 && km < 4500, `${roadKeys[i]} → ${roadKeys[j]}: ${km}`);
            assert.ok(roadMin[i][j] >= 0);
        });
    });
});

test("каждая категория что-то находит", () => {
    for (const c of categories) assert.ok(places.some((p) => p.cats.includes(c.id)), c.id);
});

test("готовые маршруты собираются и не нарушают собственных правил", () => {
    let n = 0;
    for (const tpl of templates) {
        full(tpl.title, tpl.id);
        full(tpl.lead, tpl.id);
        const s = buildSchedule(routeFromTemplate(tpl, () => `t${++n}`), { month: 6 });
        for (const d of s.days) {
            const codes = d.flags.map((f) => f.code);
            assert.ok(!codes.includes("late") && !codes.includes("noStay") && !codes.includes("longDrive"), `${tpl.id}, день ${d.day}: ${codes}`);
        }
    }
});

test("сервер получает каталог в прежнем виде", () => {
    const all = [...allLocations, ...nearbyPlaces];
    assert.equal(all.length, places.length);
    for (const l of all) {
        assert.equal(typeof l.name, "string");
        assert.ok(l.tags.length && l.tags.every(Boolean), l.name);
        assert.ok(isValidCoords(l.coords));
    }
});

test("туда, где ремонт, закрытая дорога или пропуск, приложение само не отправляет", () => {
    const blocked = new Set(places.filter((p) => p.shut || p.carClosed || p.permit).map((p) => p.id));
    assert.ok(blocked.size >= 4);
    for (const tpl of templates) assert.ok(!tpl.days.flat().some((s) => blocked.has(s)), tpl.id);
    let n = 0;
    for (const { id } of cities) {
        for (const days of [1, 2, 3]) {
            for (const interests of [[], ...INTERESTS.map((i) => [i.value])]) {
                const plan = planLocally({ start: id, days, interests }, () => `p${++n}`);
                assert.ok(!plan.items.some((it) => blocked.has(it.placeId)), `${id}, ${days} дн., ${interests}`);
            }
        }
    }
    const shut = places.filter((p) => p.shut);
    for (const p of places) assert.ok(!near(p, 10).some((x) => x.place.shut), p.slug);

    // Но если человек добавил сам — предупреждаем и на карточке, и в расписании
    for (const p of shut) {
        assert.equal(placeWarning(p).key, "badgeShut");
        const s = buildSchedule({ start: "almaty", items: [{ id: "a", day: 1, kind: "place", placeId: p.id, stay: 60 }] }, { month: 6 });
        const flag = s.days[0].rows[0].flags.find((f) => f.code === "shut");
        assert.equal(flagText(flag, null, { L: (x) => x.ru }).text, p.shut.ru);
    }
});

test("грунтовка: длинный участок считаем быстрее, чем OSRM, город и асфальт не трогаем", () => {
    // Участки по 100 м: [сколько, км/ч]
    const leg = (...parts) => {
        const annotation = { distance: [], duration: [] };
        for (const [n, kmh] of parts) for (let i = 0; i < n; i++) { annotation.distance.push(100); annotation.duration.push(100 / (kmh / 3.6)); }
        return { annotation, duration: annotation.duration.reduce((a, b) => a + b, 0) };
    };
    const near = (a, b) => assert.ok(Math.abs(a - b) < 0.1, `${a} ≠ ${b}`);
    near(legMinutes(leg([300, 10])), (30 / TRACK_KMH) * 60); // 30 км грунтовки: 45 минут вместо трёх часов
    near(legMinutes(leg([100, 80], [300, 10], [100, 80])), 15 + 45); // асфальт вокруг не меняется
    near(legMinutes(leg([15, 20], [100, 60])), 4.5 + 10); // короткий медленный кусок — двор или серпантин
    near(legMinutes(leg([60, 32])), 11.25); // городская улица
    assert.equal(legMinutes({ duration: 600 }), 10); // ответ без подробностей
});

test("время в пути похоже на правду: сверено с Яндекс Картами 28.12.2026", () => {
    const yandex = { "almaty-charyn": 170, "almaty-kolsai": 249, "almaty-singing-dune": 277, "astana-burabay": 183, "astana-korgalzhyn": 110, "karaganda-karkaraly": 192 };
    for (const [key, min] of Object.entries(yandex)) {
        const at = key.indexOf("-");
        const city = cities.find((c) => c.id === key.slice(0, at));
        const place = places.find((p) => p.slug === key.slice(at + 1));
        const leg = roadLeg({ key: `c:${city.id}`, coords: city.coords }, { key: `p:${place.id}`, coords: place.coords });
        assert.ok(Math.abs(leg.min / min - 1) <= 0.16, `${key}: ${leg.min} мин против ${min}`);
    }
});
