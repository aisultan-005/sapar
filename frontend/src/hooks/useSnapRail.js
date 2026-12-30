import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

/** Какая карточка ближе всего к середине ряда. */
const nearest = (rail) => {
    const middle = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let gap = Infinity;
    [...rail.children].forEach((el, i) => {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle);
        if (d < gap) [best, gap] = [i, d];
    });
    return best;
};

/**
 * Ряд карточек, которые листают по одной: пальцем — родная прокрутка браузера, кнопками — go(±1).
 * index — выбранная карточка, onIndex — человек пролистнул на другую.
 */
export function useSnapRail(index, onIndex) {
    const ref = useRef(null);
    const timer = useRef(0);
    const first = useRef(true);
    const latest = useRef({});
    latest.current = { index, onIndex };

    const show = useCallback((i, smooth) => {
        const rail = ref.current;
        const el = rail?.children[i];
        if (!el) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        rail.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - rail.clientWidth / 2, behavior: smooth && !calm ? "smooth" : "instant" });
    }, []);

    useLayoutEffect(() => {
        const rail = ref.current;
        if (rail && nearest(rail) !== index) show(index, !first.current);
        first.current = false;
    }, [index, show]);
    useEffect(() => () => clearTimeout(timer.current), []);

    const onScroll = () => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            if (!ref.current) return;
            const i = nearest(ref.current);
            if (i !== latest.current.index) latest.current.onIndex(i);
        }, 110);
    };
    const go = (dir) => {
        const next = Math.min(Math.max(index + dir, 0), (ref.current?.children.length ?? 1) - 1);
        if (next !== index) onIndex(next);
    };
    return { ref, onScroll, go };
}
