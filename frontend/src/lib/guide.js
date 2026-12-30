/**
 * Гид Барсика: что показать и куда поставить облачко. Без React, поэтому проверяется тестами.
 * target — значение data-guide у блока на экране. Блока нет (например, идёт поиск) — шаг пропускается.
 */
export const TOURS = {
    home: [
        { title: "guideHiTitle", text: "guideHi" },
        { target: "city", text: "guideCity" },
        { target: "ready", text: "guideReady" },
        { target: "plan", text: "guidePlan" },
        { target: "navMap", text: "guideMap" },
        { target: "navRoute", text: "guideRoute" },
        { title: "guideByeTitle", text: "guideBye" },
    ],
    // Первый собранный маршрут
    route: [
        { target: "depart", text: "guideDepart" },
        { target: "stop", text: "guideStop" },
        { target: "offline", text: "guideOffline" },
    ],
};

const PAD = 8; // воздух между блоком и краем выреза
const GAP = 14; // между вырезом и облачком
const EDGE = 12; // до края экрана
const RIM = 4; // золотая рамка выреза и чуть-чуть воздуха

const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

/** На телефоне и компьютере меню разные, поэтому берём тот блок, который виден. */
export const findTarget = (name) => [...document.querySelectorAll(`[data-guide="${name}"]`)].find((el) => el.getClientRects().length > 0);

/** Вырез вокруг блока. Скругление повторяет сам блок. view — для меню у края экрана: рамка целиком остаётся на экране. */
export function holeFor(rect, radius = 0, view = null) {
    const x = Math.max(rect.left - PAD, view ? RIM : -Infinity);
    const y = Math.max(rect.top - PAD, view ? RIM : -Infinity);
    const w = Math.min(rect.left + rect.width + PAD, view ? view.w - RIM : Infinity) - x;
    const h = Math.min(rect.top + rect.height + PAD, view ? view.h - RIM : Infinity) - y;
    return { x, y, w, h, r: Math.min(Math.max(radius, 8) + PAD, h / 2, w / 2) };
}

/**
 * Место для Барсика с облачком: под блоком, над ним, а если блок выше экрана — поверх его нижней части.
 * Без блока — внизу экрана на телефоне и посередине на компьютере.
 */
export function placeGroup(hole, view, box) {
    if (!hole) {
        const x = (view.w - box.w) / 2;
        return { x, y: Math.max(EDGE, view.w < 640 ? view.h - box.h - EDGE * 2 : (view.h - box.h) / 2), side: "none" };
    }
    const x = clamp(hole.x + hole.w / 2 - box.w / 2, EDGE, Math.max(EDGE, view.w - box.w - EDGE));
    const below = hole.y + hole.h + GAP;
    const above = hole.y - GAP - box.h;
    if (below + box.h <= view.h - EDGE) return { x, y: below, side: "below" };
    if (above >= EDGE) return { x, y: above, side: "above" };
    return { x, y: Math.max(EDGE, view.h - EDGE - box.h), side: "over" };
}

/**
 * На какой высоте экрана остановить блок, чтобы он и облачко под ним встали целиком.
 * null — уже помещаются, прокручивать не нужно. header — высота липкой шапки.
 */
export function topFor(hole, view, box, header = 0) {
    const need = hole.h + GAP + box.h;
    const min = header + EDGE;
    if (hole.y >= min && hole.y + need <= view.h - EDGE) return null;
    return clamp((view.h - need) / 2, min, Math.max(min, view.h * 0.2));
}
