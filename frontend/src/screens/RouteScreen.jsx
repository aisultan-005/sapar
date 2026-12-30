import { useEffect, useState } from "react";
import { Check, ChevronDown, DownloadCloud, Eraser, Loader2, Map as MapIcon, Navigation, Share2, Sparkles, SplitSquareVertical, Waypoints } from "lucide-react";
import { Link } from "react-router-dom";
import { cityById } from "../data/cities.js";
import { useDesktop } from "../hooks/useMedia.js";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { emptyRoute } from "../lib/migrate.js";
import { isSavedOffline, offlineSupported, saveOffline } from "../lib/offline.js";
import { optimizeOrder, splitIntoDays } from "../lib/optimize.js";
import { routeName } from "../lib/place.js";
import { itemPoint } from "../lib/schedule.js";
import { todayISO } from "../lib/time.js";
import { newId, useShapes } from "../state/route.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import MapView, { RouteLines, RouteStops } from "../components/map/MapView.jsx";
import AddStopSheet from "../components/route/AddStopSheet.jsx";
import BeforeTrip from "../components/route/BeforeTrip.jsx";
import BudgetCard from "../components/route/BudgetCard.jsx";
import PhotoPlan from "../components/route/PhotoPlan.jsx";
import MapsSheet from "../components/route/MapsSheet.jsx";
import ShareSheet from "../components/route/ShareSheet.jsx";
import Timeline from "../components/route/Timeline.jsx";
import CitySheet from "../components/trip/CitySheet.jsx";
import { TripFacts } from "../components/trip/TripPreview.jsx";
import { Empty, Switch } from "../components/ui/controls.jsx";
import Bars from "../components/guide/Bars.jsx";

function EmptyRoute() {
    const { t } = useLang();
    const { openPlanner } = useSheets();
    return (
        <div className="page page-end pt-6 lg:pt-12">
            <h1 className="sr-only">{t("navRoute")}</h1>
            <Empty art={<Bars size={132} mood="hi" />} title={t("routeEmpty")} hint={t("routeEmptyHint")}>
                <button type="button" className="btn btn-primary" onClick={() => openPlanner(2)}><Sparkles size={18} aria-hidden="true" />{t("aiGenerate")}</button>
                <Link to="/" className="btn btn-plain">{t("readyRoutes")}</Link>
            </Empty>
        </div>
    );
}

/** На телефоне — три плитки в ряд, чтобы все действия были видны сразу; дальше обычные кнопки. */
const ACTION = "btn min-h-[72px] flex-col gap-1 rounded-[18px] px-2 text-sm leading-tight sm:min-h-[44px] sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:text-[15px]";

/** Кнопка со словами, а не переключатель: на тестах люди принимали его за индикатор. */
function OfflineButton() {
    const { t } = useLang();
    const { trip, notify } = useApp();
    const [state, setState] = useState("idle");
    const key = trip.route.items.map((it) => it.placeId ?? it.id).join();

    // Добавили новое место — его фото на устройстве ещё нет, кнопка снова предлагает сохранить
    useEffect(() => {
        let alive = true;
        isSavedOffline(trip.route).then((saved) => alive && setState((s) => (s === "busy" ? s : saved ? "done" : "idle"))).catch(() => {});
        return () => {
            alive = false;
        };
    }, [key]);

    const save = async () => {
        if (!offlineSupported()) {
            notify(t(import.meta.env.DEV ? "offlineDev" : "offlineBrowser"));
            return;
        }
        setState("busy");
        try {
            await saveOffline(trip.route);
            setState("done");
            notify(t("offlineDone"));
        } catch {
            setState("idle");
            notify(t("offlineFail"), { tone: "bad" });
        }
    };

    const Icon = state === "busy" ? Loader2 : state === "done" ? Check : DownloadCloud;
    return (
        <button type="button" data-guide="offline" onClick={save} disabled={state === "busy"} className={`${ACTION} ${state === "done" ? "bg-good-soft text-good-ink" : "btn-soft"}`}>
            <Icon size={18} className={state === "busy" ? "animate-spin" : ""} aria-hidden="true" />
            {t(state === "busy" ? "savingOffline" : state === "done" ? "savedOffline" : "saveOffline")}
        </button>
    );
}

function TripSettings() {
    const { t, L, date } = useLang();
    const { trip } = useApp();
    const { route } = trip;
    const [cityOpen, setCityOpen] = useState(false);
    const cell = "relative flex min-h-[60px] flex-col justify-center rounded-inner bg-surface-2 px-4 text-left hover:bg-surface-3";
    return (
        <section className="card grid grid-cols-2 gap-2 p-2">
            <button type="button" onClick={() => setCityOpen(true)} className={cell}>
                <span className="text-sm text-muted">{t("tripFrom")}</span>
                <span className="flex items-center gap-1 font-semibold">{L(cityById(route.start).name)}<ChevronDown size={16} aria-hidden="true" /></span>
            </button>
            <label className={cell}>
                <span className="text-sm text-muted">{t("tripWhen")}</span>
                <span className="font-semibold">{route.date ? date(route.date) : t("tripAnyDate")}</span>
                <input
                    type="date"
                    min={todayISO()}
                    value={route.date ?? ""}
                    onChange={(e) => trip.patch({ date: e.target.value || null })}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    className="absolute inset-0 cursor-pointer opacity-0"
                />
            </label>
            <div className="col-span-2 px-3 py-1">
                <Switch label={t("tripReturn")} checked={route.returnHome} onChange={(v) => trip.patch({ returnHome: v })} />
            </div>
            <CitySheet key={cityOpen ? "open" : "closed"} open={cityOpen} value={route.start} onPick={(start) => trip.patch({ start })} onClose={() => setCityOpen(false)} />
        </section>
    );
}

/** Название правится на месте. Невидимая копия текста задаёт высоту, поэтому длинное имя переносится, а не обрезается. */
function RouteTitle({ value, placeholder, label, onChange }) {
    const text = "col-start-1 row-start-1 min-w-0 whitespace-pre-wrap break-words px-2 py-1 font-display text-[28px] font-bold leading-tight tracking-tight sm:text-[36px]";
    return (
        <div className="-ml-2 grid grid-cols-[minmax(0,1fr)]">
            <span aria-hidden="true" className={`${text} invisible`}>{value || placeholder} </span>
            <textarea
                rows={1}
                value={value}
                placeholder={placeholder}
                maxLength={80}
                aria-label={label}
                onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, " "))}
                onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    e.currentTarget.blur();
                }}
                className={`${text} resize-none overflow-hidden rounded-inner bg-transparent outline-none placeholder:text-ink hover:bg-surface-2 focus:bg-surface-2`}
            />
        </div>
    );
}

/** Карта-подсказка: где это и как идёт дорога. Двигать можно на компьютере, на телефоне открывается большая. */
function RouteMap({ desktop }) {
    const { t } = useLang();
    const { trip } = useApp();
    const { route, schedule } = trip;
    const shapes = useShapes(schedule, route.start, trip.onRoads);
    const points = [cityById(route.start).coords, ...route.items.map(itemPoint).filter(Boolean).map((p) => p.coords)];
    return (
        <section aria-label={t("onMap")} className="card relative h-[210px] overflow-hidden sm:h-[280px] lg:h-[340px]">
            <MapView points={points} fitKey={points.join("|")} padding={[36, 36, 36, 36]} interactive={desktop}>
                <RouteLines shapes={shapes} />
                <RouteStops schedule={schedule} start={route.start} />
            </MapView>
            <Link to="/map?view=route" aria-label={t("onMap")} className={desktop ? "btn absolute bottom-3 left-3 z-[600] min-h-[40px] bg-surface px-4 text-sm shadow-e2" : "absolute inset-0 z-[600]"}>
                {desktop && <><MapIcon size={16} aria-hidden="true" />{t("onMap")}</>}
            </Link>
        </section>
    );
}

export default function RouteScreen() {
    const lang = useLang();
    const { t, tn, km, dur } = lang;
    const { trip, settings, updateSettings, notify } = useApp();
    const desktop = useDesktop();
    const [sheet, setSheet] = useState(null);
    const { route, schedule, budget } = trip;
    const name = routeName(route, lang);
    useTitle(route.items.length ? name : t("navRoute"));

    if (!route.items.length) return <EmptyRoute />;

    const withUndo = (message, change) => {
        const before = route;
        change();
        notify(message, { undo: () => trip.setRoute(before) });
    };

    const optimize = () => {
        const r = optimizeOrder(route);
        if (!r.changed || r.savedMin < 1) {
            notify(t("optimizedAlready"));
            return;
        }
        withUndo(t("optimized", { km: km(Math.max(0, r.savedKm)), dur: dur(r.savedMin) }), () => trip.setItems(() => r.items));
    };
    const split = () => {
        const items = splitIntoDays(route, newId);
        const days = Math.max(...items.map((it) => it.day)) + (items.at(-1).kind === "stay" ? 1 : 0);
        withUndo(t("splitDone", { days: tn("days", days) }), () => trip.setItems(() => items));
    };
    const clear = () => withUndo(t("cleared"), () => trip.setRoute({ ...emptyRoute(route.start), budget: route.budget }));

    const sights = route.items.filter((it) => it.kind === "place" || it.kind === "custom").length;
    const tool = "btn btn-plain min-h-[44px] shrink-0 px-4 text-sm";

    return (
        <div className="page page-end pt-5 lg:pt-10">
            <header className="mb-5 lg:mb-8">
                <h1 className="sr-only">{name}</h1>
                <RouteTitle
                    value={route.title ?? ""}
                    placeholder={routeName({ ...route, title: null }, lang)}
                    label={t("routeName")}
                    onChange={(title) => trip.patch({ title: title || null })}
                />
                <div className="mt-3"><TripFacts schedule={schedule} budget={budget} /></div>
                <div className="mt-5 grid grid-cols-3 gap-2 sm:flex">
                    <OfflineButton />
                    <button type="button" className={`${ACTION} btn-soft`} onClick={() => setSheet("maps")}><Navigation size={19} aria-hidden="true" />{t("openInMaps")}</button>
                    <button type="button" className={`${ACTION} btn-soft`} onClick={() => setSheet("share")}><Share2 size={19} aria-hidden="true" />{t("share")}</button>
                </div>
            </header>

            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-10">
                <div className="space-y-5">
                    {!desktop && <RouteMap desktop={false} />}
                    <TripSettings />
                    <div className="rail pb-1">
                        {sights > 1 && <button type="button" className={tool} onClick={optimize}><Waypoints size={17} aria-hidden="true" />{t("optimize")}</button>}
                        <button type="button" className={tool} onClick={split}><SplitSquareVertical size={17} aria-hidden="true" />{t("splitDays")}</button>
                        <button type="button" className={tool} onClick={clear}><Eraser size={17} aria-hidden="true" />{t("clear")}</button>
                    </div>
                    <Timeline
                        onAdd={(day) => setSheet({ day })}
                        onSplit={split}
                        showHint={!settings.dragHintSeen && settings.routeGuideSeen && route.items.length > 1}
                        onHintSeen={() => updateSettings({ dragHintSeen: true })}
                    />
                    <PhotoPlan />
                </div>
                <aside className="mt-8 space-y-5 lg:mt-0">
                    {desktop && <RouteMap desktop />}
                    <BudgetCard />
                    <BeforeTrip />
                </aside>
            </div>

            {sheet === "share" && <ShareSheet onClose={() => setSheet(null)} />}
            {sheet === "maps" && <MapsSheet onClose={() => setSheet(null)} />}
            {sheet?.day && <AddStopSheet day={sheet.day} onClose={() => setSheet(null)} />}
        </div>
    );
}
