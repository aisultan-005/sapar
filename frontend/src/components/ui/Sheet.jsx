import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";

const phone = () => window.matchMedia("(max-width: 639px)").matches;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Окно снизу на телефоне и по центру на компьютере. Нативный <dialog>:
 * фокус, Escape и недоступность фона браузер берёт на себя.
 * На телефоне закрывается движением вниз. Если список прокручен, движение сначала возвращает его к началу.
 * guard — закрывать случайным движением нельзя: человек что-то ввёл или ждёт ответа.
 */
export default function Sheet({ open, onClose, title, hint, children, footer, guard = false, flush = false }) {
    const { t } = useLang();
    const ref = useRef(null);
    const body = useRef(null);
    const titleId = useId();
    const latest = useRef({});
    latest.current = { onClose, guard };

    /** Окно уезжает вниз и только потом закрывается: видно, куда оно делось. */
    const leave = () => {
        const el = ref.current;
        if (!el || el.dataset.leaving) return;
        if (!phone() || calm()) {
            latest.current.onClose();
            return;
        }
        el.dataset.leaving = "1";
        delete el.dataset.drag;
        el.style.setProperty("--shift", "100%");
        el.style.setProperty("--fade", "0");
        setTimeout(() => latest.current.onClose(), 220);
    };

    useEffect(() => {
        const el = ref.current;
        if (!open || !el) return undefined;
        if (!el.open) el.showModal();
        const root = document.documentElement;
        const prev = root.style.overflow;
        root.style.overflow = "hidden";

        let drag = null;
        const start = (e) => {
            if (!phone() || e.touches.length !== 1 || el.dataset.leaving) return;
            const p = e.touches[0];
            drag = { x: p.clientX, y0: p.clientY, y: p.clientY, lastY: p.clientY, path: [[e.timeStamp, p.clientY]], on: false, inBody: body.current?.contains(e.target), range: e.target.closest?.("input[type=range]") };
        };
        const move = (e) => {
            if (!drag || drag.range) return;
            const p = e.touches[0];
            const dy = p.clientY - drag.y;
            if (!drag.on) {
                if (Math.abs(dy) < 7 && Math.abs(p.clientX - drag.x) < 7) return;
                // В сторону — листают карточки, вверх или при прокрученном списке — читают
                if (dy <= 0 || Math.abs(p.clientX - drag.x) > dy || (drag.inBody && body.current.scrollTop > 0)) {
                    drag = null;
                    return;
                }
                drag.on = true;
                drag.y = p.clientY;
                el.dataset.drag = "";
            }
            e.preventDefault();
            drag.lastY = p.clientY;
            // Скорость — по последним 100 мс: один запоздавший кадр не должен решать за человека
            drag.path = [...drag.path.filter(([at]) => e.timeStamp - at <= 100), [e.timeStamp, p.clientY]];
            const shift = Math.max(0, p.clientY - drag.y);
            // Закрыть нельзя — окно поддаётся туго и возвращается
            const soft = latest.current.guard ? Math.min(48, shift * 0.25) : shift;
            el.style.setProperty("--shift", `${soft}px`);
            el.style.setProperty("--fade", String(Math.max(0, 1 - soft / el.offsetHeight)));
        };
        const end = (e) => {
            const d = drag;
            drag = null;
            if (!d?.on) return;
            const shift = Math.max(0, d.lastY - d.y);
            const [at, from] = d.path[0];
            // Палец замер перед тем, как отпустить, — это не смах
            const speed = e.timeStamp - d.path.at(-1)[0] > 100 ? 0 : (d.lastY - from) / Math.max(1, d.path.at(-1)[0] - at);
            delete el.dataset.drag;
            if (!latest.current.guard && (shift > el.offsetHeight * 0.3 || (speed > 0.4 && d.lastY - d.y0 > 30))) leave();
            else {
                el.style.setProperty("--shift", "0px");
                el.style.setProperty("--fade", "1");
            }
        };
        el.addEventListener("touchstart", start, { passive: true });
        el.addEventListener("touchmove", move, { passive: false });
        el.addEventListener("touchend", end);
        el.addEventListener("touchcancel", end);
        return () => {
            el.removeEventListener("touchstart", start);
            el.removeEventListener("touchmove", move);
            el.removeEventListener("touchend", end);
            el.removeEventListener("touchcancel", end);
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
                leave();
            }}
            onClick={(e) => e.target === ref.current && leave()}
            aria-labelledby={titleId}
            className="sheet anim-sheet m-0 mt-auto flex max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-[30px] bg-surface p-0 text-ink shadow-e2 sm:m-auto sm:max-h-[86dvh] sm:max-w-[520px] sm:rounded-[30px]"
        >
            <span className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-surface-3 sm:hidden" aria-hidden="true" />
            <header className="flex items-start gap-3 px-5 pb-3 pt-2.5 sm:pt-5">
                <div className="min-w-0 flex-1 pt-1.5">
                    <h2 id={titleId} className="text-xl font-bold leading-tight">{title}</h2>
                    {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
                </div>
                <button type="button" onClick={leave} aria-label={t("close")} className="icon-btn -mr-1 bg-surface-2 text-ink-2 hover:bg-surface-3">
                    <X size={20} />
                </button>
            </header>
            <div ref={body} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain pb-5 ${flush ? "" : "px-5"}`}>{children}</div>
            {footer && (
                <footer className="border-t border-line px-5 pt-3" style={{ paddingBottom: "calc(var(--safe-b) + 14px)" }}>
                    {footer}
                </footer>
            )}
        </dialog>
    );
}
