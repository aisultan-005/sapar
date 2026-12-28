/**
 * Плата за въезд в национальные парки, тенге. Тарифы 2026 года (МРП 4 325 ₸).
 * Источник: Tengri Travel, 09.01.2026 — https://tengrinews.kz/my-country/otdyih-prirode-stanet-doroje-tsenyi-vyezd-natsparki-589821/
 * Тарифы заданы в МРП и пересчитываются каждый январь.
 *
 * car — легковая машина (пассажиры входят), carWeekend — выходные и праздники,
 * person — пеший посетитель в сутки.
 */
export const FEES_YEAR = 2026;
export const FEES_SOURCE = "https://tengrinews.kz/my-country/otdyih-prirode-stanet-doroje-tsenyi-vyezd-natsparki-589821/";

export const parkFees = {
    burabay:   { car: 1298, carWeekend: 1730 },
    charyn:    { car: 2595, person: 865 },
    kolsai:    { car: 2595, person: 865 },
    ileAlatau: { car: 1297, person: 648 },
    altynEmel: { car: 3893 },
    bayanaul:  { car: 1730, person: 649 },
    karkaraly: { car: 2595, person: 865 },
};
