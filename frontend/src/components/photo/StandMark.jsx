/**
 * Человек несколькими толстыми линиями: силуэт мягкий и узнаётся даже высотой в палец.
 * line — [путь, толщина]; рисуем дважды: тёмный ореол и белая фигура, чтобы было видно и на снегу, и на воде.
 */
const POSES = {
    stand: { box: "0 0 44 100", w: 0.44, head: [22, 10], lines: [["M22 29V50", 17], ["M13 28 9 52", 5.5], ["M31 28 35 52", 5.5], ["M18 54 16 95", 8], ["M26 54 28 95", 8]] },
    back: { box: "0 0 44 100", w: 0.44, head: [22, 10], lines: [["M22 29V50", 17], ["M13 28 6 46", 5.5], ["M31 28 38 46", 5.5], ["M18 54 15 95", 8], ["M26 54 29 95", 8]] },
    walk: { box: "0 0 52 100", w: 0.52, head: [29, 10], lines: [["M28 28 25 50", 15], ["M22 28 12 48", 5.5], ["M34 28 41 47", 5.5], ["M24 54 20 74 10 94", 8], ["M27 54 35 72 39 95", 8]] },
    sit: { box: "0 0 64 80", w: 0.8, head: [22, 10], lines: [["M22 29V50", 16], ["M28 30 42 45", 5.5], ["M23 55 46 54", 9], ["M47 55 49 75", 8]] },
};

const Figure = ({ pose, color, extra }) => (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={pose.head[0]} cy={pose.head[1]} r="3.6" strokeWidth={7.2 + extra} />
        {pose.lines.map(([d, w]) => <path key={d} d={d} strokeWidth={w + extra} />)}
    </g>
);

/** «Встаньте сюда»: x, y (ноги) и h (рост) — проценты снимка. ratio — ширина снимка к высоте. */
export default function StandMark({ stand, ratio }) {
    const p = POSES[stand.pose];
    const w = (stand.h * p.w) / ratio;
    return (
        <span className="pointer-events-none absolute" style={{ left: `${stand.x - w / 2}%`, top: `${stand.y - stand.h}%`, width: `${w}%`, height: `${stand.h}%` }} aria-hidden="true">
            <svg viewBox={p.box} preserveAspectRatio="xMidYMax meet" className="h-full w-full overflow-visible">
                <g opacity=".55"><Figure pose={p} color="#07161B" extra={6} /></g>
                <Figure pose={p} color="#fff" extra={0} />
            </svg>
        </span>
    );
}
