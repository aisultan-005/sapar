/**
 * Поправка на грунтовки. OSRM закладывает на них 10–25 км/ч, хотя по дорогам нацпарков едут быстрее:
 * путь из Алматы к Поющему бархану выходил восемь часов вместо пяти.
 * Город не трогаем: там OSRM едет около 32 км/ч, и медленные куски короче трёх километров.
 */
const SLOW_KMH = 28; // медленнее этого — грунтовка
const MIN_RUN_M = 3000; // если тянется дольше трёх километров
export const TRACK_KMH = 40; // столько на ней считаем

/** Минуты за рулём по отрезку OSRM. Нужен ответ с annotations=duration,distance. */
export function legMinutes(leg) {
    const { distance = [], duration = [] } = leg.annotation ?? {};
    let sec = leg.duration;
    let runM = 0;
    let runSec = 0;
    const close = () => {
        if (runM >= MIN_RUN_M) sec -= Math.max(0, runSec - (runM / 1000 / TRACK_KMH) * 3600);
        runM = 0;
        runSec = 0;
    };
    distance.forEach((m, i) => {
        const s = duration[i];
        if (!(m > 0) || !(s > 0)) return;
        if ((m / s) * 3.6 < SLOW_KMH) {
            runM += m;
            runSec += s;
        } else {
            close();
        }
    });
    close();
    return sec / 60;
}
