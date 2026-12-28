import { SignIn, SignUp } from "@clerk/react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { useApp } from "../state/AppState.jsx";

export default function AuthScreen({ mode }) {
    const { t } = useLang();
    const { dark } = useApp();
    const up = mode === "up";
    const Form = up ? SignUp : SignIn;
    const color = (name) => `rgb(${getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim().split(" ").join(", ")})`;
    useTitle(t(up ? "signUp" : "signIn"));
    return (
        <div className="page page-end pt-6">
            <Link to="/profile" className="btn btn-plain mb-6 px-4"><ArrowLeft size={18} aria-hidden="true" />{t("back")}</Link>
            <h1 className="sr-only">{t(up ? "signUp" : "signIn")}</h1>
            <div className="flex justify-center">
                <Form
                    key={dark ? "dark" : "light"}
                    routing="path"
                    path={up ? "/sign-up" : "/sign-in"}
                    signInUrl="/sign-in"
                    signUpUrl="/sign-up"
                    appearance={{
                        variables: {
                            colorPrimary: color("accent"),
                            colorBackground: color("surface"),
                            colorText: color("ink"),
                            colorTextSecondary: color("muted"),
                            colorInputBackground: color("surface-2"),
                            colorInputText: color("ink"),
                            borderRadius: "14px",
                            fontFamily: "'Golos Text Variable', system-ui, sans-serif",
                        },
                    }}
                />
            </div>
        </div>
    );
}
