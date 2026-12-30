import { Component, useEffect } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { useOnline } from "../../hooks/useMedia.js";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { LoadError, noteReload, reloadByHand, waitReady } from "../../lib/freshen.js";
import { Empty } from "../ui/controls.jsx";

function Failed() {
    const { t } = useLang();
    return (
        <div className="page page-end pt-8">
            <Empty icon={<RefreshCw size={32} aria-hidden="true" />} title={t("loadFail")} hint={t("loadFailHint")}>
                <button type="button" className="btn btn-primary" onClick={reloadByHand}>{t("reload")}</button>
            </Empty>
        </div>
    );
}

/** Файлы экрана не пришли: ждём их и открываем страницу сами. Без сети ждём, пока она появится. */
function Retry({ onGiveUp }) {
    const { t } = useLang();
    const online = useOnline();
    useEffect(() => {
        if (!online) return undefined;
        let gone = false;
        waitReady({ stopped: () => gone }).then((ready) => {
            if (gone) return;
            if (ready && noteReload()) window.location.reload();
            else onGiveUp();
        });
        return () => {
            gone = true;
        };
    }, [online]);

    if (!online) return <Failed />;
    return (
        <div className="page page-end pt-8" role="status">
            <Empty icon={<Loader2 size={32} className="animate-spin" aria-hidden="true" />} title={t("loadAgain")} hint={t("loadAgainHint")} />
        </div>
    );
}

/** Экран не загрузился или сломался: чиним сами, если можем, иначе говорим, что делать. */
export default class LoadBoundary extends Component {
    state = { error: null, gaveUp: false };

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidUpdate(prev) {
        if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null, gaveUp: false });
    }

    render() {
        const { error, gaveUp } = this.state;
        if (!error) return this.props.children;
        return error instanceof LoadError && !gaveUp ? <Retry onGiveUp={() => this.setState({ gaveUp: true })} /> : <Failed />;
    }
}
