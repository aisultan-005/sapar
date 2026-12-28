import L from "leaflet";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import KindIcon, { KIND_ICONS } from "../ui/KindIcon.jsx";
import Shanyrak from "../ui/Shanyrak.jsx";

/** Leaflet ждёт разметку строкой: один раз при загрузке модуля превращаем значки в SVG-текст. */
const toMarkup = (node) => {
    const el = document.createElement("div");
    const root = createRoot(el);
    flushSync(() => root.render(node));
    const html = el.innerHTML;
    root.unmount();
    return html;
};

const icons = Object.fromEntries(Object.keys(KIND_ICONS).map((kind) => [kind, toMarkup(<KindIcon kind={kind} size={18} />)]));
const home = toMarkup(<Shanyrak size={20} dot={false} />);

const pin = (html, cls, size) =>
    L.divIcon({ className: "pin", html: `<span class="pin-dot ${cls}">${html}</span>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

export const placePin = (kind, active) => pin(icons[kind] ?? icons.custom, active ? "is-on" : "", active ? 46 : 38);
export const stopPin = (label) => pin(String(label), "is-stop", 32);
export const kindPin = (kind) => pin(icons[kind], "is-stop", 32);
export const homePin = pin(home, "is-home", 36);
export const mePin = pin("", "is-me", 20);
export const clusterPin = (count) => pin(String(count), "is-group", 42);
