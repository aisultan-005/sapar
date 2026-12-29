/**
 * Sapar на Cloudflare Workers. Готовые файлы сайта Cloudflare раздаёт сам и бесплатно,
 * сюда доходит только то, для чего файла нет: подбор через ИИ и адреса экранов.
 */
import { buildPrompt, cleanWishes, reachable, readPicks } from "./aiRoute.js";

const MODEL = "@cf/openai/gpt-oss-20b";
const MAX_BODY = 20_000;

const json = (data, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** Любая ошибка здесь не страшна: приложение тогда подберёт маршрут по каталогу. */
async function aiRoute(request, env) {
    if (request.method !== "POST") return json({ error: "Нужен POST" }, 405);
    if (Number(request.headers.get("Content-Length")) > MAX_BODY) return json({ error: "Слишком длинный запрос" }, 413);

    // Бесплатный ИИ один на всех: не даём одному адресу израсходовать дневной запас
    const { success } = await env.AI_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "local" });
    if (!success) return json({ error: "Слишком часто, попробуйте через минуту" }, 429);

    const wishes = (await request.json().catch(() => null))?.preferences;
    if (!wishes || typeof wishes !== "object") return json({ error: "Нужны preferences" }, 400);
    if (!env.AI) return json({ error: "ИИ не подключён" }, 503);

    const clean = cleanWishes(wishes);
    const list = reachable(clean);
    if (!list.length) return json({ error: "За столько дней никуда не доехать" }, 422);

    const answer = await env.AI.run(MODEL, {
        messages: [{ role: "user", content: buildPrompt(clean, list) }],
        response_format: { type: "json_object" },
        reasoning_effort: "low", // выбор простой, а с долгими размышлениями ответ шёл до 25 секунд
        max_tokens: 1500, // вместе с размышлениями; по умолчанию всего 256
    });
    const picks = readPicks(answer);
    if (picks.length) return json({ data: { places: picks, source: "ai" } });
    console.error("ИИ ответил не по формату:", JSON.stringify(answer).slice(0, 500));
    return json({ error: "ИИ ответил не по формату" }, 502);
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        try {
            if (url.pathname === "/api/ai/route") return await aiRoute(request, env);
            if (url.pathname === "/api/health") return json({ status: "ok", ai: Boolean(env.AI) });
        } catch (err) {
            console.error(url.pathname, err);
            return json({ error: "Ошибка сервера" }, 502);
        }
        // Файл прошлой сборки или чужой адрес API. Страницу вместо файла не отдаём: телефон запомнил бы её как код
        if (/^\/(api|assets)\//.test(url.pathname) || !["GET", "HEAD"].includes(request.method)) return json({ error: "Не найдено" }, 404);
        // /route, /place/charyn… — одна и та же страница, экран выбирает приложение
        return env.ASSETS.fetch(new Request(new URL("/", url), request));
    },
};
