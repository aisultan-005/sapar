import { Home } from "lucide-react";
import { placeById } from "../../data/places.js";
import { cityById } from "../../data/cities.js";
import { itemTitle } from "../../lib/place.js";
import { minutesToTime, roundTo } from "../../lib/time.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import KindIcon from "../ui/KindIcon.jsx";

const clock = (m) => minutesToTime(roundTo(m, 5));

/** Маршрут только для чтения: готовый вариант или присланный по ссылке. */
export default function TripPreview({ schedule, start }) {
    const lang = useLang();
    const { t, L, dur, km } = lang;
    return (
        <ol className="space-y-5">
            {schedule.days.map((d) => (
                <li key={d.day}>
                    <h3 className="mb-2 flex items-baseline justify-between gap-3 text-base font-bold">
                        {d.rows.length ? t("dayN", { n: d.day }) : t("returnDay")}
                        <span className="num font-sans text-sm font-medium text-muted">
                            {t("departAt")} {clock(d.startMin)}
                        </span>
                    </h3>
                    <ul>
                        {d.rows.map((r) => {
                            const place = r.item.placeId != null ? placeById(r.item.placeId) : null;
                            return (
                                <li key={r.item.id} className="grid grid-cols-[52px_28px_1fr] items-start gap-x-2">
                                    {r.leg && (
                                        <>
                                            <span />
                                            <span className="thread-dotted h-full min-h-[28px]" />
                                            <span className="num py-1.5 text-sm text-muted">{dur(r.leg.min)} · {km(r.leg.km)}</span>
                                        </>
                                    )}
                                    <span className="num pt-0.5 text-right text-sm font-semibold text-ink-2">{clock(r.arrive)}</span>
                                    <span className="grid h-7 w-7 place-items-center rounded-full bg-gold-soft text-gold-ink">
                                        <KindIcon kind={place?.kind ?? r.item.kind} size={15} />
                                    </span>
                                    <span className="pb-1 pt-0.5 text-[15px] font-medium leading-snug">{itemTitle(r.item, lang)}</span>
                                </li>
                            );
                        })}
                        {d.back && (
                            <li className="grid grid-cols-[52px_28px_1fr] items-start gap-x-2">
                                <span />
                                <span className="thread-dotted h-full min-h-[28px]" />
                                <span className="num py-1.5 text-sm text-muted">{dur(d.back.leg.min)} · {km(d.back.leg.km)}</span>
                                <span className="num pt-0.5 text-right text-sm font-semibold text-ink-2">{clock(d.back.arrive)}</span>
                                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-white"><Home size={15} aria-hidden="true" /></span>
                                <span className="pt-0.5 text-[15px] font-medium">{L(cityById(start).name)}</span>
                            </li>
                        )}
                    </ul>
                </li>
            ))}
        </ol>
    );
}

/** Главное о поездке. Бюджет — оценка, поэтому без точности до тенге. */
export function TripFacts({ schedule, budget }) {
    const { t, tn, dur, km, money } = useLang();
    const facts = [
        { value: tn("days", schedule.days.length), label: t("daysLabel") },
        { value: km(schedule.km), label: t("roadLabel") },
        { value: dur(schedule.driveMin), label: t("onRoad") },
        ...(budget ? [{ value: `≈ ${money(roundTo(budget.total, 500))}`, label: t("budgetShort") }] : []),
    ];
    return (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:gap-x-9">
            {facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse justify-end">
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="num font-display text-[20px] font-bold leading-tight">{f.value}</dd>
                </div>
            ))}
        </dl>
    );
}
