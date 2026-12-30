import { useLang } from "../../i18n/LanguageContext.jsx";
import { minutesToTime } from "../../lib/time.js";

const X = 160, Y = 104, R = 132, RY = 84;
const at = (k) => [X - R * Math.cos(Math.PI * k), Y - RY * Math.sin(Math.PI * k)];
const arc = (a, b) => {
    const pts = Array.from({ length: 25 }, (_, i) => at(a + ((b - a) * i) / 24));
    return `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`;
};

/** Путь солнца за день: золотые края — лучший свет. visit — когда вы здесь по маршруту: [с, до] в минутах. */
export default function SunArc({ light, visit }) {
    const { t } = useLang();
    const { sunrise, sunset, morning, evening } = light;
    const k = (m) => Math.min(1, Math.max(0, (m - sunrise) / (sunset - sunrise)));
    const mid = visit ? at(k((visit[0] + visit[1]) / 2)) : null;
    return (
        <figure className="mx-auto w-full max-w-[380px]">
            <svg viewBox="0 0 320 122" className="w-full" fill="none" strokeLinecap="round" role="img" aria-label={t("sunArcLabel", { morning: minutesToTime(morning[1]), evening: minutesToTime(evening[0]), sunset: minutesToTime(sunset) })}>
                <path d={`M12 ${Y}H308`} stroke="rgb(var(--line))" strokeWidth="2" />
                <path d={arc(0, 1)} stroke="rgb(var(--surface-3))" strokeWidth="5" />
                <path d={arc(0, k(morning[1]))} stroke="#E9A93B" strokeWidth="7" />
                <path d={arc(k(evening[0]), 1)} stroke="#E9A93B" strokeWidth="7" />
                {visit && visit[1] > sunrise && visit[0] < sunset && <path d={arc(k(visit[0]), k(visit[1]))} stroke="rgb(var(--accent))" strokeWidth="5" />}
                {mid && visit[0] < sunset && <circle cx={mid[0]} cy={mid[1]} r="9" fill="rgb(var(--accent))" stroke="rgb(var(--surface))" strokeWidth="3" />}
                {[at(0), at(1)].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill="#E9A93B" stroke="rgb(var(--surface))" strokeWidth="2.5" />)}
            </svg>
            <figcaption className="num -mt-1 flex justify-between text-sm">
                <span><b className="block font-semibold">{minutesToTime(sunrise)}–{minutesToTime(morning[1])}</b><span className="text-muted">{t("lightMorning")}</span></span>
                <span className="text-right"><b className="block font-semibold">{minutesToTime(evening[0])}–{minutesToTime(sunset)}</b><span className="text-muted">{t("lightEvening")}</span></span>
            </figcaption>
        </figure>
    );
}
