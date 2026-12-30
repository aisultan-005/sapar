import "./guide.css";

const FUR = "#CBD4D7";
const FUR_LIGHT = "#D9E0E2";
const FUR_DARK = "#BAC5CA";
const WHITE = "#FAFCFC";
const SPOT = "#5C6B73";
const PINK = "#EDBDB3";
const LINE = "#3E4C53";

/** Пятно-розетка: незамкнутое кольцо, как у настоящего барса. */
const Rosette = ({ at, turn = 0 }) => (
    <path transform={`translate(${at}) rotate(${turn})`} d="M-4 1.2A4 4 0 0 1-.8-4M1.8-3.6A4 4 0 0 1 4 1M2.8 3A4 4 0 0 1-2.4 3.4" stroke={SPOT} strokeWidth="2.6" fill="none" strokeLinecap="round" />
);

const Spot = ({ at, rx, ry, turn = 0 }) => <ellipse transform={`translate(${at}) rotate(${turn})`} rx={rx} ry={ry} />;

function Eye({ x }) {
    return (
        <>
            <ellipse cx={x} cy="54" rx="8.2" ry="9.4" fill="#1C2B31" />
            <ellipse cx={x} cy="54.8" rx="6.4" ry="7.6" fill="#17A0B1" />
            <g className="bars-pupil">
                <ellipse cx={x} cy="54.8" rx="3.8" ry="5.3" fill="#0D1B20" />
                <circle cx={x - 2.4} cy="51" r="2.7" fill="#fff" />
                <circle cx={x + 2.4} cy="58.6" r="1.3" fill="#fff" opacity=".75" />
            </g>
        </>
    );
}

/** Лапа снизу: стоит на краю облачка. */
const Leg = ({ x }) => (
    <>
        <path d={`M${x} 111v20`} stroke={FUR_LIGHT} strokeWidth="14" strokeLinecap="round" />
        <ellipse cx={x} cy="134" rx="8.6" ry="5.6" fill={WHITE} />
        <path d={`M${x - 2.5} 134.5v3M${x + 2.5} 134.5v3`} stroke="#93A2A9" strokeWidth="1.6" strokeLinecap="round" />
    </>
);

/** Поднятая лапа с подушечками. */
const RaisedPaw = () => (
    <>
        <path d="M84 107c9-4 15-11 18-20" stroke={FUR_LIGHT} strokeWidth="13.5" fill="none" strokeLinecap="round" />
        <circle cx="104" cy="81" r="9.6" fill={WHITE} />
        <g fill={PINK}>
            <ellipse cx="104" cy="84" rx="4" ry="3.2" />
            <circle cx="98.4" cy="78.6" r="1.9" /><circle cx="104" cy="76.4" r="1.9" /><circle cx="109.6" cy="78.6" r="1.9" />
        </g>
    </>
);

/**
 * Барсик, гид по Sapar: барсёнок в тақие, с рюкзаком. Нарисован кодом, поэтому чёткий в любом размере и живой.
 * mood: "sit" — сидит, "point" — поднял лапу, "hi" — машет, "joy" — радуется.
 * Взгляд ведут переменные --look-x и --look-y (от −1 до 1) на любом родителе.
 */
export default function Bars({ size = 96, mood = "sit", className = "" }) {
    const raised = mood !== "sit";
    const joy = mood === "joy";
    return (
        <svg viewBox="0 0 130 146" width={size} height={(size * 146) / 130} className={`bars ${className}`} aria-hidden="true">
            <ellipse cx="68" cy="140" rx="36" ry="4" fill="#0A1519" opacity=".16" />

            <g className="bars-tail" fill="none">
                <path d="M46 126C20 132 4 114 12 92 16 80 11 72 9 64" stroke={FUR} strokeWidth="19" strokeLinecap="round" />
                <path d="M9.3 66l-.7-4.5" stroke="#4B5A62" strokeWidth="19" strokeLinecap="round" />
                <path d="M4 81.5c4.5-2.5 12-2.5 17.5 0M2.5 96c4 .5 8 2 11.5 4.5M8 113c3-3 6-4.5 10-5M22 125c.5-3.5 1.5-6 3.5-9" stroke={SPOT} strokeWidth="4.5" strokeLinecap="round" />
            </g>

            {/* Рюкзак виден по бокам, лямки спереди */}
            <rect x="35" y="82" width="66" height="42" rx="15" fill="#075463" />
            <rect x="29" y="98" width="12" height="20" rx="6" fill="#0A6B7B" /><rect x="95" y="98" width="12" height="20" rx="6" fill="#0A6B7B" />
            <path d="M48 94c-7 11-10 26-7 40h54c3-14 0-29-7-40-5-8-35-8-40 0z" fill={FUR} />
            <ellipse cx="68" cy="112" rx="14" ry="20" fill={WHITE} />
            <path d="M46.5 98c-1.5 11-2 20 0 30M89.5 98c1.5 11 2 20 0 30" stroke="#0A8497" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <rect x="42" y="108" width="8" height="6" rx="2" fill="#E2B457" /><rect x="86" y="108" width="8" height="6" rx="2" fill="#E2B457" />
            <ellipse cx="43" cy="129" rx="14" ry="10" fill={FUR_DARK} /><ellipse cx="93" cy="129" rx="14" ry="10" fill={FUR_DARK} />
            <Rosette at="43 125" turn={10} /><Rosette at="94 125" turn={60} />
            <ellipse cx="37" cy="134" rx="9" ry="5.5" fill={WHITE} /><ellipse cx="99" cy="134" rx="9" ry="5.5" fill={WHITE} />
            <Leg x={58.5} />
            {!raised && <Leg x={77.5} />}

            <g className="bars-head">
                <g className="bars-nod">
                    <circle cx="38" cy="29" r="12" fill="#8E9DA4" /><path d="M27 34a12 12 0 0 1 14-16.5" stroke="#4B5A62" strokeWidth="4.5" fill="none" strokeLinecap="round" /><circle cx="40.5" cy="31.5" r="6.8" fill={PINK} />
                    <g className="bars-ear">
                        <circle cx="98" cy="29" r="12" fill="#8E9DA4" /><path d="M109 34a12 12 0 0 0-14-16.5" stroke="#4B5A62" strokeWidth="4.5" fill="none" strokeLinecap="round" /><circle cx="95.5" cy="31.5" r="6.8" fill={PINK} />
                    </g>
                    <path d="M68 17c23 0 38 14 38 35 0 5 3 8 6 11-4 1-6 3-7 6-5 14-19 21-37 21s-32-7-37-21c-1-3-3-5-7-6 3-3 6-6 6-11 0-21 15-35 38-35z" fill={FUR} />
                    <g fill={SPOT}>
                        <Spot at="46.5 33" rx={3.4} ry={2.5} turn={-38} /><Spot at="89.5 33" rx={3.4} ry={2.5} turn={38} />
                        <Spot at="36 47" rx={2.3} ry={3.2} /><Spot at="100 47" rx={2.3} ry={3.2} />
                        <Spot at="36.5 67" rx={3.2} ry={2.2} turn={24} /><Spot at="99.5 67" rx={3.2} ry={2.2} turn={-24} />
                        <Spot at="45 77" rx={3} ry={2} turn={34} /><Spot at="91 77" rx={3} ry={2} turn={-34} />
                    </g>
                    <g fill={WHITE}>
                        <Spot at="51 41" rx={6.5} ry={3.8} turn={-14} /><Spot at="85 41" rx={6.5} ry={3.8} turn={14} />
                        <path d="M68 57c5 0 7 3 12 4 6 1 9 5 9 10.5C89 80 80 86 68 86s-21-6-21-14.5c0-5.5 3-9.5 9-10.5 5-1 7-4 12-4z" />
                    </g>
                    {joy ? (
                        <path d="M43 57c2.5-7 13.5-7 16 0M77 57c2.5-7 13.5-7 16 0" stroke="#1C2B31" strokeWidth="4" fill="none" strokeLinecap="round" />
                    ) : (
                        <g className="bars-eyes"><Eye x={51} /><Eye x={85} /></g>
                    )}
                    <path d="M62.5 63.5c0-2 2.5-3 5.5-3s5.5 1 5.5 3-3 5-5.5 5-5.5-3-5.5-5z" fill="#D98A80" />
                    {joy && <path d="M60.5 73c4 1.6 11 1.6 15 0 0 5.5-3 9-7.5 9s-7.5-3.5-7.5-9z" fill="#8C3B3B" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />}
                    <path d="M68 68.5v4M68 72.5c-1.5 3.5-6 4-8.5 1.5M68 72.5c1.5 3.5 6 4 8.5 1.5" stroke={LINE} strokeWidth="2.1" fill="none" strokeLinecap="round" />
                    <path d="M52 69.5l-13-2.5M52 73.5l-12 2M84 69.5l13-2.5M84 73.5l12 2" stroke="#7F9098" strokeWidth="1.3" strokeLinecap="round" opacity=".75" />
                    <circle cx="42.5" cy="65" r="4.6" fill="#F0967A" opacity=".32" /><circle cx="93.5" cy="65" r="4.6" fill="#F0967A" opacity=".32" />
                    {/* Тақия с орнаментом */}
                    <path d="M47 24c2-13 10-19 21-19s19 6 21 19c-12-5-30-5-42 0z" fill="#0A8497" />
                    <path d="M45.5 27c13-6.5 32-6.5 45 0l-1-6.5c-12.5-5.5-30.5-5.5-43 0z" fill="#E2B457" />
                    <path d="M53 21.5q2.5-2 4.5 0t4.5-.6M74 20.9q2.5 1.6 4.5 0t4.5.6" stroke="#075463" strokeWidth="1.5" fill="none" strokeLinecap="round" /><circle cx="68" cy="20.5" r="2" fill="none" stroke="#075463" strokeWidth="1.5" />
                    <circle cx="68" cy="5" r="2.6" fill="#E2B457" />
                </g>
            </g>

            {/* Платок поверх подбородка: голова наклоняется, а шея нет */}
            <path d="M46 87c13 7 31 7 44 0 2 3 2 6 0 8-13 7-31 7-44 0-2-2-2-5 0-8z" fill="#0A8497" /><path d="M62 98l6 12 6-12z" fill="#0A8497" /><circle cx="68" cy="96" r="3.8" fill="#E2B457" />
            {raised && <g className={mood === "hi" ? "bars-wave" : ""}><RaisedPaw /></g>}
        </svg>
    );
}
