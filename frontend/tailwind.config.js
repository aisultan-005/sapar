/** Цвета живут в src/styles/tokens.css: одна палитра для светлой и тёмной темы. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    darkMode: ["selector", '[data-theme="dark"]'],
    theme: {
        screens: { xs: "400px", sm: "640px", md: "768px", lg: "1024px", xl: "1280px" },
        extend: {
            colors: {
                bg: token("bg"),
                surface: { DEFAULT: token("surface"), 2: token("surface-2"), 3: token("surface-3") },
                ink: { DEFAULT: token("ink"), 2: token("ink-2") },
                muted: token("muted"),
                line: token("line"),
                accent: { DEFAULT: token("accent"), hover: token("accent-hover"), soft: token("accent-soft"), ink: token("accent-ink"), on: token("accent-on") },
                gold: { DEFAULT: token("gold"), soft: token("gold-soft"), ink: token("gold-ink") },
                good: { DEFAULT: token("good"), soft: token("good-soft"), ink: token("good-ink") },
                warn: { DEFAULT: token("warn"), soft: token("warn-soft"), ink: token("warn-ink") },
                bad: { DEFAULT: token("bad"), soft: token("bad-soft"), ink: token("bad-ink") },
            },
            fontFamily: {
                sans: ["'Golos Text Variable'", "system-ui", "-apple-system", "'Segoe UI'", "sans-serif"],
                display: ["'Geologica Variable'", "'Golos Text Variable'", "system-ui", "sans-serif"],
            },
            fontSize: {
                // Мельче 12px текста в приложении нет
                xs: ["0.75rem", { lineHeight: "1.05rem" }],
                sm: ["0.875rem", { lineHeight: "1.25rem" }],
                base: ["1rem", { lineHeight: "1.5rem" }],
            },
            borderRadius: { card: "20px", inner: "14px" },
            boxShadow: { e1: "var(--e1)", e2: "var(--e2)", nav: "var(--nav)" },
            transitionTimingFunction: { out: "cubic-bezier(.2,.7,.2,1)" },
        },
    },
    plugins: [],
};
