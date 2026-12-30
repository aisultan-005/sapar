/** Числа и длительности на трёх языках. Неразрывные пробелы не дают «3 ч» разъехаться по строкам. */
const NB = "\u00A0";
const UNITS = {
    ru: { h: "ч", m: "мин", km: "км", mShort: "м" },
    kk: { h: "сағ", m: "мин", km: "км", mShort: "м" },
    en: { h: "h", m: "min", km: "km", mShort: "m" },
};
const LOCALE = { ru: "ru-RU", kk: "ru-RU", en: "en-US" };

export const fmtNumber = (n, lang = "ru") => Math.round(n).toLocaleString(LOCALE[lang]).replace(/\s/g, NB);

/** 186 → «3 ч 05 мин». Округляем до 5 минут: точнее дорогу всё равно не предсказать. */
export const fmtDur = (min, lang = "ru", { exact = false } = {}) => {
    const u = UNITS[lang];
    const total = exact || min < 10 ? Math.round(min) : Math.round(min / 5) * 5;
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (!h) return `${m}${NB}${u.m}`;
    return m ? `${h}${NB}${u.h} ${String(m).padStart(2, "0")}${NB}${u.m}` : `${h}${NB}${u.h}`;
};

export const fmtKm = (km, lang = "ru") => {
    const u = UNITS[lang];
    if (km > 0 && km < 1) return `${Math.round(km * 1000)}${NB}${u.mShort}`;
    const value = km < 10 && km % 1 !== 0 ? km.toFixed(1).replace(".", lang === "en" ? "." : ",") : fmtNumber(km, lang);
    return `${value}${NB}${u.km}`;
};

export const fmtMoney = (n, lang = "ru") => `${fmtNumber(n, lang)}${NB}₸`;

const MONTHS = {
    ru: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
    kk: ["қаң", "ақп", "нау", "сәу", "мам", "мау", "шіл", "там", "қыр", "қаз", "қар", "жел"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const MONTHS_FULL = {
    ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
    kk: ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
export const fmtMonthName = (month, lang = "ru") => MONTHS_FULL[lang][month - 1];
const DAYS = {
    ru: ["вс", "пн", "вт", "ср", "чт", "пт", "сб"],
    kk: ["жс", "дс", "сс", "ср", "бс", "жм", "сб"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

/** [4,5,6,9,10] → «апр–июн, сен–окт» */
export const fmtMonths = (months, lang = "ru") => {
    const runs = [];
    for (const m of months) {
        const last = runs.at(-1);
        if (last && m === last[1] + 1) last[1] = m;
        else runs.push([m, m]);
    }
    return runs.map(([a, b]) => (a === b ? MONTHS[lang][a - 1] : `${MONTHS[lang][a - 1]}–${MONTHS[lang][b - 1]}`)).join(", ");
};

/** "2027-01-02" → «сб, 2 янв» */
export const fmtDate = (iso, lang = "ru") => {
    const d = new Date(`${iso}T00:00:00Z`);
    const day = DAYS[lang][d.getUTCDay()];
    const month = MONTHS[lang][d.getUTCMonth()];
    return lang === "en" ? `${day}, ${month} ${d.getUTCDate()}` : `${day}, ${d.getUTCDate()} ${month}`;
};
