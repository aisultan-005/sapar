import { ArrowLeft, ArrowUpRight, CalendarRange, Car, ChevronDown, Clock3, Lightbulb, Navigation, Ticket } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Marker } from "react-leaflet";
import { cityById } from "../data/cities.js";
import { FEES_YEAR } from "../data/fees.js";
import { photoOf } from "../data/photos.js";
import { placeBySlug, regions } from "../data/places.js";
import { useDesktop } from "../hooks/useMedia.js";
import { useTitle } from "../hooks/usePage.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { dgisLeg, dgisPlace } from "../lib/links.js";
import { nearbyPlaces, placeFee, placeWarning, roadFrom } from "../lib/place.js";
import { useApp } from "../state/AppState.jsx";
import { useSheets } from "../components/layout/AppShell.jsx";
import MapView from "../components/map/MapView.jsx";
import { placePin } from "../components/map/pins.jsx";
import { AddToRouteButton } from "../components/place/AddToRoute.jsx";
import { LikeButton, PlaceRow, SeasonBadge, WarningBadge } from "../components/place/PlaceCard.jsx";
import PhotoGuide from "../components/photo/PhotoGuide.jsx";
import Photo from "../components/ui/Photo.jsx";
import Flag from "../components/route/Flag.jsx";
import { flagText } from "../components/route/flags.js";
import NotFoundScreen from "./NotFoundScreen.jsx";

function Fact({ icon: Icon, label, value, note, onClick }) {
    const Tag = onClick ? "button" : "div";
    return (
        <Tag {...(onClick ? { type: "button", onClick } : {})} className={`card flex items-start gap-3 rounded-[18px] p-4 text-left ${onClick ? "hover:shadow-e2" : ""}`}>
            <Icon size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0">
                <span className="block text-sm text-muted">{label}{onClick && <ChevronDown size={14} className="ml-0.5 inline align-[-2px]" aria-hidden="true" />}</span>
                <span className="num mt-0.5 block font-semibold leading-snug">{value}</span>
                {note && <span className="num mt-0.5 block text-sm text-muted">{note}</span>}
            </span>
        </Tag>
    );
}

export default function PlaceScreen() {
    const { slug } = useParams();
    const place = placeBySlug(slug);
    return place ? <Place key={slug} place={place} /> : <NotFoundScreen />;
}

function Place({ place }) {
    const lang = useLang();
    const { t, L, km, dur, months, money } = lang;
    const { city } = useApp();
    const { openCity } = useSheets();
    const desktop = useDesktop();
    const navigate = useNavigate();
    const location = useLocation();
    const leg = roadFrom(city, place);
    const fee = placeFee(place);
    const near = nearbyPlaces(place);
    const photo = photoOf(place.slug);
    // Закрытую дорогу, пропуск, новую дорогу и канатку уже объясняет подсказка места — не повторяем
    const flags = [
        ...(place.shut ? [{ code: "shut", text: place.shut }] : []),
        ...(leg.gapKm > 0 && !place.newRoad && !place.lift ? [{ code: "gap", km: leg.gapKm }] : []),
    ].map((f) => flagText(f, null, lang));
    useTitle(L(place.name));

    // Открыли по прямой ссылке — «назад» ведёт на главную, а не с сайта
    const back = () => (location.key === "default" ? navigate("/") : navigate(-1));

    const actions = (
        <>
            <AddToRouteButton place={place} className="min-w-0 flex-1" />
            <a href={dgisLeg(null, place.coords)} target="_blank" rel="noreferrer" aria-label={t("routeIn2gis")} className="btn btn-plain px-4">
                <Navigation size={18} aria-hidden="true" />{t("dgis")}
            </a>
        </>
    );

    return (
        <article className="pb-32 lg:page lg:pb-16 lg:pt-8">
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
                <div className="relative">
                    {/* На телефоне кнопки остаются на экране при прокрутке, на компьютере лежат на фото */}
                    <div className="fixed inset-x-0 top-0 z-[1000] flex justify-between px-3 lg:absolute lg:inset-x-4 lg:top-4 lg:!p-0" style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}>
                        <button type="button" onClick={back} aria-label={t("back")} className="icon-btn bg-black/45 text-white backdrop-blur-sm hover:bg-black/60"><ArrowLeft size={21} /></button>
                        <LikeButton place={place} className="bg-black/45" />
                    </div>
                    <Photo place={place} eager sizes="(min-width: 1024px) 760px, 100vw" className="h-[58dvh] max-h-[560px] min-h-[320px] lg:h-[520px] lg:max-h-none lg:rounded-[32px]">
                        <div className="on-photo absolute inset-0" />
                        <div className="absolute inset-x-4 bottom-12 text-white sm:inset-x-6 lg:bottom-7 lg:right-[45%]">
                            <p className="text-sm font-medium text-white/85">{L(regions[place.region])}</p>
                            <h1 className="mt-1 text-[36px] font-bold leading-[1.04] sm:text-[48px]">{L(place.name)}</h1>
                            <p className="mt-1.5 text-base text-white/90">{L(place.lead)}</p>
                            {photo && (
                                <a href={photo.page} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-white/75 underline-offset-2 hover:underline">
                                    {t("photoBy")}: {photo.author}, {photo.license}
                                </a>
                            )}
                        </div>
                    </Photo>

                    <div className="relative -mt-8 rounded-t-[32px] bg-bg px-4 pt-6 sm:px-6 lg:mt-0 lg:rounded-none lg:px-0 lg:pt-6">
                        <div className="mb-4 flex flex-wrap gap-2 empty:hidden">
                            <WarningBadge warning={placeWarning(place, leg.gapKm)} className="!text-sm" />
                            {!place.shut && <SeasonBadge months={place.months} className="bg-warn-soft !text-sm text-warn-ink" />}
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                            <Fact
                                icon={Car}
                                label={t("driveFrom", { from: L(cityById(city).from) })}
                                value={leg.km < 1 ? t("inYourCity") : dur(leg.min)}
                                note={leg.km < 1 ? null : km(leg.km)}
                                onClick={openCity}
                            />
                            <Fact icon={Clock3} label={t("stayHere")} value={dur(place.stay, { exact: true })} />
                            {!place.shut && <Fact icon={CalendarRange} label={t("bestTime")} value={place.months ? months(place.months) : t("allYear")} />}
                            {fee && (
                                <Fact icon={Ticket} label={`${t("entryFee")}, ${FEES_YEAR}`} value={fee.max ? `${money(fee.amount).replace(/\s?₸/, "")}–${money(fee.max)}` : money(fee.amount)} note={t(fee.per)} />
                            )}
                        </div>

                        <section className="mt-7">
                            <h2 className="text-xl font-bold">{t("about")}</h2>
                            <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-ink-2">{L(place.about)}</p>
                        </section>

                        {(place.tip || flags.length > 0) && (
                            <section className="mt-7">
                                <h2 className="text-xl font-bold">{t("goodToKnow")}</h2>
                                <div className="mt-3 max-w-[68ch] space-y-2">
                                    {flags.map((f) => <Flag key={f.text} {...f} />)}
                                    {place.tip && (
                                        <p className="flex items-start gap-3 rounded-inner bg-accent-soft px-4 py-3 text-[15px] leading-relaxed text-accent-ink">
                                            <Lightbulb size={19} className="mt-1 shrink-0" aria-hidden="true" />{L(place.tip)}
                                        </p>
                                    )}
                                </div>
                            </section>
                        )}

                        <PhotoGuide place={place} />

                        <a href={dgisPlace(L(place.name))} target="_blank" rel="noreferrer" className="btn btn-plain mt-6">
                            {t("openIn2gis")}<ArrowUpRight size={17} aria-hidden="true" />
                        </a>

                        <section className="mt-8 border-t border-line pt-5 text-sm text-muted">
                            <p>{t("checkedNote")}</p>
                            <p className="mt-1">
                                {t("sources")}:{" "}
                                {place.sources.map((s, i) => (
                                    <span key={s}>
                                        {i > 0 && ", "}
                                        <a href={s} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">{new URL(s).hostname.replace(/^www\./, "")}</a>
                                    </span>
                                ))}
                            </p>
                        </section>
                    </div>
                </div>

                <aside className="mt-8 space-y-8 px-4 sm:px-6 lg:mt-0 lg:px-0">
                    {desktop && <div className="flex gap-2">{actions}</div>}
                    <section>
                        <h2 className="mb-3 text-xl font-bold">{t("onMap")}</h2>
                        <div className="card relative h-[220px] overflow-hidden lg:h-[260px]">
                            <MapView points={[place.coords]} fitKey={place.slug} interactive={false}>
                                <Marker position={place.coords} icon={placePin(place.kind, true)} alt={L(place.name)} keyboard={false} />
                            </MapView>
                            <Link to={`/map?place=${place.slug}`} aria-label={`${t("onMap")}: ${L(place.name)}`} className="absolute inset-0 z-[600]" />
                        </div>
                    </section>
                    {near.length > 0 && (
                        <section>
                            <h2 className="mb-2 text-xl font-bold">{t("nearby")}</h2>
                            <ul className="-mx-2">
                                {near.map((x) => <li key={x.place.id}><PlaceRow place={x.place} leg={x.leg} to={`/place/${x.place.slug}`} /></li>)}
                            </ul>
                        </section>
                    )}
                </aside>
            </div>

            {!desktop && (
                <div className="fixed inset-x-0 bottom-0 z-[1000] border-t border-line bg-surface/95 px-4 pt-3 backdrop-blur-md" style={{ paddingBottom: "calc(var(--safe-b) + 12px)" }}>
                    <div className="mx-auto flex max-w-[560px] gap-2">{actions}</div>
                </div>
            )}
        </article>
    );
}
