import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { WifiOff } from "lucide-react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { showClerk } from "../../constants/clerk.js";
import { useScrollMemory } from "../../hooks/usePage.js";
import { useOnline } from "../../hooks/useMedia.js";
import { lazyScreen } from "../../lib/freshen.js";
import { useApp } from "../../state/AppState.jsx";
import { useLang } from "../../i18n/LanguageContext.jsx";
import HomeScreen from "../../screens/HomeScreen.jsx";
import CitySheet from "../trip/CitySheet.jsx";
import PlannerSheet from "../trip/PlannerSheet.jsx";
import TemplateSheet from "../trip/TemplateSheet.jsx";
import Guide from "../guide/Guide.jsx";
import LoadBoundary from "./LoadBoundary.jsx";
import { BottomNav, TopBar } from "./Nav.jsx";

const PlaceScreen = lazyScreen(() => import("../../screens/PlaceScreen.jsx"));
const MapScreen = lazyScreen(() => import("../../screens/MapScreen.jsx"));
const RouteScreen = lazyScreen(() => import("../../screens/RouteScreen.jsx"));
const SavedScreen = lazyScreen(() => import("../../screens/SavedScreen.jsx"));
const ProfileScreen = lazyScreen(() => import("../../screens/ProfileScreen.jsx"));
const SharedScreen = lazyScreen(() => import("../../screens/SharedScreen.jsx"));
const AuthScreen = lazyScreen(() => import("../../screens/AuthScreen.jsx"));
const NotFoundScreen = lazyScreen(() => import("../../screens/NotFoundScreen.jsx"));

const SheetsContext = createContext(null);
export const useSheets = () => useContext(SheetsContext);

function OfflineBar() {
    const online = useOnline();
    const { t } = useLang();
    if (online) return null;
    return (
        <p role="status" className="flex items-center justify-center gap-2 bg-warn-soft px-4 py-2 text-center text-sm font-medium text-warn-ink">
            <WifiOff size={16} className="shrink-0" aria-hidden="true" />
            {t("offlineNow")}
        </p>
    );
}

export default function AppShell() {
    const { t } = useLang();
    const { trip, city, settings, updateSettings, notify } = useApp();
    const [planner, setPlanner] = useState(null);
    const [template, setTemplate] = useState(null);
    const [cityOpen, setCityOpen] = useState(false);
    const [guide, setGuide] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    useScrollMemory();

    /** Новый маршрут вместо текущего. Старый можно вернуть одной кнопкой. */
    const takeRoute = useCallback(
        (route, message) => {
            const before = trip.route;
            trip.setRoute(route);
            setPlanner(null);
            setTemplate(null);
            navigate("/route");
            notify(message ?? t(before.items.length ? "routeReplaced" : "routeSaved"), before.items.length ? { undo: () => trip.setRoute(before) } : {});
        },
        [trip, navigate, notify, t]
    );

    const sheets = useMemo(
        () => ({
            openCity: () => setCityOpen(true),
            openPlanner: (days) => setPlanner({ days }),
            openTemplate: setTemplate,
            takeRoute,
            openGuide: () => {
                updateSettings({ guideSeen: false, routeGuideSeen: false });
                navigate("/");
            },
        }),
        [takeRoute, updateSettings, navigate]
    );

    // Барсик выходит сам: на главной в первый раз и на первом собранном маршруте
    const place = location.pathname === "/" ? "home" : location.pathname === "/route" && trip.route.items.length ? "route" : null;
    const tour = (place === "home" && !settings.guideSeen) || (place === "route" && !settings.routeGuideSeen) ? place : null;
    const busy = Boolean(planner || template || cityOpen);
    useEffect(() => {
        if (!tour || busy || guide) return undefined;
        const timer = setTimeout(() => !document.querySelector("dialog[open]") && setGuide(tour), 700);
        return () => clearTimeout(timer);
    }, [tour, busy, guide]);
    // Ушли с экрана кнопкой «Назад» — рассказывать не о чем
    useEffect(() => {
        if (guide && guide !== place) setGuide(null);
    }, [guide, place]);

    /** Прошёл до конца — вторая часть ещё покажется на маршруте. Закрыл — больше не беспокоим. */
    const closeGuide = ({ done }) => {
        updateSettings(done && guide === "home" ? { guideSeen: true } : { guideSeen: true, routeGuideSeen: true });
        setGuide(null);
    };

    const pickCity = (id) => {
        updateSettings({ city: id });
        // Пустой маршрут просто переезжает, заполненный меняют на его экране
        if (!trip.route.items.length) trip.patch({ start: id });
    };

    const onMap = location.pathname === "/map";
    const onPlace = location.pathname.startsWith("/place/");

    return (
        <SheetsContext.Provider value={sheets}>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[1400] focus:rounded-full focus:bg-ink focus:px-4 focus:py-3 focus:text-bg">
                {t("skip")}
            </a>
            <TopBar />
            {!onMap && <OfflineBar />}
            <main id="main" tabIndex={-1} className="outline-none">
                <LoadBoundary resetKey={location.pathname}>
                    <Suspense fallback={<div className="min-h-[70dvh]" aria-busy="true" />}>
                        <Routes>
                            <Route path="/" element={<HomeScreen />} />
                            <Route path="/place/:slug" element={<PlaceScreen />} />
                            <Route path="/map" element={<MapScreen />} />
                            <Route path="/route" element={<RouteScreen />} />
                            <Route path="/saved" element={<SavedScreen />} />
                            <Route path="/profile" element={<ProfileScreen />} />
                            <Route path="/shared" element={<SharedScreen />} />
                            <Route path="/sign-in/*" element={showClerk ? <AuthScreen mode="in" /> : <Navigate to="/profile" replace />} />
                            <Route path="/sign-up/*" element={showClerk ? <AuthScreen mode="up" /> : <Navigate to="/profile" replace />} />
                            <Route path="*" element={<NotFoundScreen />} />
                        </Routes>
                    </Suspense>
                </LoadBoundary>
            </main>
            {!onPlace && <BottomNav />}

            {template && <TemplateSheet tpl={template} onClose={() => setTemplate(null)} onTake={(r) => takeRoute(r)} />}
            {planner && (
                <PlannerSheet initialDays={planner.days} onClose={() => setPlanner(null)} onPlan={takeRoute} onCity={() => setCityOpen(true)} />
            )}
            <CitySheet key={cityOpen ? "open" : "closed"} open={cityOpen} value={city} onPick={pickCity} onClose={() => setCityOpen(false)} />
            {guide && (
                <Guide
                    key={guide}
                    tour={guide}
                    onClose={closeGuide}
                    onStep={(target) => target === "stop" && updateSettings({ dragHintSeen: true })}
                    onPlan={() => {
                        closeGuide({ done: true });
                        setPlanner({ days: 2 });
                    }}
                />
            )}
        </SheetsContext.Provider>
    );
}
