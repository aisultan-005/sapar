import { photoOf } from "./photos.js";
import { shotPhotos } from "./shotPhotos.js";

/**
 * Как красиво снять место.
 *
 * when  — свет: sunrise, morning, day, sunset, blue, any. Часы считает lib/light.js на дату поездки.
 * months — только для кадров, которые получаются не весь год: снег, жёлтый лес.
 * photo — снимок-пример из shotPhotos.js, "main" — главное фото места.
 * stand — куда встать человеку, проценты от краёв снимка: x — середина, y — где ноги, h — рост.
 *         pose: back — спиной, stand — лицом, sit — сидя, walk — идёт. Нет stand — человек уже в кадре или не нужен.
 *
 * Время и правила взяты из источников места (sources), ракурсы и позы — советы Sapar по самим снимкам.
 */
const T = (ru, kk, en) => ({ ru, kk, en });

export const shots = {
    charyn: {
        sources: ["https://welcometokazakhstan-com.pages.dev/destinations/kolsai-lakes", "https://www.sputnik8.com/ru/almaty/sights/valley-of-castles/info"],
        list: [
            { id: "charyn-1", photo: "charyn-1", when: "sunset", stand: { x: 78, y: 99, h: 36, pose: "back" }, title: T("Тропа сверху", "Үстінен қарағандағы соқпақ", "The trail from above"), how: T("Снимайте с верхней кромки, чтобы тропа вела взгляд вглубь. Человек стоит спиной и не подходит к краю ближе двух шагов.", "Соқпақ көзді тереңге апаруы үшін жоғарғы жиектен түсіріңіз. Адам арқасымен тұрады, жарға екі қадамнан жақындамайды.", "Shoot from the rim so the trail leads the eye in. Stand with your back to the camera, two steps from the edge.") },
            { id: "charyn-2", photo: "charyn-2", when: "sunset", stand: { x: 60, y: 97, h: 9, pose: "walk" }, title: T("Маленький человек у башен", "Мұнаралар жанындағы кішкентай адам", "Tiny figure by the towers"), how: T("Попросите пройти по тропе метров на пятьдесят вперёд. Рядом с маленькой фигурой башни кажутся огромными.", "Соқпақпен елу метрдей алға жүруін сұраңыз. Кішкентай адамның жанында мұнаралар алып көрінеді.", "Ask them to walk about fifty metres ahead. Next to a small figure the towers look huge.") },
            { id: "charyn-3", photo: "charyn-3", when: "morning", stand: { x: 45, y: 92, h: 20, pose: "stand" }, title: T("Снизу вверх", "Төменнен жоғары", "Looking up"), how: T("Присядьте и держите телефон у колен: красные стены займут кадр, а небо останется чистым фоном.", "Отырып, телефонды тізе тұсында ұстаңыз: қызыл қабырғалар кадрды толтырады, аспан таза фон болады.", "Crouch and hold the phone at knee level: the red walls fill the frame against a clean sky.") },
        ],
    },
    kolsai: {
        sources: ["https://welcometokazakhstan-com.pages.dev/destinations/kolsai-lakes", "https://asocialnomad.com/kazakhstan/kolsai-kaindy-lakes/"],
        list: [
            { id: "kolsai-1", photo: "kolsai-1", when: "morning", stand: { x: 74, y: 97, h: 36, pose: "back" }, title: T("Озеро между склонами", "Беткейлер арасындағы көл", "Lake between the slopes"), how: T("Лучший вид открывается с тропы над берегом. Встаньте справа и смотрите на воду, чтобы озеро уходило вдаль рядом с вами.", "Ең жақсы көрініс жағадан жоғары соқпақтан ашылады. Оң жақта тұрып, суға қараңыз.", "The best view is from the path above the shore. Stand on the right and face the water.") },
            { id: "kolsai-2", photo: "kolsai-2", when: "sunrise", stand: { x: 30, y: 99, h: 42, pose: "back" }, title: T("Отражение на рассвете", "Таңғы бейне", "Sunrise reflection"), how: T("Рано утром вода спокойнее, горы отражаются как в зеркале. Опустите телефон к самой воде и снимайте вертикально.", "Таңертең су тынық, таулар айнадағыдай көрінеді. Телефонды суға жақындатып, тігінен түсіріңіз.", "Early on the water is calmer and mirrors the peaks. Hold the phone low over the water and shoot vertically.") },
            { id: "kolsai-3", photo: "kolsai-3", when: "day", stand: { x: 40, y: 88, h: 26, pose: "sit" }, title: T("Брёвна у Среднего озера", "Ортаңғы көлдегі бөренелер", "Logs at the Middle Lake"), how: T("До Среднего озера идти около 7 км. Сядьте на брёвна боком к камере: они дают передний план и глубину.", "Ортаңғы көлге дейін шамамен 7 км жаяу. Бөренеге камераға бүйірлеп отырыңыз: алдыңғы план мен тереңдік береді.", "The Middle Lake is about 7 km on foot. Sit on the logs side-on: they add foreground and depth.") },
        ],
    },
    kaindy: {
        sources: ["https://airial.travel/attractions/kazakhstan/kaindy-lake-rgGtoOP3", "https://www.fabionodariphoto.com/en/southeast-kazakhstan-top-things-to-do/"],
        list: [
            { id: "kaindy-1", photo: "kaindy-1", when: "morning", title: T("Бирюзовая вода", "Көгілдір су", "Turquoise water"), how: T("Цвет сильнее всего в солнечный день. Снимайте со склона: сверху вода насыщеннее, и видно подводный лес.", "Түсі күн ашықта ең қанық. Беткейден түсіріңіз: жоғарыдан су қанығырақ, су астындағы орман көрінеді.", "The colour is strongest on a sunny day. Shoot from the slope: from above the water looks deeper and shows the sunken forest.") },
            { id: "kaindy-2", photo: "kaindy-2", when: "morning", stand: { x: 88, y: 97, h: 40, pose: "back" }, title: T("Через ветку", "Бұтақ арқылы", "Framed by a branch"), how: T("Найдите дерево у берега и оставьте ветку сверху: она закроет пустое небо и станет рамкой.", "Жағадағы ағашты тауып, бұтағын үстінде қалдырыңыз: бос аспанды жауып, жақтау болады.", "Find a tree by the shore and keep its branch on top: it hides the empty sky and frames the shot.") },
            { id: "kaindy-3", photo: "kaindy-3", when: "morning", title: T("Затопленные ели", "Су басқан шыршалар", "Sunken spruces"), how: T("Приблизьте стволы, чтобы их стало много в кадре. Приезжайте пораньше: днём на берегу людно.", "Діңгектерді жақындатыңыз, кадрда көп болсын. Ертерек келіңіз: күндіз адам көп.", "Zoom in so the trunks fill the frame. Come early: the shore gets crowded by midday.") },
        ],
    },
    burabay: {
        sources: ["https://www.inform.kz/ru/top-5-lokatsiy-burabaya-kotorie-stoit-posetit-etim-letom-0158e7e9", "https://eurasia.travel/ru/kazakhstan/borovoe/mount-bolektau/"],
        list: [
            { id: "burabay-2", photo: "main", when: "sunset", title: T("Озёра с горы Болектау", "Бөлектау тауынан көлдер", "Lakes from Mount Bolektau"), how: T("Подъём занимает 15–20 минут. Сверху видно сразу несколько озёр, поэтому снимайте горизонтально, а лучше панорамой.", "Көтерілу 15–20 минут. Жоғарыдан бірден бірнеше көл көрінеді, көлденең немесе панорама түсіріңіз.", "The climb takes 15–20 minutes. You see several lakes at once, so shoot horizontally or as a panorama.") },
            { id: "burabay-1", months: [12, 1, 2], photo: "burabay-1", when: "day", title: T("Окжетпес зимой", "Қысқы Оқжетпес", "Okzhetpes in winter"), how: T("Снег рисует каждый выступ скалы. Приблизьте её в два-три раза и оставьте внизу полоску леса.", "Қар жартастың әр қырын көрсетеді. Екі-үш есе жақындатып, төменде орман жолағын қалдырыңыз.", "Snow draws every ledge. Zoom in two or three times and keep a strip of forest below.") },
        ],
    },
    okzhetpes: {
        sources: ["https://www.inform.kz/ru/top-5-lokatsiy-burabaya-kotorie-stoit-posetit-etim-letom-0158e7e9"],
        list: [
            { id: "okzhetpes-1", photo: "okzhetpes-1", when: "sunset", stand: { x: 38, y: 86, h: 30, pose: "back" }, title: T("С лодочного причала", "Қайық айлағынан", "From the boat pier"), how: T("Доски причала ведут взгляд к скале. Снимайте вертикально и держите вершину в верхней трети кадра.", "Айлақ тақтайлары көзді жартасқа апарады. Тігінен түсіріп, шыңды кадрдың жоғарғы бөлігінде ұстаңыз.", "The planks lead the eye to the rock. Shoot vertically with the summit in the upper third.") },
            { id: "okzhetpes-2", photo: "okzhetpes-2", when: "morning", title: T("Окжетпес и Жумбактас вместе", "Оқжетпес пен Жұмбақтас бірге", "Okzhetpes and Zhumbaktas together"), how: T("Со смотровой площадки обе скалы встают одна над другой. Подойдите так, чтобы Жумбактас был ровно под вершиной.", "Шолу алаңынан екі жартас бірінің үстінде бірі тұрады. Жұмбақтас шыңның дәл астында болсын.", "From the viewpoint the two rocks line up. Move until Zhumbaktas sits right below the summit.") },
        ],
    },
    bozzhyra: {
        sources: ["https://kyrgyzstan-tourism.com/tours/mangystau-photo-tour-kazakhstan/", "https://www.locationscout.net/kazakhstan/61452-bozhira-fangs-view-from-south"],
        list: [
            { id: "bozzhyra-1", photo: "bozzhyra-1", when: "sunrise", title: T("Спиной к Клыкам", "Азуларға қарап", "Facing the Fangs"), how: T("Сядьте спиной к камере подальше от обрыва. Белый головной убор и простая одежда не спорят с меловыми скалами.", "Камераға арқаңызбен, жардан алыс отырыңыз. Ақ бас киім мен қарапайым киім бор жартастармен үйлеседі.", "Sit with your back to the camera, well away from the drop. White and plain clothes suit the chalk cliffs.") },
            { id: "bozzhyra-2", photo: "bozzhyra-2", when: "sunrise", stand: { x: 18, y: 78, h: 20, pose: "stand" }, title: T("Клыки на рассвете", "Таңғы Азулар", "The Fangs at sunrise"), how: T("Низкое солнце красит мел в розовый. Приезжайте ещё в темноте и оставьте две трети кадра под долину.", "Төмен күн борды қызғылт етеді. Қараңғыда келіп, кадрдың үштен екісін аңғарға қалдырыңыз.", "Low sun turns the chalk pink. Arrive in the dark and give two thirds of the frame to the valley.") },
        ],
    },
    turkistan: {
        sources: ["https://aviamaniya.ru/turkestan-chto-posmotret/", "https://en.wikipedia.org/wiki/Mausoleum_of_Khoja_Ahmed_Yasawi"],
        rule: T("Плечи закрыты, женщинам нужен платок. О съёмке внутри источники расходятся: смотрите на таблички. Молящихся не снимайте.", "Иық жабық болсын, әйелдерге орамал керек. Іште түсіру туралы деректер әртүрлі: тақтайшаларға қараңыз. Дұға етіп жатқандарды түсірмеңіз.", "Cover your shoulders; women need a scarf. Sources disagree about photos inside, so follow the signs. Don't photograph people praying."),
        list: [
            { id: "turkistan-2", photo: "turkistan-2", when: "morning", stand: { x: 54, y: 88, h: 12, pose: "stand" }, title: T("Портал по центру", "Портал ортада", "Portal dead centre"), how: T("Вход смотрит на юго-восток, поэтому солнце освещает его утром. Встаньте ровно по оси арки и отойдите подальше.", "Кіреберіс оңтүстік-шығысқа қарайды, сондықтан таңертең күн түседі. Арка осінде тұрып, алысырақ шегініңіз.", "The entrance faces southeast, so the sun lights it in the morning. Stand on the axis of the arch and step far back.") },
            { id: "turkistan-1", photo: "turkistan-1", when: "morning", stand: { x: 62, y: 93, h: 24, pose: "back" }, title: T("Через розарий", "Раушан бағы арқылы", "Over the rose garden"), how: T("Опустите камеру к цветам: передний план станет ярким, а мавзолей поднимется над ним.", "Камераны гүлдерге жақындатыңыз: алдыңғы план жарқын, кесене үстінен көрінеді.", "Lower the camera to the flowers: a bright foreground with the mausoleum rising above.") },
            { id: "turkistan-3", photo: "turkistan-3", when: "sunset", stand: { x: 52, y: 99, h: 40, pose: "stand" }, title: T("Стена с узором", "Өрнекті қабырға", "The patterned wall"), how: T("Однотонная одежда хорошо смотрится на бирюзовом узоре. Держите телефон ровно, иначе стена завалится.", "Бір түсті киім көгілдір өрнекте жақсы көрінеді. Телефонды түзу ұстаңыз.", "Plain clothes look good against the turquoise pattern. Keep the phone level or the wall will lean.") },
        ],
    },
    "big-almaty-lake": {
        sources: ["https://rizz.kz/stati/kak-dobratsya-do-bao/"],
        rule: T("К воде спускаться нельзя: это питьевая вода города. Снимайте с огороженных смотровых и возьмите удостоверение или паспорт, рядом граница.", "Суға түсуге болмайды: бұл қаланың ауыз суы. Қоршалған алаңдардан түсіріңіз, жеке куәлік алыңыз, шекара жақын.", "Going down to the water is forbidden: it's the city's drinking water. Shoot from the fenced viewpoints and carry your ID, the border is close."),
        list: [
            { id: "bao-1", photo: "big-almaty-lake-1", when: "day", stand: { x: 50, y: 95, h: 24, pose: "back" }, title: T("Чаша с пиками", "Шыңдар арасындағы көл", "The bowl and the peaks"), how: T("Ярко-бирюзовой вода бывает с конца сентября до мая, летом она мутно-зелёная. Поставьте человека к нижнему краю, чтобы не закрыть озеро.", "Су қыркүйек аяғынан мамырға дейін ашық көгілдір, жазда лайлы жасыл. Көлді жаппау үшін адамды төменгі шетке қойыңыз.", "The water is bright turquoise from late September to May and murky green in summer. Keep the person low so they don't cover the lake.") },
            { id: "bao-2", photo: "big-almaty-lake-2", when: "any", title: T("В пасмурный день", "Бұлтты күні", "On a cloudy day"), how: T("Тучи не помеха: переведите снимок в чёрно-белый. Сядьте спиной на смотровой, лицом к озеру.", "Бұлт кедергі емес: суретті ақ-қара етіңіз. Шолу алаңында көлге қарап отырыңыз.", "Clouds are fine: turn the photo black and white. Sit on the viewpoint facing the lake.") },
        ],
    },
    "kok-tobe": {
        sources: ["https://www.weproject.media/articles/detail/kok-tobe-i-drugie-smotrovye-almaty-kuda-idti-za-luchshim-vidom-na-gorod-vesnoy/"],
        list: [
            { id: "kok-tobe-1", photo: "kok-tobe-1", when: "blue", stand: { x: 86, y: 100, h: 52, pose: "back" }, title: T("Огни города", "Қала шамдары", "City lights"), how: T("Придите за 30–40 минут до заката и дождитесь огней. Обоприте телефон о перила: в темноте любое движение смажет кадр.", "Күн батарға 30–40 минут қалғанда келіп, шамдарды күтіңіз. Телефонды сүйеніңіз: қараңғыда қозғалыс кадрды бұзады.", "Come 30–40 minutes before sunset and wait for the lights. Rest the phone on the railing: in the dark any movement blurs the shot.") },
            { id: "kok-tobe-2", photo: "kok-tobe-2", when: "sunset", title: T("Солнце над крышами", "Шатырлар үстіндегі күн", "Sun over the rooftops"), how: T("Нажмите на экране на небо, чтобы оно не пересветилось. После дождя воздух прозрачнее и видно дальше.", "Аспан ағарып кетпеуі үшін экранда аспанды басыңыз. Жаңбырдан кейін ауа мөлдір.", "Tap the sky on your screen so it doesn't blow out. After rain the air is clearer.") },
        ],
    },
    "singing-dune": {
        sources: ["https://tengrinews.kz/my-country/djeyranyi-poyuschie-barhanyi-fotograf-pokazal-charuyuschie-492703/"],
        list: [
            { id: "dune-1", photo: "singing-dune-1", when: "sunset", stand: { x: 57, y: 56, h: 12, pose: "walk" }, title: T("По гребню", "Жал бойымен", "Along the ridge"), how: T("Перед закатом один склон светится, другой уже в тени. Человек идёт по гребню, как по границе света.", "Күн батар алдында бір беткей жарық, екіншісі көлеңкеде. Адам жарық шекарасымен жүреді.", "Before sunset one slope glows and the other is in shade. Walk the ridge right along that line.") },
            { id: "dune-2", photo: "singing-dune-2", when: "morning", title: T("Следы на чистом песке", "Таза құмдағы іздер", "Prints on clean sand"), how: T("Сначала снимите песок без следов, потом пройдите по нему. Цепочка шагов приведёт взгляд к человеку.", "Алдымен ізсіз құмды түсіріп, сосын жүріп өтіңіз. Іздер көзді адамға апарады.", "Photograph the untouched sand first, then walk it. The footprints lead the eye to the person.") },
        ],
    },
    tanbaly: {
        sources: ["https://airial.travel/attractions/kazakhstan/iliysk/tamgaly-tas-ili-river-VTZG-PPI", "https://whc.unesco.org/en/list/1145"],
        rule: T("Рисункам тысячи лет: не трогайте камни и не обводите контуры.", "Суреттерге мыңдаған жыл: тастарға тиіспеңіз, сызбаңыз.", "The carvings are thousands of years old: don't touch the rock or trace the lines."),
        list: [
            { id: "tanbaly-1", photo: "tanbaly-1", when: "sunset", title: T("Рисунок крупно", "Сурет жақыннан", "Close-up of a carving"), how: T("Низкое солнце светит сбоку, и линии становятся рельефными. В полдень рисунок почти не виден.", "Төмен күн бүйірден түсіп, сызықтар айқындалады. Түсте сурет көрінбейді дерлік.", "Low sun rakes across the rock and lifts the lines. At noon the carving almost disappears.") },
            { id: "tanbaly-2", photo: "tanbaly-2", when: "sunrise", title: T("Вся сцена целиком", "Тұтас көрініс", "The whole scene"), how: T("Держите телефон параллельно камню, чтобы фигуры не исказились. Вспышку выключите.", "Фигуралар бұрмаланбауы үшін телефонды тасқа параллель ұстаңыз. Жарқылды өшіріңіз.", "Hold the phone parallel to the rock so the figures don't distort. Turn the flash off.") },
        ],
    },
    shymbulak: {
        sources: ["https://www.weproject.media/articles/detail/kok-tobe-i-drugie-smotrovye-almaty-kuda-idti-za-luchshim-vidom-na-gorod-vesnoy/"],
        list: [
            { id: "shymbulak-1", photo: "shymbulak-1", when: "morning", stand: { x: 84, y: 99, h: 40, pose: "back" }, title: T("Выше облаков", "Бұлттан жоғары", "Above the clouds"), how: T("Канатка поднимает на перевал 3200 м. Весной облака часто лежат ниже вас, встаньте к ним спиной к камере.", "Аспалы жол 3200 м асуға шығарады. Көктемде бұлттар төменде жатады, камераға арқаңызбен тұрыңыз.", "The cable car goes up to the 3,200 m pass. In spring the clouds often lie below you; face them with your back to the camera.") },
            { id: "shymbulak-2", months: [12, 1, 2, 3], photo: "shymbulak-2", when: "day", stand: { x: 20, y: 93, h: 20, pose: "stand" }, title: T("Склон и подъёмник", "Беткей мен көтергіш", "Slope and chairlift"), how: T("Яркая куртка лучше всего видна на снегу. Если снег выходит серым, поднимите яркость на экране.", "Ашық түсті күрте қарда жақсы көрінеді. Қар сұр шықса, экранда жарықтықты көтеріңіз.", "A bright jacket stands out on snow. If the snow looks grey, raise the exposure on screen.") },
        ],
    },
    karkaraly: {
        sources: ["https://tengrinews.kz/article/kak-v-starom-kino-zizn-v-karkaralinske-ili-cvet-saitankolia-2635/"],
        list: [
            { id: "karkaraly-3", months: [9], photo: "karkaraly-3", when: "sunset", stand: { x: 28, y: 92, h: 28, pose: "walk" }, title: T("Осенний луг", "Күзгі шалғын", "Autumn meadow"), how: T("В сентябре лес желтеет. Оставьте корягу или траву на переднем плане, горы сами дадут глубину.", "Қыркүйекте орман сарғаяды. Алдыңғы планда бұтақ не шөп қалдырыңыз.", "The forest turns yellow in September. Keep a branch or grass in the foreground; the hills add depth.") },
            { id: "karkaraly-2", photo: "karkaraly-2", when: "morning", stand: { x: 36, y: 92, h: 18, pose: "stand" }, title: T("Рядом с валуном", "Дүбара тас жанында", "Beside the boulder"), how: T("Встаньте рядом, а не под камнем: так видно и его размер, и вас целиком.", "Тастың астында емес, жанында тұрыңыз: көлемі де, өзіңіз де көрінеді.", "Stand beside the rock, not under it: that shows both its size and all of you.") },
        ],
    },
    baiterek: {
        sources: ["https://www.sputnik8.com/ru/astana/pages/chto-posmotret-v-astane"],
        list: [
            { id: "baiterek-1", photo: "main", when: "blue", title: T("Подсветка в синий час", "Көк сағаттағы жарық", "Lights at blue hour"), how: T("Приходите, как стемнеет: включается подсветка, а небо ещё синее, а не чёрное. Обоприте телефон обо что-нибудь.", "Қараңғы түсе келіңіз: жарық қосылады, аспан әлі көк. Телефонды сүйеп қойыңыз.", "Come at dusk: the lights are on and the sky is still blue, not black. Rest the phone on something.") },
        ],
    },
};

const THUMB = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";

/** Снимок-пример: { small, large, w, h, author, license, licenseUrl, page }. */
export function shotPhoto(shot, slug) {
    if (shot.photo === "main") return photoOf(slug);
    const p = shotPhotos[shot.photo];
    const file = p.path.split("/").pop();
    const url = (w) => `${THUMB}${p.path}/${w}px-${file}`;
    return { ...p, small: url(500), large: url(Math.min(1280, p.w > 1280 ? 1280 : 960)), page: `https://commons.wikimedia.org/wiki/File:${file}` };
}

export const shotsOf = (slug) => shots[slug]?.list ?? [];
/** Кадры места, которые можно снять в этом месяце. */
export const shotsIn = (slug, month) => shotsOf(slug).filter((x) => !x.months || x.months.includes(month));

export const allShotPhotos = () => Object.entries(shots).flatMap(([slug, s]) => s.list.filter((x) => x.photo !== "main").map((x) => ({ slug, id: x.id, ...shotPhoto(x, slug) })));

/** Ещё примеры: чужие снимки не копируем, а открываем поиск там, где они опубликованы. */
export const moreShots = (name) => ({
    pinterest: `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(`${name} фото`)}`,
    instagram: `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(name)}`,
});
