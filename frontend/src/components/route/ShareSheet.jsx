import { useState } from "react";
import { Check, Copy, Send, Share2 } from "lucide-react";
import { telegramShare, whatsappShare } from "../../lib/links.js";
import { routeName } from "../../lib/place.js";
import { encodeRoute } from "../../lib/share.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import Sheet from "../ui/Sheet.jsx";

export default function ShareSheet({ onClose }) {
    const lang = useLang();
    const { t, tn, km } = lang;
    const { trip } = useApp();
    const [state, setState] = useState("");
    const { route, schedule } = trip;
    const name = routeName(route, lang);
    const url = `${window.location.origin}/shared#${encodeRoute({ ...route, title: name })}`;
    const text = t("shareText", { name, days: tn("days", schedule.days.length), km: km(schedule.km) });

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setState("copied");
        } catch {
            setState("fail");
        }
    };

    return (
        <Sheet open onClose={onClose} title={t("shareTitle")} hint={t("shareHint")}>
            <div className="grid grid-cols-2 gap-2">
                <a className="btn btn-plain" href={telegramShare(url, text)} target="_blank" rel="noreferrer"><Send size={18} aria-hidden="true" />Telegram</a>
                <a className="btn btn-plain" href={whatsappShare(url, text)} target="_blank" rel="noreferrer">WhatsApp</a>
            </div>
            <button type="button" className="btn btn-primary mt-2 w-full" onClick={copy}>
                {state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                {t(state === "copied" ? "shareCopied" : "shareCopy")}
            </button>
            {navigator.share && (
                <button type="button" className="btn btn-plain mt-2 w-full" onClick={() => navigator.share({ title: name, text, url }).catch(() => {})}>
                    <Share2 size={18} aria-hidden="true" />{t("shareMore")}
                </button>
            )}
            <p className="mt-3 min-h-[20px] text-sm text-muted" aria-live="polite">{state === "fail" ? t("shareCopyFail") : ""}</p>
            <input readOnly value={url} onFocus={(e) => e.target.select()} aria-label={t("shareCopy")} className="field bg-surface-2 text-sm text-muted shadow-none" />
        </Sheet>
    );
}
