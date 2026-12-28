import { useState } from "react";
import { FEES_YEAR } from "../../data/fees.js";
import { BUDGET_LIMITS } from "../../lib/budget.js";
import { roundTo } from "../../lib/time.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { Stepper } from "../ui/controls.jsx";

/** Пустое поле — это «ещё печатаю», а не ноль: в маршрут уходит только готовое число. */
function NumberField({ label, value, limits, onChange, step = 1 }) {
    const [draft, setDraft] = useState(null);
    return (
        <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink-2">{label}</span>
            <input
                type="number"
                inputMode="decimal"
                min={limits[0]}
                max={limits[1]}
                step={step}
                value={draft ?? value}
                onChange={(e) => {
                    setDraft(e.target.value);
                    const n = parseFloat(e.target.value);
                    if (Number.isFinite(n)) onChange(Math.min(limits[1], Math.max(limits[0], n)));
                }}
                onBlur={() => setDraft(null)}
                className="field num h-11 bg-surface-2 text-base font-semibold shadow-none"
            />
        </label>
    );
}

export default function BudgetCard() {
    const { t, money } = useLang();
    const { trip } = useApp();
    const [editing, setEditing] = useState(false);
    const { budget } = trip;
    const b = budget.inputs;
    const lines = [
        ["bFuel", budget.fuel],
        ["bEntry", budget.entry],
        ["bFood", budget.food],
        ["bLodging", budget.lodging],
        ["bOther", budget.other],
    ].filter(([, v]) => v > 0);
    const set = (key) => (v) => trip.setBudget({ [key]: v });

    return (
        <section aria-labelledby="h-budget" className="card p-5">
            <div className="flex items-center justify-between gap-3">
                <h2 id="h-budget" className="text-lg font-bold">{t("budget")}</h2>
                <button type="button" onClick={() => setEditing((v) => !v)} aria-expanded={editing} className="-mr-2 min-h-[44px] rounded-full px-3 text-sm font-semibold text-accent hover:bg-accent-soft">
                    {t(editing ? "budgetDone" : "budgetEdit")}
                </button>
            </div>
            <p className="num font-display text-[30px] font-bold leading-tight">≈ {money(roundTo(budget.total, 500))}</p>
            {b.people > 1 && <p className="num text-sm text-muted">{money(roundTo(budget.perPerson, 100))} {t("bPerPerson")}</p>}

            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="text-[15px] font-medium">{t("people")}</span>
                <Stepper
                    value={b.people}
                    onLess={() => set("people")(b.people - 1)}
                    onMore={() => set("people")(b.people + 1)}
                    canLess={b.people > BUDGET_LIMITS.people[0]}
                    canMore={b.people < BUDGET_LIMITS.people[1]}
                    lessLabel={t("peopleLess")}
                    moreLabel={t("peopleMore")}
                    width="min-w-[36px]"
                />
            </div>
            <dl className="mt-2">
                {lines.map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-3 py-1.5 text-[15px]">
                        <dt className="text-ink-2">{t(key)}</dt>
                        <dd className="num font-semibold">{money(value)}</dd>
                    </div>
                ))}
            </dl>
            {editing && (
                <div className="anim-fade mt-3 grid grid-cols-1 gap-3 border-t border-line pt-4 xs:grid-cols-2">
                    <NumberField label={t("fFuelPrice")} value={b.fuelPrice} limits={BUDGET_LIMITS.fuelPrice} onChange={set("fuelPrice")} />
                    <NumberField label={t("fConsumption")} value={b.consumption} limits={BUDGET_LIMITS.consumption} step="0.1" onChange={set("consumption")} />
                    <NumberField label={t("fFood")} value={b.foodPerDay} limits={BUDGET_LIMITS.foodPerDay} step="500" onChange={set("foodPerDay")} />
                    <NumberField label={t("fLodging")} value={b.lodging} limits={BUDGET_LIMITS.lodging} step="1000" onChange={set("lodging")} />
                    <NumberField label={t("fOther")} value={b.other} limits={BUDGET_LIMITS.other} step="1000" onChange={set("other")} />
                </div>
            )}
            <p className="mt-3 text-sm text-muted">{t("budgetNote", { year: FEES_YEAR })}</p>
        </section>
    );
}
