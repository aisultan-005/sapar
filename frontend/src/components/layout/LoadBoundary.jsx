import { Component } from "react";
import { RefreshCw } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext.jsx";
import { Empty } from "../ui/controls.jsx";

function Failed() {
    const { t } = useLang();
    return (
        <div className="page page-end pt-8">
            <Empty icon={<RefreshCw size={32} aria-hidden="true" />} title={t("loadFail")} hint={t("loadFailHint")}>
                <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>{t("reload")}</button>
            </Empty>
        </div>
    );
}

/** Экран не загрузился или сломался: показываем, что делать, вместо пустой страницы. */
export default class LoadBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(prev) {
        if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
    }

    render() {
        return this.state.failed ? <Failed /> : this.props.children;
    }
}
