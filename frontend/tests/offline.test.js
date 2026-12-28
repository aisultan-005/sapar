import { test } from "node:test";
import assert from "node:assert/strict";
import { saveOffline } from "../src/lib/offline.js";

test("«Сохранить офлайн» сообщает о неудаче, а не ждёт вечно", async (t) => {
    const browser = (register) =>
        Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register, ready: new Promise(() => {}) } });
    t.after(() => delete navigator.serviceWorker);

    browser(() => Promise.reject(new TypeError("браузер не разрешил")));
    await assert.rejects(saveOffline({ items: [] }), /браузер не разрешил/);

    // Разрешил, но так и не запустил
    t.mock.timers.enable({ apis: ["setTimeout"] });
    browser(() => Promise.resolve({}));
    const waiting = assert.rejects(saveOffline({ items: [] }), /не запустился/);
    await new Promise(setImmediate);
    t.mock.timers.tick(15_000);
    await waiting;
});
