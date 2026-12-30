import { Link } from "react-router-dom";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { Empty } from "../components/ui/controls.jsx";
import Bars from "../components/guide/Bars.jsx";

export default function NotFoundScreen() {
    const { t } = useLang();
    useTitle(t("notFound"));
    return (
        <div className="page page-end pt-8">
            <h1 className="sr-only">{t("notFound")}</h1>
            <Empty art={<Bars size={132} />} title={t("notFound")} hint="">
                <Link to="/" className="btn btn-primary">{t("toHome")}</Link>
            </Empty>
        </div>
    );
}
