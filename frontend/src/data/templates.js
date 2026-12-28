/**
 * Готовые маршруты. Километры, время в пути и бюджет здесь не пишем: их считает расписание
 * от города старта. stops: id места | { base } | { food } | { near } — ночёвка рядом с местом.
 */
export const templates = [
    {
        id: "charyn-day", start: "almaty", cover: 5, dayStarts: { 1: "07:00" },
        title: { ru: "Чарын за один день", kk: "Шарын бір күнде", en: "Charyn in a day" },
        lead: { ru: "Каньон и обратно до темноты", kk: "Шатқал және кешке дейін қайту", en: "The canyon and back by evening" },
        days: [[5]],
    },
    {
        id: "charyn-kolsai-kaindy", start: "almaty", cover: 6, dayStarts: { 1: "07:00", 2: "08:00" },
        title: { ru: "Чарын, Кольсай и Каинды", kk: "Шарын, Көлсай және Қайыңды", en: "Charyn, Kolsai and Kaindy" },
        lead: { ru: "Каньон и два горных озера с ночёвкой в Саты", kk: "Шатқал мен екі тау көлі, Сатыда түнеу", en: "A canyon and two mountain lakes, overnight in Saty" },
        days: [[5, { base: "b:saty" }], [6, 7]],
    },
    {
        id: "burabay-weekend", start: "astana", cover: 4, dayStarts: { 1: "09:00", 2: "10:00" },
        title: { ru: "Бурабай на выходные", kk: "Бурабай демалыс күндері", en: "Burabay weekend" },
        lead: { ru: "Озеро, скалы и ночёвка у воды", kk: "Көл, жартастар және су жағасында түнеу", en: "The lake, the rocks and a night by the water" },
        days: [[4, { near: 4 }], [10]],
    },
    {
        id: "astana-day", start: "astana", cover: 201, returnHome: false, dayStarts: { 1: "10:00" },
        title: { ru: "Астана за один день", kk: "Астана бір күнде", en: "Astana in a day" },
        lead: { ru: "Байтерек, музей и сфера ЭКСПО", kk: "Бәйтерек, музей және ЭКСПО сферасы", en: "Baiterek, the museum and the EXPO sphere" },
        days: [[201, 202, 203]],
    },
    {
        id: "korgalzhyn-day", start: "astana", cover: 23, dayStarts: { 1: "08:00" },
        title: { ru: "К фламинго в Коргалжын", kk: "Қорғалжынға, қоқиқаздарға", en: "Flamingos at Korgalzhyn" },
        lead: { ru: "Степные озёра недалеко от столицы", kk: "Елордаға жақын дала көлдері", en: "Steppe lakes close to the capital" },
        days: [[23]],
    },
    {
        id: "almaty-city", start: "almaty", cover: 104, returnHome: false, dayStarts: { 1: "10:00" },
        title: { ru: "Алматы: город и горы", kk: "Алматы: қала мен таулар", en: "Almaty: city and mountains" },
        lead: { ru: "Базар, Кок-Тобе и Шымбулак", kk: "Базар, Көктөбе және Шымбұлақ", en: "The bazaar, Kok-Tobe and Shymbulak" },
        days: [[106, 102, 104]],
    },
    {
        id: "silk-road-south", start: "shymkent", cover: 3, dayStarts: { 1: "08:00", 2: "09:00" },
        title: { ru: "Туркестан и Шёлковый путь", kk: "Түркістан және Жібек жолы", en: "Turkistan and the Silk Road" },
        lead: { ru: "Арыстан-Баб, Отрар, Ясави и Сауран", kk: "Арыстан баб, Отырар, Ясауи және Сауран", en: "Arystan-Bab, Otrar, Yasawi and Sauran" },
        days: [[17, 16, 3, { near: 3 }], [18]],
    },
    {
        id: "taraz-aisha-bibi", start: "shymkent", cover: 24, dayStarts: { 1: "08:00" },
        title: { ru: "Тараз и Айша-Биби", kk: "Тараз және Айша бибі", en: "Taraz and Aisha-Bibi" },
        lead: { ru: "Древний город и мавзолей", kk: "Көне қала мен кесене", en: "An ancient city and a mausoleum" },
        days: [[24, 14]],
    },
    {
        id: "karkaraly-weekend", start: "karaganda", cover: 21, dayStarts: { 1: "09:00", 2: "10:00" },
        title: { ru: "Каркаралинск на выходные", kk: "Қарқаралы демалыс күндері", en: "Karkaralinsk weekend" },
        lead: { ru: "Сосновые горы посреди степи", kk: "Дала ортасындағы қарағайлы таулар", en: "Pine-covered mountains in the steppe" },
        days: [[21, { near: 21 }]],
    },
    {
        id: "bozzhyra-two-days", start: "aktau", cover: 9, dayStarts: { 1: "09:00", 2: "09:00" },
        title: { ru: "Бозжыра на два дня", kk: "Бозжыра екі күнге", en: "Bozzhyra in two days" },
        lead: { ru: "Белые скалы Мангистау на внедорожнике", kk: "Маңғыстаудың ақ жартастары, жол талғамайтын көлікпен", en: "Mangystau's white cliffs by 4x4" },
        days: [[9, { near: 9 }]],
    },
];

export const templateById = (id) => templates.find((t) => t.id === id) ?? null;
