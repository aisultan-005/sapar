import { useEffect } from "react";
import { Undo2, X } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";

/** Одно сообщение за раз. С отменой висит дольше: на кнопку надо успеть нажать. */
export default function ToastHost({ toast, onClose }) {
    const { t } = useLang();

    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(onClose, toast.undo ? 8000 : Math.max(4000, toast.text.length * 70));
        return () => clearTimeout(timer);
    }, [toast, onClose]);

    return (
        <div
            className="pointer-events-none fixed inset-x-0 z-[1300] flex justify-center px-4"
            style={{ bottom: "calc(var(--nav-h) + var(--safe-b) + 12px)" }}
            role="status"
            aria-live="polite"
        >
            {toast && (
                <div
                    key={toast.id}
                    className="anim-rise pointer-events-auto flex max-w-[520px] items-center gap-1 rounded-[22px] bg-ink py-1.5 pl-5 pr-1.5 text-sm text-bg shadow-e2"
                >
                    <span className="py-2">{toast.text}</span>
                    {toast.undo && (
                        <button
                            type="button"
                            onClick={() => {
                                toast.undo();
                                onClose();
                            }}
                            className="ml-1 inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 font-semibold text-[#E2B457] hover:bg-bg/10 dark:text-[#7A4F07]"
                        >
                            <Undo2 size={16} aria-hidden="true" />
                            {t("undo")}
                        </button>
                    )}
                    <button type="button" onClick={onClose} aria-label={t("close")} className="icon-btn text-bg/70 hover:text-bg">
                        <X size={18} />
                    </button>
                </div>
            )}
        </div>
    );
}
