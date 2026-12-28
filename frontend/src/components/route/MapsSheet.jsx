import { ArrowUpRight } from "lucide-react";
import { dgisLeg, googleRoute, MAX_ROUTE_POINTS, yandexRoute } from "../../lib/links.js";
import { cityPoint, dayPoints, itemPoint } from "../../lib/schedule.js";
import { itemTitle } from "../../lib/place.js";
import { cityById } from "../../data/cities.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import Sheet from "../ui/Sheet.jsx";

export default function MapsSheet({ onClose }) {
    const lang = useLang();
    const { t, L, dur } = lang;
    const { trip } = useApp();
    const { route, schedule } = trip;
    const home = cityPoint(route.start);
    const ext = { target: "_blank", rel: "noreferrer" };

    return (
        <Sheet open onClose={onClose} title={t("openInMaps")} hint={t("mapsHint")}>
            <div className="space-y-6">
                {schedule.days.map((d) => {
                    const pts = dayPoints(d, home).map((p) => p.coords);
                    if (pts.length < 2) return null;
                    let prev = d.from.coords;
                    const legs = [...d.rows.filter((r) => r.leg).map((r) => ({ id: r.item.id, leg: r.leg, to: itemPoint(r.item).coords, name: itemTitle(r.item, lang) }))];
                    if (d.back) legs.push({ id: "home", leg: d.back.leg, to: home.coords, name: L(cityById(route.start).name) });
                    return (
                        <section key={d.day}>
                            <h3 className="mb-2 text-base font-bold">{d.rows.length ? t("dayN", { n: d.day }) : t("returnDay")}</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <a className="btn btn-soft" href={googleRoute(pts)} {...ext}>Google</a>
                                <a className="btn btn-soft" href={yandexRoute(pts)} {...ext}>{t("yandex")}</a>
                            </div>
                            {pts.length > MAX_ROUTE_POINTS && <p className="mt-2 text-sm text-muted">{t("mapsTooMany", { n: MAX_ROUTE_POINTS })}</p>}
                            <ul className="mt-2">
                                {legs.map((x) => {
                                    const from = prev;
                                    prev = x.to;
                                    return (
                                        <li key={x.id}>
                                            <a href={dgisLeg(from, x.to)} {...ext} className="flex min-h-[48px] items-center justify-between gap-3 rounded-inner px-3 hover:bg-surface-2">
                                                <span className="min-w-0 truncate text-[15px] font-medium">→ {x.name}</span>
                                                <span className="num flex shrink-0 items-center gap-1.5 text-sm text-muted">{dur(x.leg.min)} <span className="font-semibold text-accent">{t("dgis")}</span><ArrowUpRight size={15} className="text-accent" aria-hidden="true" /></span>
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    );
                })}
            </div>
        </Sheet>
    );
}
