/**
 * Собирает таблицу дорог между городами и местами каталога: километры и минуты за рулём.
 * Запуск после изменения cities.js или places.js:  npm run roads   (около минуты)
 *
 * Данные: OSRM (router.project-osrm.org) на картах OpenStreetMap, лицензия ODbL.
 * Свой сервер OSRM: OSRM_URL=https://… npm run roads
 */
import { writeFileSync } from "node:fs";
import { cities } from "../src/data/cities.js";
import { places } from "../src/data/places.js";
import { legMinutes } from "../src/lib/retime.js";

const BASE = process.env.OSRM_URL || "https://router.project-osrm.org";
/** Дальше этого поправку на грунтовку не спрашиваем заново, а берём у ближайшего города. */
const DIRECT_KM = 350;
const LEGS_PER_REQUEST = 16;

const points = [
    ...cities.map((c) => ({ key: `c:${c.id}`, coords: c.coords })),
    ...places.map((p) => ({ key: `p:${p.id}`, coords: p.coords })),
];
for (const p of places) {
    if (p.base && !points.some((x) => x.key === p.base.key)) points.push(p.base);
}

const lonLat = (list) => list.map((p) => `${p.coords[1]},${p.coords[0]}`).join(";");
const osrm = async (path) => {
    const res = await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(50_000) });
    const data = await res.json();
    if (data.code !== "Ok") throw new Error(`OSRM: ${data.code} ${data.message ?? ""}`);
    return data;
};

const table = await osrm(`/table/v1/driving/${lonLat(points)}?annotations=duration,distance`);
const km = table.distances.map((row) => row.map((m) => (m == null ? -1 : Math.round(m / 1000))));
const raw = table.durations.map((row) => row.map((s) => (s == null ? -1 : s / 60)));
const min = raw.map((row) => [...row]);

/** Отрезки [откуда, куда] → минуты с поправкой на грунтовки. Не чаще запроса в секунду. */
async function drive(legs) {
    const out = [];
    for (let i = 0; i < legs.length; i += LEGS_PER_REQUEST / 2) {
        const chunk = legs.slice(i, i + LEGS_PER_REQUEST / 2);
        // Точки идут подряд: a1, b1, a2, b2… Нужны нечётные отрезки, остальные — просто переезды между ними.
        const data = await osrm(`/route/v1/driving/${lonLat(chunk.flatMap(([a, b]) => [points[a], points[b]]))}?overview=false&annotations=duration,distance`);
        chunk.forEach((_, k) => out.push(legMinutes(data.routes[0].legs[k * 2])));
        await new Promise((r) => setTimeout(r, 1000));
    }
    return out;
}

// 1. Где вообще есть грунтовка: дорога к каждому месту от ближайшего города.
const cityCount = cities.length;
const access = points.slice(cityCount).map((_, i) => {
    const to = cityCount + i;
    const from = cities.map((_, c) => c).filter((c) => km[c][to] > 1).sort((a, b) => raw[a][to] - raw[b][to])[0];
    return [from, to];
});
const saved = new Map();
(await drive(access)).forEach((m, i) => {
    const [from, to] = access[i];
    const excess = raw[from][to] - m;
    if (excess >= 3) saved.set(to, excess);
});

// 2. Рядом с такими местами спрашиваем каждую дорогу, для дальних вычитаем ту же поправку.
const near = [];
for (let a = 0; a < points.length; a++) {
    for (let b = 0; b < points.length; b++) {
        if (a === b || (!saved.has(a) && !saved.has(b)) || km[a][b] <= 1) continue;
        if (km[a][b] < DIRECT_KM) near.push([a, b]);
        else min[a][b] = raw[a][b] - (saved.get(a) ?? 0) - (saved.get(b) ?? 0);
    }
}
(await drive(near)).forEach((m, i) => {
    const [a, b] = near[i];
    min[a][b] = Math.min(raw[a][b], m);
});

// Насколько точка далека от ближайшей дороги на карте: последний участок без дороги.
const gap = {};
table.sources.forEach((s, i) => {
    if (s.distance > 700) gap[points[i].key] = Math.round(s.distance / 100) / 10;
});

const day = new Date().toISOString().slice(0, 10);
const out = `// Файл создан скриптом scripts/build-roads.mjs ${day}. Руками не править.
// Данные: OSRM на картах © OpenStreetMap contributors (ODbL), грунтовки — с поправкой из lib/retime.js.
export const roadsDate = "${day}";
export const roadKeys = ${JSON.stringify(points.map((p) => p.key))};
export const roadKm = ${JSON.stringify(km)};
export const roadMin = ${JSON.stringify(min.map((row) => row.map((m) => Math.round(m))))};
/** Километры от последней дороги на карте до самой точки. */
export const roadGap = ${JSON.stringify(gap)};
`;
writeFileSync(new URL("../src/data/roads.js", import.meta.url), out);
console.log(`Точек: ${points.length}, пар: ${points.length ** 2}, уточнено дорог: ${near.length}, без дороги рядом:`, gap);
for (const [i, m] of saved) console.log(`  ${points[i].key}: грунтовка, минус ${Math.round(m)} мин`);
