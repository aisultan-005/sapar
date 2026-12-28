/** Время, длительности и солнце. Все часы — местные: в Казахстане единый пояс UTC+5 с 01.03.2024. */
const KZ_UTC_OFFSET_MIN = 5 * 60;

/** Парсит "2ч", "1.5ч", "1ч 30мин", "30мин", "2h", "—" → число часов (float). Так отвечает AI. */
export const parseDurationHours = (str) => {
    if (!str || typeof str !== "string") return 0;
    const s = str.toLowerCase().replace(/\s+/g, "").replace(",", ".");
    if (s === "—" || s === "-" || s === "") return 0;
    const hourRe = /(\d+(?:\.\d+)?)(сағ|час|ч|h)/;
    const h = s.match(hourRe);
    const rest = h ? s.replace(hourRe, "") : s;
    const m = rest.match(/(\d+(?:\.\d+)?)(мин|min|м|m)/);
    const hours = h ? parseFloat(h[1]) : 0;
    const mins = m ? parseFloat(m[1]) : 0;
    return hours + mins / 60;
};

/** "09:30" → 570 (минуты от полуночи) или null. */
export const timeToMinutes = (time) => {
    const m = String(time || "").match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** 570 → "09:30"; минуты за полночь заворачиваются на следующий день. */
export const minutesToTime = (mins) => {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export const roundTo = (n, step) => Math.round(n / step) * step;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isISODate = (s) => typeof s === "string" && DATE_RE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** "2027-01-02" + 1 → "2027-01-03" */
export const addDays = (iso, n) => {
    const d = new Date(`${iso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

/** Сегодняшняя дата по времени Казахстана. */
export const todayISO = (now = new Date()) =>
    new Date(now.getTime() + KZ_UTC_OFFSET_MIN * 60_000).toISOString().slice(0, 10);

export const isWeekend = (iso) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());

/**
 * Восход и закат в минутах от полуночи по местному времени.
 * Упрощённые формулы NOAA, точности до пары минут для планирования хватает.
 */
export function sunTimes(iso, [lat, lon]) {
    const rad = Math.PI / 180;
    const start = Date.UTC(Number(iso.slice(0, 4)), 0, 1);
    const day = Math.floor((Date.parse(`${iso}T00:00:00Z`) - start) / 86_400_000) + 1;
    const g = ((2 * Math.PI) / 365) * (day - 1 + 0.5);
    const eqTime =
        229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const decl =
        0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
        0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const cosH = Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl);
    const h = Math.acos(Math.min(1, Math.max(-1, cosH))) / rad;
    const noon = 720 - 4 * lon - eqTime + KZ_UTC_OFFSET_MIN;
    return { sunrise: Math.round(noon - 4 * h), sunset: Math.round(noon + 4 * h) };
}
