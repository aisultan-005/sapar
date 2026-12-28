import AppShell from "./components/layout/AppShell.jsx";
import { AppStateProvider } from "./state/AppState.jsx";

export default function App() {
    return (
        <AppStateProvider>
            <AppShell />
        </AppStateProvider>
    );
}
