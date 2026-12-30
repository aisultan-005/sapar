import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/geologica/wght.css";
import "@fontsource-variable/golos-text/wght.css";
import App from "./App.jsx";
import LoadBoundary from "./components/layout/LoadBoundary.jsx";
import { LanguageProvider } from "./i18n/LanguageContext.jsx";
import { lazyScreen } from "./lib/freshen.js";
import { registerWorker } from "./lib/offline.js";
import "./styles/global.css";

const clerkPk = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();
// Вход — отдельный кусок: без ключа он не скачивается вовсе
const ClerkRoot = lazyScreen(() => import("./components/auth/ClerkRoot.jsx"));

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <LanguageProvider>
                {/* Вход грузится раньше экранов. Не пришёл его файл — без этой обёртки вся страница осталась бы пустой */}
                <LoadBoundary>
                    {clerkPk ? (
                        <Suspense fallback={null}>
                            <ClerkRoot publishableKey={clerkPk}><App /></ClerkRoot>
                        </Suspense>
                    ) : (
                        <App />
                    )}
                </LoadBoundary>
            </LanguageProvider>
        </BrowserRouter>
    </StrictMode>
);

registerWorker();
