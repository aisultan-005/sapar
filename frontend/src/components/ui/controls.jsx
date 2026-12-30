import { Minus, Plus } from "lucide-react";

/** Переключатель из нескольких вариантов: язык, тема, режим карты. */
export function Segmented({ label, value, options, onChange, className = "" }) {
    return (
        <div role="radiogroup" aria-label={label} className={`flex rounded-full bg-surface-2 p-1 ${className}`}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={`min-h-[40px] flex-1 rounded-full px-3 text-sm font-semibold transition-colors duration-200 ${
                        value === o.value ? "bg-surface text-ink shadow-e1 dark:bg-surface-3" : "text-muted hover:text-ink"
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

/** Минус, значение, плюс. */
export function Stepper({ value, onLess, onMore, lessLabel, moreLabel, canLess = true, canMore = true, width = "min-w-[72px]" }) {
    const btn = "icon-btn bg-surface-2 text-ink hover:bg-surface-3 disabled:opacity-40 disabled:pointer-events-none";
    return (
        <div className="flex items-center gap-1">
            <button type="button" onClick={onLess} disabled={!canLess} aria-label={lessLabel} className={btn}>
                <Minus size={18} />
            </button>
            <span className={`num text-center text-[15px] font-semibold ${width}`} aria-live="polite">{value}</span>
            <button type="button" onClick={onMore} disabled={!canMore} aria-label={moreLabel} className={btn}>
                <Plus size={18} />
            </button>
        </div>
    );
}

export function Switch({ checked, onChange, label }) {
    return (
        <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3">
            <span className="text-[15px] font-medium">{label}</span>
            <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
            <span
                aria-hidden="true"
                className="relative h-7 w-12 shrink-0 rounded-full bg-surface-3 transition-colors duration-200 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-surface after:shadow-e1 after:transition-transform after:duration-200 peer-checked:bg-accent peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
            />
        </label>
    );
}

/** Пустой экран: что случилось и что можно сделать. Вместо значка можно посадить Барсика (art). */
export function Empty({ icon, art, title, hint, children }) {
    return (
        <div className="mx-auto flex max-w-[420px] flex-col items-center px-4 py-14 text-center">
            {art ? <div className="mb-4">{art}</div> : <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-accent-soft text-accent-ink">{icon}</div>}
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="mt-2 text-[15px] text-muted">{hint}</p>
            {children && <div className="mt-6 flex w-full flex-col gap-2 xs:w-auto xs:flex-row xs:flex-wrap xs:justify-center">{children}</div>}
        </div>
    );
}

export function SectionTitle({ title, hint, action, id }) {
    return (
        <div className="mb-3 flex items-end justify-between gap-3">
            <div>
                <h2 id={id} className="text-[22px] font-bold leading-tight">{title}</h2>
                {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
            </div>
            {action}
        </div>
    );
}
