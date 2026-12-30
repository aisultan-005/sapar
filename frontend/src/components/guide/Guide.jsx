import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { findTarget, holeFor, placeGroup, topFor, TOURS } from "../../lib/guide.js";
import { LangSwitch } from "../layout/Nav.jsx";
import Bars from "./Bars.jsx";

const HOP = [
    { transform: "none" },
    { transform: "scale(1.08, .88)", offset: 0.16 },
    { transform: "translateY(-24px) scale(.95, 1.06)", offset: 0.48 },
    { transform: "scale(1.07, .92)", offset: 0.78 },
    { transform: "none" },
];

/** Меню стоит на месте, под него страницу не прокручиваем. */
const isFixed = (el) => ["fixed", "sticky"].includes(getComputedStyle(el).position) || (el.parentElement ? isFixed(el.parentElement) : false);

const calmMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Пройденное — золотая нить, как у маршрута на карточках. */
function StepThread({ at, total }) {
    const { t } = useLang();
    return (
        <span className="flex items-center">
            <span className="sr-only">{t("guideStep", { n: Math.min(at + 1, total), total })}</span>
            {Array.from({ length: total }, (_, i) => (
                <span key={i} className="flex items-center" aria-hidden="true">
                    {i > 0 && <span className={`h-[2px] w-2.5 transition-colors duration-300 ${i <= at ? "bg-gold" : "bg-surface-3"}`} />}
                    <span className={`h-2.5 w-2.5 rounded-full border-2 transition-colors duration-300 ${i <= at ? "border-gold" : "border-surface-3"} ${i < at ? "bg-gold" : ""}`} />
                </span>
            ))}
        </span>
    );
}

/**
 * Барсик ведёт по экрану: затемняет всё, кроме одного блока, и рассказывает про него.
 * Нативный <dialog> держит фокус внутри и закрывается по Escape и кнопке «Назад» на Android.
 */
export default function Guide({ tour, onStep, onClose, onPlan }) {
    const { t } = useLang();
    const steps = TOURS[tour];
    const [index, setIndex] = useState(0);
    const [side, setSide] = useState("none");
    const dialog = useRef(null);
    const hole = useRef(null);
    const group = useRef(null);
    const cub = useRef(null);
    const primary = useRef(null);
    const at = useRef(null); // где вырез и облачко сейчас: { hole, x, y }
    const titleId = useId();
    const step = steps[index];
    const spots = steps.filter((s) => s.target);

    const go = (dir) => {
        let next = index + dir;
        // Блока на экране нет — рассказывать не о чем
        while (steps[next]?.target && !findTarget(steps[next].target)) next += dir;
        if (next >= steps.length) onClose({ done: true });
        else if (next >= 0) setIndex(next);
    };

    useEffect(() => {
        const el = dialog.current;
        el.showModal();
        // Страница под гидом стоит на месте: двигает её только сам гид
        const stop = (e) => e.preventDefault();
        el.addEventListener("wheel", stop, { passive: false });
        return () => {
            el.removeEventListener("wheel", stop);
            el.close();
        };
    }, []);

    useEffect(() => {
        const calm = calmMotion();
        const el = step.target ? findTarget(step.target) : null;
        const view = () => ({ w: window.innerWidth, h: window.innerHeight });
        const box = () => ({ w: group.current.offsetWidth, h: group.current.offsetHeight });
        const radius = el ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0;
        const fixed = Boolean(el) && isFixed(el);
        const holeNow = () => (el?.isConnected ? holeFor(el.getBoundingClientRect(), radius, fixed ? view() : null) : null);

        primary.current?.focus({ preventScroll: true });
        onStep?.(step.target);
        if (!calm) cub.current.animate(HOP, { duration: 560, easing: "cubic-bezier(.3,.7,.3,1)" });

        const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--guide-top")) || 0;
        let stop = el && !fixed ? topFor(holeNow(), view(), box(), header) : null;
        /** Сколько ещё прокрутить: к блоку, а без блока — к началу страницы. */
        const scrollLeft = (goal) => (!el ? -window.scrollY : goal && stop !== null ? goal.y - stop : 0);

        // Каждый кадр догоняем блок: так вырез не отстаёт ни от прокрутки, ни от загрузившейся картинки
        let raf = 0;
        let prev = performance.now();
        const frame = (now) => {
            if (!group.current) return; // гид уже закрыт, а кадр ещё был в очереди
            raf = requestAnimationFrame(frame);
            const k = calm || !at.current ? 1 : 1 - Math.exp(-(now - prev) / 85);
            prev = now;
            const left = scrollLeft(holeNow());
            if (Math.abs(left) >= 1) {
                const before = window.scrollY;
                window.scrollBy({ top: Math.sign(left) * Math.max(1, Math.abs(left) * k), behavior: "instant" });
                if (window.scrollY === before) stop = null; // страница кончилась
            } else stop = null;
            const goal = holeNow();
            const to = placeGroup(goal, view(), box());
            const from = at.current ?? { x: to.x, y: to.y, hole: null };
            const mix = (a, b) => a + (b - a) * k;
            // Без блока вырез схлопывается туда, где стоит облачко
            const rest = { x: to.x + box().w / 2, y: to.y + 40, w: 0, h: 0, r: 0 };
            const was = from.hole ?? rest;
            const want = goal ?? rest;
            const h = Object.fromEntries(Object.keys(want).map((key) => [key, mix(was[key], want[key])]));
            at.current = { x: mix(from.x, to.x), y: mix(from.y, to.y), hole: h };

            const s = hole.current.style;
            s.transform = `translate3d(${h.x}px, ${h.y}px, 0)`;
            s.width = `${h.w}px`;
            s.height = `${h.h}px`;
            s.borderRadius = `${h.r}px`;
            hole.current.toggleAttribute("data-empty", !goal);
            group.current.style.transform = `translate3d(${at.current.x}px, ${at.current.y}px, 0)`;
            setSide(to.side);

            // Барсик смотрит на то, о чём рассказывает
            const eyes = cub.current.getBoundingClientRect();
            const look = (delta, size) => String(goal ? Math.max(-1, Math.min(1, delta / size)).toFixed(2) : 0);
            cub.current.style.setProperty("--look-x", look(want.x + want.w / 2 - (eyes.left + eyes.width / 2), 160));
            cub.current.style.setProperty("--look-y", look(want.y + want.h / 2 - (eyes.top + eyes.height * 0.4), 120));
        };
        raf = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(raf);
    }, [index]);

    const big = !step.target;
    const last = index === steps.length - 1;
    const hello = big && !last;
    const mood = hello ? "hi" : big ? "joy" : side === "below" ? "point" : "sit";

    return (
        <dialog
            ref={dialog}
            className="guide"
            aria-label={t("guideLabel")}
            onCancel={(e) => {
                e.preventDefault();
                onClose({ done: last });
            }}
            onKeyDown={(e) => {
                if (e.key === "ArrowRight" && !last && !hello) go(1);
                if (e.key === "ArrowLeft" && index > 0) go(-1);
            }}
        >
            <div ref={hole} className="guide-hole" onClick={() => go(1)} aria-hidden="true" />
            <div ref={group} className="guide-group">
                <div ref={cub} className="guide-cub" data-big={big ? "" : undefined}>
                    <Bars size={big ? 148 : 84} mood={mood} />
                </div>
                <section aria-labelledby={titleId} className="relative rounded-[24px] bg-surface p-4 shadow-e2 sm:p-5">
                    {!big && (
                        <button type="button" onClick={() => onClose({ done: false })} aria-label={t("guideClose")} className="icon-btn absolute right-1 top-1 text-muted hover:text-ink">
                            <X size={20} />
                        </button>
                    )}
                    <div key={index} id={titleId} aria-live="polite" className={`guide-text ${big ? "pt-3 text-center" : "pr-9"}`}>
                        {step.title && <h2 className="mb-1.5 text-[24px] font-bold leading-tight">{t(step.title)}</h2>}
                        <p className={`text-base leading-snug ${big ? "text-ink-2" : "font-medium"}`}>{t(step.text)}</p>
                    </div>
                    {hello && <LangSwitch className="mt-2 justify-center" />}
                    {big ? (
                        <div className="guide-choice mt-4 flex flex-col gap-2">
                            <button ref={primary} type="button" className="btn btn-primary w-full" onClick={() => (hello ? go(1) : onPlan())}>{t(hello ? "guideShow" : "aiGenerate")}</button>
                            <button type="button" className="btn btn-plain w-full" onClick={() => onClose({ done: last })}>{t(hello ? "guideLater" : "guideLook")}</button>
                        </div>
                    ) : (
                        <div className="mt-4 flex items-center justify-between gap-3">
                            <StepThread at={spots.indexOf(step)} total={spots.length} />
                            <button ref={primary} type="button" className="btn btn-primary" onClick={() => go(1)}>{t(last ? "gotIt" : "guideNext")}</button>
                        </div>
                    )}
                </section>
            </div>
        </dialog>
    );
}
