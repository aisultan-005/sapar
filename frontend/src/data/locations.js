import { places } from "./places.js";

/**
 * Каталог в виде, который ждёт сервер (backend/shared/mockData.js): русские названия и теги.
 * Сам каталог — в places.js, здесь ничего не дополняем.
 */
const TAGS = {
    nature: "Природа",
    mountains: "Горы",
    lakes: "Озера",
    history: "История",
    culture: "Культура",
    food: "Еда",
    city: "Город",
};

const toLegacy = (p) => ({
    id: p.id,
    name: p.name.ru,
    subtitle: p.lead.ru,
    aliases: p.aliases,
    tags: p.cats.map((c) => TAGS[c]),
    coords: p.coords,
    stayMin: p.stay,
    ...(p.city ? { city: p.city } : {}),
    ...(p.carClosed ? { carClosed: true } : {}),
    ...(p.permit ? { permit: true } : {}),
    ...(p.shut ? { shut: true } : {}),
});

export const allLocations = places.filter((p) => !p.city).map(toLegacy);
export const nearbyPlaces = places.filter((p) => p.city).map(toLegacy);
