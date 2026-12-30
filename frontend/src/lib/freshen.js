import { lazy } from "react";

/**
 * Файл экрана не пришёл: слабая связь или первая минута после выпуска, пока Cloudflare разносит новую сборку.
 * Повторять один import бесполезно: браузер может запомнить неудачу, а стили второй раз не подключатся.
 * Поэтому ждём, пока все файлы станут доступны, и открываем страницу заново. Маршрут лежит на устройстве и не теряется.
 */
export class LoadError extends Error {
    constructor(cause) {
        super("Файл экрана не загрузился", { cause });
        this.name = "LoadError";
    }
}

/** lazy(), который отличает «файл не пришёл» от ошибки в самом экране. */
export const lazyScreen = (load) =>
    lazy(() =>
        load().catch((cause) => {
            throw new LoadError(cause);
        })
    );

/** Паузы между проверками, около минуты вместе. */
export const PAUSES = [1500, 2500, 4000, 6000, 8000, 10_000, 12_000, 12_000];
const KEY = "sapar_reload";
const MAX_RELOADS = 3;
const FORGET_MS = 3 * 60_000;

/** Все ли файлы текущей сборки на месте. Скачиваем их целиком: после перезагрузки они возьмутся из памяти браузера. */
export async function filesReady(get = fetch) {
    const signal = AbortSignal.timeout?.(20_000);
    const ask = async (url) => {
        const res = await get(url, { cache: "no-store", signal });
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return res;
    };
    const html = await (await ask("/")).text();
    const files = (await (await ask("/offline-files.json")).json()).filter((f) => /^\/assets\/.+\.(js|css)$/.test(f));
    // Страница и список из разных сборок: обновление ещё идёт
    if (!files.some((f) => f.endsWith(".js") && html.includes(f))) return false;
    const got = await Promise.all(files.map((f) => get(f, { signal }).then(async (r) => r.ok && Boolean(await r.arrayBuffer()))));
    return got.every(Boolean);
}

const sleepFor = (ms) => new Promise((r) => setTimeout(r, ms));

/** true — можно открывать заново; false — так и не дождались или человек ушёл с экрана. */
export async function waitReady({ check = filesReady, pauses = PAUSES, sleep = sleepFor, stopped = () => false } = {}) {
    for (const ms of pauses) {
        await sleep(ms);
        if (stopped()) return false;
        if (await check().catch(() => false)) return !stopped();
    }
    return false;
}

const session = () => {
    try {
        return window.sessionStorage;
    } catch {
        return null; // хранилище запрещено
    }
};

/** Отмечает автоматическую перезагрузку. false — их уже было слишком много, дальше решает человек. */
export function noteReload(store = session(), now = Date.now()) {
    try {
        const old = JSON.parse(store.getItem(KEY) ?? "null");
        const n = old && now - old.at < FORGET_MS ? old.n : 0;
        if (n >= MAX_RELOADS) return false;
        store.setItem(KEY, JSON.stringify({ n: n + 1, at: now }));
        return true;
    } catch {
        return false; // не можем считать — не рискуем бесконечной перезагрузкой
    }
}

/** Человек нажал «Обновить» сам: считаем попытки заново. */
export function reloadByHand() {
    try {
        session()?.removeItem(KEY);
    } catch {
        /* хранилище запрещено */
    }
    window.location.reload();
}
