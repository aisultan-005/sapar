/** Положение точки в пикселях карты на заданном масштабе (проекция Меркатора, как в Leaflet). */
const project = ([lat, lon], zoom) => {
    const size = 256 * 2 ** zoom;
    const s = Math.min(0.9999, Math.max(-0.9999, Math.sin((lat * Math.PI) / 180)));
    return [((lon + 180) / 360) * size, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size];
};

/**
 * Собирает слипающиеся метки в группы. radius — на сколько пикселей метки должны разойтись.
 * Возвращает [{ places, coords }]: группа из одного места — обычная метка.
 */
export function clusterPlaces(places, zoom, radius = 42) {
    const groups = [];
    for (const place of places) {
        const [x, y] = project(place.coords, zoom);
        const near = groups.find((g) => Math.hypot(g.x - x, g.y - y) < radius);
        if (near) {
            near.places.push(place);
            const n = near.places.length;
            near.x += (x - near.x) / n;
            near.y += (y - near.y) / n;
        } else {
            groups.push({ x, y, places: [place] });
        }
    }
    return groups.map(({ places: list }) => ({
        places: list,
        coords: [list.reduce((s, p) => s + p.coords[0], 0) / list.length, list.reduce((s, p) => s + p.coords[1], 0) / list.length],
    }));
}
