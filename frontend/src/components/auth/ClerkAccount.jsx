import { Show, SignOutButton, UserButton, useUser } from "@clerk/react";
import { UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "../../i18n/LanguageContext.jsx";

/** Блок аккаунта в профиле. Грузится только там, где настроен ключ Clerk. */
export default function ClerkAccount() {
    const { t } = useLang();
    const { user } = useUser();
    return (
        <section className="card p-5">
            <Show when="signed-out">
                <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-ink"><UserRound size={26} aria-hidden="true" /></span>
                    <div>
                        <h2 className="text-lg font-bold">{t("guest")}</h2>
                        <p className="text-[15px] text-muted">{t("guestHint")}</p>
                    </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    <Link to="/sign-in" className="btn btn-primary">{t("signIn")}</Link>
                    <Link to="/sign-up" className="btn btn-plain">{t("signUp")}</Link>
                </div>
            </Show>
            <Show when="signed-in">
                <div className="flex items-center gap-4">
                    <UserButton />
                    <div className="min-w-0 flex-1">
                        <h2 className="truncate text-lg font-bold">{user?.fullName || user?.username || t("account")}</h2>
                        <p className="truncate text-[15px] text-muted">{user?.primaryEmailAddress?.emailAddress}</p>
                    </div>
                </div>
                <p className="mt-3 text-sm text-muted">{t("guestHint")}</p>
                <SignOutButton redirectUrl="/"><button type="button" className="btn btn-plain mt-3 w-full">{t("signOut")}</button></SignOutButton>
            </Show>
        </section>
    );
}
