import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";

/**
 * Окно снизу на телефоне и по центру на компьютере. Нативный <dialog>:
 * фокус, Escape и недоступность фона браузер берёт на себя.
 */
export default function Sheet({ open, onClose, title, hint, children, footer }) {
    const { t } = useLang();
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const el = ref.current;
        if (!open || !el) return undefined;
        if (!el.open) el.showModal();
        const root = document.documentElement;
        const prev = root.style.overflow;
        root.style.overflow = "hidden";
        return () => {
            root.style.overflow = prev;
            if (el.open) el.close();
        };
    }, [open]);

    if (!open) return null;

    return (
        <dialog
            ref={ref}
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onClick={(e) => e.target === ref.current && onClose()}
            aria-labelledby={titleId}
            className="anim-sheet m-0 mt-auto flex max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-[28px] bg-surface p-0 text-ink shadow-e2 backdrop:bg-[var(--scrim)] sm:m-auto sm:max-h-[86dvh] sm:max-w-[520px] sm:rounded-[28px]"
        >
            <header className="flex items-start gap-3 px-5 pb-3 pt-5">
                <div className="min-w-0 flex-1 pt-1.5">
                    <h2 id={titleId} className="text-xl font-bold leading-tight">{title}</h2>
                    {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
                </div>
                <button type="button" onClick={onClose} aria-label={t("close")} className="icon-btn -mr-1 bg-surface-2 text-ink-2 hover:bg-surface-3">
                    <X size={20} />
                </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
            {footer && (
                <footer className="border-t border-line px-5 pt-3" style={{ paddingBottom: "calc(var(--safe-b) + 14px)" }}>
                    {footer}
                </footer>
            )}
        </dialog>
    );
}
