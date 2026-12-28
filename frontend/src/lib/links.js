/** Ссылки во внешние карты и мессенджеры. Координаты везде — [широта, долгота]. */
const enc = encodeURIComponent;
const f = (n) => Number(n).toFixed(5);
const latLon = ([lat, lon]) => `${f(lat)},${f(lon)}`;
const lonLat = ([lat, lon]) => `${f(lon)},${f(lat)}`;

/** Google Карты принимают по ссылке старт, финиш и до 9 точек между ними. */
export const MAX_ROUTE_POINTS = 11;

export const googleRoute = (points) => {
    const p = points.slice(0, MAX_ROUTE_POINTS);
    const mid = p.slice(1, -1).map(latLon).join("|");
    return `https://www.google.com/maps/dir/?api=1&origin=${enc(latLon(p[0]))}&destination=${enc(latLon(p.at(-1)))}${mid ? `&waypoints=${enc(mid)}` : ""}&travelmode=driving`;
};

export const yandexRoute = (points) =>
    `https://yandex.kz/maps/?rtext=${enc(points.slice(0, MAX_ROUTE_POINTS).map(latLon).join("~"))}&rtt=auto`;

/**
 * Отрезок между двумя точками в 2ГИС: приложение, если установлено, иначе сайт.
 * Формат из справки 2ГИС, промежуточные точки по ссылке он не поддерживает.
 * https://help.2gis.ru/question/razrabotchikam-zapusk-mobilnogo-prilozheniya-2gis
 */
export const dgisLeg = (from, to) =>
    `https://2gis.kz/routeSearch/rsType/car/${from ? `from/${lonLat(from)}/` : ""}to/${lonLat(to)}`;

/** Место в 2ГИС: там актуальные часы работы, телефоны и отзывы. */
export const dgisPlace = (name) => `https://2gis.kz/search/${enc(name)}`;

export const telegramShare = (url, text) => `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}`;
export const whatsappShare = (url, text) => `https://wa.me/?text=${enc(`${text}\n${url}`)}`;
