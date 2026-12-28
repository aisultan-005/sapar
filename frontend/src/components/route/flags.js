import { minutesToTime, roundTo } from "../../lib/time.js";

export const clock = (m) => minutesToTime(roundTo(m, 5));
/** На сколько суток время ушло за полночь: 0, 1, 2… */
export const daysOver = (m) => Math.floor(roundTo(m, 5) / 1440);

/** Подсказка расписания → текст и важность. bad — так не получится, warn — стоит проверить, info — к сведению. */
export function flagText(flag, item, { t, tn, L, km, dur }) {
    switch (flag.code) {
        case "shut": return { tone: "bad", text: L(flag.text) };
        case "carClosed": return { tone: "bad", text: t("flagCarClosed") };
        case "permit": return { tone: "warn", text: t("flagPermit") };
        case "gap": return { tone: flag.km >= 2 ? "warn" : "info", text: t(flag.km >= 2 ? "flagGap" : "flagGapShort", { km: km(flag.km) }) };
        case "newRoad": return { tone: "info", text: t("flagNewRoad", { km: km(10) }) };
        case "lift": return { tone: "info", text: t("flagLift") };
        case "closed": return { tone: "warn", text: t("flagClosed", { open: flag.open, close: flag.close }) };
        case "dark": return { tone: "warn", text: t("flagDark", { time: clock(flag.sunset) }) };
        case "longDrive": return { tone: "warn", text: t("flagLongDrive", { dur: dur(flag.min) }) };
        case "late": return { tone: "warn", text: t(flag.home ? "flagLateHome" : "flagLate", { time: `${clock(flag.min)}${daysOver(flag.min) ? ` (+${tn("days", daysOver(flag.min))})` : ""}` }) };
        case "noStay": return { tone: "warn", text: t("flagNoStay") };
        default: return null;
    }
}
