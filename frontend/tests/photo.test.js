import test from "node:test";
import assert from "node:assert/strict";
import { photoOf } from "../src/data/photos.js";
import { inSeason, placeById, placeBySlug } from "../src/data/places.js";
import { allShotPhotos, shotPhoto, shots, shotsIn } from "../src/data/shots.js";
import { checklistFor, tripKey } from "../src/lib/checklist.js";
import { lightAt, lightDate, lightTimes, shotTime, sunPosition, waitForGolden } from "../src/lib/light.js";
import { emptyRoute, readRoute } from "../src/lib/migrate.js";
import { commonMonths, seasonFirst } from "../src/lib/place.js";
import { planLocally } from "../src/lib/planner.js";
import { buildSchedule } from "../src/lib/schedule.js";
import { hasForecast, readForecast, weatherKind } from "../src/lib/weather.js";
import { reachable } from "../../worker/src/aiRoute.js";

const charyn = placeBySlug("charyn").coords;
let n = 0;
const id = () => `i${(n += 1)}`;

test("каждый кадр полный: место, фото с автором, три языка, метка внутри снимка", () => {
    const ids = new Set();
    for (const [slug, g] of Object.entries(shots)) {
        assert.ok(placeBySlug(slug), slug);
        assert.ok(g.sources.length && g.sources.every((s) => s.startsWith("https://")), `${slug}: источники`);
        for (const s of g.list) {
            assert.ok(!ids.has(s.id), `повтор ${s.id}`);
            ids.add(s.id);
            const p = shotPhoto(s, slug);
            assert.ok(p.large && p.small && p.author && p.license && p.page, `${s.id}: фото`);
            assert.ok(shotTime(s.when, "2027-06-12", placeBySlug(slug).coords), `${s.id}: свет`);
            for (const l of ["ru", "kk", "en"]) assert.ok(s.title[l] && s.how[l], `${s.id}: ${l}`);
            if (s.stand) {
                assert.ok(p.w && p.h, `${s.id}: без размеров снимка метка встанет мимо`);
                assert.ok(s.stand.x > 0 && s.stand.x < 100 && s.stand.y <= 100 && s.stand.y - s.stand.h >= 0, `${s.id}: метка за краем`);
                assert.ok(["stand", "back", "walk", "sit"].includes(s.stand.pose), s.id);
            }
        }
    }
    assert.ok(allShotPhotos().every((p) => p.licenseUrl || /CC0|Public/i.test(p.license)), "лицензия без ссылки");
    assert.ok(photoOf("charyn"));
});

test("солнце: полдень на юге, золотой час у краёв дня", () => {
    const { sunrise, sunset, morning, evening, blue } = lightTimes("2027-06-21", charyn);
    assert.ok(sunrise < morning[1] && morning[1] < evening[0] && evening[0] < sunset && sunset < blue[1]);
    const noon = Math.round((sunrise + sunset) / 2);
    const top = sunPosition("2027-06-21", noon, charyn);
    assert.ok(Math.abs(top.height - (90 - charyn[0] + 23.44)) < 1, `высота ${top.height}`);
    assert.ok(Math.abs(top.azimuth - 180) < 4, `азимут ${top.azimuth}`);
    assert.equal(lightAt("2027-06-21", noon, charyn), "harsh");
    assert.equal(lightAt("2027-06-21", sunset - 10, charyn), "golden");
    assert.equal(lightAt("2027-06-21", sunset + 15, charyn), "blue");
    assert.equal(lightAt("2027-06-21", 60, charyn), "night");
});

test("без даты свет считается на ближайший сезон, а не на сегодняшний декабрь", () => {
    assert.equal(lightDate("2027-05-01", [7], "2026-12-30"), "2027-05-01");
    assert.equal(lightDate(null, [6, 7, 8, 9], "2026-12-30"), "2027-06-15");
    assert.equal(lightDate(null, [4, 5, 9, 10], "2026-08-02"), "2026-09-15");
    assert.equal(lightDate(null, null, "2026-12-30"), "2026-12-30");
});

test("дождаться заката предлагаем, только если ждать недолго", () => {
    const [, sunset] = lightTimes("2027-06-12", charyn).evening;
    assert.equal(waitForGolden("2027-06-12", sunset - 200, sunset - 100, charyn).extra, 100);
    assert.equal(waitForGolden("2027-06-12", sunset - 500, sunset - 400, charyn), null, "ждать весь день");
    assert.equal(waitForGolden("2027-06-12", sunset - 60, sunset, charyn), null, "уже остаётесь");
});

test("подбор помнит о сезоне: летом озёра, зимой их нет, пока есть что-то по сезону", () => {
    for (let month = 1; month <= 12; month++)
        for (const start of ["almaty", "astana", "shymkent"])
            for (const days of [1, 2, 3]) {
                const r = planLocally({ start, days, interests: ["Природа"], month }, id);
                if (!r.items.length || r.offSeason) continue;
                const bad = r.items.filter((it) => it.placeId && !inSeason(placeById(it.placeId), month));
                assert.equal(bad.length, 0, `${start}, месяц ${month}: ${bad.map((b) => b.placeId)}`);
            }
    assert.equal(planLocally({ start: "almaty", days: 2, interests: ["Природа"], month: 7 }, id).offSeason, false);
    assert.equal(planLocally({ start: "almaty", days: 2, interests: ["Озёра"], month: 1 }, id).offSeason, true, "не сезон — говорим честно");
    const winter = reachable({ city: "almaty", days: 3, month: 1 });
    assert.ok(winter.every((p) => inSeason(p.place ?? p, 1)), "ИИ получает только места по сезону");
});

test("сезон поездки — общие месяцы всех мест; далёкое не выталкивает ближнее", () => {
    assert.deepEqual(commonMonths([5, 6, 7]), [6, 9]);
    assert.equal(commonMonths([102, 104]), null);
    const x = (slug, min) => ({ place: placeBySlug(slug), leg: { min } });
    const list = [x("kolsai", 200), x("baiterek", 760), x("shymbulak", 40)];
    assert.deepEqual(seasonFirst(list, 1).map((i) => i.place.slug), ["shymbulak", "kolsai", "baiterek"]);
});

test("месяц поездки хранится, а неверный отбрасывается", () => {
    const raw = (month) => JSON.stringify({ v: 3, ...emptyRoute("almaty"), month, items: [{ id: "a", day: 1, kind: "place", placeId: 5, stay: 60 }] });
    assert.equal(readRoute(raw(7), id).month, 7);
    assert.equal(readRoute(raw(13), id).month, null);
    assert.equal(readRoute(raw("7"), id).month, null);
    assert.equal(buildSchedule(readRoute(raw(7), id)).days[0].month, 7);
});

test("сборы зависят от поездки", () => {
    const route = (items, date) => ({ ...emptyRoute("almaty"), date, items: items.map((placeId, i) => ({ id: `a${i}`, day: 1, kind: "place", placeId, stay: 60 })) });
    const list = (r) => checklistFor(r, buildSchedule(r));
    const lakes = list(route([6, 7], "2027-07-01"));
    for (const k of ["readyId", "readyFuel", "readyOffline", "readyWarm", "readyPark"]) assert.ok(lakes.includes(k), k);
    assert.ok(!lakes.includes("readyWinter"));
    assert.ok(list(route([5], "2027-01-10")).includes("readyWinter"));
    assert.deepEqual(list(route([106, 104], "2027-07-01")), [], "по городу собирать нечего");
    assert.notEqual(tripKey(route([5])), tripKey(route([6])));
});

test("погода: только на ближайшие две недели и только из полного ответа", () => {
    assert.equal(hasForecast("2027-01-02", "2026-12-30"), true);
    assert.equal(hasForecast("2027-03-02", "2026-12-30"), false);
    assert.equal(hasForecast("2026-12-29", "2026-12-30"), false);
    assert.equal(hasForecast(null), false);
    assert.deepEqual([0, 3, 45, 61, 73, 86, 95].map(weatherKind), ["clear", "cloud", "fog", "rain", "snow", "snow", "storm"]);
    assert.equal(readForecast({}), null);
    const w = readForecast({ daily: { weather_code: [45], temperature_2m_max: [-1.1], temperature_2m_min: [-14.8], precipitation_probability_max: [0], wind_speed_10m_max: [2.38] } });
    assert.deepEqual(w, { kind: "fog", max: -1, min: -15, rain: 0, wind: 2 });
});

test("снежный кадр летом не предлагаем", () => {
    assert.ok(!shotsIn("burabay", 7).some((s) => s.id === "burabay-1"));
    assert.ok(shotsIn("burabay", 1).some((s) => s.id === "burabay-1"));
});
