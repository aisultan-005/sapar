import { addDays, todayISO } from "./time.js";

/**
 * Прогноз Open-Meteo: без ключа и регистрации. Отправляем только координаты места, не человека.
 * Прогноз есть на 16 дней вперёд, дальше честно молчим.
 */
const URL_BASE = "https://api.open-meteo.com/v1/forecast";
const KEY = "sapar_weather";
const FRESH = 3 * 3_600_000;
export const FORECAST_DAYS = 15;

export const hasForecast = (date, today = todayISO()) => Boolean(date) && date >= today && date <= addDays(today, FORECAST_DAYS);

/** Код погоды WMO → что рисуем. */
export function weatherKind(code) {
    if (code <= 1) return "clear";
    if (code <= 3) return "cloud";
    if (code <= 48) return "fog";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    return code >= 95 ? "storm" : "rain";
}

/** Ответ сервера → { kind, max, min, rain, wind } или null. */
export function readForecast(data) {
    const d = data?.daily;
    const n = (k) => (Number.isFinite(d?.[k]?.[0]) ? Math.round(d[k][0]) : null);
    if (n("temperature_2m_max") === null || n("weather_code") === null) return null;
    return { kind: weatherKind(n("weather_code")), max: n("temperature_2m_max"), min: n("temperature_2m_min"), rain: n("precipitation_probability_max") ?? 0, wind: n("wind_speed_10m_max") ?? 0 };
}

const load = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? {};
    } catch {
        return {};
    }
};

/** Последний прогноз остаётся на устройстве: в дороге без связи лучше вчерашний, чем никакого. */
export async function forecast(date, [lat, lon], signal) {
    const id = `${date}|${lat.toFixed(2)},${lon.toFixed(2)}`;
    const saved = load();
    if (saved[id] && (Date.now() - saved[id].at < FRESH || !navigator.onLine)) return saved[id].w;
    const q = new URLSearchParams({ latitude: lat.toFixed(3), longitude: lon.toFixed(3), start_date: date, end_date: date, timezone: "Asia/Almaty", wind_speed_unit: "ms", daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max" });
    try {
        const res = await fetch(`${URL_BASE}?${q}`, { signal });
        const w = res.ok ? readForecast(await res.json()) : null;
        if (w) {
            const today = todayISO();
            const keep = Object.fromEntries(Object.entries(load()).filter(([k]) => k.slice(0, 10) >= today).slice(-20));
            localStorage.setItem(KEY, JSON.stringify({ ...keep, [id]: { at: Date.now(), w } }));
            return w;
        }
    } catch {
        /* нет сети или места в памяти — покажем сохранённое, если оно есть */
    }
    return saved[id]?.w ?? null;
}
