import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

/** Список файлов сборки: по нему кнопка «Сохранить офлайн» знает, что класть в память. */
const offlineFiles = () => ({
    name: "sapar-offline-files",
    apply: "build",
    // Главные стили помечаем: без них index.html откроет страницу заново, а стили экранов ждёт freshen.js
    transformIndexHtml: { order: "post", handler: (html) => html.replace(/<link rel="stylesheet"/g, '<link data-main rel="stylesheet"') },
    generateBundle(_, bundle) {
        // Шрифты нужны только с кириллицей и латиницей: греческий и вьетнамский в приложении не встречаются
        const skip = /(greek|vietnamese|latin-ext|extra)-wght.*\.woff2$|\.map$/;
        const files = Object.keys(bundle).filter((f) => f !== "index.html" && !skip.test(f)).map((f) => `/${f}`);
        this.emitFile({ type: "asset", fileName: "offline-files.json", source: JSON.stringify(["/icon-192.png", ...files]) });
    },
});

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, ".", "");
    const backendPort = env.SAPAR_BACKEND_PORT || "8787";

    return {
        plugins: [react(), offlineFiles()],
        server: {
            host: "0.0.0.0",
            port: 3000,
            proxy: {
                "/api": {
                    target: `http://127.0.0.1:${backendPort}`,
                    changeOrigin: true,
                },
            },
        },
    };
});
