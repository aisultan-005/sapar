import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ru from "../src/i18n/ru.js";
import kk from "../src/i18n/kk.js";
import en from "../src/i18n/en.js";
import { clusterPlaces } from "../src/lib/cluster.js";
import { places } from "../src/data/places.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

const css = read("../src/styles/tokens.css");
const block = (start) => css.slice(css.indexOf(start), css.indexOf("}", css.indexOf(start)));
const tokens = (text) => Object.fromEntries([...text.matchAll(/--([\w-]+):\s*(\d+ \d+ \d+);/g)].map((m) => [m[1], m[2].split(" ").map(Number)]));
const light = tokens(block(":root {"));
const themes = { светлая: light, тёмная: { ...light, ...tokens(block(':root[data-theme="dark"]')) } };

const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

test("текст читается в обеих темах: контраст не ниже 4,5", () => {
    const pairs = [
        ["ink", "bg"], ["ink", "surface"], ["ink", "surface-2"], ["ink-2", "surface"], ["ink-2", "surface-2"],
        ["muted", "bg"], ["muted", "surface"], ["muted", "surface-2"], ["accent", "bg"], ["accent", "surface"],
        ["accent-on", "accent"], ["accent-on", "accent-hover"], ["accent-ink", "accent-soft"], ["gold-ink", "gold-soft"],
        ["good-ink", "good-soft"], ["warn-ink", "warn-soft"], ["warn-ink", "surface"], ["bad-ink", "bad-soft"],
    ];
    for (const [name, t] of Object.entries(themes)) {
        for (const [a, b] of pairs) assert.ok(contrast(t[a], t[b]) >= 4.5, `${name}: ${a} на ${b} — ${contrast(t[a], t[b]).toFixed(2)}`);
        // Линия маршрута — графика, для неё норма 3
        assert.ok(contrast(t.gold, t.bg) >= 3, `${name}: нить маршрута`);
    }
});

test("переводы: одинаковые ключи и подстановки на трёх языках", () => {
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    for (const [name, dict] of Object.entries({ kk, en })) {
        assert.deepEqual(Object.keys(dict).sort(), Object.keys(ru).sort(), name);
        for (const key of Object.keys(ru)) {
            assert.ok(dict[key].trim() || !ru[key].trim(), `${name}.${key} пустой`);
            assert.equal(vars(dict[key]), vars(ru[key]), `${name}.${key}`);
        }
    }
});

test("все ключи, которые просит интерфейс, есть в словаре", () => {
    const files = [];
    const walk = (dir) => {
        for (const e of readdirSync(new URL(dir, import.meta.url), { withFileTypes: true })) {
            if (e.isDirectory()) walk(`${dir}${e.name}/`);
            else if (/\.jsx?$/.test(e.name) && !dir.includes("i18n")) files.push(`${dir}${e.name}`);
        }
    };
    walk("../src/");
    const used = new Set();
    for (const f of files) {
        const text = read(f);
        for (const m of text.matchAll(/\bt\(\s*"(\w+)"/g)) used.add(m[1]);
        for (const m of text.matchAll(/\btn\(\s*"(\w+)"/g)) used.add(`${m[1]}_many`);
        for (const m of text.matchAll(/\bt\([^()"]*\?\s*"(\w+)"\s*:\s*(?:[^"()]*\?\s*"(\w+)"\s*:\s*)?"(\w+)"/g)) m.slice(1).filter(Boolean).forEach((k) => used.add(k));
        for (const m of text.matchAll(/labelKey:\s*"(\w+)"/g)) used.add(m[1]);
    }
    const missing = [...used].filter((k) => !(k in ru));
    assert.deepEqual(missing, []);
    assert.ok(used.size > 150, String(used.size));
});

test("метки на карте: на масштабе страны собираются в группы, вблизи расходятся", () => {
    const far = clusterPlaces(places, 5);
    assert.ok(far.length < places.length / 1.5, String(far.length));
    assert.equal(far.flatMap((g) => g.places).length, places.length, "ни одно место не потерялось");
    const near = clusterPlaces(places.filter((p) => p.city === "almaty"), 13);
    assert.ok(near.every((g) => g.places.length === 1));
});
