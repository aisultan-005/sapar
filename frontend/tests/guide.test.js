import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ru from "../src/i18n/ru.js";
import kk from "../src/i18n/kk.js";
import en from "../src/i18n/en.js";
import { holeFor, placeGroup, topFor, TOURS } from "../src/lib/guide.js";

const steps = Object.values(TOURS).flat();
const sources = readdirSync(new URL("../src/", import.meta.url), { recursive: true })
    .filter((f) => f.endsWith(".jsx"))
    .map((f) => readFileSync(new URL(`../src/${f.replaceAll("\\", "/")}`, import.meta.url), "utf8"))
    .join("\n");

test("гид: у каждого шага есть короткий текст на трёх языках", () => {
    for (const s of steps) {
        for (const [lang, dict] of Object.entries({ ru, kk, en })) {
            assert.ok(dict[s.text]?.trim(), `${lang}.${s.text}`);
            if (s.title) assert.ok(dict[s.title]?.trim(), `${lang}.${s.title}`);
            // Облачко на узком телефоне: длиннее пяти строк уже никто не читает
            assert.ok(dict[s.text].length <= 110, `${lang}.${s.text}: ${dict[s.text].length} знаков`);
        }
    }
});

test("гид: каждый блок, который он подсвечивает, помечен на экране", () => {
    for (const { target } of steps.filter((s) => s.target)) {
        // У меню метка берётся из ключа вкладки, у остальных написана прямо у блока
        const inMenu = target.startsWith("nav") && sources.includes("data-guide={key}") && sources.includes(`key: "${target}"`);
        const inPlace = new RegExp(`(data-guide|guide)=(\\{[^}]*)?"${target}"`).test(sources);
        assert.ok(inMenu || inPlace, target);
    }
});

const views = [{ w: 320, h: 568 }, { w: 390, h: 844 }, { w: 844, h: 390 }, { w: 768, h: 1024 }, { w: 1440, h: 900 }];
const rects = (v) => [
    { left: 16, top: 76, width: 220, height: 74 }, // заголовок
    { left: 16, top: 300, width: Math.min(300, v.w - 32), height: 320 }, // карточка
    { left: v.w - 90, top: v.h - 64, width: 78, height: 64 }, // вкладка внизу
    { left: 4, top: 8, width: 90, height: 44 }, // меню вверху
];

test("гид: облачко всегда целиком на экране и не закрывает блок, если есть место", () => {
    for (const v of views) {
        const box = { w: Math.min(v.w - 24, 400), h: Math.min(240, v.h - 40) };
        const inside = (p, where) => assert.ok(p.x >= 0 && p.y >= 0 && p.x + box.w <= v.w && p.y + box.h <= v.h, `${v.w}×${v.h}, ${where}: ${JSON.stringify(p)}`);
        inside(placeGroup(null, v, box), "без блока");
        for (const r of rects(v)) {
            const hole = holeFor(r, 20);
            const p = placeGroup(hole, v, box);
            inside(p, JSON.stringify(r));
            if (p.side === "below") assert.ok(p.y >= hole.y + hole.h);
            if (p.side === "above") assert.ok(p.y + box.h <= hole.y);
        }
    }
});

test("гид: прокручивает, только если блок с облачком не помещаются", () => {
    const view = { w: 390, h: 844 };
    const box = { w: 366, h: 230 };
    assert.equal(topFor(holeFor({ left: 16, top: 76, width: 220, height: 74 }), view, box), null);
    const far = holeFor({ left: 16, top: 1500, width: 358, height: 220 });
    const top = topFor(far, view, box);
    assert.ok(top >= 0 && top + far.h + 14 + box.h <= view.h, String(top));
    // На компьютере блок не прячется под шапку
    assert.ok(topFor(holeFor({ left: 16, top: -300, width: 380, height: 320 }), { w: 1440, h: 700 }, box, 65) > 65);
});

test("гид: рамка у меню не вылезает за край экрана", () => {
    const view = { w: 390, h: 844 };
    const h = holeFor({ left: 312, top: 780, width: 78, height: 64 }, 0, view);
    assert.ok(h.x + h.w <= view.w && h.y + h.h <= view.h && h.w > 60 && h.h > 50, JSON.stringify(h));
});
