/**
 * Подбор через ИИ. Модель только выбирает места из списка, это она делает хорошо и быстро.
 * Порядок, дорогу, дни и ночёвки считает приложение: в расстояниях модель ошибается.
 */
import { cityById } from "../../frontend/src/data/cities.js";
import { inSeason, isOpen, places, regions } from "../../frontend/src/data/places.js";
import { roadFrom } from "../../frontend/src/lib/place.js";

const MAX_DAYS = 7;
const TAGS = { nature: "Природа", mountains: "Горы", lakes: "Озёра", history: "История", culture: "Культура", food: "Еда", city: "Город" };

/** В запрос к модели попадают только известные слова: чужой текст туда не подсунуть. */
export const cleanWishes = (raw) => ({
    city: cityById(raw.start),
    tags: Object.values(TAGS).filter((t) => Array.isArray(raw.tags) && raw.tags.includes(t)),
    days: Math.min(Math.max(Math.round(Number(raw.days)) || 1, 1), MAX_DAYS),
    month: Number.isInteger(raw.month) && raw.month >= 1 && raw.month <= 12 ? raw.month : null,
});

/**
 * Места, до которых за столько дней успеть и туда, и обратно: не больше 8 часов за рулём в день.
 * На несколько дней едут за город: места внутри своего города предлагаем только для одного дня.
 * Месяц известен — оставляем места по сезону. Если таких нет, список пустой, и приложение подберёт само.
 */
export function reachable({ city, days, month }) {
    const limit = days === 1 ? 4 : 8 * Math.floor(days / 2);
    return places
        .filter((p) => isOpen(p) && (!month || inSeason(p, month)) && p.sameCity !== city.id && (days === 1 || p.city !== city.id))
        .map((place) => ({ place, hours: roadFrom(city.id, place).min / 60 }))
        .filter(({ hours }) => hours <= limit)
        .sort((a, b) => a.hours - b.hours);
}

export function buildPrompt({ city, tags, days }, list) {
    const rows = list.map(({ place: p, hours }) => [p.id, p.name.ru, regions[p.region].ru, p.cats.map((c) => TAGS[c]).join(", "), hours.toFixed(1)].join("; "));
    return `Подбери места для поездки на машине по Казахстану.
Выезд и возвращение: ${city.name.ru}. Дней: ${days}. Интересы: ${tags.join(", ") || "любые"}.

Места (номер; название; область; темы; часов езды от города):
${rows.join("\n")}

Правила:
- выбери от ${days} до ${days * 2} мест, самые подходящие под интересы ставь первыми;
- места должны лежать в одной стороне, чтобы объехать их за одну поездку;
- бери только номера из списка.

Ответь одним JSON без пояснений: {"places":[1,2]}`;
}

/** Номера мест из ответа модели. Не разобрали — пустой список. */
export function readPicks(answer) {
    try {
        const { places: ids } = JSON.parse(answer.choices[0].message.content);
        return ids.filter(Number.isInteger);
    } catch {
        return [];
    }
}
