import { photoOf } from "../data/photos.js";
import { placeById } from "../data/places.js";
import { shotPhoto, shotsOf } from "../data/shots.js";

/**
 * Service worker есть только в собранном приложении: в разработке он мешал бы видеть правки.
 * Нет его и в некоторых браузерах: встроенных в соцсети на iPhone, в приватных окнах.
 */
export const offlineSupported = () => import.meta.env.PROD && "serviceWorker" in navigator;

export function registerWorker() {
    if (!offlineSupported()) return;
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {
            /* без него приложение работает как обычный сайт */
        });
    });
}

/** Фото остановок и примеры кадров к ним: в степи подсказка «как снять» нужна как раз без связи. */
const routePhotos = (route) => {
    const slugs = route.items.map((it) => placeById(it.placeId)?.slug).filter(Boolean);
    return [...new Set(slugs.flatMap((slug) => [photoOf(slug)?.small, ...shotsOf(slug).map((s) => shotPhoto(s, slug).large)]).filter(Boolean))];
};

/** Этот маршрут уже лежит на устройстве? Спрашиваем сам кеш, а не запоминаем отдельно. */
export async function isSavedOffline(route) {
    if (!offlineSupported() || !(await caches.has("sapar-app-v1"))) return false;
    const any = { ignoreVary: true };
    const app = await caches.open("sapar-app-v1");
    if (!(await app.match("/__offline", any))) return false;
    const photos = await caches.open("sapar-photos-v1");
    const found = await Promise.all(routePhotos(route).map((url) => photos.match(url, any)));
    return found.every(Boolean);
}

/** Готовый service worker. Не запустился — ошибка, а не вечное ожидание: сам ready о неудаче не сообщает. */
async function readyWorker() {
    await navigator.serviceWorker.register("/sw.js");
    const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() => reject(new Error("service worker не запустился")), 15_000)),
    ]);
    return reg.active;
}

/**
 * Кладёт в память устройства всё, что нужно в дороге: само приложение и фото остановок.
 * Маршрут и таблица дорог уже на устройстве. Подложку карты заранее не качаем:
 * правила OpenStreetMap это запрещают.
 */
export async function saveOffline(route) {
    const worker = await readyWorker();
    const photos = routePhotos(route);
    const manifest = await fetch("/offline-files.json").then((r) => (r.ok ? r.json() : Promise.reject(new Error("нет списка файлов"))));

    return new Promise((resolve, reject) => {
        const channel = new MessageChannel();
        const timer = setTimeout(() => reject(new Error("время вышло")), 45_000);
        channel.port1.onmessage = ({ data }) => {
            clearTimeout(timer);
            if (data?.ok) resolve(data);
            else reject(new Error(data?.error || "не сохранилось"));
        };
        worker.postMessage({ type: "SAVE_OFFLINE", files: manifest, photos }, [channel.port2]);
    });
}
