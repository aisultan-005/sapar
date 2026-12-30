import { useEffect, useState } from "react";
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, Wind } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { dayPoint } from "../../lib/checklist.js";
import { forecast, hasForecast } from "../../lib/weather.js";

const ICON = { clear: Sun, cloud: Cloud, fog: CloudFog, rain: CloudRain, snow: CloudSnow, storm: CloudLightning };

/** Прогноз на день поездки у первой остановки. Даты нет или она дальше двух недель — не показываем ничего. */
export default function DayWeather({ day }) {
    const { t } = useLang();
    const [w, setW] = useState(null);
    const [lat, lon] = dayPoint(day).coords;
    useEffect(() => {
        setW(null);
        if (!hasForecast(day.date)) return undefined;
        const ctrl = new AbortController();
        forecast(day.date, [lat, lon], ctrl.signal).then((v) => !ctrl.signal.aborted && setW(v));
        return () => ctrl.abort();
    }, [day.date, lat, lon]);
    if (!w) return null;
    const Icon = ICON[w.kind];
    const sign = (n) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}°`;
    return (
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" title={t("weatherSource")} className="num inline-flex min-h-[28px] items-center gap-1.5 font-semibold text-ink-2">
            <Icon size={16} aria-hidden="true" />
            <span className="sr-only">{t(`weather_${w.kind}`)}</span>
            {sign(w.min)}…{sign(w.max)}
            {w.rain >= 40 && <span className="text-accent-ink">{t("weatherRain", { n: w.rain })}</span>}
            {w.wind >= 10 && <span className="inline-flex items-center gap-1 text-warn-ink"><Wind size={14} aria-hidden="true" />{t("weatherWind", { n: w.wind })}</span>}
        </a>
    );
}
