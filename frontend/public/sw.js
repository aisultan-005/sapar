/* Sapar: работа без интернета. Файлы приложения и фото — из памяти устройства, остальное — из сети. */
const APP = "sapar-app-v1";
const PHOTOS = "sapar-photos-v1";
const MAX_PHOTOS = 220; // места, примеры кадров и сохранённые маршруты: меньше — вытеснялись бы нужные в дороге
/* Хостинг добавляет заголовок Vary: без этого кеш не узнаёт файл, скачанный другим способом */
const ANY = { ignoreVary: true };

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(APP).then((c) => c.addAll(["/", "/manifest.webmanifest", "/favicon.svg"])).then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sapar-") && k !== APP && k !== PHOTOS).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));

/** Метка «человек сохранил приложение офлайн»: такие копии держим целыми. */
const KEEP = "/__offline";

/** Докачивает файлы текущей сборки и убирает файлы прошлых. */
async function syncFiles(cache, files) {
    const list = files.filter((f) => typeof f === "string" && f.startsWith("/"));
    const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
    await cache.addAll(list.filter((f) => !have.has(f)));
    const actual = new Set(list);
    await Promise.all([...have].filter((f) => f.startsWith("/assets/") && !actual.has(f)).map((f) => cache.delete(f, ANY)));
}

/** Вышла новая версия сайта: сначала докачиваем её файлы, потом меняем страницу. */
async function refresh(cache, html) {
    if (await cache.match(KEEP, ANY)) {
        const res = await fetch("/offline-files.json", { cache: "no-store" });
        if (!res.ok) return;
        await syncFiles(cache, await res.json());
    }
    await cache.put("/", html);
}

/** Страница: свежая из сети, а если сеть молчит — сохранённая. */
async function page(event) {
    const cache = await caches.open(APP);
    try {
        const res = await Promise.race([fetch(event.request), timeout(4000)]);
        if (res.ok) event.waitUntil(refresh(cache, res.clone()).catch(() => {}));
        return res;
    } catch {
        return (await cache.match("/", ANY)) ?? Response.error();
    }
}

/** Файлы сборки не меняются под тем же именем: один раз скачали — больше не спрашиваем. */
async function asset(request) {
    const cache = await caches.open(APP);
    const hit = await cache.match(request, ANY);
    if (hit) return hit;
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
}

async function photo(request) {
    const cache = await caches.open(PHOTOS);
    const hit = await cache.match(request.url, ANY);
    if (hit) return hit;
    const res = await fetch(request);
    if (res.ok && res.type === "cors") {
        await cache.put(request.url, res.clone());
        const keys = await cache.keys();
        if (keys.length > MAX_PHOTOS) await cache.delete(keys[0]);
    }
    return res;
}

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;
    const url = new URL(request.url);
    if (request.mode === "navigate" && url.origin === self.location.origin) event.respondWith(page(event));
    else if (url.origin === self.location.origin && /^\/(assets\/|icon-|favicon|manifest)/.test(url.pathname)) event.respondWith(asset(request));
    else if (url.hostname.endsWith("wikimedia.org") && request.destination === "image") event.respondWith(photo(request));
});

self.addEventListener("message", (event) => {
    if (event.data?.type !== "SAVE_OFFLINE") return;
    const reply = (data) => event.ports[0]?.postMessage(data);
    event.waitUntil(
        (async () => {
            const app = await caches.open(APP);
            await syncFiles(app, event.data.files);
            await app.put(KEEP, new Response("1"));
            const photos = await caches.open(PHOTOS);
            // Фото — приятное дополнение: не скачалось одно, остальное всё равно сохраняем
            await Promise.allSettled(
                event.data.photos.map(async (url) => {
                    if (await photos.match(url, ANY)) return;
                    const res = await fetch(url, { mode: "cors" });
                    if (res.ok) await photos.put(url, res);
                })
            );
            reply({ ok: true });
        })().catch((err) => reply({ ok: false, error: String(err?.message || err) }))
    );
});
