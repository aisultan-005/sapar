/**
 * Каталог мест Sapar.
 *
 * coords  — точка, до которой доезжают (парковка, визит-центр, посёлок), а не центр озера или парка.
 *           Источник: OpenStreetMap и Википедия, сверено 28.12.2026.
 * stay    — сколько времени обычно закладывают на место, минут (оценка Sapar, пользователь меняет).
 * months  — лучшие месяцы (оценка Sapar).
 * city    — место внутри города: на общей карте страны не показываем, чтобы метки не слипались.
 * park    — национальный парк с платным въездом, тарифы в fees.js.
 * carClosed — на личной машине не проехать.
 * shut    — место закрыто на ремонт: текст для человека. Такие места не попадают в подбор и готовые маршруты.
 * newRoad — дорога уже есть, но в картах её может не быть.
 * lift    — последний участок поднимаются по канатной дороге.
 * base    — где обычно ночуют рядом.
 *
 * Правило: в каталоге только то, что можно проверить. Рейтингов, числа отзывов и «открыто сейчас»
 * здесь нет намеренно — за ними ведём в 2ГИС.
 */
const SATY = { key: "b:saty", coords: [43.0706, 78.4088], name: { ru: "Саты", kk: "Саты", en: "Saty" } };

const WIKI = (page) => `https://ru.wikipedia.org/wiki/${page}`;
const ICE_BAN = "https://www.zakon.kz/sobytiia/6542780-na-populyarnykh-ozerakh-almatinskoy-oblasti-vveli-strogie-ogranicheniya.html";
const FEES = "https://tengrinews.kz/my-country/otdyih-prirode-stanet-doroje-tsenyi-vyezd-natsparki-589821/";

export const regions = {
    astana:       { ru: "Астана", kk: "Астана", en: "Astana" },
    almaty:       { ru: "Алматы", kk: "Алматы", en: "Almaty" },
    shymkent:     { ru: "Шымкент", kk: "Шымкент", en: "Shymkent" },
    almatyRegion: { ru: "Алматинская область", kk: "Алматы облысы", en: "Almaty Region" },
    zhetysu:      { ru: "Жетысуская область", kk: "Жетісу облысы", en: "Jetisu Region" },
    akmola:       { ru: "Акмолинская область", kk: "Ақмола облысы", en: "Akmola Region" },
    turkistan:    { ru: "Туркестанская область", kk: "Түркістан облысы", en: "Turkistan Region" },
    zhambyl:      { ru: "Жамбылская область", kk: "Жамбыл облысы", en: "Jambyl Region" },
    karaganda:    { ru: "Карагандинская область", kk: "Қарағанды облысы", en: "Karaganda Region" },
    pavlodar:     { ru: "Павлодарская область", kk: "Павлодар облысы", en: "Pavlodar Region" },
    mangystau:    { ru: "Мангистауская область", kk: "Маңғыстау облысы", en: "Mangystau Region" },
    kyzylorda:    { ru: "Кызылординская область", kk: "Қызылорда облысы", en: "Kyzylorda Region" },
};

/** Хорошо ли ехать в этом месяце. Без списка месяцев — круглый год. */
export const inSeason = (p, month) => !p.months || p.months.includes(month);

export const places = [
    // ── Горы, каньоны, озёра ─────────────────────────────────────────
    {
        id: 5, slug: "charyn", kind: "canyon", cats: ["nature", "mountains"], region: "almatyRegion",
        coords: [43.3564, 79.0545], stay: 180, months: [4, 5, 6, 9, 10], park: "charyn",
        hours: { summer: ["08:00", "19:00"], winter: ["09:00", "18:00"] },
        aliases: ["Чарын", "Шарын", "Charyn", "Долина замков"],
        name: { ru: "Чарынский каньон", kk: "Шарын шатқалы", en: "Charyn Canyon" },
        lead: { ru: "Долина замков", kk: "Қамалдар аңғары", en: "Valley of Castles" },
        about: {
            ru: "Каньон тянется на 154 км вдоль реки Чарын. Самый известный участок — Долина замков с красными каменными башнями. От визит-центра к реке спускается тропа.",
            kk: "Шатқал Шарын өзенінің бойымен 154 км-ге созылып жатыр. Ең танымал бөлігі — қызыл тас мұнаралары бар Қамалдар аңғары. Сапар орталығынан өзенге қарай соқпақ түседі.",
            en: "The canyon runs for 154 km along the Charyn River. Its best-known stretch is the Valley of Castles with red rock towers. A trail leads from the visitor centre down to the river.",
        },
        tip: {
            ru: "Визит-центр работает с апреля по октябрь 08:00–19:00, с ноября по март 09:00–18:00 (данные OpenStreetMap).",
            kk: "Сапар орталығы сәуір–қазан айларында 08:00–19:00, қараша–наурызда 09:00–18:00 жұмыс істейді (OpenStreetMap деректері).",
            en: "The visitor centre is open 08:00–19:00 from April to October and 09:00–18:00 from November to March (OpenStreetMap data).",
        },
        sources: [WIKI("Чарынский_каньон"), FEES],
    },
    {
        id: 6, slug: "kolsai", kind: "lake", cats: ["nature", "lakes", "mountains"], region: "almatyRegion",
        coords: [42.9916, 78.3261], stay: 180, months: [6, 7, 8, 9], park: "kolsai", base: SATY,
        aliases: ["Кольсай", "Көлсай", "Kolsai", "Kolsay"],
        name: { ru: "Кольсайские озёра", kk: "Көлсай көлдері", en: "Kolsai Lakes" },
        lead: { ru: "Жемчужина Северного Тянь-Шаня", kk: "Солтүстік Тянь-Шань меруерті", en: "Pearl of the northern Tien Shan" },
        about: {
            ru: "Три горных озера одно выше другого среди тянь-шаньских елей. До нижнего доезжает обычная машина, ко второму ведёт тропа около 7 км в одну сторону.",
            kk: "Тянь-Шань шыршаларының арасында бірінен бірі жоғары орналасқан үш тау көлі. Төменгі көлге жеңіл көлікпен жетуге болады, екіншісіне бір бағытта шамамен 7 км соқпақ апарады.",
            en: "Three mountain lakes, one above another, among Tien Shan spruces. An ordinary car reaches the lower lake; the second is a walk of about 7 km each way.",
        },
        tip: {
            ru: "Ночуют обычно в посёлке Саты: там гостевые дома и юрты. Летом жильё лучше бронировать заранее. Зимой не выходите на лёд: 21 декабря 2026 года нацпарк это запретил.",
            kk: "Әдетте Саты ауылында түнейді: онда қонақүйлер мен киіз үйлер бар. Жазда орынды алдын ала брондаған дұрыс. Қыста мұзға шықпаңыз: 2026 жылғы 21 желтоқсанда ұлттық парк бұған тыйым салды.",
            en: "Most people stay overnight in the village of Saty, which has guesthouses and yurts. Book ahead in summer. Stay off the ice in winter: the national park banned it on 21 December 2026.",
        },
        sources: [WIKI("Кольсайские_озёра"), "https://weproject.media/articles/detail/kolsay-i-kaindy-kak-dobratsya-iz-almaty-skolko-eto-stoit-chto-vzyat-s-soboy/", ICE_BAN, FEES],
    },
    {
        id: 7, slug: "kaindy", kind: "lake", cats: ["nature", "lakes", "mountains"], region: "almatyRegion",
        coords: [42.9969, 78.4582], stay: 150, months: [6, 7, 8, 9], park: "kolsai", base: SATY, newRoad: true,
        aliases: ["Каинды", "Кайынды", "Қайыңды", "Kaindy"],
        name: { ru: "Озеро Каинды", kk: "Қайыңды көлі", en: "Lake Kaindy" },
        lead: { ru: "Затопленный лес", kk: "Су астындағы орман", en: "The sunken forest" },
        about: {
            ru: "Горное озеро длиной около 400 м. Прямо из воды поднимаются стволы затопленных елей.",
            kk: "Ұзындығы шамамен 400 м тау көлі. Судың ішінен батып кеткен шыршалардың діңдері шығып тұр.",
            en: "A mountain lake about 400 m long, with the trunks of drowned spruces rising straight out of the water.",
        },
        tip: {
            ru: "Летом 2026 года открыли новую дорогу, около 10 км. Она ведёт к парковке в 1,5 км от озера, дальше пешком. В картах её ещё может не быть. Зимой не выходите на лёд: 21 декабря 2026 года нацпарк это запретил.",
            kk: "2026 жылдың жазында ұзындығы 10 км-ге жуық жаңа жол ашылды. Ол көлден 1,5 км жердегі тұраққа апарады, әрі қарай жаяу. Карталарда ол әлі болмауы мүмкін. Қыста мұзға шықпаңыз: 2026 жылғы 21 желтоқсанда ұлттық парк бұған тыйым салды.",
            en: "A new road of about 10 km opened in summer 2026. It leads to a car park 1.5 km from the lake; walk from there. Maps may not show it yet. Stay off the ice in winter: the national park banned it on 21 December 2026.",
        },
        sources: [WIKI("Каинды_(озеро)"), "https://kazpravda.kz/n/pochti-16-mlrd-tenge-prinesli-turizmu-almatinskoy-oblasti-1000-km-novyh-dorog/", ICE_BAN, FEES],
    },
    {
        id: 4, slug: "burabay", kind: "lake", cats: ["nature", "lakes"], region: "akmola",
        coords: [53.0830, 70.3086], stay: 180, months: [6, 7, 8, 9], park: "burabay",
        aliases: ["Боровое", "Burabay", "Borovoe"],
        name: { ru: "Бурабай", kk: "Бурабай", en: "Burabay" },
        lead: { ru: "Сосны, скалы и озёра", kk: "Қарағай, жартас және көлдер", en: "Pines, rocks and lakes" },
        about: {
            ru: "Курортный посёлок на озере Боровое, внутри национального парка. Вокруг сосновый лес, гранитные сопки и пешие тропы.",
            kk: "Ұлттық парк ішіндегі Бурабай көлінің жағасында орналасқан курорттық кент. Айналасында қарағайлы орман, гранит төбелер мен жаяу соқпақтар бар.",
            en: "A resort village on Lake Burabay, inside the national park, with pine forest, granite hills and walking trails all around.",
        },
        tip: {
            ru: "Въезд дороже в выходные и праздники: 1 730 ₸ вместо 1 298 ₸ с легковой машины (2026).",
            kk: "Демалыс және мереке күндері кіру қымбатырақ: жеңіл көлікке 1 298 ₸ орнына 1 730 ₸ (2026).",
            en: "Entry costs more on weekends and holidays: 1,730 ₸ instead of 1,298 ₸ per car (2026).",
        },
        sources: [WIKI("Бурабай_(национальный_парк)"), FEES],
    },
    {
        id: 10, slug: "okzhetpes", kind: "mountain", cats: ["nature", "mountains", "lakes"], region: "akmola",
        coords: [53.0869, 70.2468], stay: 60, months: [6, 7, 8, 9], park: "burabay",
        aliases: ["Боровое (Окжетпес)", "Окжетпес", "Жумбактас", "Okzhetpes"],
        name: { ru: "Окжетпес и Жумбактас", kk: "Оқжетпес пен Жұмбақтас", en: "Okzhetpes and Zhumbaktas" },
        lead: { ru: "Скалы на озере Боровое", kk: "Бурабай көліндегі жартастар", en: "Rocks on Lake Burabay" },
        about: {
            ru: "Скала Окжетпес и каменный остров Жумбактас («загадочный камень») — самый узнаваемый вид Бурабая.",
            kk: "Оқжетпес жартасы мен Жұмбақтас тас аралы — Бурабайдың ең танымал көрінісі.",
            en: "The Okzhetpes cliff and the rock island of Zhumbaktas (“mysterious stone”) form Burabay's best-known view.",
        },
        sources: [WIKI("Бурабай_(национальный_парк)")],
    },
    {
        id: 11, slug: "alakol", kind: "beach", cats: ["nature", "lakes"], region: "zhetysu",
        coords: [45.9523, 81.5629], stay: 240, months: [7, 8],
        aliases: ["Алаколь", "Алакөл", "Alakol", "Акши"],
        name: { ru: "Озеро Алаколь", kk: "Алакөл", en: "Lake Alakol" },
        lead: { ru: "Солёное озеро и пляжи", kk: "Тұзды көл және жағажай", en: "Salt lake and beaches" },
        about: {
            ru: "Горько-солёное озеро, известное как лечебное. На западном берегу стоят курортные посёлки Акши и Коктума. Точка маршрута — Акши.",
            kk: "Емдік қасиетімен белгілі ащы-тұзды көл. Батыс жағалауында Ақши және Көктұма курорттық ауылдары орналасқан. Бағыт нүктесі — Ақши.",
            en: "A bitter-salt lake with a healing reputation. The resort villages of Akshi and Koktuma stand on the western shore. The route point is Akshi.",
        },
        sources: [WIKI("Алаколь")],
    },
    {
        id: 13, slug: "balkhash", kind: "beach", cats: ["nature", "lakes"], region: "karaganda",
        coords: [46.8433, 74.9773], stay: 180, months: [7, 8],
        aliases: ["Балхаш", "Балқаш", "Balkhash"],
        name: { ru: "Озеро Балхаш", kk: "Балқаш көлі", en: "Lake Balkhash" },
        lead: { ru: "Город Балхаш, северный берег", kk: "Балқаш қаласы, солтүстік жағалау", en: "Balkhash city, northern shore" },
        about: {
            ru: "Одно из крупнейших озёр Азии: на западе вода почти пресная, на востоке солёная. Город Балхаш стоит на северном берегу.",
            kk: "Азиядағы ең ірі көлдердің бірі: батысында суы тұщыға жуық, шығысында тұзды. Балқаш қаласы солтүстік жағалауда орналасқан.",
            en: "One of Asia's largest lakes: nearly fresh in the west, salty in the east. The city of Balkhash stands on the northern shore.",
        },
        sources: [WIKI("Балхаш")],
    },
    {
        id: 22, slug: "jasybay", kind: "lake", cats: ["nature", "lakes", "mountains"], region: "pavlodar",
        coords: [50.8175, 75.5867], stay: 180, months: [6, 7, 8], park: "bayanaul",
        aliases: ["Баянаул", "Жасыбай", "Баянауыл", "Bayanaul"],
        name: { ru: "Баянаул, озеро Жасыбай", kk: "Баянауыл, Жасыбай көлі", en: "Bayanaul, Lake Jasybay" },
        lead: { ru: "Озеро среди скал", kk: "Жартастар арасындағы көл", en: "A lake among the rocks" },
        about: {
            ru: "Озеро в середине Баянаульских гор, на территории национального парка. Рядом посёлок Баянаул.",
            kk: "Баянауыл тауларының ортасындағы, ұлттық парк аумағындағы көл. Жанында Баянауыл ауылы орналасқан.",
            en: "A lake in the middle of the Bayanaul mountains, inside the national park, close to the village of Bayanaul.",
        },
        sources: [WIKI("Жасыбай_(озеро)"), FEES],
    },
    {
        id: 21, slug: "karkaraly", kind: "forest", cats: ["nature", "mountains"], region: "karaganda",
        coords: [49.4124, 75.4705], stay: 180, months: [6, 7, 8, 9], park: "karkaraly",
        aliases: ["Каркаралы", "Каркаралинск", "Қарқаралы", "Karkaraly"],
        name: { ru: "Каркаралинск", kk: "Қарқаралы", en: "Karkaralinsk" },
        lead: { ru: "Горы и сосны посреди степи", kk: "Дала ортасындағы тау мен қарағай", en: "Mountains and pines in the steppe" },
        about: {
            ru: "Городок у Каркаралинского национального парка: гранитные горы, сосновый лес и озёра в Центральном Казахстане.",
            kk: "Қарқаралы ұлттық паркінің жанындағы қалашық: Орталық Қазақстандағы гранит таулар, қарағайлы орман және көлдер.",
            en: "A small town beside Karkaraly National Park: granite mountains, pine forest and lakes in central Kazakhstan.",
        },
        sources: [WIKI("Каркаралинский_национальный_парк"), FEES],
    },
    {
        id: 23, slug: "korgalzhyn", kind: "bird", cats: ["nature", "lakes"], region: "akmola",
        coords: [50.5837, 70.0180], stay: 180, months: [5, 6, 7, 8, 9],
        aliases: ["Коргалжын", "Қорғалжын", "Korgalzhyn", "Кургальджино"],
        name: { ru: "Коргалжын", kk: "Қорғалжын", en: "Korgalzhyn" },
        lead: { ru: "Озёра и фламинго", kk: "Көлдер мен қоқиқаздар", en: "Lakes and flamingos" },
        about: {
            ru: "Заповедник на степных озёрах, где живут фламинго и кудрявые пеликаны. Входит в объект ЮНЕСКО «Сарыарка».",
            kk: "Қоқиқаздар мен бұйра бірқазандар мекендейтін дала көлдеріндегі қорық. ЮНЕСКО-ның «Сарыарқа» нысанына кіреді.",
            en: "A nature reserve on steppe lakes, home to flamingos and Dalmatian pelicans. Part of the UNESCO site “Saryarka”.",
        },
        tip: {
            ru: "Точка маршрута — посёлок Коргалжын. Правила посещения заповедной зоны уточните у заповедника заранее.",
            kk: "Бағыт нүктесі — Қорғалжын ауылы. Қорық аймағына бару ережесін қорықтан алдын ала нақтылаңыз.",
            en: "The route point is the village of Korgalzhyn. Check the rules for entering the protected zone with the reserve in advance.",
        },
        sources: [WIKI("Коргалжынский_заповедник")],
    },
    {
        id: 15, slug: "sayram-ugam", kind: "mountain", cats: ["nature", "mountains"], region: "turkistan",
        coords: [42.2035, 70.2015], stay: 180, months: [5, 6, 7, 8, 9],
        aliases: ["Сайрам-Угам", "Сайрам-Өгем", "Sayram-Ugam", "Каскасу"],
        name: { ru: "Сайрам-Угам", kk: "Сайрам-Өгем", en: "Sayram-Ugam" },
        lead: { ru: "Горный национальный парк", kk: "Таулы ұлттық парк", en: "Mountain national park" },
        about: {
            ru: "Национальный парк в Западном Тянь-Шане, создан в 2006 году. Точка маршрута — село Верхнее Каскасу у гор.",
            kk: "Батыс Тянь-Шаньдағы 2006 жылы құрылған ұлттық парк. Бағыт нүктесі — тау етегіндегі Жоғарғы Қасқасу ауылы.",
            en: "A national park in the Western Tien Shan, founded in 2006. The route point is the village of Upper Kaskasu at the foot of the mountains.",
        },
        sources: [WIKI("Сайрам-Угамский_национальный_парк")],
    },

    // ── Пустыня ──────────────────────────────────────────────────────
    {
        id: 9, slug: "bozzhyra", kind: "desert", cats: ["nature", "mountains"], region: "mangystau",
        coords: [43.4520, 54.0876], stay: 180, months: [4, 5, 9, 10],
        aliases: ["Мангистау", "Маңғыстау", "Mangystau", "Босжира"],
        name: { ru: "Бозжыра, Мангистау", kk: "Бозжыра, Маңғыстау", en: "Bozzhyra, Mangystau" },
        lead: { ru: "Белые скалы плато Устюрт", kk: "Үстірт қыратының ақ жартастары", en: "White cliffs of the Ustyurt Plateau" },
        about: {
            ru: "Урочище на западном краю плато Устюрт: белые скалы-останцы и обрывы. Точка маршрута — смотровая площадка.",
            kk: "Үстірт қыратының батыс шетіндегі шатқал: ақ жартастар мен құламалар. Бағыт нүктесі — шолу алаңы.",
            en: "A tract on the western edge of the Ustyurt Plateau with white buttes and cliffs. The route point is the viewpoint.",
        },
        tip: {
            ru: "Едут на внедорожнике, с запасом воды и топлива. Скачайте маршрут заранее: связь может пропадать.",
            kk: "Жол талғамайтын көлікпен, су мен жанармай қорымен барады. Бағытты алдын ала сақтап алыңыз: байланыс үзілуі мүмкін.",
            en: "Go in a 4x4 with spare water and fuel. Save the route in advance: the signal may drop.",
        },
        sources: ["https://www.openstreetmap.org/#map=13/43.4520/54.0876"],
    },
    {
        id: 19, slug: "singing-dune", kind: "desert", cats: ["nature"], region: "zhetysu",
        coords: [43.8657, 78.5618], stay: 120, months: [4, 5, 9, 10], park: "altynEmel",
        aliases: ["Поющий бархан", "Алтын-Эмель", "Алтынемел", "Altyn-Emel", "Singing Dune"],
        name: { ru: "Поющий бархан", kk: "Әнші құм", en: "Singing Dune" },
        lead: { ru: "Нацпарк Алтын-Эмель", kk: "Алтынемел ұлттық паркі", en: "Altyn-Emel National Park" },
        about: {
            ru: "Песчаная гора длиной до 3 км и высотой около 150 м. В сухую погоду песок гудит, как орган.",
            kk: "Ұзындығы 3 км-ге дейін, биіктігі шамамен 150 м құм төбе. Құрғақ ауа райында құм орган сияқты гуілдейді.",
            en: "A sand mountain up to 3 km long and about 150 m high. In dry weather the sand hums like an organ.",
        },
        sources: [WIKI("Поющий_бархан"), FEES],
    },

    // ── История ──────────────────────────────────────────────────────
    {
        id: 3, slug: "turkistan", kind: "landmark", cats: ["history", "culture"], region: "turkistan",
        coords: [43.2977, 68.2710], stay: 120, months: [4, 5, 9, 10],
        aliases: ["Туркестан", "Түркістан", "Turkistan", "Мавзолей Ходжи Ахмеда Ясави", "Мавзолей Яссауи"],
        name: { ru: "Туркестан, мавзолей Ясави", kk: "Түркістан, Ясауи кесенесі", en: "Turkistan, Yasawi Mausoleum" },
        lead: { ru: "Всемирное наследие ЮНЕСКО", kk: "ЮНЕСКО дүниежүзілік мұрасы", en: "UNESCO World Heritage" },
        about: {
            ru: "Мавзолей Ходжи Ахмеда Ясави начали строить в 1389 году по приказу Тимура и не завершили после его смерти в 1405 году. В списке ЮНЕСКО с 2003 года.",
            kk: "Қожа Ахмет Ясауи кесенесі 1389 жылы Әмір Темірдің бұйрығымен салына бастап, ол 1405 жылы қайтыс болғаннан кейін аяқталмай қалды. 2003 жылдан бері ЮНЕСКО тізімінде.",
            en: "The Mausoleum of Khoja Ahmed Yasawi was begun in 1389 on the orders of Timur and left unfinished after his death in 1405. On the UNESCO list since 2003.",
        },
        sources: [WIKI("Мавзолей_Ходжи_Ахмеда_Ясави")],
    },
    {
        id: 17, slug: "arystan-bab", kind: "landmark", cats: ["history", "culture"], region: "turkistan",
        coords: [42.8516, 68.2681], stay: 45, months: [4, 5, 9, 10],
        aliases: ["Арыстан-Баб", "Арыстан баб", "Arystan Bab"],
        name: { ru: "Мавзолей Арыстан-Баб", kk: "Арыстан баб кесенесі", en: "Arystan-Bab Mausoleum" },
        lead: { ru: "Наставник Ясави", kk: "Ясауидің ұстазы", en: "Yasawi's teacher" },
        about: {
            ru: "Мавзолей над могилой учителя Ходжи Ахмеда Ясави. По традиции паломники сначала приезжают сюда, а потом в Туркестан.",
            kk: "Қожа Ахмет Ясауи ұстазының қабірі үстіндегі кесене. Дәстүр бойынша зиярат етушілер алдымен осында, кейін Түркістанға барады.",
            en: "The mausoleum of Khoja Ahmed Yasawi's teacher. By tradition pilgrims come here first and then go on to Turkistan.",
        },
        sources: [WIKI("Мавзолей_Арыстанбаба")],
    },
    {
        id: 16, slug: "otrar", kind: "ruins", cats: ["history"], region: "turkistan",
        coords: [42.8515, 68.3030], stay: 60, months: [4, 5, 9, 10],
        aliases: ["Отрар", "Отырар", "Otrar"],
        name: { ru: "Городище Отрар", kk: "Отырар қалашығы", en: "Otrar" },
        lead: { ru: "Город Шёлкового пути", kk: "Жібек жолының қаласы", en: "A city of the Silk Road" },
        about: {
            ru: "До монгольского нашествия — один из крупнейших городов Средней Азии. Сегодня это раскопки рядом с селом Талапты.",
            kk: "Моңғол шапқыншылығына дейін Орта Азияның ең ірі қалаларының бірі болған. Бүгінде бұл — Талапты ауылының жанындағы қазба орны.",
            en: "One of the largest cities of Central Asia before the Mongol invasion. Today it is an excavation site next to the village of Talapty.",
        },
        sources: [WIKI("Отрар")],
    },
    {
        id: 18, slug: "sauran", kind: "ruins", cats: ["history"], region: "turkistan",
        coords: [43.5153, 67.7686], stay: 60, months: [4, 5, 9, 10],
        aliases: ["Сауран", "Sauran", "Sawran"],
        name: { ru: "Городище Сауран", kk: "Сауран қалашығы", en: "Sauran" },
        lead: { ru: "Крепостные стены в степи", kk: "Даладағы қамал қабырғалары", en: "Fortress walls in the steppe" },
        about: {
            ru: "Средневековый город, один из главных на Сырдарье во времена Казахского ханства. Сохранились остатки крепостных стен.",
            kk: "Қазақ хандығы дәуірінде Сырдария бойындағы басты қалалардың бірі болған ортағасырлық қала. Қамал қабырғаларының қалдықтары сақталған.",
            en: "A medieval town, one of the most important on the Syr Darya in the era of the Kazakh Khanate. Parts of the fortress walls survive.",
        },
        sources: [WIKI("Сауран")],
    },
    {
        id: 20, slug: "tanbaly", kind: "petroglyph", cats: ["history", "culture"], region: "almatyRegion",
        coords: [43.8033, 75.5350], stay: 120, months: [4, 5, 9, 10],
        aliases: ["Тамгалы", "Танбалы", "Таңбалы", "Tamgaly", "Tanbaly"],
        name: { ru: "Петроглифы Танбалы", kk: "Таңбалы петроглифтері", en: "Tanbaly Petroglyphs" },
        lead: { ru: "Всемирное наследие ЮНЕСКО", kk: "ЮНЕСКО дүниежүзілік мұрасы", en: "UNESCO World Heritage" },
        about: {
            ru: "Около 5 000 наскальных рисунков в горах Анракай, самые древние относятся к эпохе бронзы. В списке ЮНЕСКО с 2004 года.",
            kk: "Аңырақай тауларындағы 5 000-ға жуық жартас суреті, ең көнелері қола дәуіріне жатады. 2004 жылдан бері ЮНЕСКО тізімінде.",
            en: "About 5,000 rock carvings in the Anrakay mountains, the oldest from the Bronze Age. On the UNESCO list since 2004.",
        },
        sources: [WIKI("Танбалы"), "https://whc.unesco.org/en/list/1145/"],
    },
    {
        id: 24, slug: "aisha-bibi", kind: "landmark", cats: ["history", "culture"], region: "zhambyl",
        coords: [42.8338, 71.2105], stay: 45, months: [4, 5, 9, 10],
        aliases: ["Айша-Биби", "Айша бибі", "Aisha Bibi"],
        name: { ru: "Мавзолей Айша-Биби", kk: "Айша бибі кесенесі", en: "Aisha-Bibi Mausoleum" },
        lead: { ru: "XI–XII век, 18 км от Тараза", kk: "XI–XII ғасыр, Тараздан 18 км", en: "11th–12th century, 18 km from Taraz" },
        about: {
            ru: "Мавзолей эпохи Караханидов, облицованный резными терракотовыми плитками. В народе его считают памятником любви и верности.",
            kk: "Оюлы терракота тақталармен қапталған Қараханидтер дәуірінің кесенесі. Халық оны махаббат пен адалдық ескерткіші санайды.",
            en: "A Karakhanid-era mausoleum faced with carved terracotta tiles, known as a monument to love and faithfulness.",
        },
        sources: [WIKI("Айша-Биби_(мавзолей)")],
    },
    {
        id: 12, slug: "baikonur", kind: "space", cats: ["history"], region: "kyzylorda",
        coords: [45.9650, 63.3050], stay: 240, months: null, permit: true,
        aliases: ["Байконур", "Байқоңыр", "Baikonur"],
        name: { ru: "Космодром Байконур", kk: "Байқоңыр ғарыш айлағы", en: "Baikonur Cosmodrome" },
        lead: { ru: "Крупнейший действующий космодром", kk: "Жұмыс істеп тұрған ең ірі ғарыш айлағы", en: "The largest operating spaceport" },
        about: {
            ru: "Отсюда в 1961 году стартовал Юрий Гагарин. Космодром действует и сегодня.",
            kk: "1961 жылы Юрий Гагарин осы жерден ұшты. Ғарыш айлағы бүгін де жұмыс істейді.",
            en: "Yuri Gagarin lifted off from here in 1961, and the spaceport still operates today.",
        },
        tip: {
            ru: "Въезд только по пропускам, они нужны всем. Пропуск оформляют заранее, обычно через туроператора.",
            kk: "Кіру тек рұқсатпен, ол барлығына қажет. Рұқсатты алдын ала, әдетте туроператор арқылы рәсімдейді.",
            en: "Entry is by pass only, and everyone needs one. Arrange it in advance, usually through a tour operator.",
        },
        sources: [WIKI("Байконур"), "https://tengrinews.kz/travel-notes/poezdka-baykonur-popast-skolko-stoit-chto-izmenitsya-602427/"],
    },

    // ── Города ───────────────────────────────────────────────────────
    {
        id: 1, slug: "almaty", kind: "city", cats: ["city", "food", "culture"], region: "almaty", sameCity: "almaty",
        coords: [43.2389, 76.9455], stay: 180, months: null,
        aliases: ["Almaty"],
        name: { ru: "Алматы", kk: "Алматы", en: "Almaty" },
        lead: { ru: "Город у подножия гор", kk: "Тау бөктеріндегі қала", en: "City at the foot of the mountains" },
        about: {
            ru: "Крупнейший город страны у подножия Заилийского Алатау. Отсюда удобно выезжать в горы, к каньонам и озёрам.",
            kk: "Іле Алатауының бөктеріндегі елдің ең ірі қаласы. Тауға, шатқалдар мен көлдерге осы жерден шығу ыңғайлы.",
            en: "The country's largest city, below the Trans-Ili Alatau range. A handy base for the mountains, canyons and lakes.",
        },
        sources: [WIKI("Алма-Ата")],
    },
    {
        id: 2, slug: "astana", kind: "city", cats: ["city", "culture"], region: "astana", sameCity: "astana",
        coords: [51.1283, 71.4305], stay: 180, months: null,
        aliases: ["Astana"],
        name: { ru: "Астана", kk: "Астана", en: "Astana" },
        lead: { ru: "Столица на берегу Есиля", kk: "Есіл жағасындағы елорда", en: "Capital on the Ishim River" },
        about: {
            ru: "Столица страны с 1997 года. На левом берегу собрана современная архитектура, на правом стоят более старые кварталы.",
            kk: "1997 жылдан бері ел астанасы. Сол жағалауда заманауи сәулет, оң жағалауда ескірек кварталдар орналасқан.",
            en: "The capital since 1997. Modern architecture lines the left bank; the older districts are on the right.",
        },
        sources: [WIKI("Астана")],
    },
    {
        id: 8, slug: "shymkent", kind: "city", cats: ["city", "food", "culture"], region: "shymkent", sameCity: "shymkent",
        coords: [42.3167, 69.5958], stay: 180, months: [4, 5, 9, 10],
        aliases: ["Shymkent"],
        name: { ru: "Шымкент", kk: "Шымкент", en: "Shymkent" },
        lead: { ru: "Южный мегаполис", kk: "Оңтүстік мегаполис", en: "Southern metropolis" },
        about: {
            ru: "Третий по величине город страны. Удобная база для поездок в Туркестан, Отрар и горы Сайрам-Угама.",
            kk: "Елдің үшінші ірі қаласы. Түркістанға, Отырарға және Сайрам-Өгем тауларына сапарлау үшін ыңғайлы.",
            en: "The country's third-largest city and a convenient base for Turkistan, Otrar and the Sayram-Ugam mountains.",
        },
        sources: [WIKI("Шымкент")],
    },
    {
        id: 14, slug: "taraz", kind: "city", cats: ["city", "history"], region: "zhambyl", sameCity: "taraz",
        coords: [42.9016, 71.3769], stay: 120, months: [4, 5, 9, 10],
        aliases: ["Taraz"],
        name: { ru: "Тараз", kk: "Тараз", en: "Taraz" },
        lead: { ru: "Город Шёлкового пути", kk: "Жібек жолының қаласы", en: "A Silk Road city" },
        about: {
            ru: "Один из древнейших городов Казахстана. В 18 км к западу стоит мавзолей Айша-Биби.",
            kk: "Қазақстанның ең көне қалаларының бірі. Батысқа қарай 18 км жерде Айша бибі кесенесі тұр.",
            en: "One of Kazakhstan's oldest cities. The Aisha-Bibi Mausoleum stands 18 km to the west.",
        },
        sources: [WIKI("Тараз")],
    },

    // ── Внутри Алматы ────────────────────────────────────────────────
    {
        id: 101, slug: "medeu", kind: "ski", cats: ["city", "mountains", "nature"], region: "almaty", city: "almaty",
        coords: [43.1576, 77.0587], stay: 60, months: null,
        shut: {
            ru: "Каток закрыт на реконструкцию. Закончить обещают в конце 2027 года.",
            kk: "Мұз айдыны қайта жаңартуға жабылған. Жұмысты 2027 жылдың соңында аяқтауға уәде берілген.",
            en: "The rink is closed for renovation. Work is due to finish in late 2027.",
        },
        aliases: ["Медео", "Медеу", "Medeu"],
        name: { ru: "Медеу", kk: "Медеу", en: "Medeu" },
        lead: { ru: "Высокогорный каток", kk: "Биік таудағы мұз айдыны", en: "High-altitude skating rink" },
        about: {
            ru: "Спортивный комплекс на высоте 1 691 м с ледовым полем 10,5 тыс. м². Выше по ущелью стоит курорт Шымбулак.",
            kk: "1 691 м биіктіктегі, мұз алаңы 10,5 мың м² спорт кешені. Шатқалдың жоғарғы жағында Шымбұлақ курорты орналасқан.",
            en: "A sports complex at 1,691 m with a 10,500 m² ice field. The Shymbulak resort is further up the gorge.",
        },
        sources: [WIKI("Медео"), "https://tengrinews.kz/article/almatintsyi-ostalis-medeu-tam-proishodit-gde-katatsya-konkah-3469/"],
    },
    {
        id: 104, slug: "shymbulak", kind: "ski", cats: ["city", "mountains", "nature"], region: "almaty", city: "almaty",
        coords: [43.1281, 77.0808], stay: 150, months: null, lift: true,
        aliases: ["Шымбулак", "Чимбулак", "Шымбұлақ", "Shymbulak"],
        name: { ru: "Шымбулак", kk: "Шымбұлақ", en: "Shymbulak" },
        lead: { ru: "Горнолыжный курорт", kk: "Тау шаңғысы курорты", en: "Ski resort" },
        about: {
            ru: "Курорт на высоте 2 200–2 500 м, выше катка Медеу. Зимой здесь катаются, летом гуляют и смотрят на горы.",
            kk: "Медеу мұз айдынынан жоғары, 2 200–2 500 м биіктіктегі курорт. Қыста шаңғы тебеді, жазда серуендеп, тауды тамашалайды.",
            en: "A resort at 2,200–2,500 m, above the Medeu rink. Skiing in winter, walks and mountain views in summer.",
        },
        tip: {
            ru: "Канатная дорога на курорт начинается в 800 м от катка Медеу.",
            kk: "Курортқа апаратын аспалы жол Медеу мұз айдынынан 800 м жерден басталады.",
            en: "The cable car to the resort starts 800 m from the Medeu rink.",
        },
        sources: [WIKI("Чимбулак")],
    },
    {
        id: 103, slug: "big-almaty-lake", kind: "lake", cats: ["nature", "lakes", "mountains"], region: "almaty", city: "almaty",
        coords: [43.0531, 76.9836], stay: 120, months: [6, 7, 8, 9, 10], park: "ileAlatau", carClosed: true,
        aliases: ["БАО", "Большое Алматинское озеро", "Big Almaty Lake"],
        name: { ru: "Большое Алматинское озеро", kk: "Үлкен Алматы көлі", en: "Big Almaty Lake" },
        lead: { ru: "Горное озеро на высоте 2 510 м", kk: "2 510 м биіктіктегі тау көлі", en: "Mountain lake at 2,510 m" },
        about: {
            ru: "Высокогорное озеро в Заилийском Алатау, в 15 км к югу от Алматы. Снабжает город питьевой водой.",
            kk: "Іле Алатауындағы, Алматыдан оңтүстікке қарай 15 км жердегі биік тау көлі. Қаланы ауыз сумен қамтамасыз етеді.",
            en: "A high mountain lake in the Trans-Ili Alatau, 15 km south of Almaty. It supplies the city with drinking water.",
        },
        tip: {
            ru: "Для личных машин, электросамокатов и электровелосипедов дорога закрыта. Идут пешком от верхнего КПП или едут организованным транспортом.",
            kk: "Жеке көлікке, электр самокаттар мен электр велосипедтерге жол жабық. Жоғарғы бекеттен жаяу немесе ұйымдастырылған көлікпен барады.",
            en: "The road is closed to private cars, e-scooters and e-bikes. Walk from the upper checkpoint or take organised transport.",
        },
        sources: [WIKI("Большое_Алматинское_озеро"), "https://tengrinews.kz/my-country/doroga-bao-natspark-nazval-usloviya-otkryitiya-obyyasnil-585941/"],
    },
    {
        id: 102, slug: "kok-tobe", kind: "view", cats: ["city"], region: "almaty", city: "almaty",
        coords: [43.2331, 76.9761], stay: 90, months: null,
        aliases: ["Кок-Тобе", "Көктөбе", "Kok Tobe"],
        name: { ru: "Кок-Тобе", kk: "Көктөбе", en: "Kok-Tobe" },
        lead: { ru: "Гора с видом на город", kk: "Қала көрінетін төбе", en: "Hill with a city view" },
        about: {
            ru: "Гора высотой 1 130 м на юго-востоке Алматы. Подняться можно на машине или по канатной дороге от Дворца Республики.",
            kk: "Алматының оңтүстік-шығысындағы биіктігі 1 130 м тау. Көлікпен немесе Республика сарайынан аспалы жолмен көтерілуге болады.",
            en: "A 1,130 m hill in the south-east of Almaty. Go up by car or take the cable car from the Palace of the Republic.",
        },
        sources: [WIKI("Кок-Тобе")],
    },
    {
        id: 106, slug: "green-bazaar", kind: "market", cats: ["city", "food", "culture"], region: "almaty", city: "almaty",
        coords: [43.2637, 76.9552], stay: 60, months: null,
        aliases: ["Зелёный базар", "Көк базар", "Green Bazaar"],
        name: { ru: "Зелёный базар", kk: "Көк базар", en: "Green Bazaar" },
        lead: { ru: "Рынок с историей", kk: "Тарихы бар базар", en: "A market with history" },
        about: {
            ru: "Один из старейших рынков Алматы: торговые ряды на этом месте существуют с 1868 года.",
            kk: "Алматының ең көне базарларының бірі: бұл жердегі сауда қатарлары 1868 жылдан бері бар.",
            en: "One of Almaty's oldest markets: traders have worked on this spot since 1868.",
        },
        sources: [WIKI("Зелёный_базар_(Алма-Ата)")],
    },
    {
        id: 105, slug: "president-park", kind: "park", cats: ["city"], region: "almaty", city: "almaty",
        coords: [43.1867, 76.8868], stay: 60, months: null,
        shut: {
            ru: "Парк закрыт на реконструкцию. Открыть обещают весной 2027 года.",
            kk: "Парк қайта жаңартуға жабылған. 2027 жылдың көктемінде ашуға уәде берілген.",
            en: "The park is closed for renovation. Reopening is promised for spring 2027.",
        },
        aliases: ["Парк Первого Президента", "First President Park"],
        name: { ru: "Парк Первого Президента", kk: "Тұңғыш Президент паркі", en: "First President's Park" },
        lead: { ru: "Аллеи с видом на горы", kk: "Тау көрінетін аллеялар", en: "Alleys with a mountain view" },
        about: {
            ru: "Большой городской парк на юге Алматы с фонтаном и видом на горы.",
            kk: "Алматының оңтүстігіндегі субұрқағы бар, тау көрінетін үлкен қалалық парк.",
            en: "A large city park in the south of Almaty with a fountain and views of the mountains.",
        },
        sources: [
            "https://www.openstreetmap.org/#map=15/43.1867/76.8868",
            "https://kazpravda.kz/n/park-pervogo-prezidenta-v-almaty-vremenno-zakryli-na-rekonstruktsiyu/",
            "https://kapital.kz/gosudarstvo/153733/park-pervogo-prezidenta-v-almaty-sdadut-v-ekspluataciyu-vesnoj-2027-goda.html",
        ],
    },

    // ── Внутри Астаны ────────────────────────────────────────────────
    {
        id: 201, slug: "baiterek", kind: "view", cats: ["city", "culture"], region: "astana", city: "astana",
        coords: [51.1283, 71.4305], stay: 60, months: null,
        aliases: ["Байтерек", "Бәйтерек", "Baiterek", "Bayterek"],
        name: { ru: "Байтерек", kk: "Бәйтерек", en: "Baiterek" },
        lead: { ru: "Символ Астаны", kk: "Астананың символы", en: "The symbol of Astana" },
        about: {
            ru: "Монумент и смотровая башня на левом берегу, построенные как символ переноса столицы.",
            kk: "Сол жағалаудағы елорданың көшірілуінің символы ретінде салынған монумент және шолу мұнарасы.",
            en: "A monument and observation tower on the left bank, built to mark the move of the capital.",
        },
        sources: [WIKI("Байтерек_(монумент)")],
    },
    {
        id: 202, slug: "national-museum", kind: "museum", cats: ["city", "culture", "history"], region: "astana", city: "astana",
        coords: [51.1178, 71.4701], stay: 120, months: null,
        aliases: ["Национальный музей", "Ұлттық музей", "National Museum"],
        name: { ru: "Национальный музей", kk: "Ұлттық музей", en: "National Museum" },
        lead: { ru: "Крупнейший музей страны", kk: "Елдің ең ірі музейі", en: "The country's largest museum" },
        about: {
            ru: "Крупнейший музей Казахстана, основан в 2013 году: археология, этнография, новейшая история и искусство.",
            kk: "2013 жылы құрылған Қазақстанның ең ірі музейі: археология, этнография, қазіргі тарих және өнер.",
            en: "Kazakhstan's largest museum, founded in 2013: archaeology, ethnography, recent history and art.",
        },
        sources: [WIKI("Национальный_музей_Казахстана")],
    },
    {
        id: 203, slug: "nur-alem", kind: "museum", cats: ["city", "culture"], region: "astana", city: "astana",
        coords: [51.0893, 71.4158], stay: 90, months: null,
        aliases: ["Нур Алем", "Нұр Әлем", "Nur Alem", "ЭКСПО", "Alem.ai", "Музей сингулярности"],
        name: { ru: "Нур Алем", kk: "Нұр Әлем", en: "Nur Alem" },
        lead: { ru: "Сфера ЭКСПО-2017", kk: "ЭКСПО-2017 сферасы", en: "The EXPO 2017 sphere" },
        about: {
            ru: "Сфера, построенная к выставке ЭКСПО-2017. С октября 2025 года здесь работает центр искусственного интеллекта Alem.ai, на первом этаже — Музей сингулярности.",
            kk: "ЭКСПО-2017 көрмесіне салынған сфера. 2025 жылдың қазанынан бері мұнда Alem.ai жасанды интеллект орталығы жұмыс істейді, бірінші қабатында — Сингулярлық музейі.",
            en: "A sphere built for EXPO 2017. Since October 2025 it has housed the Alem.ai artificial intelligence centre, with the Museum of Singularity on the ground floor.",
        },
        sources: [
            "https://kazpravda.kz/n/vnutri-sfery-alemai/",
            "https://www.nur.kz/society/2445375-kulturnaya-progulka-po-stolice-muzei-astany-kotorye-obyazatelno-stoit-posetit-turistam/",
        ],
    },
];

/** Туда можно просто приехать: не на ремонте, дорога открыта, пропуск не нужен. */
export const isOpen = (p) => !p.shut && !p.carClosed && !p.permit;

/** Старые id, которые могли сохраниться в избранном или маршруте: 107 — дубль Чарына. */
export const placeAliases = { 107: 5 };

const byId = new Map(places.map((p) => [p.id, p]));
const bySlug = new Map(places.map((p) => [p.slug, p]));

export const placeById = (id) => byId.get(placeAliases[id] ?? Number(id)) ?? null;
export const placeBySlug = (slug) => bySlug.get(slug) ?? null;
