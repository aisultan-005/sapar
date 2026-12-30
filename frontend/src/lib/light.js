import { sunTimes, todayISO } from "./time.js";

/**
 * Свет для фото. Всё считается из координат и даты, интернет не нужен.
 * Высота солнца: ниже 6° — золотой час, от 0 до −6° — синий, выше 40° — жёсткий полуденный свет.
 * Горы вокруг не учитываем: в ущелье солнце уходит раньше.
 */
const RAD = Math.PI / 180;
const UTC_OFFSET = 5 * 60;
export const GOLDEN = 6;
export const HARSH = 40;

/** Где солнце: высота над горизонтом и азимут (0 — север, 90 — восток), в градусах. min — минуты от полуночи. */
export function sunPosition(iso, min, [lat, lon]) {
    const start = Date.UTC(Number(iso.slice(0, 4)), 0, 1);
    const day = Math.floor((Date.parse(`${iso}T00:00:00Z`) - start) / 86_400_000) + 1;
    const g = ((2 * Math.PI) / 365) * (day - 1 + (min - UTC_OFFSET) / 1440);
    const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const decl =
        0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
        0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const hour = ((min + eqTime + 4 * lon - UTC_OFFSET) / 4 - 180) * RAD;
    const sinH = Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(hour);
    const azimuth = Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(lat * RAD) - Math.tan(decl) * Math.cos(lat * RAD)) / RAD + 180;
    return { height: Math.asin(sinH) / RAD, azimuth: (azimuth + 360) % 360 };
}

/** Первая минута в промежутке, когда солнце пересекает высоту. Идём по минуте: это доли миллисекунды. */
function cross(iso, coords, height, from, to, rising) {
    for (let m = from; m <= to; m++) {
        const h = sunPosition(iso, m, coords).height;
        if (rising ? h >= height : h <= height) return m;
    }
    return to;
}

/** Отрезки света за день, в минутах: { sunrise, sunset, morning: [от, до], evening: [от, до], blue: [от, до] }. */
export function lightTimes(iso, coords) {
    const { sunrise, sunset } = sunTimes(iso, coords);
    const noon = Math.round((sunrise + sunset) / 2);
    return {
        sunrise,
        sunset,
        morning: [sunrise, cross(iso, coords, GOLDEN, sunrise, noon, true)],
        evening: [cross(iso, coords, GOLDEN, noon, sunset, false), sunset],
        blue: [sunset, cross(iso, coords, -6, sunset, sunset + 90, false)],
    };
}

/** Какой свет в эту минуту: night, blue, golden, soft, harsh. */
export function lightAt(iso, min, coords) {
    const { height } = sunPosition(iso, min, coords);
    if (height < -6) return "night";
    if (height < -0.8) return "blue";
    if (height < GOLDEN) return "golden";
    return height < HARSH ? "soft" : "harsh";
}

/** Без даты поездки берём ближайший подходящий месяц: середину сезона, а не декабрь для летнего озера. */
export function lightDate(date, months, today = todayISO()) {
    if (date) return date;
    const month = Number(today.slice(5, 7));
    if (!months || months.includes(month)) return today;
    const next = [...months].sort((a, b) => ((a - month + 12) % 12) - ((b - month + 12) % 12))[0];
    return `${Number(today.slice(0, 4)) + (next < month ? 1 : 0)}-${String(next).padStart(2, "0")}-15`;
}

/** Когда снимать кадр: промежуток [от, до] в минутах. */
export function shotTime(when, iso, coords) {
    const l = lightTimes(iso, coords);
    const noon = Math.round((l.sunrise + l.sunset) / 2);
    return {
        sunrise: l.morning,
        // Утром над водой обычно тише всего, поэтому «штиль» — первые два часа света
        morning: [l.sunrise, l.sunrise + 120],
        day: [noon - 120, noon + 120],
        sunset: l.evening,
        blue: l.blue,
        any: [l.sunrise, l.sunset],
    }[when];
}

/** Стоит ли подождать хорошего света: сколько минут до вечернего золотого часа, если уезжать раньше него. */
export function waitForGolden(iso, arrive, leave, coords, max = 150) {
    const [from, to] = lightTimes(iso, coords).evening;
    if (arrive > to || leave >= to - 10) return null;
    const need = to - leave;
    return need <= max && from > arrive - 60 ? { until: to, extra: need } : null;
}
