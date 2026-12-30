import { Suspense, useState } from "react";
import { ChevronRight, UserRound } from "lucide-react";
import { showClerk } from "../constants/clerk.js";
import { cityById } from "../data/cities.js";
import { FEES_SOURCE, FEES_YEAR } from "../data/fees.js";
import { allPhotos } from "../data/photos.js";
import { allShotPhotos } from "../data/shots.js";
import { placeBySlug } from "../data/places.js";
import { roadsDate } from "../data/roads.js";
import { useTitle } from "../hooks/usePage.js";
import { LANGS, useLang } from "../i18n/LanguageContext.jsx";
import { lazyScreen } from "../lib/freshen.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import Sheet from "../components/ui/Sheet.jsx";
import { Segmented } from "../components/ui/controls.jsx";
import Bars from "../components/guide/Bars.jsx";

const ClerkAccount = lazyScreen(() => import("../components/auth/ClerkAccount.jsx"));

function Credits({ onClose }) {
    const { t, L } = useLang();
    return (
        <Sheet open onClose={onClose} title={t("photoCredits")} hint={t("dataPhotos")}>
            <ul className="divide-y divide-line">
                {[...allPhotos(), ...allShotPhotos()].map((p) => (
                    <li key={p.id ?? p.slug} className="py-2.5 text-[15px]">
                        <a href={p.page} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2 hover:text-accent">{L(placeBySlug(p.slug).name)}</a>
                        <span className="block text-sm text-muted">
                            {p.author}, {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{p.license}</a> : p.license}
                        </span>
                    </li>
                ))}
            </ul>
        </Sheet>
    );
}

const Block = ({ title, children }) => (
    <section className="card p-5">
        <h2 className="mb-3 text-lg font-bold">{title}</h2>
        {children}
    </section>
);

export default function ProfileScreen() {
    const { t, L, lang, setLang, code } = useLang();
    const { settings, updateSettings, city } = useApp();
    const { openCity, openGuide } = useSheets();
    const [credits, setCredits] = useState(false);
    useTitle(t("navProfile"));
    const date = new Date(`${roadsDate}T00:00:00Z`).toLocaleDateString(code === "en" ? "en-GB" : "ru-RU", { timeZone: "UTC" });

    return (
        <div className="page page-end pt-6 lg:pt-10">
            <h1 className="mb-5 text-[30px] font-bold leading-tight lg:mb-8 lg:text-[38px]">{t("navProfile")}</h1>
            <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-5">
                <div className="space-y-4 lg:space-y-5">
                    {showClerk ? (
                        <Suspense fallback={<div className="card h-[150px]" aria-busy="true" />}><ClerkAccount /></Suspense>
                    ) : (
                        <section className="card flex items-center gap-4 p-5">
                            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink"><UserRound size={26} aria-hidden="true" /></span>
                            <div>
                                <h2 className="text-lg font-bold">{t("guest")}</h2>
                                <p className="text-[15px] text-muted">{t("guestHint")}</p>
                            </div>
                        </section>
                    )}
                    <Block title={t("cityTitle")}>
                        <button type="button" onClick={openCity} className="flex min-h-[48px] w-full items-center justify-between rounded-inner bg-surface-2 px-4 font-semibold hover:bg-surface-3">
                            {L(cityById(city).name)}<ChevronRight size={18} className="text-muted" aria-hidden="true" />
                        </button>
                    </Block>
                    <Block title={t("language")}>
                        <Segmented label={t("language")} value={lang} onChange={setLang} options={LANGS.map((l) => ({ value: l, label: l }))} />
                    </Block>
                    <Block title={t("theme")}>
                        <Segmented
                            label={t("theme")}
                            value={settings.theme}
                            onChange={(theme) => updateSettings({ theme })}
                            options={[{ value: "system", label: t("themeSystem") }, { value: "light", label: t("themeLight") }, { value: "dark", label: t("themeDark") }]}
                        />
                    </Block>
                </div>
                <div className="space-y-4 lg:space-y-5">
                    <section className="card flex items-center gap-4 p-5">
                        <Bars size={88} className="-my-1 shrink-0" />
                        <div>
                            <h2 className="text-lg font-bold">{t("guideCard")}</h2>
                            <p className="mt-0.5 text-[15px] text-muted">{t("guideCardText")}</p>
                            <button type="button" onClick={openGuide} className="btn btn-soft mt-3">{t("guideAgain")}</button>
                        </div>
                    </section>
                    <Block title={t("aboutData")}>
                        <ul className="space-y-2.5 text-[15px] text-ink-2">
                            <li>{t("dataRoads", { date })}</li>
                            <li>{t("dataPlaces")}</li>
                            <li><a href={FEES_SOURCE} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-accent">{t("dataFees", { year: FEES_YEAR })}</a></li>
                            <li>{t("dataPhotos")}</li>
                            <li>{t("dataLight")}</li>
                            <li><a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-accent">{t("weatherSource")}</a></li>
                        </ul>
                        <button type="button" onClick={() => setCredits(true)} className="btn btn-plain mt-4">{t("photoCredits")}</button>
                    </Block>
                    <section className="rounded-card bg-gold-soft p-5 text-gold-ink">
                        <h2 className="text-lg font-bold">{t("premium")}</h2>
                        <p className="mt-1 text-[15px]">{t("premiumSoon")}</p>
                    </section>
                </div>
            </div>
            {credits && <Credits onClose={() => setCredits(false)} />}
        </div>
    );
}
