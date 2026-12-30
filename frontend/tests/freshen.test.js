import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { filesReady, noteReload, waitReady } from "../src/lib/freshen.js";

const FILES = ["/icon-192.png", "/assets/index-a.js", "/assets/index-a.css", "/assets/MapScreen-a.js", "/assets/font.woff2"];
const PAGE = '<script type="module" src="/assets/index-a.js"></script>';
/** Сервер: missing — файлы, которых ещё нет. */
const server = ({ html = PAGE, files = FILES, missing = [] } = {}) => {
    const asked = [];
    const get = async (url) => {
        asked.push(url);
        if (missing.includes(url)) return new Response("{}", { status: 404 });
        return new Response(url === "/" ? html : url === "/offline-files.json" ? JSON.stringify(files) : "ok");
    };
    return { get, asked };
};

test("файлы готовы, только когда на месте каждый", async () => {
    const all = server();
    assert.equal(await filesReady(all.get), true);
    assert.ok(!all.asked.includes("/assets/font.woff2") && !all.asked.includes("/icon-192.png"), "лишнего не качаем");
    assert.equal(await filesReady(server({ missing: ["/assets/MapScreen-a.js"] }).get), false);
    assert.equal(await filesReady(server({ missing: ["/assets/index-a.css"] }).get), false);
});

test("страница и список из разных сборок: обновление ещё идёт", async () => {
    assert.equal(await filesReady(server({ html: PAGE.replace("index-a", "index-b") }).get), false);
});

test("ждём, пока файлы появятся; сбой сети ожидание не обрывает", async () => {
    let n = 0;
    const slept = [];
    const check = async () => {
        n += 1;
        if (n === 1) throw new Error("нет сети");
        return n === 3;
    };
    assert.equal(await waitReady({ check, sleep: async (ms) => slept.push(ms) }), true);
    assert.equal(slept.length, 3);
    assert.equal(await waitReady({ check: async () => false, sleep: async () => {}, pauses: [1, 1] }), false, "не вечно");
    let asked = 0;
    assert.equal(await waitReady({ check: async () => (asked += 1), sleep: async () => {}, stopped: () => true }), false);
    assert.equal(asked, 0, "ушли с экрана — ничего не качаем");
});

test("страница не перезагружается по кругу", () => {
    const m = new Map();
    const store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
    assert.deepEqual([0, 1, 2, 3, 4].map((i) => noteReload(store, 1000 + i)), [true, true, true, false, false]);
    assert.equal(noteReload(store, 1000 + 4 * 60_000), true, "через несколько минут считаем заново");
    assert.equal(noteReload(null), false, "хранилища нет — сами не перезагружаем");
});

test("каждый отдельный кусок приложения грузится через lazyScreen", () => {
    const src = new URL("../src/", import.meta.url);
    const files = readdirSync(src, { recursive: true }).filter((f) => /\.jsx?$/.test(f) && !f.endsWith("freshen.js"));
    const naked = files.filter((f) => /(?<![\w.])lazy\(/.test(readFileSync(new URL(f.replaceAll("\\", "/"), src), "utf8")));
    assert.deepEqual(naked, []);
});
