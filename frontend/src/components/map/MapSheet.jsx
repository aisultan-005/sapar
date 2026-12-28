import { useRef, useState } from "react";
import { useLang } from "../../i18n/LanguageContext.jsx";

const ORDER = ["full", "half", "peek"];

/**
 * Шторка со списком поверх карты: три положения, тянется за верхнюю часть.
 * Двигаем через transform, а низ списка поднимаем отступом, чтобы до него можно было долистать.
 */
export default function MapSheet({ snap, onSnap, hidden, header, children }) {
    const { t } = useLang();
    const ref = useRef(null);
    const drag = useRef(null);
    const [offset, setOffset] = useState(null);

    const down = (e) => {
        if (e.button) return;
        drag.current = { y: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0, moved: false, id: e.pointerId };
    };
    const move = (e) => {
        const d = drag.current;
        if (!d) return;
        const dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dy) < 6) return;
        if (!d.moved) {
            d.moved = true;
            e.currentTarget.setPointerCapture(d.id);
        }
        const dt = Math.max(1, e.timeStamp - d.lastT);
        d.v = (e.clientY - d.lastY) / dt;
        d.lastY = e.clientY;
        d.lastT = e.timeStamp;
        setOffset(dy);
    };
    const up = () => {
        const d = drag.current;
        drag.current = null;
        if (!d?.moved) return;
        const el = ref.current;
        const box = el.getBoundingClientRect();
        const parent = el.parentElement.getBoundingClientRect();
        const share = (parent.bottom - box.top) / box.height; // какая часть шторки видна
        let next = share > 0.74 ? "full" : share > 0.3 ? "half" : "peek";
        if (Math.abs(d.v) > 0.45) next = ORDER[Math.min(2, Math.max(0, ORDER.indexOf(snap) + (d.v > 0 ? 1 : -1)))];
        setOffset(null);
        onSnap(next);
    };

    const toggle = () => {
        if (drag.current?.moved) return;
        onSnap(snap === "full" ? "half" : "full");
    };

    return (
        <section
            ref={ref}
            aria-label={t("mapSheet")}
            inert={hidden ? "" : undefined}
            className="map-sheet absolute inset-x-0 bottom-0 z-[700] flex flex-col rounded-t-[26px] bg-surface shadow-e2"
            data-snap={hidden ? "hidden" : snap}
            style={offset !== null ? { transform: `translateY(max(0px, calc(var(--shift) + ${offset}px)))`, transition: "none" } : undefined}
        >
            <div
                className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
            >
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={t(snap === "full" ? "mapSheetDown" : "mapSheetUp")}
                    aria-expanded={snap === "full"}
                    className="flex h-8 w-full items-center justify-center"
                >
                    <span className="h-1.5 w-11 rounded-full bg-surface-3" />
                </button>
                {header}
            </div>
            <div className="map-sheet-body min-h-0 flex-1 overflow-y-auto overscroll-contain px-3">{children}</div>
        </section>
    );
}
