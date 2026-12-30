import { useEffect, useMemo, useRef, useState } from "react";
import {
    closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowUpRight, BedDouble, Camera, Car, ChevronDown, GripVertical, Plus, Sunset, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { cityById } from "../../data/cities.js";
import { placeById } from "../../data/places.js";
import { dgisLeg } from "../../lib/links.js";
import { stayNear } from "../../lib/optimize.js";
import { itemTitle } from "../../lib/place.js";
import { buildSchedule, compactRoute, itemPoint } from "../../lib/schedule.js";
import { shotsOf } from "../../data/shots.js";
import { lightAt, lightDate, waitForGolden } from "../../lib/light.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import KindIcon from "../ui/KindIcon.jsx";
import Photo from "../ui/Photo.jsx";
import Shanyrak from "../ui/Shanyrak.jsx";
import { Stepper } from "../ui/controls.jsx";
import ShotSheet from "../photo/ShotSheet.jsx";
import DayWeather from "./DayWeather.jsx";
import Flag from "./Flag.jsx";
import { clock, daysOver, flagText } from "./flags.js";

/** Колонки ленты: время, нить, содержимое. Одинаковы для дорог, остановок и возвращения. */
const GRID = "grid grid-cols-[46px_28px_minmax(0,1fr)] gap-x-2 sm:grid-cols-[56px_32px_minmax(0,1fr)] sm:gap-x-3";

/** Время прибытия. «+1» — уже следующие сутки. */
function Clock({ at }) {
    const over = daysOver(at);
    return <>{clock(at)}{over > 0 && <span className="block text-xs font-medium leading-3 text-warn-ink">+{over}</span>}</>;
}

/** Дорога между остановками — ссылка на этот отрезок в 2ГИС. */
function Leg({ leg, from, to, mark = "" }) {
    const { t, km, dur } = useLang();
    return (
        <div className={GRID}>
            <span />
            <span className="thread-dotted min-h-[44px]" aria-hidden="true" />
            <a
                href={dgisLeg(from, to)}
                target="_blank"
                rel="noreferrer"
                aria-label={`${dur(leg.min)}, ${km(leg.km)}. ${t("legIn2gis")}`}
                className="num inline-flex min-h-[44px] items-center gap-2 justify-self-start rounded-full pr-3 text-sm font-medium text-muted hover:text-accent"
            >
                <Car size={16} aria-hidden="true" />
                <span className={mark}>{dur(leg.min)} · {km(leg.km)}{leg.exact ? "" : ` (${t("estimated")})`}</span>
                <span className="inline-flex items-center gap-0.5 text-accent">{t("dgis")}<ArrowUpRight size={14} aria-hidden="true" /></span>
            </a>
        </div>
    );
}

/** Свет в часы визита и, если до золотого часа недолго, предложение его дождаться. */
function StopLight({ row, date, place, onShots }) {
    const { t } = useLang();
    const { trip } = useApp();
    const { item } = row;
    const wait = waitForGolden(date, row.arrive, row.leave, place.coords);
    const count = shotsOf(place.slug).length;
    return (
        <div className="rounded-inner bg-gold-soft px-3.5 py-3 text-sm text-gold-ink">
            <p className="font-medium">{t(`visit_${lightAt(date, (row.arrive + row.leave) / 2, place.coords)}`)}</p>
            {(wait || count > 0) && (
                <div className="mt-2 flex flex-wrap gap-2">
                    {count > 0 && <button type="button" onClick={() => onShots({ place, date })} className="btn min-h-[40px] bg-surface px-4 text-sm text-ink"><Camera size={16} aria-hidden="true" />{t("shotsCount", { n: count })}</button>}
                    {wait && <button type="button" onClick={() => trip.updateItem(item.id, { stay: Math.min(720, Math.ceil((item.stay + wait.extra) / 5) * 5) })} className="btn min-h-[40px] bg-surface px-4 text-sm text-ink"><Sunset size={16} aria-hidden="true" />{t("waitSunset", { time: clock(wait.until) })}</button>}
                </div>
            )}
        </div>
    );
}

function StopControls({ row, days, date, onClose, onShots }) {
    const lang = useLang();
    const { t, dur } = lang;
    const { trip, notify } = useApp();
    const { item } = row;
    const place = item.placeId != null ? placeById(item.placeId) : null;

    const remove = () => {
        const before = trip.route;
        trip.removeItem(item.id);
        notify(t("removed", { name: itemTitle(item, lang) }), { undo: () => trip.setRoute(before) });
    };

    return (
        <div className="anim-fade mt-3 space-y-3 border-t border-line pt-3">
            {item.kind !== "stay" && (
                <div className="flex items-center justify-between gap-2">
                    <span className="whitespace-nowrap text-sm font-medium text-ink-2">{t("stayHere")}</span>
                    <Stepper
                        value={dur(item.stay, { exact: true })}
                        onLess={() => trip.updateItem(item.id, { stay: Math.max(15, item.stay - (item.stay <= 60 ? 15 : 30)) })}
                        onMore={() => trip.updateItem(item.id, { stay: Math.min(720, item.stay + (item.stay < 60 ? 15 : 30)) })}
                        canLess={item.stay > 15}
                        canMore={item.stay < 720}
                        lessLabel={t("stayLess")}
                        moreLabel={t("stayMore")}
                        width="min-w-[74px]"
                    />
                </div>
            )}
            {place && <StopLight row={row} date={date} place={place} onShots={onShots} />}
            <div className="flex gap-2">
                {place && <Link to={`/place/${place.slug}`} className="btn btn-plain px-4 text-sm">{t("openPlace")}</Link>}
                <label className="btn btn-plain relative gap-1 px-4 text-sm">
                    <span className="whitespace-nowrap">{t("dayN", { n: item.day })}</span>
                    <ChevronDown size={16} aria-hidden="true" />
                    <select
                        value={item.day}
                        aria-label={t("moveToDay")}
                        onChange={(e) => {
                            onClose();
                            trip.moveToDay(item.id, Number(e.target.value));
                        }}
                        className="absolute inset-0 cursor-pointer opacity-0"
                    >
                        {days.map((d) => <option key={d} value={d}>{t("dayN", { n: d })}</option>)}
                        <option value={Math.max(...days) + 1}>{t("newDay")}</option>
                    </select>
                </label>
                <button type="button" onClick={remove} aria-label={`${t("remove")}: ${itemTitle(item, lang)}`} className="icon-btn ml-auto bg-bad-soft text-bad-ink hover:bg-bad-soft/70">
                    <Trash2 size={18} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}

/** now — то же место в расписании, которое получится, если отпустить карточку сейчас. */
function Stop({ row, now, changed, date, from, number, days, dragging, open, onToggle, onShots, first }) {
    const lang = useLang();
    const { t, dur, months } = lang;
    const { item } = row;
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const place = item.placeId != null ? placeById(item.placeId) : null;
    const title = itemTitle(item, lang);
    const to = itemPoint(item);
    const flags = row.flags.map((f) => flagText(f, item, lang)).filter(Boolean);
    const offSeason = row.flags.some((f) => f.code === "season");
    const isStay = item.kind === "stay";

    return (
        <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`relative ${isDragging ? "z-20" : ""}`}>
            {row.leg && <Leg leg={now.leg ?? row.leg} from={from} to={to.coords} mark={now.leg && now.leg.min !== row.leg.min ? changed : ""} />}
            <div className={GRID}>
                <span className="num pt-3.5 text-right text-[15px] font-semibold leading-6"><span key={now.arrive} className={changed}><Clock at={now.arrive} /></span></span>
                <span className="relative flex justify-center" aria-hidden="true">
                    <span className="thread absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2" />
                    <span className={`num relative mt-3 grid h-7 w-7 place-items-center rounded-full text-[13px] font-bold ${number ? "bg-ink text-bg" : "bg-gold-soft text-gold-ink"}`}>
                        {number ?? <KindIcon kind={item.kind} size={15} />}
                    </span>
                </span>
                <div data-guide={first ? "stop" : undefined} className={`card mb-1 rounded-[18px] p-2 transition-shadow ${isDragging ? "shadow-e2 ring-2 ring-accent" : ""}`}>
                    <div className="flex items-center gap-1">
                        <button type="button" onClick={onToggle} aria-expanded={open} aria-label={t("stopDetails", { name: title })} className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 rounded-inner text-left">
                            {place && <Photo place={place} sizes="56px" className="h-14 w-14 shrink-0 rounded-[12px]" />}
                            <span className={`min-w-0 flex-1 ${place ? "" : "pl-2"}`}>
                                <span className="block text-[15px] font-semibold leading-snug">{title}</span>
                                <span className="num mt-0.5 block text-sm text-muted">
                                    {!isStay && <>{dur(item.stay, { exact: true })}, <span className="whitespace-nowrap">{clock(now.arrive)}–{clock(now.leave)}</span>{item.note && " · "}</>}
                                    {item.note}
                                    {offSeason && <span className="block text-warn-ink">{t("flagSeason", { months: months(place.months) })}</span>}
                                </span>
                            </span>
                        </button>
                        <button
                            type="button"
                            ref={setActivatorNodeRef}
                            {...attributes}
                            {...listeners}
                            aria-label={t("dragHandle", { name: title })}
                            className="icon-btn cursor-grab touch-none text-muted hover:bg-surface-2 hover:text-ink active:cursor-grabbing"
                        >
                            <GripVertical size={20} />
                        </button>
                    </div>
                    {flags.length > 0 && <div className="mt-2 space-y-1.5">{flags.map((f) => <Flag key={f.text} {...f} />)}</div>}
                    {open && !dragging && <StopControls row={row} days={days} date={date} onClose={onToggle} onShots={onShots} />}
                </div>
            </div>
        </li>
    );
}

function DayHeader({ day, now, first }) {
    const { t, dur, km, date } = useLang();
    const { trip } = useApp();
    // Заголовок не таскают, но остановку можно перенести через него в другой день
    const { setNodeRef, transform, transition } = useSortable({ id: `day:${day.day}`, disabled: { draggable: true } });
    return (
        <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={first ? "" : "pt-7"}>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div>
                    <h2 className="text-[22px] font-bold leading-tight">
                        {day.rows.length ? t("dayN", { n: day.day }) : t("returnDay")}
                        {day.date && <span className="ml-2 font-sans text-base font-medium text-muted">{date(day.date)}</span>}
                    </h2>
                    <p className="num mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                        <span className={now && now.driveMin !== day.driveMin ? "changed" : ""}>{dur((now ?? day).driveMin)} {t("onRoad")}, {km((now ?? day).driveKm)}</span>
                        {day.sun && (
                            <span className="inline-flex items-center gap-1"><Sunset size={15} aria-hidden="true" />{t("sunset", { time: clock(day.sun.sunset) })}</span>
                        )}
                        <DayWeather day={day} />
                    </p>
                </div>
                <label data-guide={first ? "depart" : undefined} className="flex items-center gap-2 rounded-full text-sm font-medium text-ink-2">
                    {t("departAt")}
                    <input
                        type="time"
                        step="900"
                        value={clockInput(day.startMin)}
                        onChange={(e) => e.target.value && trip.setDayStart(day.day, e.target.value)}
                        aria-label={t("departLabel", { n: day.day })}
                        className="num h-11 rounded-full bg-surface px-3 text-base font-semibold text-ink shadow-e1"
                    />
                </label>
            </div>
        </li>
    );
}
const clockInput = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function FromRow({ start }) {
    const { L } = useLang();
    const city = cityById(start);
    return (
        <div className={GRID}>
            <span />
            <span className="flex justify-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-white dark:text-[#2A1D02]"><Shanyrak size={18} dot={false} /></span></span>
            <span className="self-center text-[15px] font-semibold">{L(city.name)}</span>
        </div>
    );
}

export default function Timeline({ onAdd, onSplit, showHint, onHintSeen }) {
    const lang = useLang();
    const { t, L, dur } = lang;
    const { trip, notify } = useApp();
    const { route, schedule } = trip;
    const [dragId, setDragId] = useState(null);
    const [preview, setPreview] = useState(null); // расписание, если отпустить карточку сейчас
    const [before, setBefore] = useState(null); // время до перестановки: по нему видно, что изменилось
    const [shots, setShots] = useState(null);
    const fade = useRef(0);
    useEffect(() => () => clearTimeout(fade.current), []);
    const [openId, setOpenId] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, scrollBehavior: "auto" })
    );
    const ids = useMemo(
        () => schedule.days.filter((d) => d.rows.length).flatMap((d) => [`day:${d.day}`, ...d.rows.map((r) => r.item.id)]),
        [schedule]
    );
    const days = [...new Set(route.items.map((it) => it.day))];
    const nameOf = (id) => {
        const item = route.items.find((it) => it.id === id);
        return item ? itemTitle(item, lang) : t("dayN", { n: String(id).split(":")[1] });
    };

    /** Пункты в том порядке, который получится, если отпустить карточку над over. */
    const reorder = (active, over) => {
        if (!over || active.id === over.id) return null;
        const order = arrayMove(ids, ids.indexOf(active.id), ids.indexOf(over.id));
        const byId = new Map(route.items.map((it) => [it.id, it]));
        let day = 1;
        const items = [];
        for (const id of order) {
            if (String(id).startsWith("day:")) day = Number(String(id).slice(4));
            else items.push({ ...byId.get(id), day });
        }
        return items;
    };
    const scheduleOf = (items) => buildSchedule({ ...route, ...compactRoute(items, route.dayStarts) });
    const longer = (s) => Math.round(s.driveMin - schedule.driveMin);
    const deltaText = (min) => `${min > 0 ? "+" : "−"}${dur(Math.abs(min))} ${t("onRoad")}`;

    // Считаем на каждом сдвиге: на поездку в неделю уходит меньше десятой доли миллисекунды
    const over = ({ active, over: target }) => {
        const items = reorder(active, target);
        setPreview(items && scheduleOf(items));
    };
    const drop = ({ active, over: target }) => {
        setDragId(null);
        setPreview(null);
        const items = reorder(active, target);
        if (!items) return;
        const old = route;
        const extra = longer(scheduleOf(items));
        setBefore(new Map(schedule.days.flatMap((d) => d.rows.map((r) => [r.item.id, r.arrive]))));
        clearTimeout(fade.current);
        fade.current = setTimeout(() => setBefore(null), 1900);
        trip.setItems(() => items);
        if (showHint) onHintSeen();
        const undo = { undo: () => trip.setRoute(old) };
        const wasDay = route.items.find((it) => it.id === active.id).day;
        const nowDay = items.find((it) => it.id === active.id).day;
        // Дорога заметно выросла — говорим сразу и даём вернуть
        if (extra >= 30) notify(t("reorderLonger", { dur: dur(extra) }), undo);
        else if (wasDay !== nowDay) notify(`${nameOf(active.id)}: ${t("dayN", { n: nowDay })}`, undo);
    };
    const live = preview ?? schedule;
    const liveRow = useMemo(() => new Map(live.days.flatMap((d) => d.rows.map((r) => [r.item.id, r]))), [live]);
    const sameDays = live.days.length === schedule.days.length;
    const delta = preview ? longer(preview) : 0;

    const addStay = (day) => {
        const old = route;
        const last = day.rows.map((r) => r.item).filter((it) => it.kind !== "food").at(-1) ?? day.rows.at(-1).item;
        trip.addItem({ ...stayNear(last), day: day.day });
        notify(t("stayAdded"), { undo: () => trip.setRoute(old) });
    };

    let number = 0;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={({ active }) => {
                setDragId(active.id);
                setOpenId(null);
            }}
            onDragOver={over}
            onDragCancel={() => {
                setDragId(null);
                setPreview(null);
            }}
            onDragEnd={drop}
            accessibility={{
                screenReaderInstructions: { draggable: t("dndHelp") },
                announcements: {
                    onDragStart: ({ active }) => t("dndPick", { name: nameOf(active.id) }),
                    onDragOver: ({ active, over: target }) => {
                        if (!target) return undefined;
                        const items = reorder(active, target);
                        const min = items ? longer(scheduleOf(items)) : 0;
                        return `${t("dndMove", { name: nameOf(active.id), pos: ids.indexOf(target.id) + 1, total: ids.length })}${Math.abs(min) >= 5 ? `. ${deltaText(min)}` : ""}`;
                    },
                    onDragEnd: ({ active }) => t("dndDrop", { name: nameOf(active.id) }),
                    onDragCancel: ({ active }) => t("dndCancel", { name: nameOf(active.id) }),
                },
            }}
        >
            {showHint && (
                <div className="mb-5 flex items-center gap-3 rounded-[18px] bg-accent-soft py-2 pl-4 pr-2 text-sm font-medium text-accent-ink">
                    <GripVertical size={20} className="shrink-0" aria-hidden="true" />
                    <p className="flex-1">{t("dragHint")}</p>
                    <button type="button" onClick={onHintSeen} aria-label={t("gotIt")} className="icon-btn hover:bg-accent/10"><X size={18} /></button>
                </div>
            )}
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                <ol>
                    {schedule.days.map((d, i) => {
                        let prev = d.from.coords;
                        return [
                            <DayHeader key={`h${d.day}`} day={d} now={preview && sameDays ? live.days[i] : null} first={i === 0} />,
                            i === 0 && <li key="from"><FromRow start={route.start} /></li>,
                            ...d.rows.map((row, r) => {
                                const from = prev;
                                prev = itemPoint(row.item)?.coords ?? prev;
                                const counted = row.item.kind === "place" || row.item.kind === "custom";
                                if (counted) number += 1;
                                const now = liveRow.get(row.item.id) ?? row;
                                const old = before?.get(row.item.id);
                                return (
                                    <Stop
                                        key={row.item.id}
                                        row={row}
                                        now={now}
                                        changed={preview ? (now.arrive !== row.arrive ? "changed" : "") : old !== undefined && old !== row.arrive ? "changed-fade" : ""}
                                        date={d.date ?? lightDate(null, [d.month])}
                                        onShots={setShots}
                                        first={i === 0 && r === 0}
                                        from={from}
                                        number={counted ? number : null}
                                        days={days}
                                        dragging={dragId !== null}
                                        open={openId === row.item.id}
                                        onToggle={() => setOpenId((id) => (id === row.item.id ? null : row.item.id))}
                                    />
                                );
                            }),
                            d.back && (
                                <li key={`b${d.day}`}>
                                    <Leg leg={(sameDays && live.days[i].back?.leg) || d.back.leg} from={prev} to={cityById(route.start).coords} />
                                    <div className={GRID}>
                                        <span className="num text-right text-[15px] font-semibold leading-7"><span className={preview && sameDays && live.days[i].back?.arrive !== d.back.arrive ? "changed" : ""}><Clock at={(sameDays && live.days[i].back?.arrive) || d.back.arrive} /></span></span>
                                        <span className="flex justify-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-white dark:text-[#2A1D02]"><Shanyrak size={18} dot={false} /></span></span>
                                        <span className="self-center text-[15px] font-semibold">{L(cityById(route.start).name)}</span>
                                    </div>
                                    {d.back.dark && <div className="mt-2 sm:ml-[100px]"><Flag tone="warn" text={t("flagDark", { time: clock(d.back.dark) })} /></div>}
                                </li>
                            ),
                            (d.rows.length > 0 || d.flags.length > 0) && (
                                <li key={`f${d.day}`} className="mt-3 space-y-2">
                                    {d.flags.map((f) => (
                                        <Flag key={f.code} {...flagText(f, null, lang)}>
                                            {f.code === "noStay" && (
                                                <button type="button" onClick={() => addStay(d)} className="btn min-h-[40px] bg-surface px-4 text-sm text-ink">
                                                    <BedDouble size={16} aria-hidden="true" />{t("addStay")}
                                                </button>
                                            )}
                                            {(f.code === "late" || f.code === "longDrive") && f === d.flags[0] && d.rows.length > 0 && (
                                                <button type="button" onClick={onSplit} className="btn min-h-[40px] bg-surface px-4 text-sm text-ink">{t("splitDays")}</button>
                                            )}
                                        </Flag>
                                    ))}
                                    {d.rows.length > 0 && (
                                        <button type="button" onClick={() => onAdd(d.day)} aria-label={t("addStopTo", { n: d.day })} className="btn btn-plain w-full border border-dashed border-muted/40 bg-transparent">
                                            <Plus size={18} aria-hidden="true" />{t("addStop")}
                                        </button>
                                    )}
                                </li>
                            ),
                        ];
                    })}
                </ol>
            </SortableContext>
            {Math.abs(delta) >= 5 && (
                <p className="num anim-rise pointer-events-none fixed inset-x-0 z-[1250] mx-auto w-max max-w-[calc(100%-32px)] rounded-full bg-ink px-5 py-3 text-[15px] font-semibold text-bg shadow-e2" style={{ bottom: "calc(var(--nav-h) + var(--safe-b) + 14px)" }} aria-hidden="true">
                    <span className={delta > 0 ? "text-[#F0C265] dark:text-[#8A5A08]" : "text-[#7FE0A9] dark:text-[#11603A]"}>{deltaText(delta)}</span>
                </p>
            )}
            {shots && <ShotSheet place={shots.place} date={shots.date} onClose={() => setShots(null)} />}
        </DndContext>
    );
}
