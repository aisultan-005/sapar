/**
 * Города, из которых можно начать поездку. Координаты: OpenStreetMap, сверено 27.12.2026.
 * from — готовая форма для фраз «Куда поедем из Астаны?» / «Астанадан қайда барамыз?».
 */
export const cities = [
    { id: "astana",      coords: [51.1283, 71.4305], name: { ru: "Астана", kk: "Астана", en: "Astana" },                       from: { ru: "из Астаны", kk: "Астанадан", en: "from Astana" } },
    { id: "almaty",      coords: [43.2389, 76.9455], name: { ru: "Алматы", kk: "Алматы", en: "Almaty" },                       from: { ru: "из Алматы", kk: "Алматыдан", en: "from Almaty" } },
    { id: "shymkent",    coords: [42.3167, 69.5958], name: { ru: "Шымкент", kk: "Шымкент", en: "Shymkent" },                   from: { ru: "из Шымкента", kk: "Шымкенттен", en: "from Shymkent" } },
    { id: "karaganda",   coords: [49.8028, 73.0876], name: { ru: "Караганда", kk: "Қарағанды", en: "Karaganda" },              from: { ru: "из Караганды", kk: "Қарағандыдан", en: "from Karaganda" } },
    { id: "aktobe",      coords: [50.2837, 57.2298], name: { ru: "Актобе", kk: "Ақтөбе", en: "Aktobe" },                       from: { ru: "из Актобе", kk: "Ақтөбеден", en: "from Aktobe" } },
    { id: "taraz",       coords: [42.9016, 71.3769], name: { ru: "Тараз", kk: "Тараз", en: "Taraz" },                          from: { ru: "из Тараза", kk: "Тараздан", en: "from Taraz" } },
    { id: "pavlodar",    coords: [52.2858, 76.9455], name: { ru: "Павлодар", kk: "Павлодар", en: "Pavlodar" },                 from: { ru: "из Павлодара", kk: "Павлодардан", en: "from Pavlodar" } },
    { id: "oskemen",     coords: [49.9484, 82.6275], name: { ru: "Усть-Каменогорск", kk: "Өскемен", en: "Oskemen" },           from: { ru: "из Усть-Каменогорска", kk: "Өскеменнен", en: "from Oskemen" } },
    { id: "semey",       coords: [50.4067, 80.2503], name: { ru: "Семей", kk: "Семей", en: "Semey" },                          from: { ru: "из Семея", kk: "Семейден", en: "from Semey" } },
    { id: "kostanay",    coords: [53.2147, 63.6326], name: { ru: "Костанай", kk: "Қостанай", en: "Kostanay" },                 from: { ru: "из Костаная", kk: "Қостанайдан", en: "from Kostanay" } },
    { id: "kyzylorda",   coords: [44.8427, 65.5036], name: { ru: "Кызылорда", kk: "Қызылорда", en: "Kyzylorda" },              from: { ru: "из Кызылорды", kk: "Қызылордадан", en: "from Kyzylorda" } },
    { id: "oral",        coords: [51.2041, 51.3708], name: { ru: "Уральск", kk: "Орал", en: "Oral" },                          from: { ru: "из Уральска", kk: "Оралдан", en: "from Oral" } },
    { id: "petropavl",   coords: [54.8668, 69.1335], name: { ru: "Петропавловск", kk: "Петропавл", en: "Petropavl" },          from: { ru: "из Петропавловска", kk: "Петропавлдан", en: "from Petropavl" } },
    { id: "atyrau",      coords: [47.1067, 51.9139], name: { ru: "Атырау", kk: "Атырау", en: "Atyrau" },                       from: { ru: "из Атырау", kk: "Атыраудан", en: "from Atyrau" } },
    { id: "aktau",       coords: [43.6353, 51.1682], name: { ru: "Актау", kk: "Ақтау", en: "Aktau" },                          from: { ru: "из Актау", kk: "Ақтаудан", en: "from Aktau" } },
    { id: "turkistan",   coords: [43.3019, 68.2704], name: { ru: "Туркестан", kk: "Түркістан", en: "Turkistan" },              from: { ru: "из Туркестана", kk: "Түркістаннан", en: "from Turkistan" } },
    { id: "taldykorgan", coords: [45.0177, 78.3820], name: { ru: "Талдыкорган", kk: "Талдықорған", en: "Taldykorgan" },        from: { ru: "из Талдыкоргана", kk: "Талдықорғаннан", en: "from Taldykorgan" } },
    { id: "konaev",      coords: [43.8651, 77.0550], name: { ru: "Конаев", kk: "Қонаев", en: "Konaev" },                       from: { ru: "из Конаева", kk: "Қонаевтан", en: "from Konaev" } },
    { id: "kokshetau",   coords: [53.2852, 69.3815], name: { ru: "Кокшетау", kk: "Көкшетау", en: "Kokshetau" },                from: { ru: "из Кокшетау", kk: "Көкшетаудан", en: "from Kokshetau" } },
    { id: "zhezkazgan",  coords: [47.7964, 67.7062], name: { ru: "Жезказган", kk: "Жезқазған", en: "Zhezkazgan" },             from: { ru: "из Жезказгана", kk: "Жезқазғаннан", en: "from Zhezkazgan" } },
];

export const DEFAULT_CITY = "astana";

const byId = new Map(cities.map((c) => [c.id, c]));

export const cityById = (id) => byId.get(id) ?? byId.get(DEFAULT_CITY);
export const isCityId = (id) => byId.has(id);
